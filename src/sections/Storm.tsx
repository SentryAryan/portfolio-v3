import { createRef, useCallback, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useSettings } from '../settings/store'
import { STORM_COPY } from '../storm/content'
import { createFlip, flipLabel } from '../storm/flip'
import { StormCard } from '../storm/StormCard'
import { TOTAL_UNITS } from '../storm/timeline'
import { useCardDrag } from '../storm/useCardDrag'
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
  const [flip] = useState(createFlip)
  // Without the scroll loop (reduced motion) the card shows whatever the visitor last chose.
  const onSide = useCallback(() => {
    const demo = refs.card.current?.dataset.demo
    setFlipped(demo ? demo === 'true' : flip.flipped())
  }, [flip, refs])

  useStorm(refs, { reducedMotion, flip, onSide, theme })
  useCardDrag(refs.card, flip, onSide)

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
            {STORM_COPY.answer.slice(0, -STORM_COPY.answerAccent.length)}
            <span className="storm-headline-accent">{STORM_COPY.answerAccent}</span>
          </h2>
          <p className="storm-sub">{STORM_COPY.sub}</p>
        </div>
        {/* With reduced motion no scroll loop runs, so the card can be turned from the start. */}
        <div ref={refs.card} className={reducedMotion ? 'storm-card is-in' : 'storm-card'}>
          <button
            type="button"
            className="storm-toggle"
            data-flipped={flipped}
            tabIndex={reducedMotion ? 0 : -1}
            onClick={() => {
              flip.toggle(performance.now())
              onSide()
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            {flipLabel(flipped)}
          </button>
          <div className="storm-pool" aria-hidden="true" />
          <StormCard slabRef={refs.slab} flipped={reducedMotion && flipped} staticFace={reducedMotion} />
          <span className="storm-versus font-display" aria-hidden="true">
            VS
          </span>
        </div>
      </div>
    </section>
  )
}
