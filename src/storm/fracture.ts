/** Impact fracture of a rectangular pane: cracks to draw and shards to throw. */
import type { Point } from './timeline'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Fracture {
  /** Polylines from the impact outwards. */
  rays: Point[][]
  /** Broken arcs between neighbouring rays, mostly near the impact. */
  arcs: [Point, Point][]
  shards: Point[][]
}

const RADII = [0.035, 0.09, 0.17, 0.29, 0.45, 0.66, 1]
const MIN_SHARD_AREA = 24

/** Seeded so the same pane always breaks the same way. */
export function random(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function polygonArea(points: readonly Point[]): number {
  return Math.abs(
    points.reduce((sum, a, i) => {
      const b = points[(i + 1) % points.length]
      return sum + a.x * b.y - b.x * a.y
    }, 0) / 2,
  )
}

type Edge = { inside: (p: Point) => boolean; cut: (a: Point, b: Point) => Point }

function edges({ x, y, w, h }: Rect): Edge[] {
  const atX = (edge: number) => (a: Point, b: Point) => ({ x: edge, y: a.y + ((b.y - a.y) * (edge - a.x)) / (b.x - a.x) })
  const atY = (edge: number) => (a: Point, b: Point) => ({ x: a.x + ((b.x - a.x) * (edge - a.y)) / (b.y - a.y), y: edge })
  return [
    { inside: (p) => p.x >= x, cut: atX(x) },
    { inside: (p) => p.x <= x + w, cut: atX(x + w) },
    { inside: (p) => p.y >= y, cut: atY(y) },
    { inside: (p) => p.y <= y + h, cut: atY(y + h) },
  ]
}

/** Sutherland-Hodgman against the pane. */
export function clipToRect(polygon: readonly Point[], rect: Rect): Point[] {
  return edges(rect).reduce<Point[]>(
    (points, { inside, cut }) =>
      points.flatMap((current, i) => {
        const previous = points[(i + points.length - 1) % points.length]
        if (inside(current)) return inside(previous) ? [current] : [cut(previous, current), current]
        return inside(previous) ? [cut(previous, current)] : []
      }),
    [...polygon],
  )
}

export function fracture(pane: Rect, impact: Point, rayCount: number, seed = 31): Fracture {
  const next = random(seed)
  const reach =
    1.08 * Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => Math.hypot(pane.x + i * pane.w - impact.x, pane.y + j * pane.h - impact.y)))
  const start = next() * Math.PI * 2

  const grid = Array.from({ length: rayCount }, (_, i) => {
    const heading = start + ((i + (next() - 0.5) * 0.7) * Math.PI * 2) / rayCount
    return RADII.map((radius, k) => {
      const angle = heading + (next() - 0.5) * 0.16
      const length = radius * reach * (k === RADII.length - 1 ? 1 : 1 + (next() - 0.5) * 0.34)
      return { x: impact.x + Math.cos(angle) * length, y: impact.y + Math.sin(angle) * length }
    })
  })

  const cells = grid.flatMap((ray, i) => {
    const other = grid[(i + 1) % rayCount]
    const centre: Point[] = [impact, ray[0], other[0]]
    const bands = RADII.slice(1).flatMap((_, k): Point[][] => {
      if (k < 2) return [[ray[k], other[k], other[k + 1], ray[k + 1]]]
      // Outer cells get one more crack, so the big pieces are not too big.
      const at = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
      const near = at(ray[k], other[k], 0.3 + next() * 0.4)
      const far = at(ray[k + 1], other[k + 1], 0.3 + next() * 0.4)
      return [[ray[k], near, far, ray[k + 1]], [near, other[k], other[k + 1], far]]
    })
    return [centre, ...bands]
  })

  return {
    rays: grid.map((ray) => [impact, ...ray]),
    arcs: grid.flatMap((ray, i) =>
      ray.slice(0, -1).flatMap((point, k): [Point, Point][] =>
        next() < 0.8 ** (k * 2.5) * 0.7 ? [[point, grid[(i + 1) % rayCount][k]]] : [],
      ),
    ),
    shards: cells.map((cell) => clipToRect(cell, pane)).filter((shard) => shard.length >= 3 && polygonArea(shard) >= MIN_SHARD_AREA),
  }
}
