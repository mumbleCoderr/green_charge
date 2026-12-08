import { useState, type ReactNode } from 'react'
import { TOKEN_STORAGE_KEY } from '../api/client'
import type { AuthResponse } from '../types/auth'
import { AuthContext } from './authContext'

type TokenPayload = {
  email: string
  exp: number
}

// Returns null for a malformed token (e.g. edited by hand in localStorage) instead of crashing the app.
function decodeToken(token: string): TokenPayload | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const decoded = JSON.parse(atob(payload))
    return typeof decoded.email === 'string' && typeof decoded.exp === 'number' ? decoded : null
  } catch {
    return null
  }
}

function readValidToken(): string | null {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (!token) return null

  const payload = decodeToken(token)
  if (!payload || payload.exp * 1000 <= Date.now()) {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    return null
  }
  return token
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readValidToken)

  function logIn(response: AuthResponse) {
    localStorage.setItem(TOKEN_STORAGE_KEY, response.token)
    setToken(response.token)
  }

  function logOut() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
  }

  const email = token ? (decodeToken(token)?.email ?? null) : null

  return (
    <AuthContext.Provider value={{ email, isLoggedIn: token !== null, logIn, logOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider