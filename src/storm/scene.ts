/** Builds the sprites for one viewport size and paints a frame for a scroll position. */
import { buildGlyphs } from '../web/glyphs'
import { STORM_COPY } from './content'
import { fracture, type Fracture, type Rect } from './fracture'
import { buildNet, drawNet, type Lettering, type Net } from './net'
import { buildNotes, drawWall, makeCanvas, type Palette, type Sprite } from './pane'
import { buildChips, buildShards, drawChips, drawCracks, drawShards, type Chip, type Shard } from './shards'
import { CHIPS_OFF, PHASE, progress, smooth, type Point } from './timeline'

export interface Scene {
  width: number
  height: number
  pane: Rect
  impact: Point
  notes: Sprite[]
  broken: Fracture
  shards: Shard[]
  chips: Chip[]
  net: Net
  palette: Palette
  /** The pane's pressure glow, blurred once because shadowBlur is too slow per frame. */
  glow: HTMLCanvasElement
}

const GLOW_REACH = 180

function buildGlow(pane: Rect, palette: Palette): HTMLCanvasElement {
  const { canvas, context } = makeCanvas(pane.w + GLOW_REACH * 2, pane.h + GLOW_REACH * 2, 0.5)
  context.shadowColor = palette.saffron
  context.shadowBlur = 45
  context.fillStyle = palette.saffron
  context.beginPath()
  context.roundRect(GLOW_REACH + 2, GLOW_REACH + 2, pane.w - 4, pane.h - 4, 24)
  context.fill()
  return canvas
}

export function buildScene(width: number, height: number, dpr: number, palette: Palette, headline: Omit<Lettering, 'text' | 'x'>): Scene {
  const narrow = width < 700
  const w = Math.min(1240, width * (narrow ? 0.94 : 0.66))
  const pane = { x: (width - w) / 2, y: height * 0.34, w, h: height * 0.56 }
  const impact = { x: pane.x + pane.w * (narrow ? 0.54 : 0.57), y: pane.y + pane.h * 0.5 }
  const notes = buildNotes(pane, palette, dpr)
  const glow = buildGlow(pane, palette)
  const wall = makeCanvas(width, height, dpr)
  drawWall(wall.context, pane, notes, 1, palette)
  const broken = fracture(pane, impact, narrow ? 10 : 13)

  return {
    width,
    height,
    pane,
    impact,
    notes,
    broken,
    shards: buildShards(wall.canvas, broken, pane, impact, Math.max(width, height), dpr),
    chips: buildChips(width, height, impact),
    net: buildNet(width, height, { ...headline, text: STORM_COPY.answer, x: width / 2 }, buildGlyphs(palette.gold, 11)),
    palette,
    glow,
  }
}

function drawFlash(context: CanvasRenderingContext2D, scene: Scene, shatter: number): void {
  if (shatter >= 0.22) return
  const fade = (1 - shatter / 0.22) ** 2
  const { impact, width, height } = scene
  const glow = context.createRadialGradient(impact.x, impact.y, 0, impact.x, impact.y, Math.max(width, height) * 0.85)
  glow.addColorStop(0, `rgba(255, 246, 236, ${0.85 * fade})`)
  glow.addColorStop(0.08, `rgba(255, 149, 0, ${0.55 * fade})`)
  glow.addColorStop(0.4, `rgba(255, 107, 0, ${0.14 * fade})`)
  glow.addColorStop(1, 'rgba(255, 107, 0, 0)')
  context.fillStyle = glow
  context.fillRect(-20, -20, width + 40, height + 40)
}

export function drawScene(context: CanvasRenderingContext2D, scene: Scene, u: number, time: number): void {
  const { width, height, pane, impact, palette } = scene
  const storm = progress(u, PHASE.storm)
  const crack = progress(u, PHASE.crack)
  const shatter = progress(u, PHASE.shatter)
  context.clearRect(0, 0, width, height)

  if (u < PHASE.shatter[0]) {
    drawNet(context, scene.net, impact, { time, heat: smooth(storm), wave: 0, gather: 0, alpha: 1 }, palette)
    const shake = 0.35 + 3.2 * storm ** 3 + crack * 1.6 * (1 - crack * 0.7)
    context.save()
    context.translate((Math.sin(time * 61) * shake * Math.min(1, storm * 20)) / 2, (Math.sin(time * 53) * shake * Math.min(1, storm * 20)) / 3)
    context.globalAlpha = storm
    context.drawImage(scene.glow, pane.x - GLOW_REACH, pane.y - GLOW_REACH, pane.w + GLOW_REACH * 2, pane.h + GLOW_REACH * 2)
    context.globalAlpha = 1
    drawWall(context, pane, scene.notes, crack > 0 ? 1 : storm, palette)
    if (crack > 0) drawCracks(context, scene.broken, pane, impact, crack, palette)
    context.restore()
    return
  }

  const kick = shatter < 0.1 ? Math.sin((shatter / 0.1) * Math.PI) * (1 - shatter / 0.1) * 8 : 0
  context.save()
  context.translate(Math.sin(time * 70) * kick, Math.cos(time * 63) * kick * 0.6)
  drawNet(
    context,
    scene.net,
    impact,
    {
      time,
      heat: 1 - shatter,
      wave: shatter < 0.6 ? (shatter / 0.6) * Math.hypot(width, height) : 0,
      gather: progress(u, PHASE.neural),
      alpha: 1 - progress(u, PHASE.netOff),
    },
    palette,
  )
  drawFlash(context, scene, shatter)
  drawChips(context, scene.chips, shatter, time, 1 - progress(u, CHIPS_OFF))
  drawShards(context, scene.shards, shatter, width, height)
  context.restore()
}
