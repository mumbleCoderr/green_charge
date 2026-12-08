import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { TOKEN_STORAGE_KEY } from '../api/client'
import Navbar from '../components/Navbar'
import { fakeToken, hoursFromNow } from '../test/fakeToken'
import AuthProvider from './AuthProvider'

function renderNavbar() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <Navbar />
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
})
