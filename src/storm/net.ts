/** The glowing node net behind the glass, and the symbols rushing into it. */
import { drawGlyph, type Glyph } from '../web/glyphs'
import { scatter } from '../web/web'
import { random, type Rect } from './fracture'
import { makeCanvas, type Palette } from './pane'
import { clamp, lerp, type Point } from './timeline'

interface Node {
  home: Point
  drift: number
  phase: number
}

export interface Net {
  nodes: Node[]
  links: [number, number][]
  glyphs: Glyph[]
  /** The symbols streaming into the inbox. */
  riders: Rider[]
  /** When the stream was last drawn. */
  clock: { time: number }
}

interface Rider {
  from: Point
  to: Point
  /** How far along its road it is, 0 to 1; advanced every frame. */
  along: number
  /** Each runs at its own pace, so they never march in step. */
  pace: number
  /** Storm progress at which it first shows. */
  joins: number
}

const LINK_DISTANCE = 115
/** Links are built this much longer, and the extra ones light up as the web charges. */
const MAX_REACH = 1.18

let wash: { color: string; sprite: HTMLCanvasElement } | null = null

/** The warm glow behind the glass, drawn once and stretched: a gradient fill per frame costs too much. */
function washSprite(color: string): HTMLCanvasElement {
  if (wash?.color === color) return wash.sprite
  const { canvas, context } = makeCanvas(256, 256, 1)
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'transparent')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  wash = { color, sprite: canvas }
  return canvas
}

/**
 * A rider's road: from beyond the sides or top of the screen straight towards the
 * middle of the inbox, ending on its edge.
 */
export function riderPath(index: number, count: number, width: number, height: number, pane: Rect): { from: Point; to: Point } {
  // An arc over the top, from low on the left to low on the right; the inbox fills the bottom.
  const angle = lerp(Math.PI * 0.9, Math.PI * 2.1, (index + 0.5) / count)
  const centre = { x: pane.x + pane.w / 2, y: pane.y + pane.h / 2 }
  const from = { x: width / 2 + Math.cos(angle) * width * 0.56, y: centre.y + Math.sin(angle) * height * 0.66 }
  const dx = from.x - centre.x
  const dy = from.y - centre.y
  const edge = Math.min(pane.w / 2 / Math.abs(dx || 1), pane.h / 2 / Math.abs(dy || 1), 1)
  return { from, to: { x: centre.x + dx * edge, y: centre.y + dy * edge } }
}

/** How the web looks at a given heat: 0 quiet, 1 about to break the glass. */
export function netCharge(heat: number) {
  const charge = clamp(heat) ** 1.6
  return {
    /** Opacity of the links. */
    line: 0.015 + charge * 0.385,
    width: 0.7 + charge * 0.45,
    /** Longest link drawn, as a multiple of the quiet web's. */
    reach: 0.45 + charge * (MAX_REACH - 0.45),
    /** Radius of the joints, in pixels. */
    dot: 0.6 + charge * 1.6,
    /** Strength of the glow round the joints and behind the glass. */
    glow: charge,
  }
}

export function buildNet(width: number, height: number, glyphs: Glyph[], pane: Rect): Net {
  const next = random(11)
  const count = width < 700 ? 110 : 220
  const homes = scatter(width, height, count, next)
  const nodes = homes.map((home) => ({
    home,
    drift: 8 + next() * 22,
    phase: next() * Math.PI * 2,
  }))
  const links: [number, number][] = []
  nodes.forEach((a, i) => {
    for (let j = i + 1; j < nodes.length; j++) {
      if (Math.hypot(a.home.x - nodes[j].home.x, a.home.y - nodes[j].home.y) < LINK_DISTANCE * MAX_REACH) links.push([i, j])
    }
  })
  const symbols = width < 700 ? 6 : 10
  const riders = Array.from({ length: symbols }, (_, i) => ({
    ...riderPath(i, symbols, width, height, pane),
    along: next(),
    pace: 0.8 + next() * 0.4,
    // Scattered round the arc, so the first few do not all come from one side.
    joins: (((i * 3) % symbols) / symbols) * 0.7,
  }))
  return { nodes, links, glyphs, riders, clock: { time: 0 } }
}

export interface NetState {
  /** Seconds, for the idle drift. */
  time: number
  /** 0 is a quiet net, 1 is lit and reaching for the glass. */
  heat: number
  /** Shockwave radius from the impact, or 0. */
  wave: number
  alpha: number
  /** The rush of symbols into the inbox, while there still is one. */
  stream?: { storm: number; speed: number }
}

