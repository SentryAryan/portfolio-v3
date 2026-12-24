/** The 2D half of the battle: net, energy strands, the spark where they meet, shockwave. */
import { random } from '../storm/fracture'
import type { Palette } from '../storm/pane'
import { clamp, lerp, smooth, type Point } from '../storm/timeline'
import { buildGlyphs, drawGlyph, type Glyph } from '../web/glyphs'
import { buildWeb, drawWeb, type Web } from '../web/web'
import { CONTACT_AT, meetingPoint, WAR, type Warrior } from './timeline'

export interface Field {
  width: number
  height: number
  web: Web
  /** राम and ॐ for a few of the web's joints, and a brighter pair that ride the strands. */
  glyphs: Glyph[]
  sparks: Glyph[]
  strands: { bend: number; sway: number; spread: number; speed: number; side: 0 | 1 }[]
}

const STRANDS_PER_SIDE = 16

export function buildField(width: number, height: number, palette: Palette): Field {
  const next = random(23)
  const strands = Array.from({ length: STRANDS_PER_SIDE * 2 }, (_, i) => ({
    bend: (next() - 0.5) * 0.55,
    sway: next() * 6.28,
    spread: (next() - 0.5) * 1.6,
    speed: 0.25 + next() * 0.5,
    side: (i % 2) as 0 | 1,
  }))
  const narrow = width < 700
  const web = buildWeb(width, height, narrow ? 48 : 120, narrow ? 5 : 11, 17)
  return { width, height, web, glyphs: buildGlyphs(palette.ember, 12), sparks: buildGlyphs(palette.parchment, 10), strands }
}

const part = (p: number, [start, end]: readonly [number, number]) => clamp((p - start) / (end - start))

const bezier = (a: Point, c: Point, b: Point, t: number): Point => ({
  x: lerp(lerp(a.x, c.x, t), lerp(c.x, b.x, t), t),
  y: lerp(lerp(a.y, c.y, t), lerp(c.y, b.y, t), t),
})

/** Fibres reach about half way while idle, breathe, and close as the charge builds. */
function drawStrands(context: CanvasRenderingContext2D, field: Field, pair: readonly [Warrior, Warrior], p: number, time: number, palette: Palette): void {
  const meet = meetingPoint(field.width, field.height)
  const reach = Math.min(1, 0.5 + 0.04 * Math.sin(time * 0.9) + 0.12 * smooth(part(p, [0, 0.12])) + 0.38 * smooth(part(p, [0.12, 0.75])))

  // The fibres give out as the blow lands, leaving the crossed shafts clear.
  const held = 1 - part(p, WAR.strike)
  if (held <= 0) return

  for (const [index, strand] of field.strands.entries()) {
    const { head, unit } = pair[strand.side]
    const length = Math.hypot(meet.x - head.x, meet.y - head.y) || 1
    const normal = { x: -(meet.y - head.y) / length, y: (meet.x - head.x) / length }
    const from = { x: head.x + normal.x * strand.spread * unit * 0.8, y: head.y + normal.y * strand.spread * unit * 0.8 }
    const offset = (strand.bend + Math.sin(time * strand.speed + strand.sway) * 0.07) * length
    const control = { x: (from.x + meet.x) / 2 + normal.x * offset, y: (from.y + meet.y) / 2 + normal.y * offset }

    context.strokeStyle = strand.side === 0 ? palette.saffron : palette.gold
    context.globalAlpha = (0.3 + 0.4 * smooth(part(p, WAR.energy))) * held
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(from.x, from.y)
    for (let i = 1; i <= 24; i++) {
      const point = bezier(from, control, meet, (i / 24) * reach)
      context.lineTo(point.x, point.y)
    }
    context.stroke()

    // An impulse runs along each fibre towards the centre.
    const pulse = bezier(from, control, meet, ((time * strand.speed + strand.sway) % 1) * reach)
    context.globalAlpha = 0.9 * held
    // One fibre on each side carries a symbol; the rest only a fleck of light.
    if (index < 2) drawGlyph(context, field.sparks, index, pulse.x, pulse.y)
    else {
      context.fillStyle = palette.parchment
      context.fillRect(pulse.x - 1, pulse.y - 1, 2, 2)
    }
  }
}

