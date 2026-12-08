import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/authContext'
import Navbar from './Navbar'

function renderNavbar(auth: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = { email: null, isLoggedIn: false, logIn: vi.fn(), logOut: vi.fn(), ...auth }
  render(
    <MemoryRouter>
      <AuthContext.Provider value={value}>
        <Navbar />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
  return value
}

describe('Navbar', () => {
  it('shows log in and sign up links to a guest', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register')
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
  })

  it('links every tab to its section of the page', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: 'Energy mix' })).toHaveAttribute('href', '/#mix')
    expect(screen.getByRole('link', { name: 'Charging window' })).toHaveAttribute('href', '/#window')
    expect(screen.getByRole('link', { name: 'Chargers' })).toHaveAttribute('href', '/#chargers')
    expect(screen.getByRole('link', { name: 'Make a reservation' })).toHaveAttribute('href', '/#book')
  })

  it('shows my reservations to a logged in user and logs them out', async () => {
    const auth = renderNavbar({ email: 'jan@test.com', isLoggedIn: true })

    expect(screen.getByRole('link', { name: 'My reservations' })).toHaveAttribute('href', '/#reservations')
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(auth.logOut).toHaveBeenCalledOnce()
  })

  it('hides my reservations from a guest', () => {
    renderNavbar()

    expect(screen.queryByRole('link', { name: 'My reservations' })).not.toBeInTheDocument()
  })

  it('opens the mobile menu and closes it after choosing a link', async () => {
    renderNavbar()
    const menuButton = screen.getByRole('button', { name: 'Open menu' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(menuButton)

    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    // The desktop links are always in the DOM (hidden only by CSS), so the open menu adds a second copy.
    expect(screen.getAllByRole('link', { name: 'Log in' })).toHaveLength(2)

    await userEvent.click(screen.getAllByRole('link', { name: 'Log in' })[1])

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getAllByRole('link', { name: 'Log in' })).toHaveLength(1)
  })
})
