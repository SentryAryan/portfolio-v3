/**
 * The shatter scene's scroll choreography. `u` is viewport heights scrolled
 * inside the section: storm, crack, shatter, headline, then the turning card.
 */

export type Span = readonly [number, number]

export const PHASE = {
  storm: [0, 0.55],
  crack: [0.55, 0.72],
  shatter: [0.72, 1.32],
  neural: [0.74, 1.14],
  title: [1.08, 1.2],
  netOff: [1.12, 1.3],
  sub: [1.34, 1.44],
  move: [1.56, 2.06],
  card: [1.58, 1.88],
} as const satisfies Record<string, Span>

export const TOTAL_UNITS = 4.3
/** The last splinters hang in the air until the card is on its way. */
export const CHIPS_OFF: Span = [1.45, 1.74]

/** [units after the card appears, slab angle]. 180 and 540 show production, 360 the demo. */
const CARD_KEYS: readonly (readonly [number, number])[] = [
  [0, 214], [0.3, 226], [0.78, 335], [1.62, 388], [2.1, 515], [2.7, 540],
]

/**
 * The slope at each key, chosen so the turn never stops or backs up between
 * them: the harmonic mean of the slopes either side, at rest on the last.
 */
const CARD_SLOPES: readonly number[] = (() => {
  const rise = CARD_KEYS.slice(1).map(([at, angle], i) => (angle - CARD_KEYS[i][1]) / (at - CARD_KEYS[i][0]))
  return [rise[0], ...rise.slice(1).map((next, i) => 2 / (1 / rise[i] + 1 / next)), 0]
})()

export const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value))
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
export const progress = (u: number, [start, end]: Span): number => clamp((u - start) / (end - start))
export const smooth = (t: number): number => t * t * (3 - 2 * t)
export const easeOut = (t: number): number => 1 - (1 - t) ** 3

export function cardAngle(u: number): number {
  const t = u - PHASE.card[0]
  const next = CARD_KEYS.findIndex(([at]) => at > t)
  if (next === 0) return CARD_KEYS[0][1]
  if (next === -1) return CARD_KEYS[CARD_KEYS.length - 1][1]
  const [fromAt, from] = CARD_KEYS[next - 1]
  const [toAt, to] = CARD_KEYS[next]
  const span = toAt - fromAt
  const s = (t - fromAt) / span
  return (
    (2 * s ** 3 - 3 * s ** 2 + 1) * from +
    (s ** 3 - 2 * s ** 2 + s) * span * CARD_SLOPES[next - 1] +
    (-2 * s ** 3 + 3 * s ** 2) * to +
    (s ** 3 - s ** 2) * span * CARD_SLOPES[next]
  )
}

export const unreadCount = (storm: number): number => 3 + Math.floor(clamp(storm) ** 1.4 * 97)

export interface StrikePose {
  /** How far the Gada has left its scroll pose for the strike, 0 to 1. */
  weight: number
  /** Where the head is, as fractions of the viewport. */
  headX: number
  headY: number
  /** Roll in radians; positive swings the head to the left. */
  tilt: number
}

export interface Point {
  x: number
  y: number
}

/** Wind up, hit at the first crack, lean in until the glass bursts, follow through. */
export function strikePose(u: number, impact: Point, portrait = false): StrikePose {
  const windUp = smooth(progress(u, [0.3, 0.45]))
  const swing = progress(u, [0.45, PHASE.crack[0]]) ** 3
  const through = easeOut(progress(u, [PHASE.shatter[0], 0.96]))

  // On tall screens it waits lying across the top, clear of the headline.
  const rest = portrait ? { x: 0.82, y: 0.13, tilt: -1.4 } : { x: 0.9, y: 0.32, tilt: -0.3 }
  const back = portrait ? { x: 0.88, y: 0.11, tilt: -1.7 } : { x: 0.93, y: 0.27, tilt: -0.85 }
  const x = lerp(lerp(rest.x, back.x, windUp), impact.x, swing)
  const y = lerp(lerp(rest.y, back.y, windUp), impact.y, swing)
  const tilt = lerp(lerp(rest.tilt, back.tilt, windUp), 1.05, swing)

  return {
    weight: smooth(progress(u, [0, 0.12])) * (1 - smooth(progress(u, [0.95, 1.35]))),
    headX: lerp(x, impact.x - 0.07, through),
    headY: lerp(y, impact.y + 0.1, through),
    tilt: lerp(tilt, 1.45, through),
  }
}
