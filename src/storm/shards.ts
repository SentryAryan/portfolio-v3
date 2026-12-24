/** Cracks spreading over the pane, then its pieces tumbling out in 3D. */
import { random, type Fracture, type Rect } from './fracture'
import { makeCanvas, type Palette } from './pane'
import { project, rotation, turn, type Matrix, type Vec } from './space'
import { clamp, lerp, smooth, type Point } from './timeline'

/** A face out of focus, with the margin its blur spread into. */
interface Blur {
  canvas: HTMLCanvasElement
  pad: number
}

export interface Shard {
  /** The piece of the pane it carries, or null for a splinter of bare glass. */
  face: HTMLCanvasElement | null
  /** Soft and creamy copies, made the first time it passes close to the eye. */
  soft: (() => Blur) | null
  creamy: (() => Blur) | null
  centre: Point
  /** Outline relative to the centre. */
  outline: Point[]
  /** Face origin relative to the centre, and its size. */
  dx: number
  dy: number
  w: number
  h: number
  velocity: Vec
  gravity: number
  spin: Vec
  /** For the few pieces that fly straight past the viewer's head. */
  eye: { miss: Point; arrive: number } | null
}

/** A splinter that stays hanging in the air around the edge of the view. */
export interface Chip {
  from: Point
  /** Where it comes to rest on screen, and how large that makes it. */
  to: Point
  scale: number
  outline: Point[]
  turn: number
  spin: number
}

/** How far in front of the pane the viewer stands, in pixels. */
const FOCAL = 900
const THICKNESS = 9
const SPLINTERS = 90
const CHIPS = 70
/** Share of the pieces that come out towards the viewer. */
const TOWARDS = 0.68
/** The biggest pieces near the blow are thrown past the viewer's head. */
const EYE_PIECES = { wide: 5, tall: 3 }
const EYE_REACH = 0.42
const LIGHT: Vec = { x: -0.45, y: -0.6, z: -0.66 }

function paintFace(wall: HTMLCanvasElement, outline: Point[], left: number, top: number, w: number, h: number, dpr: number) {
  const { canvas, context } = makeCanvas(w, h, dpr)
  context.beginPath()
  outline.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)))
  context.closePath()
  context.save()
  context.clip()
  context.drawImage(wall, -left, -top, wall.width / dpr, wall.height / dpr)
  // Frost and a sheen, so the piece reads as glass even where the pane was dark.
  const sheen = context.createLinearGradient(0, 0, w, h)
  sheen.addColorStop(0, 'rgba(246, 236, 221, 0.34)')
  sheen.addColorStop(0.5, 'rgba(246, 236, 221, 0.08)')
  sheen.addColorStop(1, 'rgba(255, 149, 0, 0.26)')
  context.fillStyle = sheen
  context.fillRect(0, 0, w, h)
  context.restore()
  context.strokeStyle = 'rgba(255, 246, 236, 0.85)'
  context.lineWidth = 1.6
  context.stroke()
  return canvas
}

/** Runs `make` once, on first use: most pieces never come close enough to need their blur. */
function once<T>(make: () => T): () => T {
  let made: T | undefined
  return () => (made ??= make())
}

/** A blurred copy, made once: a filter on every frame would cost far too much. */
function blurred(face: HTMLCanvasElement, width: number, radius: number): Blur {
  const margin = radius * 2
  const { canvas, context } = makeCanvas(face.width / 2 + margin * 2, face.height / 2 + margin * 2, 1)
  context.filter = `blur(${radius}px)`
  context.drawImage(face, margin, margin, face.width / 2, face.height / 2)
  return { canvas, pad: (margin * width * 2) / face.width }
}

export function buildShards(wall: HTMLCanvasElement, broken: Fracture, pane: Rect, impact: Point, reach: number, dpr: number): Shard[] {
  const next = random(53)
  const spread = (size: number) => (next() - 0.5) * 2 * size
  const distance = (p: Point) => Math.hypot(p.x - impact.x, p.y - impact.y) / Math.hypot(pane.w, pane.h)
  const screen = { x: wall.width / dpr, y: wall.height / dpr }

  const throwFrom = (centre: Point, speedUp: number) => {
    const near = 1 - clamp(distance(centre))
    const heading = Math.atan2(centre.y - impact.y, centre.x - impact.x) + spread(0.45)
    const speed = (0.18 + near * 0.42) * reach * (0.6 + next() * 0.5) * speedUp
    // Positive is away. Most come out to between 1.2 and 2.4 times their size.
    const depth = next() < TOWARDS ? -FOCAL * (0.16 + next() * 0.42) : FOCAL * (0.4 + next() * 1.4)
    return {
      velocity: { x: Math.cos(heading) * speed, y: Math.sin(heading) * speed, z: depth },
      gravity: 60 + next() * 180,
      spin: { x: spread(5), y: spread(5), z: spread(3.5) },
    }
  }

  const boxes = broken.shards.map((points) => {
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const [left, top] = [Math.floor(Math.min(...xs)) - 2, Math.floor(Math.min(...ys)) - 2]
    const [w, h] = [Math.ceil(Math.max(...xs)) + 2 - left, Math.ceil(Math.max(...ys)) + 2 - top]
    const centre = { x: xs.reduce((a, b) => a + b) / xs.length, y: ys.reduce((a, b) => a + b) / ys.length }
    return { points, left, top, w, h, centre }
  })
  const eyes = boxes
    .filter((box) => distance(box.centre) < EYE_REACH)
    .sort((a, b) => b.w * b.h - a.w * a.h)
    .slice(0, screen.x > screen.y ? EYE_PIECES.wide : EYE_PIECES.tall)

  const pieces = boxes.map((box): Shard => {
    const { points, left, top, w, h, centre } = box
    const order = eyes.indexOf(box)
    const atEye = order >= 0
    // Painted finer if it is going to fill the view.
    const sharp = atEye ? dpr * 2.5 : dpr
    const face = paintFace(wall, points.map((p) => ({ x: p.x - left, y: p.y - top })), left, top, w, h, sharp)
    const flight = throwFrom(centre, 1)
    let eye: Shard['eye'] = null
    if (atEye) {
      // Past the side it starts on, and alternately high and low.
      const side = Math.sign(centre.x - screen.x / 2) || (order % 2 ? 1 : -1)
      eye = { miss: { x: side * screen.x * 0.085, y: (order % 2 ? -1 : 1) * screen.y * 0.08 }, arrive: 0.36 + order * 0.09 }
      flight.spin = { x: spread(1.6), y: spread(1.6), z: Math.sign(spread(1)) * (2 + next() * 2) }
    }
    const soft = once(() => blurred(face, w, 3 * dpr))
    const creamy = once(() => blurred(face, w, 10 * dpr))
    // The pieces that will pass the eye are blurred now, not in the frame they do.
    if (atEye) {
      soft()
      creamy()
    }
    return {
      face,
      soft,
      creamy,
      centre,
      outline: points.map((p) => ({ x: p.x - centre.x, y: p.y - centre.y })),
      dx: left - centre.x,
      dy: top - centre.y,
      w,
      h,
      ...flight,
      eye,
    }
  })

  const splinters = Array.from({ length: SPLINTERS }, (): Shard => {
    const centre = { x: impact.x + spread(pane.w * 0.28), y: impact.y + spread(pane.h * 0.28) }
    const outline = splinter(next, 3 + next() * 11)
    return { face: null, soft: null, creamy: null, centre, outline, dx: 0, dy: 0, w: 0, h: 0, eye: null, ...throwFrom(centre, 1.45) }
  })

  return [...pieces, ...splinters]
}

function splinter(next: () => number, size: number): Point[] {
  return [0, 2.1, 4.2].map((angle) => ({ x: Math.cos(angle) * size * (0.5 + next()), y: Math.sin(angle) * size * (0.5 + next()) }))
}

export function buildChips(width: number, height: number, impact: Point): Chip[] {
  const next = random(97)
  return Array.from({ length: CHIPS }, (): Chip => {
    // Outside a central ellipse, so nothing hangs over the headline.
    const angle = next() * Math.PI * 2
    return {
      from: { x: impact.x + (next() - 0.5) * width * 0.2, y: impact.y + (next() - 0.5) * height * 0.2 },
      to: { x: width / 2 + Math.cos(angle) * width * (0.3 + next() * 0.24), y: height / 2 + Math.sin(angle) * height * (0.32 + next() * 0.2) },
      scale: 0.5 + next() * 1.1,
      outline: splinter(next, 3 + next() * 7),
      turn: next() * 6.28,
      spin: (next() - 0.5) * 3,
    }
  })
}

/** Violent start, then drag. */
const burst = (t: number): number => (1 - Math.exp(-9 * t)) / (1 - Math.exp(-9))

interface Posed {
  shard: Shard
  at: Vec
  matrix: Matrix
  alpha: number
}

function trace(context: CanvasRenderingContext2D, points: readonly Point[]): void {
  points.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)))
  context.closePath()
}

function drawPiece(context: CanvasRenderingContext2D, { shard, at, matrix, alpha }: Posed, eye: Point): void {
  const place = (x: number, y: number, depth: number) => {
    const p = turn(matrix, x, y, depth)
    return project({ x: at.x + p.x, y: at.y + p.y, z: at.z + p.z }, eye, FOCAL)
  }
  const front = shard.outline.map((p) => place(p.x, p.y, 0))
  const back = shard.outline.map((p) => place(p.x, p.y, THICKNESS))
  // How squarely the face catches the light, whichever side is showing.
  const normal = turn(matrix, 0, 0, -1)
  const glint = Math.abs(normal.x * LIGHT.x + normal.y * LIGHT.y + normal.z * LIGHT.z) ** 10
  const centre = project(at, eye, FOCAL)
  // Out of focus in front of the lens: 0 crisp, 1 creamy.
  const haze = shard.eye ? clamp((centre.scale - 1.8) / 2.4) : 0

  // The cut edges, which give each piece its thickness.
  context.globalAlpha = alpha * 0.5 * (1 - haze)
  context.fillStyle = '#ffd9a8'
  context.beginPath()
  front.forEach((a, i) => {
    const j = (i + 1) % front.length
    trace(context, [a, front[j], back[j], back[i]])
  })
  context.fill()

  if (!shard.face) {
    context.globalAlpha = alpha * (0.3 + glint * 0.7)
    context.fillStyle = '#fff6ec'
    context.beginPath()
    trace(context, front)
    context.fill()
    return
  }

  // The face, carried by where three corners of its rectangle now fall.
  const origin = place(shard.dx, shard.dy, 0)
  const right = place(shard.dx + shard.w, shard.dy, 0)
  const down = place(shard.dx, shard.dy + shard.h, 0)
  const paint = (image: HTMLCanvasElement, pad: number, opacity: number) => {
    context.globalAlpha = opacity
    context.drawImage(image, -pad, -pad, shard.w + pad * 2, shard.h + pad * 2)
  }
  context.save()
  context.transform(
    (right.x - origin.x) / shard.w,
    (right.y - origin.y) / shard.w,
    (down.x - origin.x) / shard.h,
    (down.y - origin.y) / shard.h,
    origin.x,
    origin.y,
  )
  if (haze <= 0 || !shard.soft || !shard.creamy) paint(shard.face, 0, alpha)
  else {
    const soft = shard.soft()
    if (haze < 0.5) {
      paint(shard.face, 0, alpha * (1 - haze * 2))
      paint(soft.canvas, soft.pad, alpha * haze * 2)
    } else {
      const creamy = shard.creamy()
      paint(soft.canvas, soft.pad, alpha * (2 - haze * 2))
      paint(creamy.canvas, creamy.pad, alpha * (haze * 2 - 1))
    }
  }
  context.restore()

  if (glint < 0.04 || haze > 0.3) return
  context.globalAlpha = alpha * glint * 0.75
  context.fillStyle = '#fff6ec'
  context.beginPath()
  trace(context, front)
  context.fill()
}

/** Time runs slower once the first violence is over, so the glass lingers. */
const linger = (t: number, rate: number): number => (t <= 0.19 ? t : 0.19 + (t - 0.19) * rate)

function pose(shard: Shard, progress: number, eye: Point): Posed {
  const t = linger(progress, shard.eye ? 0.78 : 0.6)
  let at: Vec
  let turned: number
  let alpha: number
  if (shard.eye) {
    const k = clamp(t / shard.eye.arrive)
    const rush = 1 - (1 - k) ** 1.5
    // All but through the lens.
    at = {
      x: lerp(shard.centre.x, eye.x + shard.eye.miss.x, rush),
      y: lerp(shard.centre.y, eye.y + shard.eye.miss.y, rush),
      z: -FOCAL * 0.955 * rush,
    }
    turned = t
    const scale = FOCAL / (FOCAL + at.z)
    alpha = t > shard.eye.arrive + 0.02 ? 0 : 1 - smooth(clamp((scale - 6) / 10))
  } else {
    const moved = burst(t)
    at = {
      x: shard.centre.x + shard.velocity.x * moved,
      y: shard.centre.y + shard.velocity.y * moved + shard.gravity * t * t,
      z: shard.velocity.z * moved,
    }
    turned = moved
    alpha = 1 - clamp((progress - 0.62) / 0.36)
  }
  return { shard, at, alpha, matrix: rotation(shard.spin.x * turned, shard.spin.y * turned, shard.spin.z * turned) }
}

export function drawShards(context: CanvasRenderingContext2D, shards: readonly Shard[], t: number, width: number, height: number): void {
  const eye = { x: width / 2, y: height / 2 }
  const posed = shards.map((shard) => pose(shard, t, eye)).filter((piece) => piece.alpha > 0.01)
  context.save()
  // Furthest first, so nearer pieces pass in front.
  for (const piece of posed.sort((a, b) => b.at.z - a.at.z)) drawPiece(context, piece, eye)
  context.restore()
}

/** `t` runs from the break (0) to settled (1); `time` keeps them drifting. */
export function drawChips(context: CanvasRenderingContext2D, chips: readonly Chip[], t: number, time: number, alpha: number): void {
  if (alpha <= 0) return
  const out = burst(t)
  context.save()
  context.fillStyle = '#fff6ec'
  for (const chip of chips) {
    const x = lerp(chip.from.x, chip.to.x, out)
    const y = lerp(chip.from.y, chip.to.y, out) + Math.sin(time * 1.3 + chip.turn) * 4 * out
    const angle = chip.turn + chip.spin * (out * 2 + time * 0.25)
    const flat = Math.max(0.15, Math.abs(Math.cos(angle * 1.7)))
    context.globalAlpha = alpha * (0.22 + 0.5 * (1 - flat))
    context.save()
    context.translate(x, y)
    context.rotate(angle)
    context.scale(chip.scale, chip.scale * flat)
    context.beginPath()
    trace(context, chip.outline)
    context.fill()
    context.restore()
  }
  context.restore()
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
