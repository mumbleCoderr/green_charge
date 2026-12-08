import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { login } from '../api/auth'
import { ApiError, TOKEN_STORAGE_KEY } from '../api/client'
import AuthProvider from '../auth/AuthProvider'
import { fakeToken, hoursFromNow } from '../test/fakeToken'
import LoginPage from './LoginPage'

vi.mock('../api/auth', () => ({ login: vi.fn() }))
const mockedLogin = vi.mocked(login)

function renderLoginPage() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  it('shows validation error and does not call API when email is invalid', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByPlaceholderText('Email'), 'not-an-email')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(mockedLogin).not.toHaveBeenCalled()
  })

  it('shows validation error and does not call API when password is empty', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByPlaceholderText('Email'), 'jan@test.com')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(mockedLogin).not.toHaveBeenCalled()
  })

  it('disables the button while logging in', async () => {
    mockedLogin.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByPlaceholderText('Email'), 'jan@test.com')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByRole('button', { name: 'Logging in...' })).toBeDisabled()
  })

  it('shows error message returned by the server', async () => {
    mockedLogin.mockRejectedValue(new ApiError(401, 'Invalid email or password'))
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByPlaceholderText('Email'), 'jan@test.com')
    await user.type(screen.getByPlaceholderText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
  })

  it('logs in, stores the token and redirects to the home page', async () => {
    const token = fakeToken('jan@test.com', hoursFromNow(24))
    mockedLogin.mockResolvedValue({ token, expiresAt: hoursFromNow(24).toISOString() })
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByPlaceholderText('Email'), 'jan@test.com')
    await user.type(screen.getByPlaceholderText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(mockedLogin).toHaveBeenCalledWith({ email: 'jan@test.com', password: 'password123' })
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe(token)
  })
})
