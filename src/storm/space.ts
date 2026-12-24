/** The little 3D the glass needs: rotate a point, then project it on to the screen. */
import type { Point } from './timeline'

export interface Vec {
  x: number
  y: number
  z: number
}

/** Rows of a rotation matrix, applied about x, then y, then z. */
export type Matrix = readonly [number, number, number, number, number, number, number, number, number]

export function rotation(x: number, y: number, z: number): Matrix {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)]
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a]
}

export const turn = (m: Matrix, x: number, y: number, z: number): Vec => ({
  x: m[0] * x + m[1] * y + m[2] * z,
  y: m[3] * x + m[4] * y + m[5] * z,
  z: m[6] * x + m[7] * y + m[8] * z,
})

/**
 * Perspective for a viewer `focal` pixels in front of the pane, looking at
 * `eye`. Positive z is further away.
 */
export function project(point: Vec, eye: Point, focal: number): Point & { scale: number } {
  // Stops just short of the eye itself, where the size would run away.
  const scale = focal / Math.max(focal * 0.035, focal + point.z)
  return { x: eye.x + (point.x - eye.x) * scale, y: eye.y + (point.y - eye.y) * scale, scale }
}
