import { useEffect, useRef, useState } from 'react'
import { draftStore, projectDraft } from '../data/draft'
import { LINKS, PROFILE } from '../data/site'
import { AudioToggle } from './AudioToggle'
import { useActiveSection } from './nav/useActiveSection'

const NAV = [
  { id: 'hero', label: 'Home' },
  { id: 'breaks', label: 'What breaks' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'offers', label: 'Offers' },
  { id: 'contact', label: 'Contact' },
]
const NAV_IDS = NAV.map((item) => item.id)

export function Header() {
  const active = useActiveSection(NAV_IDS)
  const [menuOpen, setMenuOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Focus would fall to the page when the menu holding it is hidden.
      toggle.current?.focus()
      setMenuOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])

  return (
    <header className="site-header">
      <a href="#hero" data-snapshot className="font-display text-base font-bold tracking-widest text-parchment sm:text-lg">
        {PROFILE.name.split(' ')[0].toUpperCase()}
        <span className="text-saffron">.</span>
      </a>

      <nav id="main-nav" aria-label="Main" data-lenis-prevent={menuOpen || undefined} className={menuOpen ? 'nav-pill is-open' : 'nav-pill'}>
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
        <a href={LINKS.otherTaste} data-track="Switch portfolio" className="nav-link nav-taste">
          Switch taste
        </a>
      </nav>

      <div className="flex items-center gap-3">
        <AudioToggle />
        <a href="#contact" onClick={() => draftStore.set(projectDraft)} data-snapshot data-track="Start a Project" className="btn-primary nav-cta">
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
