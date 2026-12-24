import { Check, X } from 'lucide-react'
import type { Ref } from 'react'
import { CARD_FACES } from './content'

/** One side of the manuscript: palm leaves strung on two cords over the rest of the bundle. */
function Face({ face, hidden }: { face: keyof typeof CARD_FACES; hidden?: boolean }) {
  const { title, points } = CARD_FACES[face]
  const Icon = face === 'demo' ? X : Check
  return (
    <div className={`storm-face storm-face-${face}`} aria-hidden={hidden}>
      <div className="pothi-board" aria-hidden="true" />
      <h3 className="pothi-leaf pothi-title font-display">{title}</h3>
      {/* Stated outright: Safari drops list semantics once the bullets are styled away. */}
      <ul role="list">
        {points.map((point) => (
          <li key={point} className="pothi-leaf">
            <Icon size={16} strokeWidth={3} aria-hidden="true" className="pothi-mark" />
            {point}
          </li>
        ))}
      </ul>
      <div className="pothi-stack" aria-hidden="true" />
      <div className="pothi-board" aria-hidden="true" />
      <span className="pothi-cord pothi-cord-left" aria-hidden="true" />
      <span className="pothi-cord pothi-cord-right" aria-hidden="true" />
      <span className="pothi-flash" aria-hidden="true" />
    </div>
  )
}

/** A pothi, the bound palm-leaf book of old India, with a side of text front and back. */
export function StormCard({ slabRef, flipped, staticFace }: { slabRef: Ref<HTMLDivElement>; flipped: boolean; staticFace: boolean }) {
  return (
    <div ref={slabRef} className={flipped ? 'storm-slab is-flipped' : 'storm-slab'}>
      <div className="pothi-side pothi-side-left" aria-hidden="true" />
      <div className="pothi-side pothi-side-right" aria-hidden="true" />
      <Face face="demo" hidden={staticFace && !flipped} />
      <Face face="production" hidden={staticFace && flipped} />
    </div>
  )
}
