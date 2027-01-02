import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { CHECKS, SEAT, lean, mailBody, missingLine, verdictLine, wobble } from '../breaks/checks'
import { still } from '../breaks/drawing/stage'
import { draftStore } from '../data/draft'
import '../breaks/check.css'

const INVITE = 'Push the phone. Click a pile to set it.'
const TURF = 'M-20 436l12-12M24 436l12-12M46 436l12-12M80 436l12-12M548 436l12-12M572 436l12-12M610 436l12-12M632 436l12-12'

/** "What would break first?": tick what is true, and each tick drives a pile under the app. */
export function SelfCheck() {
  const [ticked, setTicked] = useState<boolean[]>(() => CHECKS.map(() => false))
  const [hot, setHot] = useState<number | null>(null)
  const [hint, setHint] = useState(INVITE)
  const sway = useRef<SVGGElement>(null)
  const swing = useRef({ angle: 0, speed: 0, frame: 0, last: 0, share: 0, pushed: 0 })

  const missing = ticked.filter((on) => !on).length
  const share = 1 - missing / CHECKS.length
  const tip = lean(ticked)

  useEffect(() => {
    swing.current.share = share
  }, [share])
  useEffect(() => {
    const state = swing.current
    return () => cancelAnimationFrame(state.frame)
  }, [])

  // The building gives when pushed: a lot with nothing under it, hardly at all on eight piles.
  const step = (now: number) => {
    const state = swing.current
    const dt = Math.min(0.032, Math.max(0, now - state.last) / 1000)
    state.last = now
    for (let i = 0; i < 4; i++) {
      state.speed += (-state.angle * (26 + state.share * 150) - state.speed * (1.9 + state.share * 7)) * (dt / 4)
      state.angle += state.speed * (dt / 4)
    }
    if (Math.abs(state.angle) > 8) {
      state.angle = Math.sign(state.angle) * 8
      state.speed *= -0.2
    }
    const resting = still() || (Math.abs(state.angle) < 0.02 && Math.abs(state.speed) < 0.05)
    if (resting) state.angle = state.speed = 0
    if (sway.current) sway.current.style.transform = `rotate(${state.angle.toFixed(3)}deg)`
    state.frame = resting ? 0 : requestAnimationFrame(step)
  }

  const shove = (force: number) => {
    const state = swing.current
    if (still()) return
    state.speed += Math.max(-42, Math.min(42, force)) * (1 - state.share * 0.72)
    if (!state.frame) {
      state.last = performance.now()
      state.frame = requestAnimationFrame(step)
    }
  }

  const toggle = (line: number) => {
    setTicked((before) => before.map((on, i) => (i === line ? !on : on)))
    shove(SEAT[line] < 4 ? -9 : 9)
  }

  const push = (event: PointerEvent<SVGGElement>) => {
    if (event.pointerType !== 'mouse' || !event.movementX) return
    shove(event.movementX * 0.9)
    swing.current.pushed += Math.abs(event.movementX)
    if (swing.current.pushed > 40) setHint(wobble(share))
  }

  const tap = (event: PointerEvent<SVGGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    shove(event.clientX < box.left + box.width / 2 ? 34 : -34)
    setHint(wobble(share))
  }

  const leave = () => {
    swing.current.pushed = 0
    setHint(INVITE)
  }

  return (
    <section id="check" aria-labelledby="check-heading" className="check">
      <div className="check-sheet">
        <div>
          <h2 id="check-heading" className="font-display font-bold">
            What would break first?
          </h2>
          <p className="check-lead">Tick only what you know is true. Each one puts a pile under your app.</p>
          <ul className="check-list">
            {CHECKS.map((text, line) => (
              <li key={text} className={hot === line ? 'hot' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(line)} onPointerLeave={() => setHot(null)}>
                <label>
                  <input type="checkbox" checked={ticked[line]} onChange={() => toggle(line)} onFocus={(e) => e.target.matches(':focus-visible') && setHot(line)} onBlur={() => setHot(null)} />
                  <span className="check-box" aria-hidden="true" />
                  <span>{text}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div className="check-view">
          <svg viewBox="0 0 640 700" role="img" aria-label="Your app, drawn as a tall building standing on eight piles. Piles you have not ticked are missing, and it leans." onPointerLeave={leave}>
            <path d="M-14 420H2400" />
            <path d={TURF} />
            <g>
              {SEAT.map((_, pile) => {
                const line = SEAT.indexOf(pile as (typeof SEAT)[number])
                return (
                  <g key={pile} className={[ticked[line] ? 'in' : '', hot === line ? 'hot' : ''].join(' ').trim() || undefined}>
                    <rect className="hole" x={146 + pile * 45} y="444" width="26" height="210" />
                    <rect className="post" x={146 + pile * 45} y="444" width="26" height="210" />
                    <rect
                      className="hit"
                      x={136.5 + pile * 45}
                      y="446"
                      width="45"
                      height="226"
                      onClick={() => {
                        toggle(line)
                        setHint(CHECKS[line])
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'mouse') return
                        setHot(line)
                        setHint(CHECKS[line])
                      }}
                      onPointerLeave={() => setHot(null)}
                    />
                  </g>
                )
              })}
            </g>
            <g ref={sway} className="sway">
              <g className="app" style={{ '--lean': `${tip.degrees.toFixed(2)}deg`, '--sink': `${tip.sink.toFixed(1)}px` } as CSSProperties} onPointerMove={push} onPointerDown={tap}>
                <rect className="saffron" x="130" y="420" width="380" height="24" />
                <path className="white" d="M206 420V80q0-30 30-30h168q30 0 30 30v340Z" />
                <path d="M224 420V92q0-22 22-22h148q22 0 22 22v328M296 60h48" />
                <rect className="saffron" x="246" y="94" width="30" height="30" />
                <path className="bold" d="M290 102h70M290 117h42" />
                <rect className="stone" x="246" y="142" width="148" height="76" />
                <path className="white" d="M246 204l44-40 30 28 30-20 44 34v12H246Z" />
                <circle className="saffron" cx="362" cy="162" r="9" />
                <path className="lit" d="M246 236h148v30H246ZM246 276h148v30H246ZM246 316h148v30H246Z" />
                <path d="M260 251h60M260 291h84M260 331h48" />
                <path className="saffron" d="M264 364h112v56H264ZM320 364v56" />
              </g>
            </g>
          </svg>
          <p className="check-hint" aria-hidden="true">
            {hint}
          </p>
          <div className="check-verdict">
            <p aria-live="polite">
              <strong>{missingLine(missing)}</strong> <span>{verdictLine(missing)}</span>
            </p>
            <a className="btn-primary" href="#contact" onClick={() => draftStore.set({ subject: 'Launch check', body: mailBody(ticked) })} data-track="Send me this list">
              Send me this list
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
