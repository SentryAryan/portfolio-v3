/** Camera + Gada choreography as pure data and math (no DOM, no three.js). */

export type SectionId = 'hero' | 'showcase' | 'storm' | 'breaks' | 'about' | 'experience' | 'projects' | 'stack' | 'process' | 'faq' | 'contact'

export interface Pose {
  /** Horizontal framing offset as a fraction of viewport width (+ = right). Ignored on portrait screens. */
  screenX: number
  /** Camera orbit angle around the Gada, radians. */
  azimuth: number
  /** Camera height. */
  height: number
  /** Camera distance from the Gada. */
  distance: number
  tiltX: number
  tiltZ: number
  /** Canvas opacity on portrait screens, where text sits on top of the model. */
  presence: number
  /** Rim light temperature: 0 is the preset's cool tone, 1 its hottest. */
  warmth: number
}

export interface Keyframe {
  section: SectionId
  /** `top`: section top reaches viewport top. `end`: section bottom reaches viewport bottom. */
  edge: 'top' | 'end'
  pose: Pose
}

export interface Stop {
  at: number
  pose: Pose
}

export interface SectionBox {
  top: number
  height: number
}

const TURN = Math.PI * 2

export const KEYFRAMES: readonly Keyframe[] = [
  {
    section: 'hero',
    edge: 'top',
    pose: { screenX: 0.23, azimuth: 0, height: 0.4, distance: 11.5, tiltX: 0, tiltZ: -0.1, presence: 1, warmth: 0.8 },
  },
  // The Gada steps out of frame while the work is on show.
  {
    section: 'showcase',
    edge: 'top',
    pose: { screenX: 0.75, azimuth: 0, height: 0.2, distance: 13, tiltX: 0, tiltZ: -0.2, presence: 0, warmth: 0.9 },
  },
  {
    section: 'showcase',
    edge: 'end',
    pose: { screenX: 0.75, azimuth: 0, height: 0.1, distance: 13, tiltX: 0, tiltZ: -0.3, presence: 0, warmth: 1 },
  },
  {
    section: 'storm',
    edge: 'top',
    pose: { screenX: 0.34, azimuth: 0, height: 0, distance: 13, tiltX: 0, tiltZ: -0.3, presence: 1, warmth: 1 },
  },
  {
    section: 'storm',
    edge: 'end',
    pose: { screenX: 0.37, azimuth: 0, height: 0.2, distance: 15, tiltX: 0, tiltZ: 0.18, presence: 0.2, warmth: 0.7 },
  },
  // And again while the rooms are being tried.
  {
    section: 'breaks',
    edge: 'top',
    pose: { screenX: 0.75, azimuth: -0.2, height: -0.2, distance: 13, tiltX: 0, tiltZ: -0.2, presence: 0, warmth: 0.45 },
  },
  {
    section: 'about',
    edge: 'top',
    pose: { screenX: -0.28, azimuth: -0.6, height: -0.8, distance: 10, tiltX: 0.22, tiltZ: -0.72, presence: 0.22, warmth: 0.3 },
  },
  // Out of the way of the statement and the layers, which span the width.
  {
    section: 'experience',
    edge: 'top',
    pose: { screenX: 0.75, azimuth: -0.2, height: 0.6, distance: 13, tiltX: 0, tiltZ: -0.2, presence: 0, warmth: 0.4 },
  },
  {
    section: 'experience',
    edge: 'end',
    pose: { screenX: 0.75, azimuth: 0.1, height: 1.2, distance: 13, tiltX: 0, tiltZ: 0.1, presence: 0, warmth: 0.5 },
  },
  {
    section: 'projects',
    edge: 'top',
    pose: { screenX: 0.25, azimuth: 0.35, height: 2.4, distance: 12.5, tiltX: 0, tiltZ: 0.22, presence: 0.28, warmth: 0.6 },
  },
  {
    section: 'projects',
    edge: 'end',
    pose: { screenX: 0.25, azimuth: TURN * 0.85, height: -1.2, distance: 12, tiltX: 0, tiltZ: -0.18, presence: 0.28, warmth: 1 },
  },
  {
    section: 'stack',
    edge: 'top',
    pose: { screenX: -0.3, azimuth: TURN, height: 1.8, distance: 12.5, tiltX: -0.1, tiltZ: 0.5, presence: 0.25, warmth: 0.05 },
  },
  // Clear of the cards, which fill the width.
  {
    section: 'process',
    edge: 'top',
    pose: { screenX: 0.75, azimuth: TURN, height: 0.8, distance: 13, tiltX: 0, tiltZ: 0.3, presence: 0, warmth: 0.15 },
  },
  {
    section: 'faq',
    edge: 'end',
    pose: { screenX: 0.75, azimuth: TURN, height: -0.6, distance: 13, tiltX: 0, tiltZ: 0.1, presence: 0, warmth: 0.85 },
  },
  {
    section: 'contact',
    edge: 'top',
    pose: { screenX: 0.27, azimuth: TURN, height: -1.1, distance: 11, tiltX: 0, tiltZ: 0, presence: 0.35, warmth: 0.95 },
  },
]

export function resolveStops(
  sections: Partial<Record<SectionId, SectionBox>>,
  viewportHeight: number,
  maxScroll: number,
): Stop[] {
  const stops = KEYFRAMES.flatMap(({ section, edge, pose }) => {
    const box = sections[section]
    if (!box) return []
    const raw = edge === 'top' ? box.top : box.top + box.height - viewportHeight
    return [{ at: Math.max(0, Math.min(raw, maxScroll)), pose }]
  })
  // A section shorter than the viewport would put its `end` before its `top`.
  return stops.sort((a, b) => a.at - b.at)
}

const smoothstep = (t: number): number => t * t * (3 - 2 * t)

function mixPose(a: Pose, b: Pose, t: number): Pose {
  const mix = (from: number, to: number) => from + (to - from) * t
  return {
    screenX: mix(a.screenX, b.screenX),
    azimuth: mix(a.azimuth, b.azimuth),
    height: mix(a.height, b.height),
    distance: mix(a.distance, b.distance),
    tiltX: mix(a.tiltX, b.tiltX),
    tiltZ: mix(a.tiltZ, b.tiltZ),
    presence: mix(a.presence, b.presence),
    warmth: mix(a.warmth, b.warmth),
  }
}

export function samplePose(stops: readonly Stop[], scroll: number): Pose {
  if (stops.length === 0) return KEYFRAMES[0].pose
  const next = stops.findIndex((stop) => stop.at > scroll)
  if (next === 0) return stops[0].pose
  if (next === -1) return stops[stops.length - 1].pose
  const from = stops[next - 1]
  const to = stops[next]
  return mixPose(from.pose, to.pose, smoothstep((scroll - from.at) / (to.at - from.at)))
}
