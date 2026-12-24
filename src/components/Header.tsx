import { PROFILE } from '../data/site'
import { AudioToggle } from './AudioToggle'

const NAV = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Work' },
  { href: '#stack', label: 'Stack' },
  { href: '#contact', label: 'Contact' },
]

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-20 bg-gradient-to-b from-obsidian via-obsidian/80 to-transparent">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-5">
        <a href="#hero" className="font-display text-base font-bold tracking-widest text-parchment sm:text-lg">
          {PROFILE.name.split(' ')[0].toUpperCase()}
          <span className="text-saffron">.</span>
        </a>
        <nav aria-label="Main" className="ml-auto flex gap-3 text-sm text-muted sm:gap-8">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="transition-colors hover:text-saffron">
              {item.label}
            </a>
          ))}
        </nav>
        <AudioToggle />
      </div>
    </header>
  )
}
