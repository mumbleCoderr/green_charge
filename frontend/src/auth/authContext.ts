import { createContext } from 'react'
import type { AuthResponse } from '../types/auth'

export type AuthContextValue = {
  email: string | null
  isLoggedIn: boolean
  logIn: (response: AuthResponse) => void
  logOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)