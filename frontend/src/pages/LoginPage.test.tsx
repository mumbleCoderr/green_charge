import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { login } from '../api/auth'
import { ApiError, TOKEN_STORAGE_KEY } from '../api/client'
import AuthProvider from '../auth/AuthProvider'
import { fakeToken, hoursFromNow } from '../test/fakeToken'
import LoginPage from './LoginPage'

vi.mock('../api/auth', () => ({ login: vi.fn() }))
const mockedLogin = vi.mocked(login)

function HomeStub() {
  const { hash } = useLocation()
  return <p>Home page {hash}</p>
}

function renderLoginPage() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<HomeStub />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  it('shows field errors only after submitting and keeps them up to date while typing', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    expect(screen.queryByText('Enter a valid email address')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveFocus()
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Enter a valid email address')
    expect(mockedLogin).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('Email'))
    await user.type(screen.getByLabelText('Email'), 'jan@test.com')
    expect(screen.queryByText('Enter a valid email address')).not.toBeInTheDocument()
  })

  it('shows and hides the password', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
  })

  it('disables the button while logging in', async () => {
    mockedLogin.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText('Email'), 'jan@test.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByRole('button', { name: 'Logging in…' })).toBeDisabled()
  })

  it('shows the error message returned by the server', async () => {
    mockedLogin.mockRejectedValue(new ApiError(401, 'Invalid email or password'))
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText('Email'), 'jan@test.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('logs in, stores the token and opens my reservations', async () => {
    const token = fakeToken('jan@test.com', hoursFromNow(24))
    mockedLogin.mockResolvedValue({ token, expiresAt: hoursFromNow(24).toISOString() })
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText('Email'), 'jan@test.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Home page #reservations')).toBeInTheDocument()
    expect(mockedLogin).toHaveBeenCalledWith({ email: 'jan@test.com', password: 'password123' })
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe(token)
  })

  it('links to the sign up page', () => {
    renderLoginPage()

    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/register')
  })
})
