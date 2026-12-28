import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { scrollToSection } from '../utils/scroll'

export type SectionId = 'mix' | 'window' | 'chargers' | 'book' | 'reservations'

const TABS: { id: SectionId; label: string }[] = [
  { id: 'mix', label: 'Energy mix' },
  { id: 'window', label: 'Charging window' },
  { id: 'chargers', label: 'Chargers' },
  { id: 'book', label: 'Make a reservation' },
]

type NavbarProps = {
  // The section currently on screen; without it the active tab comes from the address (#mix, #window...).
  activeSection?: SectionId | null
}

function Navbar({ activeSection }: NavbarProps) {
  const { isLoggedIn, logOut } = useAuth()
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const linkRefs = useRef<Partial<Record<SectionId, HTMLAnchorElement | null>>>({})

  const active = activeSection !== undefined ? activeSection : (location.hash.slice(1) as SectionId) || null

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // One lime underline slides under the active link, measured from the link itself so it always sits exactly under the text.
  useLayoutEffect(() => {
    function moveIndicator() {
      const indicator = indicatorRef.current
      const link = active ? linkRefs.current[active] : null
      if (!indicator || !navRef.current) return
      if (!link) {
        indicator.style.opacity = '0'
        return
      }
      const linkBox = link.getBoundingClientRect()
      const navBox = navRef.current.getBoundingClientRect()
      indicator.style.opacity = '1'
      indicator.style.width = `${linkBox.width}px`
      indicator.style.transform = `translate(${linkBox.left - navBox.left}px, ${linkBox.bottom - navBox.top - 2}px)`
    }
    moveIndicator()
    document.fonts?.ready.then(moveIndicator)
    window.addEventListener('resize', moveIndicator)
    return () => window.removeEventListener('resize', moveIndicator)
  }, [active, isLoggedIn])

  useEffect(() => {
    if (!isMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setIsMenuOpen(false)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isMenuOpen])

  function closeMenu() {
    setIsMenuOpen(false)
  }

  // On the home page a tab scrolls to its section; from another page the link opens the home page at that section.
  function goToSection(id: SectionId) {
    if (location.pathname === '/') scrollToSection(id)
    closeMenu()
  }

  function handleLogOut() {
    logOut()
    closeMenu()
  }

  const tabClass = (id: SectionId) => `nav-link ${active === id ? 'active' : ''}`

  return (
    <>
      <nav ref={navRef} aria-label="Main" className={`nav ${isScrolled ? 'scrolled' : ''}`}>
        <div className="flex items-center gap-14">
          <Link to="/" onClick={closeMenu} className="logo" aria-label="GreenCharge home">
            <svg className="logo-bolt" viewBox="0 0 20 32" aria-hidden="true">
              <path d="M13.2 0 0 18.4h7.6L5.4 32 20 12.6h-7.8L13.2 0Z" />
            </svg>
            <span>
              Green<span className="text-signal">Charge</span>
            </span>
          </Link>

          <div className="hidden gap-9 xl:flex">
            {TABS.map((tab) => (
              <Link
                key={tab.id}
                to={`/#${tab.id}`}
                onClick={() => goToSection(tab.id)}
                ref={(el) => {
                  linkRefs.current[tab.id] = el
                }}
                className={tabClass(tab.id)}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>

        <span ref={indicatorRef} className="tab-indicator hidden xl:block" />

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 xl:flex">
            {isLoggedIn ? (
              <>
                <Link
                  to="/#reservations"
                  onClick={() => goToSection('reservations')}
                  ref={(el) => {
                    linkRefs.current.reservations = el
                  }}
                  className={`${tabClass('reservations')} mr-3`}
                >
                  My reservations
                </Link>
                <button type="button" onClick={handleLogOut} className="btn btn-ghost">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-white">
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className="icon-btn xl:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.8}>
              {isMenuOpen ? <path d="M4 4l10 10M14 4 4 14" /> : <path d="M2 5h14M2 9h14M2 13h14" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Outside the nav: its blur (backdrop-filter) would make this fixed menu only as tall as the bar. */}
      {isMenuOpen && (
        <div id="mobile-menu" className="mobile-menu xl:hidden">
          {TABS.map((tab) => (
            <Link key={tab.id} to={`/#${tab.id}`} onClick={() => goToSection(tab.id)} className="mobile-link">
              {tab.label}
            </Link>
          ))}
          {isLoggedIn ? (
            <>
              <Link to="/#reservations" onClick={() => goToSection('reservations')} className="mobile-link">
                My reservations
              </Link>
              <button type="button" onClick={handleLogOut} className="btn btn-glass btn-lg mt-3">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/register" onClick={closeMenu} className="btn btn-white btn-lg mt-3">
                Sign up
              </Link>
              <Link to="/login" onClick={closeMenu} className="btn btn-glass btn-lg">
                Log in
              </Link>
            </>
          )}
        </div>
      )}
    </>
  )
}

export default Navbar
