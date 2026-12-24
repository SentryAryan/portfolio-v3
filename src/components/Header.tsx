import { useEffect, useRef, useState } from 'react'
import { LINKS, PROFILE } from '../data/site'
import { AudioToggle } from './AudioToggle'
import { useActiveSection } from './nav/useActiveSection'

const NAV = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
]
const NAV_IDS = NAV.map((item) => item.id)

const MORE = [
  { href: LINKS.github, label: 'GitHub' },
  { href: LINKS.linkedin, label: 'LinkedIn' },
  { href: LINKS.portfolio, label: 'Earlier portfolio' },
].filter((link) => link.href)

export function Header() {
  const active = useActiveSection(NAV_IDS)
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen && !moreOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Focus would fall to the page when the menu holding it is hidden.
      if (menuOpen) toggle.current?.focus()
      else (document.activeElement as HTMLElement | null)?.blur()
      setMenuOpen(false)
      setMoreOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen, moreOpen])

  return (
    <header className="site-header">
      <a href="#hero" data-snapshot className="font-display text-base font-bold tracking-widest text-parchment sm:text-lg">
        {PROFILE.name.split(' ')[0].toUpperCase()}
        <span className="text-saffron">.</span>
      </a>

      <nav id="main-nav" aria-label="Main" className={menuOpen ? 'nav-pill is-open' : 'nav-pill'}>
        {NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-snapshot
            aria-current={active === item.id ? 'location' : undefined}
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <div className={moreOpen ? 'nav-more is-open' : 'nav-more'} onMouseLeave={() => setMoreOpen(false)}>
          <button
            type="button"
            className="nav-link nav-more-button"
            aria-expanded={moreOpen}
            aria-controls="nav-more-links"
            onClick={() => setMoreOpen((open) => !open)}
          >
            More
          </button>
          <div id="nav-more-links" className="nav-dropdown">
            {MORE.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="nav-link">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      <div className="flex items-center gap-3">
        <AudioToggle />
        <a href="#contact" data-snapshot className="btn-primary nav-cta">
          Start a Project
        </a>
        <button
          ref={toggle}
          type="button"
          className="nav-toggle"
          aria-controls="main-nav"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>
  )
}
