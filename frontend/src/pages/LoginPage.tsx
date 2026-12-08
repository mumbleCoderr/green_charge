import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuth } from '../auth/useAuth'
import { EMAIL_PATTERN } from '../utils/validation'

function validateLoginForm(email: string, password: string): string | null {
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address'
  if (!password) return 'Password is required'
  return null
}

function LoginPage() {
  const { logIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const validationError = validateLoginForm(email, password)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsSubmitting(true)
    try {
      logIn(await login({ email, password }))
      navigate('/')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto mt-8 w-full max-w-sm rounded-xl border border-cream-dark bg-white p-6 shadow-sm sm:mt-16">
      <h1 className="mb-6 text-2xl font-bold text-brand-700">Log in</h1>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-md border border-cream-dark px-3 py-2 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-md border border-cream-dark px-3 py-2 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-brand-600 py-2 font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-brand-700 transition-colors hover:text-brand-800">
          Sign up
        </Link>
      </p>
    </div>
  )
}

export default LoginPage
