/** The glowing node net behind the glass, which later gathers into the headline. */
import { drawGlyph, type Glyph } from '../web/glyphs'
import { scatter, spaced } from '../web/web'
import { random } from './fracture'
import { makeCanvas, type Palette } from './pane'
import { clamp, lerp, smooth, type Point } from './timeline'

interface Node {
  home: Point
  drift: number
  phase: number
}

export interface Net {
  nodes: Node[]
  /** Where each node goes to spell the headline. */
  targets: Point[]
  links: [number, number][]
  glyphs: Glyph[]
  /** The nodes that carry a symbol. */
  marked: number[]
}

export interface Lettering {
  text: string
  font: string
  x: number
  y: number
}

const LINK_DISTANCE = 115

/** Points on the filled pixels of the headline, thinned to the node count. */
function sampleText({ text, font, x, y }: Lettering, width: number, height: number, count: number): Point[] {
  const { context } = makeCanvas(width, height, 1)
  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, x, y, width * 0.92)
  const { data } = context.getImageData(0, 0, Math.ceil(width), Math.ceil(height))
  const points: Point[] = []
  for (let py = 0; py < height; py += 5) {
    for (let px = 0; px < width; px += 5) {
      if (data[(py * Math.ceil(width) + px) * 4 + 3] > 128) points.push({ x: px, y: py })
    }
  }
  return Array.from({ length: Math.min(count, points.length) }, (_, i) => points[Math.floor((i * points.length) / count)] ?? points[0])
}

export function buildNet(width: number, height: number, lettering: Lettering, glyphs: Glyph[]): Net {
  const next = random(11)
  const count = width < 700 ? 110 : 220
  const targets = sampleText(lettering, width, height, count)
  const homes = scatter(width, height, count, next)
  const nodes = homes.map((home) => ({
    home,
    drift: 8 + next() * 22,
    phase: next() * Math.PI * 2,
  }))
  const links: [number, number][] = []
  nodes.forEach((a, i) => {
    for (let j = i + 1; j < nodes.length; j++) {
      if (Math.hypot(a.home.x - nodes[j].home.x, a.home.y - nodes[j].home.y) < LINK_DISTANCE) links.push([i, j])
    }
  })
  const symbols = width < 700 ? 6 : 12
  const marked = spaced(homes, symbols, Math.sqrt((width * height) / symbols) * 0.6, next)
  return { nodes, targets, links, glyphs, marked }
}

export interface NetState {
  /** Seconds, for the idle drift. */
  time: number
  /** 0 is a quiet net, 1 is lit and reaching for the glass. */
  heat: number
  /** Shockwave radius from the impact, or 0. */
  wave: number
  /** How far the nodes have gathered into the headline. */
  gather: number
  alpha: number
}

export function drawNet(context: CanvasRenderingContext2D, net: Net, impact: Point, state: NetState, palette: Palette): void {
  if (state.alpha <= 0) return
  const gather = smooth(clamp(state.gather))
  const positions = net.nodes.map((node, i) => {
    let x = node.home.x + Math.cos(state.time * 0.4 + node.phase) * node.drift
    let y = node.home.y + Math.sin(state.time * 0.3 + node.phase) * node.drift
    const dx = x - impact.x
    const dy = y - impact.y
    const distance = Math.hypot(dx, dy) || 1
    const pull = state.wave ? Math.max(0, 1 - Math.abs(distance - state.wave) / 140) * 60 : -state.heat * Math.min(70, distance * 0.14)
    x += (dx / distance) * pull
    y += (dy / distance) * pull
    const target = net.targets[i]
    return target ? { x: lerp(x, target.x, gather), y: lerp(y, target.y, gather) } : { x, y }
  })

  const color = state.heat > 0.5 ? palette.saffron : palette.gold
  context.save()
  context.strokeStyle = color
  context.lineWidth = 0.8
  context.globalAlpha = state.alpha * (0.08 + state.heat * 0.14) * (1 - gather * 0.6)
  context.beginPath()
  for (const [i, j] of net.links) {
    if (Math.hypot(positions[i].x - positions[j].x, positions[i].y - positions[j].y) > LINK_DISTANCE) continue
    context.moveTo(positions[i].x, positions[i].y)
    context.lineTo(positions[j].x, positions[j].y)
  }
  context.stroke()

  // Beams from the hottest nodes press on the impact point.
  if (state.heat > 0.15 && !state.wave) {
    context.globalAlpha = state.alpha * (state.heat - 0.15) * 0.55
    context.strokeStyle = palette.ember
    context.beginPath()
    for (let i = 0; i < positions.length; i += 17) {
      context.moveTo(positions[i].x, positions[i].y)
      context.lineTo(impact.x, impact.y)
    }
    context.stroke()
  }

  // A few joints carry राम or ॐ, shrinking away as the web gathers into letters.
  if (gather < 1) {
    context.globalAlpha = state.alpha * (1 - gather) * 0.55
    net.marked.forEach((node, i) => drawGlyph(context, net.glyphs, i, positions[node].x, positions[node].y, 1 - gather))
  }
  if (gather > 0) {
    const size = 1.6 + gather
    context.fillStyle = palette.parchment
    context.globalAlpha = state.alpha * gather
    for (const p of positions) context.fillRect(p.x - size / 2, p.y - size / 2, size, size)
  }
  context.restore()
}
