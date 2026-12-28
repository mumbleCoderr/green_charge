import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/auth'
import { useAuth } from '../auth/useAuth'
import AuthCard from '../components/AuthCard'
import TextField from '../components/TextField'
import type { RegisterRequest } from '../types/auth'
import { focusFirstInvalid } from '../utils/forms'
import { validateRegister } from '../utils/validation'

function RegisterPage() {
  const { logIn } = useAuth()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const [form, setForm] = useState<RegisterRequest>({ firstName: '', lastName: '', email: '', password: '' })
  // Field errors show up after the first submit and then follow every keystroke.
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const errors = wasSubmitted ? validateRegister(form) : {}

  function updateField(field: keyof RegisterRequest, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setWasSubmitted(true)
    setServerError(null)
    const validationErrors = validateRegister(form)
    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalid(formRef.current, validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      logIn(await register(form))
      // A new driver starts by finding the cleanest time to charge.
      navigate('/#window')
    } catch (e) {
      setServerError((e as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title={
        <>
          Create
          <br />
          <span className="text-signal">account.</span>
        </>
      }
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="link">
            Log in
          </Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
          <TextField
            label="First name"
            name="firstName"
            autoComplete="given-name"
            maxLength={128}
            placeholder="Jan"
            value={form.firstName}
            error={errors.firstName}
            onChange={(value) => updateField('firstName', value)}
          />
          <TextField
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            maxLength={128}
            placeholder="Kowalski"
            value={form.lastName}
            error={errors.lastName}
            onChange={(value) => updateField('lastName', value)}
          />
        </div>
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          maxLength={128}
          placeholder="you@example.com"
          value={form.email}
          error={errors.email}
          onChange={(value) => updateField('email', value)}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          error={errors.password}
          onChange={(value) => updateField('password', value)}
        />
        <button type="submit" disabled={isSubmitting} className="btn btn-signal btn-lg mt-1 w-full">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
        {serverError && (
          <p role="alert" className="text-center text-sm font-medium text-danger">
            {serverError}
          </p>
        )}
      </form>
    </AuthCard>
  )
}

export default RegisterPage
