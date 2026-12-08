import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive
    ? 'font-medium text-brand-700'
    : 'text-gray-700 transition-colors hover:text-brand-700'
}

function Navbar() {
  const { email, isLoggedIn, logOut } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  function closeMenu() {
    setIsMenuOpen(false)
  }

  function handleLogOut() {
    logOut()
    closeMenu()
  }

  const authLinks = isLoggedIn ? (
    <>
      <span className="truncate text-gray-700">{email}</span>
      <button
        onClick={handleLogOut}
        className="rounded-md bg-brand-600 px-4 py-2 text-center font-medium text-white transition-colors hover:bg-brand-700"
      >
        Log out
      </button>
    </>
  ) : (
    <>
      <NavLink to="/login" onClick={closeMenu} className={navLinkClass}>
        Log in
      </NavLink>
      <NavLink
        to="/register"
        onClick={closeMenu}
        className="rounded-md bg-brand-600 px-4 py-2 text-center font-medium text-white transition-colors hover:bg-brand-700"
      >
        Sign up
      </NavLink>
    </>
  )

  return (
    <nav className="sticky top-0 z-10 border-b border-cream-dark bg-cream/90 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" onClick={closeMenu} className="text-xl font-bold text-brand-700">
          GreenCharge
        </Link>

        <div className="hidden items-center gap-6 md:flex">{authLinks}</div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          className="rounded-md p-2 text-gray-700 transition-colors hover:bg-cream-dark md:hidden"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {isMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {isMenuOpen && (
        <div className="flex flex-col gap-4 border-t border-cream-dark px-4 py-4 md:hidden">{authLinks}</div>
      )}
    </nav>
  )
}

export default Navbar