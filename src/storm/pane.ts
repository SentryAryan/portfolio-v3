/** Canvas painting for the glass inbox: pane, notifications, unread pill. */
import { NOTES, STORM_COPY, type Note, type NoteKind } from './content'
import { random, type Rect } from './fracture'
import { easeOut, lerp, unreadCount } from './timeline'

export interface Palette {
  saffron: string
  ember: string
  gold: string
  parchment: string
  muted: string
  charcoal: string
  obsidian: string
  alarm: string
  font: string
}

export function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement)
  const read = (name: string) => style.getPropertyValue(name).trim()
  return {
    saffron: read('--color-saffron'),
    ember: read('--color-ember'),
    gold: read('--color-gold'),
    parchment: read('--color-parchment'),
    muted: read('--color-muted'),
    charcoal: read('--color-charcoal'),
    obsidian: read('--color-obsidian'),
    alarm: '#ef4444',
    font: read('--font-sans'),
  }
}

export interface Sprite {
  canvas: HTMLCanvasElement
  x: number
  y: number
  w: number
  h: number
  rotation: number
  /** Storm progress at which the card drops in. */
  at: number
}

export const HEADER_HEIGHT = 58

export function makeCanvas(width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(width * scale))
  canvas.height = Math.max(1, Math.ceil(height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('2D canvas is unavailable')
  context.setTransform(scale, 0, 0, scale, 0, 0)
  return { canvas, context }
}

function kindColor(kind: NoteKind, palette: Palette): string {
  return { ERROR: palette.alarm, DATABASE: palette.gold, ALERT: palette.saffron, USER: palette.parchment, DEPLOY: palette.ember }[kind]
}

function ellipsis(context: CanvasRenderingContext2D, text: string, width: number): string {
  if (context.measureText(text).width <= width) return text
  let cut = text
  while (cut.length > 1 && context.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1)
  return `${cut}…`
}

function noteCard(data: Note, width: number, height: number, palette: Palette, dpr: number): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(width, height, dpr)
  const color = kindColor(data.kind, palette)
  context.beginPath()
  context.roundRect(0.5, 0.5, width - 1, height - 1, 14)
  context.fillStyle = palette.charcoal
  context.fill()
  context.strokeStyle = 'rgba(212, 175, 55, 0.28)'
  context.stroke()

  context.globalAlpha = 0.18
  context.fillStyle = color
  context.beginPath()
  context.arc(34, height / 2, 18, 0, Math.PI * 2)
  context.fill()
  context.globalAlpha = 1
  context.fillStyle = color
  context.font = `700 15px ${palette.font}`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(data.kind === 'USER' ? '✉' : data.kind === 'DEPLOY' ? '⟳' : data.kind === 'DATABASE' ? '≣' : '!', 34, height / 2)

  const textWidth = width - 80
  context.textAlign = 'left'
  context.textBaseline = 'alphabetic'
  context.font = `600 9.5px ui-monospace, monospace`
  context.fillStyle = palette.muted
  context.fillText(`${data.kind} · ${data.age}`, 64, height * 0.3)
  context.font = `600 13.5px ${palette.font}`
  context.fillStyle = palette.parchment
  context.fillText(ellipsis(context, data.title, textWidth), 64, height * 0.56)
  context.font = `400 12px ${palette.font}`
  context.fillStyle = palette.muted
  context.fillText(ellipsis(context, data.detail, textWidth), 64, height * 0.79)

  context.fillStyle = palette.saffron
  context.beginPath()
  context.arc(width - 14, 15, 3, 0, Math.PI * 2)
  context.fill()
  return canvas
}

/** The first six arrive tidily, the rest pile on top until no space is left. */
export function buildNotes(pane: Rect, palette: Palette, dpr: number): Sprite[] {
  const next = random(7)
  const narrow = pane.w < 600
  const w = Math.min(380, pane.w * (narrow ? 0.72 : 0.31))
  const h = 84
  const body = { x: pane.x + 24, y: pane.y + HEADER_HEIGHT + 14, w: pane.w - 48 - w, h: pane.h - HEADER_HEIGHT - 28 - h }
  const tidy = [[0, 0], [0, 0.34], [0, 0.68], [0.42, 0.9], [0.68, 0.84], [1, 0.62]]

  return NOTES.map((data, i) => {
    const [fx, fy] = tidy[i] ?? [next(), next()]
    return {
      canvas: noteCard(data, w, h, palette, dpr),
      x: body.x + fx * Math.max(0, body.w),
      y: body.y + fy * Math.max(0, body.h),
      w,
      h,
      rotation: i < 3 ? 0 : (next() - 0.5) * 0.09,
      at: i < 3 ? -1 : ((i - 3) / (NOTES.length - 3)) ** 0.8 * 0.9,
    }
  })
}

export function drawPane(context: CanvasRenderingContext2D, pane: Rect, palette: Palette): void {
  context.save()
  context.beginPath()
  context.roundRect(pane.x, pane.y, pane.w, pane.h, 24)
  context.globalAlpha = 0.82
  context.fillStyle = palette.charcoal
  context.fill()
  context.globalAlpha = 0.35
  context.strokeStyle = palette.gold
  context.stroke()
  context.beginPath()
  context.moveTo(pane.x + 24, pane.y + HEADER_HEIGHT)
  context.lineTo(pane.x + pane.w - 24, pane.y + HEADER_HEIGHT)
  context.globalAlpha = 0.2
  context.stroke()
  context.globalAlpha = 1
  context.fillStyle = palette.gold
  context.font = `700 ${pane.w < 600 ? 10 : 13}px ${palette.font}`
  context.textBaseline = 'middle'
  context.fillText(STORM_COPY.header, pane.x + 24, pane.y + HEADER_HEIGHT / 2, pane.w * 0.62)
  context.restore()
}

function drawCounter(context: CanvasRenderingContext2D, pane: Rect, storm: number, palette: Palette): void {
  const count = unreadCount(storm)
  const label = `${count >= 99 ? '99+' : count} UNREAD`
  const color = storm > 0.6 ? palette.alarm : palette.saffron
  context.save()
  context.font = '700 11px ui-monospace, monospace'
  const width = context.measureText(label).width + 22
  const x = pane.x + pane.w - 22 - width
  const y = pane.y + (HEADER_HEIGHT - 24) / 2
  context.shadowColor = color
  context.shadowBlur = storm > 0.6 ? 16 : 0
  context.beginPath()
  context.roundRect(x, y, width, 24, 12)
  context.globalAlpha = 0.2 + storm * 0.2
  context.fillStyle = color
  context.fill()
  context.globalAlpha = 1
  context.strokeStyle = color
  context.stroke()
  context.shadowBlur = 0
  context.fillStyle = palette.parchment
  context.textBaseline = 'middle'
  context.fillText(label, x + 11, y + 13)
  context.restore()
}

/** The whole wall at a point in the storm. */
export function drawWall(context: CanvasRenderingContext2D, pane: Rect, notes: readonly Sprite[], storm: number, palette: Palette): void {
  drawPane(context, pane, palette)
  context.save()
  context.beginPath()
  context.roundRect(pane.x, pane.y, pane.w, pane.h, 24)
  context.clip()
  for (const sprite of notes) {
    const k = sprite.at < 0 ? 1 : Math.min(1, Math.max(0, (storm - sprite.at) / 0.07))
    if (k === 0) continue
    const eased = easeOut(k)
    context.save()
    context.globalAlpha = Math.min(1, k * 2.2)
    context.translate(sprite.x + sprite.w / 2, sprite.y + sprite.h / 2 + lerp(-16, 0, eased))
    context.rotate(sprite.rotation)
    context.scale(lerp(1.16, 1, eased), lerp(1.16, 1, eased))
    context.drawImage(sprite.canvas, -sprite.w / 2, -sprite.h / 2, sprite.w, sprite.h)
    context.restore()
  }
  context.restore()
  drawCounter(context, pane, storm, palette)
}
