import { createRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Volume2 } from 'lucide-react'
import { draftStore } from '../data/draft'
import { PROFILE } from '../data/site'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { updateSettings, useSettings } from '../settings/store'
import { CALLOUTS, WAR_COPY } from '../war/content'
import { WAR_SCROLL } from '../war/timeline'
import { useWar } from '../war/useWar'

/** The camera-style frame around the hero. */
function Viewfinder() {
  const { hud } = WAR_COPY
  return (
    <div className="war-hud" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <span className="war-hud-tl">
        <b />
        {hud.camera}
      </span>
      <span className="war-hud-tr">{hud.exposure}</span>
      <span className="war-hud-bl">
        {hud.focus}
        <em>{hud.locked}</em>
      </span>
      <span className="war-hud-br">{hud.format}</span>
    </div>
  )
}

export function Hero() {
  const reducedMotion = useReducedMotion()
  const { theme, soundOn } = useSettings()
  const [refs] = useState(() => ({
    section: createRef<HTMLElement>(),
    canvas: createRef<HTMLCanvasElement>(),
    text: createRef<HTMLDivElement>(),
    title: createRef<HTMLHeadingElement>(),
    callouts: createRef<HTMLDivElement>(),
  }))
  useWar(refs, reducedMotion, theme)

  return (
    <section
      id="hero"
      ref={refs.section}
      aria-labelledby="hero-heading"
      className="war"
      style={{ height: reducedMotion ? undefined : `${(WAR_SCROLL + 1) * 100}svh` }}
    >
      <div className="war-stage">
        {!reducedMotion && <canvas ref={refs.canvas} className="war-canvas" aria-hidden="true" />}
        {!reducedMotion && (
          <div ref={refs.callouts} className="war-callouts" aria-hidden="true">
            {CALLOUTS.map((callout) => (
              <span key={callout.text} style={{ left: `${callout.x * 100}%`, top: `${callout.y * 100}%` }} />
            ))}
          </div>
        )}
        <div ref={refs.text} className="war-text">
          <Viewfinder />
          <p className="war-eyebrow">
            [ {PROFILE.name} — {PROFILE.role} ]
          </p>
          <h1 id="hero-heading" ref={refs.title} className="war-title font-display">
            Built for Scale.
            <span>Grounded in Strength.</span>
          </h1>
          <p className="war-sub">{PROFILE.tagline}</p>
          <p className="war-trust">{WAR_COPY.trust}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#projects" className="btn-primary">
              View Work <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a href="#contact" onClick={() => draftStore.set(null)} className="btn-ghost">
              Get in Touch <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
          {!soundOn && (
            <button type="button" className="war-sound" onClick={() => updateSettings({ soundOn: true })}>
              <Volume2 size={14} aria-hidden="true" /> Turn sound on for the clash
            </button>
          )}
          <p className="war-scroll" aria-hidden="true">
            Scroll
          </p>
        </div>
      </div>
    </section>
  )
}
