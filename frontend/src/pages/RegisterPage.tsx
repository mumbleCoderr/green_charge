import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/auth'
import { useAuth } from '../auth/useAuth'
import type { RegisterRequest } from '../types/auth'
import { EMAIL_PATTERN } from '../utils/validation'

const inputClass =
  'rounded-md border border-cream-dark px-3 py-2 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100'

function validateRegisterForm(form: RegisterRequest): string | null {
  if (!form.firstName.trim()) return 'First name is required'
  if (!form.lastName.trim()) return 'Last name is required'
  if (!EMAIL_PATTERN.test(form.email)) return 'Enter a valid email address'
  if (form.password.length < 8) return 'Password must be at least 8 characters'
  if (form.password.length > 72) return 'Password must be at most 72 characters'
  return null
}

function RegisterPage() {
  const { logIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<RegisterRequest>({ firstName: '', lastName: '', email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof RegisterRequest, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const validationError = validateRegisterForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsSubmitting(true)
    try {
      logIn(await register(form))
      navigate('/')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-sm rounded-xl border border-cream-dark bg-white p-6 shadow-sm sm:mt-16">
      <h1 className="mb-6 text-2xl font-bold text-brand-700">Sign up</h1>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <input
            maxLength={128}
            placeholder="First name"
            value={form.firstName}
            onChange={(e) => updateField('firstName', e.target.value)}
            className={`${inputClass} w-full`}
          />
          <input
            maxLength={128}
            placeholder="Last name"
            value={form.lastName}
            onChange={(e) => updateField('lastName', e.target.value)}
            className={`${inputClass} w-full`}
          />
        </div>
        <input
          type="email"
          maxLength={128}
          placeholder="Email"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          className={inputClass}
        />
        <input
          type="password"
          maxLength={72}
          placeholder="Password (min. 8 characters)"
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
          className={inputClass}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-brand-600 py-2 font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-700 transition-colors hover:text-brand-800">
          Log in
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
