/**
 * The visitor's own turning of the manuscript card, on top of the turn that
 * scroll gives it: by button, or by taking hold of it. Times are milliseconds
 * from requestAnimationFrame or performance.now().
 */
import { clamp, easeOut, lerp } from './timeline'

/** One pressed half turn, in seconds. */
const HALF_TURN = 1.35
const QUICK = 0.45
/** How far ahead a flung card is carried, in seconds of its own speed. */
const FLING = 0.18

interface Move {
  from: number
  to: number
  start: number
  seconds: number
  ease: (t: number) => number
}

const linear = (t: number): number => t

/** 0 face-on, 1 edge-on, for an angle in degrees. */
export const edgeOn = (angle: number): number => Math.sin((angle * Math.PI) / 180) ** 2

export const flipLabel = (flipped: boolean): string => (flipped ? 'See the Production build' : 'See the AI slop build')

export function createFlip() {
  let resting = 0
  let move: Move | null = null
  let held = false

  const turn = (now: number): number => {
    if (!move) return resting
    const t = clamp((now - move.start) / 1000 / move.seconds)
    if (t >= 1) {
      resting = move.to
      move = null
      return resting
    }
    return lerp(move.from, move.to, move.ease(t))
  }

  const goTo = (to: number, now: number, seconds: number, ease: Move['ease']) => {
    move = { from: turn(now), to: to || 0, start: now, seconds, ease }
    resting = to || 0
  }

  const flipped = (): boolean => Math.abs(Math.round((move ? move.to : resting) / 180)) % 2 === 1

  return {
    turn,
    flipped,
    held: (): boolean => held,
    /** The turn it is heading for, or resting at. */
    target: (): number => (move ? move.to : resting),
    toggle(now: number): void {
      // Forward to the other side, then back the way it came.
      const to = flipped() ? (Math.round(turn(now) / 360) * 360) : Math.round(turn(now) / 360) * 360 - 180
      goTo(to, now, HALF_TURN, linear)
    },
    grab(now: number): void {
      resting = turn(now)
      move = null
      held = true
    },
    /** `dx` is the sideways travel of the hand; a card's width of it is a half turn. */
    drag(dx: number, width: number): void {
      if (held) resting += (dx / width) * 180
    },
    /** `speed` is in degrees per millisecond at the moment of letting go. */
    release(speed: number, now: number): void {
      if (!held) return
      held = false
      const to = Math.round((resting + speed * FLING * 1000) / 180) * 180
      const seconds = clamp((Math.abs(to - resting) / 180) * HALF_TURN, QUICK, HALF_TURN)
      goTo(to, now, seconds, easeOut)
    },
    /** Forgets every turn at once. Only for when the card is out of sight. */
    reset(): void {
      held = false
      move = null
      resting = 0
    },
  }
}

export type Flip = ReturnType<typeof createFlip>
