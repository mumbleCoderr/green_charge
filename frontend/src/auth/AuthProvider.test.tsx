import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { TOKEN_STORAGE_KEY } from '../api/client'
import Navbar from '../components/Navbar'
import { fakeToken, hoursFromNow } from '../test/fakeToken'
import AuthProvider from './AuthProvider'
import { useAuth } from './useAuth'

function LoggedInEmail() {
  return <p>{useAuth().email}</p>
}

function renderNavbar() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <Navbar />
        <LoggedInEmail />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('AuthProvider', () => {
  it('restores the logged in user from a valid stored token', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, fakeToken('jan@test.com', hoursFromNow(1)))

    renderNavbar()

    expect(screen.getByText('jan@test.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
  })

  it('removes an expired stored token and shows the user as logged out', () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, fakeToken('jan@test.com', hoursFromNow(-1)))

    renderNavbar()

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
  })

  it.each(['not-a-token', 'header.not-base64!.signature', `header.${btoa('{"sub":"1"}')}.signature`])(
    'removes a malformed stored token "%s" instead of crashing',
    (token) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)

      renderNavbar()

      expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
      expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
    },
  )

  it('shows the user as logged out when there is no stored token', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
  })

  it('removes the token and shows the user as logged out after logging out', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, fakeToken('jan@test.com', hoursFromNow(1)))
    renderNavbar()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
  })
})
