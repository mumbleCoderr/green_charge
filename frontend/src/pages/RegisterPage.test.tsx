import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { register } from '../api/auth'
import { ApiError, TOKEN_STORAGE_KEY } from '../api/client'
import AuthProvider from '../auth/AuthProvider'
import { fakeToken, hoursFromNow } from '../test/fakeToken'
import RegisterPage from './RegisterPage'

vi.mock('../api/auth', () => ({ register: vi.fn() }))
const mockedRegister = vi.mocked(register)

const validForm = { firstName: 'Jan', lastName: 'Kowalski', email: 'jan@test.com', password: 'password123' }

function HomeStub() {
  const { hash } = useLocation()
  return <p>Home page {hash}</p>
}

function renderRegisterPage() {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<HomeStub />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

// Empty fields are skipped, because userEvent.type does not accept an empty string.
async function fillForm(user: UserEvent, form: typeof validForm) {
  if (form.firstName) await user.type(screen.getByLabelText('First name'), form.firstName)
  if (form.lastName) await user.type(screen.getByLabelText('Last name'), form.lastName)
  if (form.email) await user.type(screen.getByLabelText('Email'), form.email)
  if (form.password) await user.type(screen.getByLabelText('Password'), form.password)
}

describe('RegisterPage', () => {
  it.each([
    { field: 'first name', label: 'First name', form: { ...validForm, firstName: '   ' }, message: 'Enter your first name' },
    { field: 'last name', label: 'Last name', form: { ...validForm, lastName: '' }, message: 'Enter your last name' },
    { field: 'email', label: 'Email', form: { ...validForm, email: 'jan@test' }, message: 'Enter a valid email address' },
    { field: 'password', label: 'Password', form: { ...validForm, password: 'short' }, message: 'Use at least 8 characters' },
  ])('shows "$message" for an invalid $field, focuses it and does not call the API', async ({ label, form, message }) => {
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, form)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByText(message)).toBeInTheDocument()
    expect(screen.getByLabelText(label)).toHaveFocus()
    expect(mockedRegister).not.toHaveBeenCalled()
  })

  it('shows the error message returned by the server', async () => {
    mockedRegister.mockRejectedValue(new ApiError(409, 'Email jan@test.com is already taken'))
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, validForm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email jan@test.com is already taken')
  })

  it('disables the button while the account is being created', async () => {
    mockedRegister.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, validForm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('button', { name: 'Creating account…' })).toBeDisabled()
  })

  it('creates the account, logs the user in and opens the charging window', async () => {
    const token = fakeToken('jan@test.com', hoursFromNow(24))
    mockedRegister.mockResolvedValue({ token, expiresAt: hoursFromNow(24).toISOString() })
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, validForm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Home page #window')).toBeInTheDocument()
    expect(mockedRegister).toHaveBeenCalledWith(validForm)
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe(token)
  })
})
