import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuth } from '../auth/useAuth'
import AuthCard from '../components/AuthCard'
import TextField from '../components/TextField'
import type { LoginRequest } from '../types/auth'
import { focusFirstInvalid } from '../utils/forms'
import { validateLogin } from '../utils/validation'

function LoginPage() {
  const { logIn } = useAuth()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const [form, setForm] = useState<LoginRequest>({ email: '', password: '' })
  // Field errors show up after the first submit and then follow every keystroke.
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const errors = wasSubmitted ? validateLogin(form) : {}

  function updateField(field: keyof LoginRequest, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setWasSubmitted(true)
    setServerError(null)
    const validationErrors = validateLogin(form)
    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalid(formRef.current, validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      logIn(await login(form))
      navigate('/#reservations')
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
          Welcome
          <br />
          <span className="text-signal">back.</span>
        </>
      }
      footer={
        <>
          New to GreenCharge?{' '}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="you@example.com"
          value={form.email}
          error={errors.email}
          onChange={(value) => updateField('email', value)}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={form.password}
          error={errors.password}
          onChange={(value) => updateField('password', value)}
        />
        <button type="submit" disabled={isSubmitting} className="btn btn-signal btn-lg mt-1 w-full">
          {isSubmitting ? 'Logging in…' : 'Log in'}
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

export default LoginPage