/** राम and ॐ streaming into the inbox, each dragging a streak that lengthens with its speed. */
function drawStream(context: CanvasRenderingContext2D, net: Net, state: NetState, palette: Palette): void {
  if (!state.stream) return
  const { storm, speed } = state.stream
  const step = clamp(state.time - net.clock.time, 0, 0.05)
  net.clock.time = state.time
  const strength = state.alpha * (0.35 + netCharge(state.heat).glow * 0.45)

  context.strokeStyle = palette.ember
  context.lineWidth = 1.4
  net.riders.forEach((rider, i) => {
    const { from, to } = rider
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1
    rider.along = (rider.along + (step * speed * rider.pace) / length) % 1
    const shown = clamp((storm - rider.joins) / 0.1)
    if (shown === 0) return
    // Gathering speed as it closes on the glass.
    const s = rider.along ** 1.5
    const head = { x: lerp(from.x, to.x, s), y: lerp(from.y, to.y, s) }
    const tail = Math.max(0, s - (speed * 0.13) / length)
    const fade = Math.min(1, rider.along * 6, (1 - rider.along) * 8) * shown
    context.globalAlpha = strength * fade * 0.55
    context.beginPath()
    context.moveTo(lerp(from.x, to.x, tail), lerp(from.y, to.y, tail))
    context.lineTo(head.x, head.y)
    context.stroke()
    context.globalAlpha = strength * fade
    drawGlyph(context, net.glyphs, i, head.x, head.y, 1.15)
  })
}

export function drawNet(context: CanvasRenderingContext2D, net: Net, impact: Point, state: NetState, palette: Palette): void {
  if (state.alpha <= 0) return
  const positions = net.nodes.map((node) => {
    let x = node.home.x + Math.cos(state.time * 0.4 + node.phase) * node.drift
    let y = node.home.y + Math.sin(state.time * 0.3 + node.phase) * node.drift
    const dx = x - impact.x
    const dy = y - impact.y
    const distance = Math.hypot(dx, dy) || 1
    const pull = state.wave ? Math.max(0, 1 - Math.abs(distance - state.wave) / 140) * 60 : -state.heat * Math.min(70, distance * 0.14)
    x += (dx / distance) * pull
    y += (dy / distance) * pull
    return { x, y }
  })

  const charge = netCharge(state.heat)
  const color = state.heat > 0.5 ? palette.saffron : palette.gold
  const fade = state.alpha
  context.save()

  // A warm wash behind the glass, then everything else adds its light on top.
  if (charge.glow > 0.02) {
    // The canvas is sized in device pixels and drawn in CSS pixels.
    const radius = (Math.max(context.canvas.width, context.canvas.height) / context.getTransform().a) * 0.6
    context.globalAlpha = fade * charge.glow * 0.2
    context.drawImage(washSprite(palette.saffron), impact.x - radius, impact.y - radius, radius * 2, radius * 2)
  }
  context.globalCompositeOperation = 'lighter'

  context.strokeStyle = color
  context.lineWidth = charge.width
  context.globalAlpha = fade * charge.line
  context.beginPath()
  for (const [i, j] of net.links) {
    if (Math.hypot(positions[i].x - positions[j].x, positions[i].y - positions[j].y) > LINK_DISTANCE * charge.reach) continue
    context.moveTo(positions[i].x, positions[i].y)
    context.lineTo(positions[j].x, positions[j].y)
  }
  context.stroke()

  // Joints light up, each with a soft halo once the charge is high.
  context.fillStyle = palette.ember
  for (const [alpha, radius] of [[charge.glow * 0.16, charge.dot * 3.5], [0.06 + charge.glow * 0.87, charge.dot]]) {
    context.globalAlpha = fade * alpha
    context.beginPath()
    for (const p of positions) {
      context.moveTo(p.x + radius, p.y)
      context.arc(p.x, p.y, radius, 0, Math.PI * 2)
    }
    context.fill()
  }

  // Beams from the hottest nodes press on the impact point.
  if (state.heat > 0.15 && !state.wave) {
    context.globalAlpha = state.alpha * (state.heat - 0.15) * 0.55
    context.strokeStyle = palette.ember
    context.lineWidth = charge.width
    context.beginPath()
    for (let i = 0; i < positions.length; i += 17) {
      context.moveTo(positions[i].x, positions[i].y)
      context.lineTo(impact.x, impact.y)
    }
    context.stroke()
  }

  context.globalCompositeOperation = 'source-over'
  if (!state.wave) drawStream(context, net, state, palette)
  context.restore()
}
