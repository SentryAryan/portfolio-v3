/**
 * The hero's battle: two Gadas charged against each other, scrubbed by scroll.
 * `p` runs 0 to 1 over `WAR_SCROLL` viewport heights. Everything is in screen
 * pixels so the 3D rig and the 2D energy canvas agree.
 */
import { clamp, easeOut, lerp, smooth, type Point, type Span } from '../storm/timeline'

export const WAR_SCROLL = 1.4

export const WAR = {
  textOut: [0, 0.1],
  energy: [0.05, 0.74],
  windUp: [0.48, 0.66],
  strike: [0.66, 0.78],
  /** The crossed Gadas bounce and ring before the light takes them. */
  recoil: [0.78, 0.93],
  flash: [0.82, 0.95],
  shock: [0.81, 0.95],
  white: [0.93, 0.965],
} as const satisfies Record<string, Span>

/** The white covers the page from here, so the Gadas can be swapped out unseen. */
export const SWAP_AT = 0.97
/** The white lets go. */
export const RELEASE_AT = 0.99
/** Where the shafts cross. */
export const CONTACT_AT = WAR.strike[1]

/** Head centre to Gada centre, in model units. */
export const HEAD_OFFSET = 1.35
/** Lean of each Gada from upright when crossed. */
export const CROSS_ANGLE = 0.8
/** Where the other shaft crosses, in model units from the Gada's centre; negative is below the head. */
export const CROSS_AT = -0.9
export const MODEL_HEIGHT = 5.8

export interface Warrior {
  /** Centre of the head, pixels. */
  head: Point
  /** Radians; 0 is head up, positive leans the head left. */
  roll: number
  /** Pixels per model unit. */
  unit: number
}

export const meetingPoint = (width: number, height: number): Point => ({ x: width / 2, y: height * 0.56 })

const part = (p: number, [start, end]: Span): number => clamp((p - start) / (end - start))

/** Unit vector from a Gada's centre to its head, in screen coordinates (y down). */
export const headDirection = (roll: number): Point => ({ x: -Math.sin(roll), y: -Math.cos(roll) })

/**
 * One Gada swings up from the lower left, the other down from the upper right,
 * and they lock in an X with the shafts crossing at the meeting point.
 */
function warrior(p: number, time: number, width: number, height: number, side: 0 | 1): Warrior {
  const portrait = width < height
  const sign = side === 0 ? 1 : -1
  const unit = ((portrait ? 0.4 : 0.64) * height) / MODEL_HEIGHT
  const meet = meetingPoint(width, height)
  const rest = portrait ? { x: 0.2, y: 0.87 } : { x: 0.17, y: 0.69 }

  const advance = smooth(part(p, WAR.energy)) * 0.22
  const windUp = easeOut(part(p, WAR.windUp))
  const strike = part(p, WAR.strike) ** 3
  const idle = 1 - strike
  const ringing = part(p, WAR.recoil)
  const bounce = Math.abs(Math.sin(ringing * Math.PI * 3)) * (1 - ringing) ** 2
  const tremor = ringing > 0 ? Math.sin(time * 55 + side * Math.PI) * (1 - ringing) ** 2 * 0.03 : 0

  // At rest the lower-left head aims up and right, and its rival mirrors it through the centre.
  const restRoll = -0.85 + (side === 1 ? Math.PI : 0)
  const wound = restRoll + windUp * (side === 0 ? 1.6 : 0.3) + Math.sin(time * 0.9 + side * 2) * 0.05 * idle
  const roll = lerp(wound, -sign * CROSS_ANGLE, strike) + bounce * 0.2 + tremor

  const restHead = { x: width * (side === 0 ? rest.x : 1 - rest.x), y: height * (side === 0 ? rest.y : 1 - rest.y) }
  const restDirection = headDirection(restRoll)
  const start = { x: restHead.x - restDirection.x * HEAD_OFFSET * unit, y: restHead.y - restDirection.y * HEAD_OFFSET * unit }
  const direction = headDirection(roll)
  const locked = { x: meet.x - direction.x * CROSS_AT * unit, y: meet.y - direction.y * CROSS_AT * unit }
  const charged = {
    x: lerp(start.x, locked.x, advance) - sign * windUp * width * 0.05,
    y: lerp(start.y, locked.y, advance) + sign * windUp * height * 0.05 + Math.sin(time * 1.1 + side * 3) * 6 * idle,
  }
  // The recoil throws each Gada back the way it came.
  const centre = {
    x: lerp(charged.x, locked.x, strike) - sign * bounce * unit * 0.4,
    y: lerp(charged.y, locked.y, strike) + sign * bounce * unit * 0.3,
  }

  return { head: { x: centre.x + direction.x * HEAD_OFFSET * unit, y: centre.y + direction.y * HEAD_OFFSET * unit }, roll, unit }
}

export const warriors = (p: number, time: number, width: number, height: number): [Warrior, Warrior] => [
  warrior(p, time, width, height, 0),
  warrior(p, time, width, height, 1),
]
