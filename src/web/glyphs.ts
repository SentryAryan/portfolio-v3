/** राम and ॐ, pre-rendered once so a web can stamp hundreds of them per frame. */

export const GLYPHS = ['राम', 'ॐ'] as const

export interface Glyph {
  canvas: HTMLCanvasElement
  width: number
  height: number
}

/** System Devanagari faces; no webfont to wait for. */
const FONT = "'Nirmala UI', 'Noto Sans Devanagari', 'Kohinoor Devanagari', Mangal, sans-serif"
/** Sprites are drawn at twice their size so they stay sharp on dense screens. */
const SCALE = 2

export function buildGlyphs(color: string, size: number): Glyph[] {
  return GLYPHS.map((text) => {
    const width = Math.ceil(size * 2.4)
    const height = Math.ceil(size * 1.8)
    const canvas = document.createElement('canvas')
    canvas.width = width * SCALE
    canvas.height = height * SCALE
    const context = canvas.getContext('2d')
    if (context) {
      context.scale(SCALE, SCALE)
      context.font = `600 ${size}px ${FONT}`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillStyle = color
      context.fillText(text, width / 2, height / 2)
    }
    return { canvas, width, height }
  })
}

/** Stamps राम or ॐ, alternating by index, centred on the point. */
export function drawGlyph(context: CanvasRenderingContext2D, glyphs: Glyph[], index: number, x: number, y: number, scale = 1): void {
  const glyph = glyphs[index % glyphs.length]
  const [width, height] = [glyph.width * scale, glyph.height * scale]
  context.drawImage(glyph.canvas, x - width / 2, y - height / 2, width, height)
}
