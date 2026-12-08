import { useState, type ReactNode } from 'react'
import { TOKEN_STORAGE_KEY } from '../api/client'
import type { AuthResponse } from '../types/auth'
import { AuthContext } from './authContext'

type TokenPayload = {
  email: string
  exp: number
}

function decodeToken(token: string): TokenPayload {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(payload))
}

function readValidToken(): string | null {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (!token) return null

  if (decodeToken(token).exp * 1000 <= Date.now()) {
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

  const email = token ? decodeToken(token).email : null

  return (
    <AuthContext.Provider value={{ email, isLoggedIn: token !== null, logIn, logOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider