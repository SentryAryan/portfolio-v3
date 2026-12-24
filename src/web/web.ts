/** A drifting web of fine lines, with राम or ॐ at a few of its joints. */
import { random } from '../storm/fracture'
import type { Point } from '../storm/timeline'
import { drawGlyph, type Glyph } from './glyphs'

export interface Web {
  nodes: { x: number; y: number; phase: number; drift: number }[]
  links: [number, number][]
  /** The joints that carry a symbol. */
  marked: number[]
}

/** One point somewhere in each cell of a grid, so the web covers the screen without holes or clumps. */
export function scatter(width: number, height: number, count: number, next: () => number): Point[] {
  const columns = Math.max(1, Math.round(Math.sqrt((count * width) / height)))
  const rows = Math.ceil(count / columns)
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns)
    // A short last row is stretched across the full width.
    const inRow = Math.min(columns, count - row * columns)
    return {
      x: ((i - row * columns + 0.1 + next() * 0.8) * width) / inRow,
      y: ((row + 0.1 + next() * 0.8) * height) / rows,
    }
  })
}

/** Up to `count` point indices, chosen at random, no two closer than `gap`. */
export function spaced(points: readonly Point[], count: number, gap: number, next: () => number): number[] {
  const order = points.map((_, i) => ({ i, at: next() })).sort((a, b) => a.at - b.at)
  const picked: number[] = []
  for (const { i } of order) {
    if (picked.length === count) break
    if (picked.every((j) => Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) >= gap)) picked.push(i)
  }
  return picked
}

export function buildWeb(width: number, height: number, count: number, symbols: number, seed: number): Web {
  const next = random(seed)
  const points = scatter(width, height, count, next)
  const nodes = points.map((point) => ({ ...point, phase: next() * 6.28, drift: 8 + next() * 16 }))
  // Far enough to join neighbouring cells, near enough that the lines stay fine.
  const spacing = Math.sqrt((width * height) / count)
  const links: [number, number][] = []
  nodes.forEach((a, i) => {
    for (let j = i + 1; j < nodes.length; j++) if (Math.hypot(a.x - nodes[j].x, a.y - nodes[j].y) < spacing * 1.55) links.push([i, j])
  })
  const marked = spaced(points, symbols, Math.sqrt((width * height) / symbols) * 0.6, next)
  return { nodes, links, marked }
}

export interface WebStyle {
  line: string
  lineAlpha: number
  glyphs: Glyph[]
  glyphAlpha: number
}

export function drawWeb(context: CanvasRenderingContext2D, web: Web, time: number, { line, lineAlpha, glyphs, glyphAlpha }: WebStyle): void {
  const points = web.nodes.map((n) => ({ x: n.x + Math.cos(time * 0.3 + n.phase) * n.drift, y: n.y + Math.sin(time * 0.24 + n.phase) * n.drift }))
  context.strokeStyle = line
  context.lineWidth = 0.6
  context.globalAlpha = lineAlpha
  context.beginPath()
  for (const [i, j] of web.links) {
    context.moveTo(points[i].x, points[i].y)
    context.lineTo(points[j].x, points[j].y)
  }
  context.stroke()
  context.globalAlpha = glyphAlpha
  web.marked.forEach((node, i) => drawGlyph(context, glyphs, i, points[node].x, points[node].y))
}
