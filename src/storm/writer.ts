/**
 * Lasers writing the headline. Drifting points of light each take a stretch of
 * the words and throw two beams to wherever they are writing; squares of light
 * appear there, join their neighbours into the letters, and give way to type.
 * Scroll alone decides how much is written; time only moves the lights.
 */
import { random } from './fracture'
import { makeCanvas, type Palette } from './pane'
import { clamp, type Point } from './timeline'

export interface Lettering {
  text: string
  /** The end of the text that takes the accent colours. */
  accent: string
  font: string
  x: number
  y: number
}

export interface Dot extends Point {
  /** How far through the writing it appears, 0 to 1. */
  at: number
  phase: number
}

export interface Emitter {
  home: Point
  phase: number
  /** Its own stretch of dots, in the order they are written. */
  dots: Dot[]
}

export interface Writer {
  dots: Dot[]
  emitters: Emitter[]
  links: [number, number][]
  /** Ends of the lettering, and where the accent begins, for the colours. */
  left: number
  right: number
  split: number
  /** Gap between sampled points. */
  step: number
  glow: HTMLCanvasElement
}

/** Part of the writing over which one square fades in. */
const DOT_FADE = 0.08
const DRIFT = 12

/** Shares the dots out between the emitters, left to right, and places each above or below its stretch. */
export function buildEmitters(dots: readonly Dot[], count: number, y: number, rise: number, next: () => number): Emitter[] {
  const across = [...dots].sort((a, b) => a.x - b.x)
  return Array.from({ length: Math.min(count, across.length) }, (_, i) => {
    const own = across.slice(Math.floor((i * across.length) / count), Math.floor(((i + 1) * across.length) / count))
    const centre = own.reduce((sum, dot) => sum + dot.x, 0) / (own.length || 1)
    const side = i % 2 ? 1 : -1
    return {
      home: { x: centre + (next() - 0.5) * rise, y: y + side * rise * (0.55 + next() * 0.55) },
      phase: next() * Math.PI * 2,
      dots: own.sort((a, b) => a.at - b.at),
    }
  })
}

/** The two squares an emitter is writing now: its latest, newest first. */
export function writing(emitter: Emitter, written: number): Dot[] {
  let end = 0
  while (end < emitter.dots.length && emitter.dots[end].at <= written) end += 1
  return emitter.dots.slice(Math.max(0, end - 2), end).reverse()
}

function glowSprite(color: string): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(64, 64, 1)
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(0.18, color)
  gradient.addColorStop(1, 'transparent')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return canvas
}

export function buildWriter(width: number, height: number, lettering: Lettering, palette: Palette): Writer {
  const { text, accent, font, x, y } = lettering
  const next = random(23)
  const { context } = makeCanvas(width, height, 1)
  context.font = font
  context.textAlign = 'left'
  context.textBaseline = 'middle'
  const full = context.measureText(text).width
  const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 64)
  const span = Math.min(full, width * 0.92)
  const left = x - span / 2
  context.fillText(text, left, y, span)
  const before = context.measureText(text.slice(0, text.length - accent.length)).width

  const step = Math.max(4, Math.round(size * 0.085))
  const columns = Math.ceil(width)
  const { data } = context.getImageData(0, 0, columns, Math.ceil(height))
  const dots: Dot[] = []
  for (let py = Math.max(0, Math.floor(y - size)); py < Math.min(height, y + size); py += step) {
    for (let px = Math.max(0, Math.floor(left)); px < Math.min(width, left + span); px += step) {
      if (data[(py * columns + px) * 4 + 3] > 128) dots.push({ x: px, y: py, at: next() * (1 - DOT_FADE), phase: next() * Math.PI * 2 })
    }
  }

  // Each square joins up to two of its neighbours, which draws the strokes of the letters.
  const links: [number, number][] = []
  dots.forEach((a, i) => {
    let joined = 0
    for (let j = i + 1; j < dots.length && joined < 2; j++) {
      if (Math.hypot(a.x - dots[j].x, a.y - dots[j].y) > step * 1.5) continue
      links.push([i, j])
      joined += 1
    }
  })

  return {
    dots,
    emitters: buildEmitters(dots, width < 700 ? 8 : 14, y, size * 0.85, next),
    links,
    left,
    right: left + span,
    split: clamp((before * (span / (full || 1))) / (span || 1)),
    step,
    glow: glowSprite(palette.ember),
  }
}

/**
 * `written` is how much of the lettering has appeared and `alpha` how strongly
 * all of it shows; the second falls away as the real headline takes over.
 */
export function drawWriter(context: CanvasRenderingContext2D, writer: Writer, written: number, alpha: number, time: number, palette: Palette): void {
  if (written <= 0 || alpha <= 0) return
  const { dots, emitters, links, left, right, split, step } = writer
  const ink = context.createLinearGradient(left, 0, right, 0)
  ink.addColorStop(0, palette.parchment)
  ink.addColorStop(split, palette.parchment)
  ink.addColorStop(Math.min(1, split + 0.02), palette.gold)
  ink.addColorStop((split + 1) / 2, palette.ember)
  ink.addColorStop(1, palette.saffron)

  const place = (dot: Dot) => ({
    x: dot.x + Math.cos(time * 2.2 + dot.phase) * 0.7,
    y: dot.y + Math.sin(time * 1.7 + dot.phase) * 0.7,
    shown: clamp((written - dot.at) / DOT_FADE),
  })
  const at = dots.map(place)

  context.save()
  context.globalCompositeOperation = 'lighter'
  context.strokeStyle = ink
  context.fillStyle = ink

  context.lineWidth = 0.8
  context.globalAlpha = alpha * 0.8
  context.beginPath()
  for (const [i, j] of links) {
    if (at[i].shown < 0.5 || at[j].shown < 0.5) continue
    context.moveTo(at[i].x, at[i].y)
    context.lineTo(at[j].x, at[j].y)
  }
  context.stroke()

  // Each square: a small bright core inside a faint larger one.
  const core = Math.max(1.6, step * 0.32)
  for (const [size, strength] of [[core * 3.6, 0.13], [core, 0.95]]) {
    for (const p of at) {
      if (p.shown === 0) continue
      context.globalAlpha = alpha * strength * p.shown
      context.fillRect(p.x - size / 2, p.y - size / 2, size, size)
    }
  }

  const lights = emitters.map(({ home, phase }) => ({
    x: home.x + Math.cos(time * 0.35 + phase) * DRIFT,
    y: home.y + Math.sin(time * 0.29 + phase) * DRIFT,
  }))
  // Faint threads hold the lights together as one rig.
  context.lineWidth = 0.6
  context.globalAlpha = alpha * 0.22
  context.beginPath()
  lights.forEach((light, i) => (i ? context.lineTo(light.x, light.y) : context.moveTo(light.x, light.y)))
  context.stroke()

  // The beams: a wide faint stroke under a thin bright one, the second beam dimmer.
  emitters.forEach((emitter, i) => {
    writing(emitter, written).forEach((dot, k) => {
      const target = place(dot)
      for (const [lineWidth, strength] of [[3.2, k ? 0.06 : 0.16], [0.8, k ? 0.25 : 0.65]]) {
        context.lineWidth = lineWidth
        context.globalAlpha = alpha * strength
        context.beginPath()
        context.moveTo(lights[i].x, lights[i].y)
        context.lineTo(target.x, target.y)
        context.stroke()
      }
    })
  })

  context.globalAlpha = alpha
  for (const light of lights) context.drawImage(writer.glow, light.x - 13, light.y - 13, 26, 26)
  context.restore()
}
