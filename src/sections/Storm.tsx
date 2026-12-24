import { createRef, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useSettings } from '../settings/store'
import { STORM_COPY } from '../storm/content'
import { StormCard } from '../storm/StormCard'
import { TOTAL_UNITS } from '../storm/timeline'
import { useStorm } from '../storm/useStorm'

/** A glass inbox of production failures fills up, the Gada breaks it, and the answer forms. */
export function Storm() {
  const reducedMotion = useReducedMotion()
  const { theme } = useSettings()
  const [flipped, setFlipped] = useState(false)
  // One stable object, so the animation loop is not rebuilt on every render.
  const [refs] = useState(() => ({
    section: createRef<HTMLElement>(),
    canvas: createRef<HTMLCanvasElement>(),
    problem: createRef<HTMLHeadingElement>(),
    answer: createRef<HTMLDivElement>(),
    card: createRef<HTMLDivElement>(),
    slab: createRef<HTMLDivElement>(),
  }))
  const flippedRef = useRef(false)
  useEffect(() => {
    flippedRef.current = flipped
  }, [flipped])

  useStorm(refs, { reducedMotion, flipped: flippedRef, theme })

  return (
    <section
      id="storm"
      ref={refs.section}
      aria-labelledby="storm-heading"
      className={reducedMotion ? 'storm storm-static' : 'storm'}
      style={reducedMotion ? undefined : { height: `${(TOTAL_UNITS + 1) * 100}svh` }}
    >
      <div className="storm-stage">
        {!reducedMotion && <canvas ref={refs.canvas} className="storm-canvas" aria-hidden="true" />}
        {!reducedMotion && (
          <h2 ref={refs.problem} className="storm-title font-display">
            {STORM_COPY.problem}
            <span className="storm-accent">{STORM_COPY.problemAccent}</span>
          </h2>
        )}
        <div ref={refs.answer} className="storm-answer">
          <h2 id="storm-heading" className="storm-headline font-display">
            {STORM_COPY.answer}
          </h2>
          <p className="storm-sub">{STORM_COPY.sub}</p>
        </div>
        <div ref={refs.card} className="storm-card">
          <div className="storm-toggle">
            <button type="button" className="chip chip-button" aria-pressed={flipped} onClick={() => setFlipped((value) => !value)}>
              Flip the card
            </button>
          </div>
          <StormCard slabRef={refs.slab} flipped={reducedMotion && flipped} staticFace={reducedMotion} />
        </div>
      </div>
    </section>
  )
}