/** A faint ember while idle, a hot core with rays at contact. */
function drawCore(context: CanvasRenderingContext2D, field: Field, p: number, time: number): void {
  const meet = meetingPoint(field.width, field.height)
  const power = 0.12 + 0.2 * smooth(part(p, WAR.energy)) + 0.68 * smooth(part(p, [0.66, CONTACT_AT]))
  const radius = Math.min(field.width, field.height) * (0.04 + 0.17 * power ** 2)
  const glow = context.createRadialGradient(meet.x, meet.y, 0, meet.x, meet.y, radius)
  glow.addColorStop(0, `rgba(255, 246, 236, ${power * 0.85})`)
  glow.addColorStop(0.2, `rgba(255, 149, 0, ${power * 0.7})`)
  glow.addColorStop(1, 'rgba(255, 107, 0, 0)')
  context.globalAlpha = 1
  context.fillStyle = glow
  context.fillRect(meet.x - radius, meet.y - radius, radius * 2, radius * 2)

  context.strokeStyle = 'rgba(255, 220, 180, 1)'
  context.lineWidth = 1.2
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + time * 0.12
    const length = radius * (i % 2 ? 1.1 : 1.9) * power
    context.globalAlpha = power * 0.7
    context.beginPath()
    context.moveTo(meet.x, meet.y)
    context.lineTo(meet.x + Math.cos(angle) * length, meet.y + Math.sin(angle) * length)
    context.stroke()
  }
}

/** Sparks thrown from the crossing while the shafts ring against each other. */
function drawSparks(context: CanvasRenderingContext2D, field: Field, p: number, palette: Palette): void {
  const t = part(p, WAR.recoil)
  if (t <= 0 || t >= 1) return
  const meet = meetingPoint(field.width, field.height)
  const next = random(41)
  const reach = Math.min(field.width, field.height) * 0.45
  context.strokeStyle = palette.parchment
  context.lineWidth = 1.6
  context.globalAlpha = 1 - t
  context.beginPath()
  for (let i = 0; i < 44; i++) {
    const angle = next() * Math.PI * 2
    const speed = 0.35 + next() * 0.65
    const head = reach * speed * (1 - (1 - t) ** 3)
    const tail = head * 0.7
    // Gravity bends the fall of each spark a little.
    const drop = t * t * reach * 0.18
    context.moveTo(meet.x + Math.cos(angle) * tail, meet.y + Math.sin(angle) * tail + drop * 0.7)
    context.lineTo(meet.x + Math.cos(angle) * head, meet.y + Math.sin(angle) * head + drop)
  }
  context.stroke()
}

function drawShockwave(context: CanvasRenderingContext2D, field: Field, p: number, palette: Palette): void {
  const t = part(p, WAR.shock)
  if (t <= 0 || t >= 1) return
  const meet = meetingPoint(field.width, field.height)
  context.strokeStyle = palette.parchment
  context.globalAlpha = 1 - t
  context.lineWidth = 2 + 14 * (1 - t)
  context.beginPath()
  context.arc(meet.x, meet.y, t * Math.hypot(field.width, field.height) * 0.7, 0, Math.PI * 2)
  context.stroke()
}

export interface Frame {
  pair: readonly [Warrior, Warrior]
  p: number
  time: number
  /** Mouse torch position, or null on touch. */
  pointer: Point | null
}

export function drawField(context: CanvasRenderingContext2D, field: Field, { pair, p, time, pointer }: Frame, palette: Palette): void {
  context.clearRect(0, 0, field.width, field.height)
  context.save()
  context.globalCompositeOperation = 'lighter'
  if (pointer) {
    const torch = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 220)
    torch.addColorStop(0, 'rgba(255, 149, 0, 0.14)')
    torch.addColorStop(1, 'rgba(255, 149, 0, 0)')
    context.fillStyle = torch
    context.fillRect(pointer.x - 220, pointer.y - 220, 440, 440)
  }
  const lit = smooth(part(p, [0, 0.12]))
  drawWeb(context, field.web, time, { line: palette.gold, lineAlpha: 0.07 + lit * 0.09, glyphs: field.glyphs, glyphAlpha: 0.32 + lit * 0.2 })
  drawStrands(context, field, pair, p, time, palette)
  drawCore(context, field, p, time)
  drawSparks(context, field, p, palette)
  drawShockwave(context, field, p, palette)
  context.restore()
}
