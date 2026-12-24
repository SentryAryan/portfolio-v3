/**
 * Hanuman Ji's flight for the Sanjeevani, scrubbed by scroll. `u` is viewport
 * heights scrolled inside the section. Two panels sit side by side: he flies
 * out along the line to the second, lifts the mountain and carries it back.
 * Positions are screen pixels, so the 3D actor and the 2D line agree.
 */
import { clamp, lerp, progress, smooth, type Point, type Span } from '../storm/timeline'

export const JOURNEY_UNITS = 4.4

export const STEP = {
  arrive: [0, 0.5],
  catch: [0.12, 0.52],
  wipe1: [0.55, 1.05],
  out: [1.3, 2.2],
  wipe2: [2.15, 2.6],
  rise: [2.2, 2.65],
  lift: [2.75, 3.12],
  back: [3.22, 4.0],
  leave: [4.05, 4.4],
} as const satisfies Record<string, Span>

/**
 * [u, pose]: the poses are numbered as they are built in blender/pose_hanuman.py.
 * Neighbouring keys differ by at most one, so he never passes through a pose.
 */
const POSE_KEYS: readonly (readonly [number, number])[] = [
  [0, 0], [0.22, 1], [0.52, 2], [1.2, 2], [1.55, 3], [1.95, 3], [2.25, 4], [2.55, 4],
  [2.76, 5], [2.93, 6], [3.15, 7], [3.24, 7], [3.52, 8], [3.82, 8], [4.04, 9], [4.4, 8],
]

export function bodyPose(u: number): number {
  const next = POSE_KEYS.findIndex(([at]) => at > u)
  if (next === 0) return POSE_KEYS[0][1]
  if (next === -1) return POSE_KEYS[POSE_KEYS.length - 1][1]
  const [fromAt, from] = POSE_KEYS[next - 1]
  const [toAt, to] = POSE_KEYS[next]
  return lerp(from, to, smooth((u - fromAt) / (toAt - fromAt)))
}

export interface JourneyPose {
  /** Which way he holds his body; a fraction blends two poses. */
  body: number
  /** 0 shows the first panel, 1 the second. */
  pan: number
  /** Centre of Hanuman Ji's hips, and pixels per model unit. */
  hero: Point
  unit: number
  /** Turn towards the direction of travel, and lean into it; radians. */
  yaw: number
  lean: number
  /** How far the Gada has travelled into his hand. */
  caught: number
  /** Where the mountain stands before it is lifted, and how far it has moved to his palm. */
  mountain: Point
  lifted: number
  wipes: [number, number]
}

const step = (u: number, span: Span) => smooth(progress(u, span))

/** The glowing path, in the coordinates of both panels laid side by side. */
export function lineY(x: number, width: number, height: number): number {
  const base = width < height ? 0.88 : 0.86
  return height * (base - 0.045 * Math.sin((x / width) * Math.PI * 2))
}

export function journeyPose(u: number, width: number, height: number): JourneyPose {
  const portrait = width < height
  const unit = height * (portrait ? 0.085 : 0.155)
  const arrive = step(u, STEP.arrive)
  const out = step(u, STEP.out)
  const back = step(u, STEP.back)
  const leave = step(u, STEP.leave)
  const pan = out - back

  const west = width * (portrait ? 0.24 : 0.15)
  const east = width * (portrait ? 0.56 : 0.73)
  // His screen position: out to the right, then home again with the mountain.
  const x = lerp(lerp(west, east, out), west + width * 0.07, back)
  const path = lineY(x + pan * width, width, height) - unit * 0.55

  const hero = {
    x: lerp(lerp(width * 0.34, x, arrive), width * 0.5, leave),
    y: lerp(lerp(-height * 0.3, path, arrive), -height * 0.55, leave),
  }

  // Flying bends him towards where he is going; hovering turns him to the viewer.
  const goingOut = Math.sin(progress(u, STEP.out) * Math.PI)
  const goingBack = Math.sin(progress(u, STEP.back) * Math.PI)
  const flightOut = Math.min(1, goingOut * 1.8)
  const flightBack = Math.min(1, goingBack * 1.8)

  return {
    body: bodyPose(u),
    pan,
    hero,
    unit,
    yaw: 0.3 + flightOut * 0.75 - flightBack * 1.25 - leave * 0.3,
    lean: -flightOut * 0.62 + flightBack * 0.5,
    caught: step(u, STEP.catch),
    mountain: {
      x: width * (1 + (portrait ? 0.78 : 0.87) - pan),
      y: lerp(height * 1.3, height * (portrait ? 0.8 : 0.78), step(u, STEP.rise)),
    },
    lifted: step(u, STEP.lift),
    wipes: [step(u, STEP.wipe1), step(u, STEP.wipe2)],
  }
}

/** Active while the section holds the screen and he has not yet left. */
export const onStage = (u: number): boolean => u >= 0 && u < JOURNEY_UNITS

export const sectionUnits = (top: number, height: number): number => clamp(-top / height, -1, JOURNEY_UNITS)
