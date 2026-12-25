import { createRef, Fragment, useState, type CSSProperties } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { FOOTNOTE, PANELS, type Panel } from '../journey/content'
import { Crafted, Crashing, Generic, Holding } from '../journey/Mockups'
import { JOURNEY_UNITS } from '../journey/timeline'
import { useJourney } from '../journey/useJourney'
import { useSettings } from '../settings/store'
import '../journey/journey.css'

const MOCKUPS = {
  scale: { before: <Crashing />, after: <Holding /> },
  value: { before: <Generic />, after: <Crafted /> },
} as const

function Card({ panel }: { panel: Panel }) {
  const mock = MOCKUPS[panel.id]
  return (
    <figure className="journey-card" style={{ '--wipe': 0 } as CSSProperties}>
      <div className="journey-screen">
        <div className="journey-before" role="img" aria-label={panel.alt.before}>
          {mock.before}
        </div>
        <div className="journey-after" role="img" aria-label={panel.alt.after}>
          {mock.after}
        </div>
      </div>
      <figcaption>
        <span>{panel.labels.before}</span>
        <span>{panel.labels.after}</span>
      </figcaption>
    </figure>
  )
}

/** The heading word by word, so each can rise into place in turn. */
function Words({ title, accent }: { title: string; accent: string }) {
  const plain = title.split(' ')
  return [...plain, ...accent.split(' ')].map((word, i) => (
    <Fragment key={word}>
      {i > 0 && ' '}
      <span className={i < plain.length ? 'journey-word' : 'journey-word is-accent'} style={{ '--i': i } as CSSProperties}>
        <span>{word}</span>
      </span>
    </Fragment>
  ))
}

function Spread({ panel, last }: { panel: Panel; last: boolean }) {
  return (
    <article className="journey-panel" aria-labelledby={`journey-${panel.id}`}>
      <header>
        <p className="journey-eyebrow">{panel.eyebrow}</p>
        <h2 id={`journey-${panel.id}`} className="font-display">
          <Words title={panel.title} accent={panel.accent} />
        </h2>
      </header>
      <div className="journey-side journey-left">
        <h3>{panel.left.heading}</h3>
        <p>{panel.left.body}</p>
      </div>
      <Card panel={panel} />
      <div className="journey-side journey-right">
        <h3>{panel.right.heading}</h3>
        <p>{panel.right.body}</p>
        {panel.note && (
          <div className="journey-note">
            <small>{panel.note.tag}</small>
            <b>{panel.note.title}</b>
            <span>{panel.note.detail}</span>
          </div>
        )}
      </div>
      {last && <p className="journey-footnote">{FOOTNOTE}</p>}
    </article>
  )
}

/** Before and after, in two panels that Hanuman Ji's flight carries the viewer between. */
export function Journey() {
  const reducedMotion = useReducedMotion()
  const { theme } = useSettings()
  const [refs] = useState(() => ({
    section: createRef<HTMLElement>(),
    canvas: createRef<HTMLCanvasElement>(),
    track: createRef<HTMLDivElement>(),
  }))
  useJourney(refs, reducedMotion, theme)

  return (
    <section
      id="journey"
      ref={refs.section}
      aria-label="From demo to production"
      className={reducedMotion ? 'journey journey-static' : 'journey'}
      style={reducedMotion ? undefined : { height: `${(JOURNEY_UNITS + 1) * 100}svh` }}
    >
      <div className="journey-stage">
        {!reducedMotion && <canvas ref={refs.canvas} className="journey-canvas" aria-hidden="true" />}
        <div ref={refs.track} className="journey-track">
          {PANELS.map((panel, i) => (
            <Spread key={panel.id} panel={panel} last={i === PANELS.length - 1} />
          ))}
        </div>
      </div>
    </section>
  )
}
