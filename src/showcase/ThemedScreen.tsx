import type { CSSProperties } from 'react'
import { Basement } from './Basement'
import { Roof } from './Roof'
import { themeId, THEMES } from './themes'
import './themes.css'

/** A project's screen as a house: roof above, the room that holds it up below. */
export function ThemedScreen({ image }: { image?: string }) {
  const id = themeId(image)
  return (
    <span className="themed" style={{ '--paint': THEMES[id] } as CSSProperties}>
      <Roof id={id} />
      <span className="themed-front">
        {/* The side of the building you would see from the middle of the street. */}
        <svg className="side side-left" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M10 0 0 5V97L10 100Z" />
        </svg>
        <svg className="side side-right" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 10 5V97L0 100Z" />
        </svg>
        {image ? (
          <img src={image} alt="" width={880} height={550} loading="lazy" decoding="async" draggable={false} />
        ) : (
          <span className="themed-soon font-display text-2xl text-gold/60">In development</span>
        )}
      </span>
      <span className="themed-under">
        <Basement id={id} />
      </span>
    </span>
  )
}
