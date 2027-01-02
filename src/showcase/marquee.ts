/** The gallery's motion: drifting by itself, and giving way to the visitor's hand. */

/** Pixels a second the row drifts on its own. */
export const DRIFT = 55
/** Seconds of stillness after a touch before the drift starts again. */
export const RESUME_AFTER = 1.2
/** Below this speed a flung row counts as at rest. */
const SETTLED = 30
/** How quickly the speed closes on what it is heading for, in seconds. */
const EASE = 0.35

/** The fastest a flung row may leave the hand, so a jerk cannot spin it for seconds. */
const MAX_FLING = 2200

export const fling = (speed: number): number => Math.max(-MAX_FLING, Math.min(MAX_FLING, speed))

export interface Marquee {
  /** How far the row has moved, within one copy of it. */
  x: number
  speed: number
  /** Seconds the row has been at rest since the visitor last moved it. */
  idle: number
}

export const START: Marquee = { x: 0, speed: DRIFT, idle: RESUME_AFTER }

/** Keeps a position inside one copy of the row, so the two copies read as endless. */
export const wrap = (x: number, loop: number): number => (loop > 0 ? ((x % loop) + loop) % loop : 0)

/**
 * Where a house stands across the screen, -1 at the left edge to 1 at the right:
 * how much of its side wall is seen from the middle.
 */
export const depth = (centre: number, screen: number): number =>
  screen > 0 ? Math.max(-1, Math.min(1, (centre * 2) / screen - 1)) : 0

/**
 * One frame. `held` is a hand on the row; `paused` is anything else that wants it
 * still, such as keyboard focus or an open card.
 */
export function glide(state: Marquee, dt: number, loop: number, held: boolean, paused: boolean): Marquee {
  if (held) return { ...state, idle: 0 }
  if (paused) return { ...state, speed: 0, idle: 0 }
  const idle = Math.abs(state.speed) < SETTLED || state.idle >= RESUME_AFTER ? state.idle + dt : 0
  const heading = idle >= RESUME_AFTER ? DRIFT : 0
  const speed = state.speed + (heading - state.speed) * (1 - Math.exp(-dt / EASE))
  return { x: wrap(state.x + speed * dt, loop), speed, idle }
}
