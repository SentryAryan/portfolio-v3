/** Camera-aperture "snapshot" used for navbar jumps and for opening a work card. */

const BLADES = 7
const CLOSE_MS = 300
const HOLD_MS = 90
const OPEN_MS = 450
const HUD_MS = 1400
const STALL_MS = 250
const MAX_DPR = 2

interface Iris {
  /** 1 is fully open, 0 closed. */
  radius: number
  twist: number
  glint: number
}

const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function cssColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

const readColors = () => ({
  blade: cssColor('--color-obsidian'),
  body: cssColor('--color-charcoal'),
  edge: cssColor('--color-gold'),
  glow: cssColor('--color-saffron'),
})

function drawIris(context: CanvasRenderingContext2D, width: number, height: number, iris: Iris, colors: ReturnType<typeof readColors>): void {
  const diagonal = Math.hypot(width, height)
  const inner = iris.radius * diagonal * 0.75
  const far = diagonal * 2
  context.clearRect(0, 0, width, height)

  for (let blade = 0; blade < BLADES; blade++) {
    const angle = (blade * Math.PI * 2) / BLADES + iris.twist
    const [nx, ny] = [Math.cos(angle), Math.sin(angle)]
    const [tx, ty] = [-ny, nx]
    const [px, py] = [width / 2 + nx * inner, height / 2 + ny * inner]
    // Each edge stops at the opening's corner, so the closed blades meet in one point.
    const half = Math.tan(Math.PI / BLADES) * inner + 0.5
    const start: [number, number] = [px - tx * far, py - ty * far]
    const end: [number, number] = [px + tx * half, py + ty * half]

    const fill = context.createLinearGradient(px, py, px + nx * diagonal * 0.5, py + ny * diagonal * 0.5)
    fill.addColorStop(0, colors.body)
    fill.addColorStop(1, colors.blade)
    context.fillStyle = fill
    context.beginPath()
    context.moveTo(...start)
    context.lineTo(...end)
    context.lineTo(end[0] + nx * far, end[1] + ny * far)
    context.lineTo(start[0] + nx * far, start[1] + ny * far)
    context.fill()

    for (const [color, lineWidth, alpha] of [[colors.glow, 14, 0.12], [colors.glow, 4, 0.3], [colors.edge, 1, 0.85]] as const) {
      context.strokeStyle = color
      context.lineWidth = lineWidth
      context.globalAlpha = alpha
      context.beginPath()
      context.moveTo(...start)
      context.lineTo(...end)
      context.stroke()
    }
    context.globalAlpha = 1
  }

  if (iris.glint > 0.01) {
    const size = Math.min(width, height) * 0.18
    const glint = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, size)
    glint.addColorStop(0, colors.edge)
    glint.addColorStop(1, 'transparent')
    context.globalAlpha = iris.glint * 0.6
    context.fillStyle = glint
    context.fillRect(width / 2 - size, height / 2 - size, size * 2, size * 2)
    context.globalAlpha = 1
  }
}

function tween(from: Iris, to: Iris, duration: number, draw: (iris: Iris) => void): Promise<void> {
  return new Promise((resolve) => {
    const started = performance.now()
    let done = false
    // Frames stop in covered or background windows; never leave the blades shut.
    const giveUp = window.setTimeout(() => finish(), duration + STALL_MS)
    const finish = () => {
      done = true
      window.clearTimeout(giveUp)
      resolve()
    }
    const step = (now: number) => {
      if (done) return
      const t = Math.min(1, Math.max(0, (now - started) / duration))
      const e = easeInOut(t)
      draw({
        radius: from.radius + (to.radius - from.radius) * e,
        twist: from.twist + (to.twist - from.twist) * e,
        glint: from.glint + (to.glint - from.glint) * e,
      })
      if (t < 1) requestAnimationFrame(step)
      else finish()
    }
    requestAnimationFrame(step)
  })
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/**
 * Puts an overlay over everything, open dialogs included: those sit in the
 * browser's top layer, which no z-index reaches. Calling again moves it back up.
 */
function raise(overlay: HTMLElement): void {
  if (!overlay.isConnected) document.body.appendChild(overlay)
  if (!('showPopover' in overlay)) return
  overlay.popover = 'manual'
  if (overlay.matches(':popover-open')) overlay.hidePopover()
  overlay.showPopover()
}

/** Lens focus pull plus viewfinder brackets that lock green. Styled in index.css. */
export function showViewfinder(): void {
  const overlay = document.createElement('div')
  overlay.className = 'snapshot'
  overlay.setAttribute('aria-hidden', 'true')
  overlay.innerHTML =
    '<div class="snapshot-rack"></div><div class="snapshot-hud"><i></i><i></i><i></i><i></i><span><b></b>AF</span></div>'
  raise(overlay)
  window.setTimeout(() => overlay.remove(), HUD_MS)
}

let running = false
/** A jump asked for while the blades are busy; only the latest one matters. */
let queued: (() => void) | null = null

/** Closes the blades, calls `swap` while the screen is covered, then opens into a focus pull. */
export async function snapshot(swap: () => void): Promise<void> {
  if (running) {
    queued = swap
    return
  }
  running = true
  const canvas = document.createElement('canvas')
  canvas.className = 'aperture'
  canvas.setAttribute('aria-hidden', 'true')
  const context = canvas.getContext('2d')

  try {
    if (!context) {
      swap()
      return
    }
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    const [width, height] = [window.innerWidth, window.innerHeight]
    canvas.width = width * dpr
    canvas.height = height * dpr
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    raise(canvas)
    const colors = readColors()
    const draw = (iris: Iris) => drawIris(context, width, height, iris, colors)

    await tween({ radius: 1, twist: 0.4, glint: 0 }, { radius: 0, twist: 1.3, glint: 1 }, CLOSE_MS, draw)
    swap()
    // `swap` may have opened a dialog on top of the shut blades.
    raise(canvas)
    await wait(HOLD_MS)
    showViewfinder()
    await tween({ radius: 0, twist: 1.3, glint: 1 }, { radius: 1, twist: 2.2, glint: 0 }, OPEN_MS, draw)
  } finally {
    canvas.remove()
    running = false
    const next = queued
    queued = null
    // A second jump gets the full cover too, never a bare scroll.
    if (next) void snapshot(next)
  }
}
