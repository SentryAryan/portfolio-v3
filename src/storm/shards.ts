/** Cracks spreading over the pane, then its pieces tumbling out in 3D. */
import { random, type Fracture, type Rect } from './fracture'
import { makeCanvas, type Palette } from './pane'
import { clamp, type Point } from './timeline'

export interface Shard {
  canvas: HTMLCanvasElement
  centre: Point
  /** Sprite origin relative to the centre, and its size. */
  dx: number
  dy: number
  w: number
  h: number
  vx: number
  vy: number
  depth: number
  gravity: number
  roll: number
  tumbleX: number
  tumbleY: number
}

export function buildShards(wall: HTMLCanvasElement, broken: Fracture, pane: Rect, impact: Point, reach: number, dpr: number): Shard[] {
  const next = random(53)
  return broken.shards.map((points) => {
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const [left, top] = [Math.floor(Math.min(...xs)) - 2, Math.floor(Math.min(...ys)) - 2]
    const [w, h] = [Math.ceil(Math.max(...xs)) + 2 - left, Math.ceil(Math.max(...ys)) + 2 - top]
    const { canvas, context } = makeCanvas(w, h, dpr)
    context.beginPath()
    points.forEach((p, i) => (i ? context.lineTo(p.x - left, p.y - top) : context.moveTo(p.x - left, p.y - top)))
    context.closePath()
    context.save()
    context.clip()
    context.drawImage(wall, -left, -top, wall.width / dpr, wall.height / dpr)
    // A sheen across the face reads as glass once the piece tumbles.
    const sheen = context.createLinearGradient(0, 0, w, h)
    sheen.addColorStop(0, 'rgba(246, 236, 221, 0.22)')
    sheen.addColorStop(0.5, 'rgba(246, 236, 221, 0.03)')
    sheen.addColorStop(1, 'rgba(255, 149, 0, 0.18)')
    context.fillStyle = sheen
    context.fillRect(0, 0, w, h)
    context.restore()
    context.strokeStyle = 'rgba(246, 236, 221, 0.6)'
    context.lineWidth = 1.2
    context.stroke()

    const centre = { x: xs.reduce((a, b) => a + b) / xs.length, y: ys.reduce((a, b) => a + b) / ys.length }
    const near = 1 - clamp(Math.hypot(centre.x - impact.x, centre.y - impact.y) / Math.hypot(pane.w, pane.h))
    const heading = Math.atan2(centre.y - impact.y, centre.x - impact.x) + (next() - 0.5) * 0.9
    const speed = (0.2 + near * 0.48) * reach * (0.6 + next() * 0.5)
    const spin = () => (0.4 + next() * 1.8) * (next() < 0.5 ? -1 : 1)
    return {
      canvas,
      centre,
      dx: left - centre.x,
      dy: top - centre.y,
      w,
      h,
      vx: Math.cos(heading) * speed,
      vy: Math.sin(heading) * speed,
      // Below 1 flies at the viewer, above 1 falls away.
      depth: next() < 0.55 ? 0.62 + next() * 0.25 : 1.4 + next() * 1.4,
      gravity: 60 + next() * 160,
      roll: (next() - 0.5) * 7,
      tumbleX: spin(),
      tumbleY: spin(),
    }
  })
}

/** Violent start, then drag. */
const burst = (t: number): number => (1 - Math.exp(-9 * t)) / (1 - Math.exp(-9))

export function drawShards(context: CanvasRenderingContext2D, shards: readonly Shard[], t: number, width: number, height: number): void {
  const moved = burst(t)
  const alpha = 1 - clamp((t - 0.5) / 0.45)
  if (alpha <= 0) return
  for (const shard of shards) {
    const z = 1 + (shard.depth - 1) * moved
    const x = shard.centre.x + shard.vx * moved
    const y = shard.centre.y + shard.vy * moved + shard.gravity * t * t
    context.save()
    context.globalAlpha = alpha
    context.translate(width / 2 + (x - width / 2) / z, height / 2 + (y - height / 2) / z)
    context.rotate(shard.roll * moved)
    context.scale(Math.cos(shard.tumbleY * moved * 1.6) / z || 0.01, Math.cos(shard.tumbleX * moved * 1.6) / z || 0.01)
    context.drawImage(shard.canvas, shard.dx, shard.dy, shard.w, shard.h)
    context.restore()
  }
}

/** Rays race outwards from the impact, arcs close in behind them. */
export function drawCracks(context: CanvasRenderingContext2D, broken: Fracture, pane: Rect, impact: Point, t: number, palette: Palette): void {
  context.save()
  context.beginPath()
  context.roundRect(pane.x, pane.y, pane.w, pane.h, 24)
  context.clip()
  context.strokeStyle = palette.parchment
  context.lineJoin = 'round'
  context.shadowColor = palette.ember
  context.shadowBlur = 8

  const grow = clamp(t * 1.5)
  context.lineWidth = 1.4
  context.beginPath()
  for (const ray of broken.rays) {
    const reached = grow * (ray.length - 1)
    context.moveTo(ray[0].x, ray[0].y)
    for (let i = 1; i < ray.length && i - 1 < reached; i++) {
      const part = Math.min(1, reached - (i - 1))
      context.lineTo(ray[i - 1].x + (ray[i].x - ray[i - 1].x) * part, ray[i - 1].y + (ray[i].y - ray[i - 1].y) * part)
    }
  }
  context.stroke()

  context.lineWidth = 0.9
  context.globalAlpha = clamp((t - 0.35) / 0.5)
  context.beginPath()
  for (const [a, b] of broken.arcs) {
    context.moveTo(a.x, a.y)
    context.lineTo(b.x, b.y)
  }
  context.stroke()

  context.globalAlpha = 1
  const core = context.createRadialGradient(impact.x, impact.y, 0, impact.x, impact.y, 60)
  core.addColorStop(0, 'rgba(255, 246, 236, 0.9)')
  core.addColorStop(1, 'rgba(255, 149, 0, 0)')
  context.fillStyle = core
  context.fillRect(impact.x - 60, impact.y - 60, 120, 120)
  context.restore()
}
