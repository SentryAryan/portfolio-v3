import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play } from 'lucide-react'
import { INTRO, LAYERS, SCALE, TITLE, type Layer } from '../breaks/content'
import { mount, setPaused, wake } from '../breaks/drawing/stage'
import { access } from '../breaks/drawing/rooms/access'
import { crowd } from '../breaks/drawing/rooms/crowd'
import { data } from '../breaks/drawing/rooms/data'
import { payments } from '../breaks/drawing/rooms/payments'
import { secrets } from '../breaks/drawing/rooms/secrets'
import { EARTH } from '../breaks/soil'
import { SCALE_END, shareText, usersAt } from '../breaks/users'
import { useReducedMotion } from '../hooks/useReducedMotion'
import '../breaks/tower.css'

const ROOMS = { access, payments, data, secrets }
const TICKS = ['1', '10', '100', '1,000', '10,000', '100,000', '1,000,000']

/** One storey: what breaks in it, the button that tries, and its drawing in the shaft. */
function Level({ layer, first, reducedMotion }: { layer: Layer; first: boolean; reducedMotion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const room = useRef<ReturnType<typeof mount>>(null)
  const attempt = useRef(0)
  const [result, setResult] = useState('')
  const kind = layer.room

  useEffect(() => {
    if (!canvas.current) return
    const mounted = mount(canvas.current, ROOMS[kind]())
    room.current = mounted
    return () => {
      attempt.current += 1
      mounted.destroy()
    }
  }, [kind])

  const tryIt = async () => {
    const mine = ++attempt.current
    setResult('')
    // The attempt is worth nothing if the drawing is off the screen.
    const box = canvas.current?.getBoundingClientRect()
    if (box && (box.top < 60 || box.bottom > innerHeight)) {
      canvas.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' })
    }
    await room.current?.test()
    if (mine === attempt.current) setResult(layer.test.result)
  }

  return (
    <div className={first ? 'tower-grid level-first' : 'tower-grid'}>
      {first && (
        <div className="tower-intro">
          <h2 id="breaks-heading" className="font-display font-bold">
            {TITLE}
          </h2>
          <p>{INTRO}</p>
        </div>
      )}
      <div className="room-text">
        <article className="room-caption">
          <h3 className="font-display font-bold text-parchment">{layer.headline}</h3>
          <p className="text-muted">{layer.detail}</p>
          <p className="text-parchment/90">
            <strong className="text-gold">{layer.fix.headline}</strong> {layer.fix.detail}
          </p>
          <button type="button" className="btn-ghost" onClick={() => void tryIt()}>
            {layer.test.label}
          </button>
        </article>
      </div>
      <div className="shaft">
        <canvas ref={canvas} className={`room-${kind}`} role="img" aria-label={layer.view} />
        <p role="status" className={result ? 'room-result shown' : 'room-result'}>
          {result}
        </p>
      </div>
    </div>
  )
}

/** The bottom storey: a hall that fills as the number of users rises. */
function Crowd() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const total = useRef(1)
  const hall = useRef<ReturnType<typeof crowd>>(null)
  // Until someone takes hold of the scale, it follows the page down.
  const held = useRef(false)
  const [position, setPosition] = useState(0)
  const [figures, setFigures] = useState(1)
  const users = usersAt(position)
  const word = users === 1 ? 'user' : 'users'

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    hall.current = crowd(() => total.current)
    const mounted = mount(element, hall.current)
    const follow = () => {
      if (held.current) return
      const box = element.getBoundingClientRect()
      // Every room is lit by the time the hall sits in the middle of the screen.
      const from = innerHeight * 0.8
      const full = Math.max(76, (innerHeight - box.height) / 2 + 20)
      const share = Math.min(1, Math.max(0, (from - box.top) / (from - full)))
      setPosition(Math.round(share * SCALE_END))
    }
    addEventListener('scroll', follow, { passive: true })
    follow()
    return () => {
      removeEventListener('scroll', follow)
      mounted.destroy()
    }
  }, [])

  useEffect(() => {
    total.current = users
    // Counted after the total is in, since how many are drawn follows from it.
    setFigures(hall.current?.figures() ?? 1)
    wake()
  }, [users])

  const hold = () => {
    held.current = true
  }

  return (
    <div className="tower-grid level-last">
      <div className="room-text">
        <div className="room-caption room-count">
          <p className="room-users font-display text-parchment">
            {users.toLocaleString('en-US')} <span>{word}</span>
          </p>
          <p className="text-muted">{shareText(users, figures)}</p>
        </div>
      </div>
      <div className="shaft">
        <canvas ref={canvas} className="room-crowd" role="img" aria-label="Rooms over several floors. They light up and fill with people, one after another, as the number of users rises." />
        <div className="scale">
          <h2 className="font-display font-bold">{SCALE.title}</h2>
          <label className="sr-only" htmlFor="users">
            Number of users
          </label>
          <div className="ruler">
            <input
              id="users"
              type="range"
              min="0"
              max={SCALE_END}
              value={position}
              aria-valuetext={`${users.toLocaleString('en-US')} ${word}`}
              onPointerDown={hold}
              onChange={(event) => {
                hold()
                setPosition(Number(event.target.value))
              }}
            />
            <div className="ruler-bar" aria-hidden="true">
              {TICKS.slice(1).map((tick) => (
                <i key={tick} />
              ))}
            </div>
            <ol aria-hidden="true">
              {TICKS.map((tick) => (
                <li key={tick}>{tick}</li>
              ))}
            </ol>
          </div>
          <p className="scale-hint">{SCALE.hint}</p>
        </div>
      </div>
    </div>
  )
}

export function TryBreak() {
  const [paused, setPause] = useState(false)
  const reducedMotion = useReducedMotion()

  // The drawing's clock outlives this component, so it is not left paused behind it.
  useEffect(() => () => setPaused(false), [])

  return (
    <section id="breaks" aria-labelledby="breaks-heading" className="tower" style={EARTH as CSSProperties}>
      {!reducedMotion && (
        <button
          type="button"
          className="chip chip-button absolute right-4 top-20 z-10"
          aria-label={paused ? 'Play the drawing' : 'Pause the drawing'}
          onClick={() => {
            setPaused(!paused)
            setPause(!paused)
          }}
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      )}
      <div className="tower-earth" aria-hidden="true" />
      {LAYERS.map((layer, index) => (
        <Level key={layer.room} layer={layer} first={index === 0} reducedMotion={reducedMotion} />
      ))}
      <Crowd />
      <div className="tower-grid tower-piles" aria-hidden="true">
        <span />
        <div>
          {Array.from({ length: 7 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
