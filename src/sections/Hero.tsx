import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { PROFILE } from '../data/site'

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-heading" className="flex min-h-svh items-end pb-16 pt-28 lg:items-center lg:pb-0">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="max-w-xl xl:max-w-2xl">
          <p data-reveal className="mb-5 text-xs font-medium uppercase tracking-[0.3em] text-ember">
            {PROFILE.name} · {PROFILE.role}
          </p>
          <h1 id="hero-heading" data-reveal className="font-display text-4xl font-black leading-[1.08] text-parchment sm:text-6xl xl:text-7xl">
            Built for Scale.
            <span className="block bg-gradient-to-r from-saffron via-ember to-gold bg-clip-text text-transparent">
              Grounded in Strength.
            </span>
          </h1>
          <p data-reveal className="mt-6 max-w-md text-lg text-muted">
            {PROFILE.tagline}
          </p>
          <div data-reveal className="mt-9 flex flex-wrap gap-4">
            <a href="#projects" className="btn-primary">
              View Work <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a href="#contact" className="btn-ghost">
              Get in Touch <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
