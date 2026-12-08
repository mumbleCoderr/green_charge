import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { register } from '../api/auth'
import { ApiError, TOKEN_STORAGE_KEY } from '../api/client'
import AuthProvider from '../auth/AuthProvider'
import { fakeToken, hoursFromNow } from '../test/fakeToken'
import RegisterPage from './RegisterPage'

vi.mock('../api/auth', () => ({ register: vi.fn() }))
const mockedRegister = vi.mocked(register)

const validForm = { firstName: 'Jan', lastName: 'Kowalski', email: 'jan@test.com', password: 'password123' }

function renderRegisterPage() {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

// Empty fields are skipped, because userEvent.type does not accept an empty string.
async function fillForm(user: UserEvent, form: typeof validForm) {
  if (form.firstName) await user.type(screen.getByPlaceholderText('First name'), form.firstName)
  if (form.lastName) await user.type(screen.getByPlaceholderText('Last name'), form.lastName)
  if (form.email) await user.type(screen.getByPlaceholderText('Email'), form.email)
  if (form.password) await user.type(screen.getByPlaceholderText('Password (min. 8 characters)'), form.password)
}

describe('RegisterPage', () => {
  it.each([
    { field: 'first name', form: { ...validForm, firstName: '   ' }, message: 'First name is required' },
    { field: 'last name', form: { ...validForm, lastName: '' }, message: 'Last name is required' },
    { field: 'email', form: { ...validForm, email: 'jan@test' }, message: 'Enter a valid email address' },
    { field: 'password', form: { ...validForm, password: 'short' }, message: 'Password must be at least 8 characters' },
  ])('shows "$message" for an invalid $field and does not call the API', async ({ form, message }) => {
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, form)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByText(message)).toBeInTheDocument()
    expect(mockedRegister).not.toHaveBeenCalled()
  })

  it('shows the error message returned by the server', async () => {
    mockedRegister.mockRejectedValue(new ApiError(409, 'Email jan@test.com is already taken'))
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, validForm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Email jan@test.com is already taken')).toBeInTheDocument()
  })

  it('disables the button while the account is being created', async () => {
    mockedRegister.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, validForm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('button', { name: 'Creating account...' })).toBeDisabled()
  })

  it('creates the account, logs the user in and redirects to the home page', async () => {
    const token = fakeToken('jan@test.com', hoursFromNow(24))
    mockedRegister.mockResolvedValue({ token, expiresAt: hoursFromNow(24).toISOString() })
    const user = userEvent.setup()
    renderRegisterPage()

    await fillForm(user, validForm)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(mockedRegister).toHaveBeenCalledWith(validForm)
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe(token)
  })
})
