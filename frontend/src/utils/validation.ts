import type { LoginRequest, RegisterRequest } from '../types/auth'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 8
// bcrypt only reads the first 72 bytes, so the backend refuses longer passwords.
const MAX_PASSWORD = 72

export type FieldErrors<T> = Partial<Record<keyof T, string>>

export function validateLogin(form: LoginRequest): FieldErrors<LoginRequest> {
  const errors: FieldErrors<LoginRequest> = {}
  if (!EMAIL_PATTERN.test(form.email)) errors.email = 'Enter a valid email address'
  if (!form.password) errors.password = 'Enter your password'
  return errors
}

export function validateRegister(form: RegisterRequest): FieldErrors<RegisterRequest> {
  const errors: FieldErrors<RegisterRequest> = {}
  if (!form.firstName.trim()) errors.firstName = 'Enter your first name'
  if (!form.lastName.trim()) errors.lastName = 'Enter your last name'
  if (!EMAIL_PATTERN.test(form.email)) errors.email = 'Enter a valid email address'
  if (form.password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters`
  else if (form.password.length > MAX_PASSWORD) errors.password = `Use at most ${MAX_PASSWORD} characters`
  return errors
}
