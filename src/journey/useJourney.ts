import { useEffect, type RefObject } from 'react'
import { audioEngine } from '../audio/AudioEngine'
import { createCooldown } from '../audio/math'
import { readPalette, type Palette } from '../storm/pane'
import { journeyStore } from './store'
import { arrives, journeyPose, lineY, onStage, sectionUnits, type JourneyPose, type Reveal } from './timeline'

const MAX_DPR = 1.25
/** Scrolling to and fro over the arrival must not stack one call on another. */
const ARRIVAL_REST_MS = 8000

export interface JourneyRefs {
  section: RefObject<HTMLElement | null>
  canvas: RefObject<HTMLCanvasElement | null>
  track: RefObject<HTMLDivElement | null>
}

function strokeLine(context: CanvasRenderingContext2D, pan: number, from: number, to: number, width: number, height: number, lift: number) {
  context.beginPath()
  for (let x = from; x <= to; x += 14) {
    const y = lineY(x, width, height) + lift
    if (x === from) context.moveTo(x - pan * width, y)
    else context.lineTo(x - pan * width, y)
  }
  context.stroke()
}

/** The flight path: faint ahead, lit behind him, with sparks where he is. */
function drawPath(context: CanvasRenderingContext2D, pose: JourneyPose, width: number, height: number, time: number, palette: Palette) {
  context.clearRect(0, 0, width, height)
  const { pan } = pose
  const here = Math.max(0, pose.head)
  context.save()
  context.globalCompositeOperation = 'lighter'
  context.lineCap = 'round'
  context.strokeStyle = palette.gold
  context.globalAlpha = 0.2
  context.lineWidth = 1
  strokeLine(context, pan, 0, width * 2, width, height, 0)
  strokeLine(context, pan, 0, width * 2, width, height, 9)

  // Three widths of the same stroke stand in for a blur, which costs too much per frame.
  for (const [lineWidth, alpha, color] of [[12, 0.1, palette.saffron], [5, 0.3, palette.saffron], [1.6, 0.95, palette.parchment]] as const) {
    context.strokeStyle = color
    context.globalAlpha = alpha
    context.lineWidth = lineWidth
    strokeLine(context, pan, 0, here, width, height, 0)
  }

  // The bright point the light is being drawn from.
  if (here > 0) {
    const [x, y] = [here - pan * width, lineY(here, width, height)]
    const glow = context.createRadialGradient(x, y, 0, x, y, 26)
    glow.addColorStop(0, palette.parchment)
    glow.addColorStop(0.25, palette.ember)
    glow.addColorStop(1, 'transparent')
    context.globalAlpha = 0.9
    context.fillStyle = glow
    context.fillRect(x - 26, y - 26, 52, 52)
  }

  context.fillStyle = palette.ember
  for (let i = 0; i < 18; i++) {
    const trail = here - ((i * 23 + time * 90) % 320)
    if (trail < 0) continue
    context.globalAlpha = Math.max(0, 0.8 * (1 - (here - trail) / 320))
    context.fillRect(trail - pan * width, lineY(trail, width, height) + Math.sin(time * 4 + i * 2.1) * 11, 2.5, 2.5)
  }

  // Where he sets out from, and where the herb grows.
  context.globalAlpha = 0.75
  context.fillStyle = palette.gold
  context.font = `600 15px 'Nirmala UI', 'Noto Sans Devanagari', serif`
  context.textAlign = 'center'
  context.fillText('लंका', width * 0.04 - pan * width + 8, lineY(width * 0.04, width, height) + 28)
  context.fillText('द्रोणागिरि', width * (1.95 - pan) - 10, lineY(width * 1.95, width, height) + 28)
  context.restore()
}

/** Brings a panel's pieces in; each reads its own custom property. */
function revealPanel(panel: HTMLElement, reveal: Reveal) {
  for (const [name, value] of Object.entries(reveal)) {
    panel.style.setProperty(`--${name}`, value.toFixed(3))
    // Masks clip shadows, so they come off again once a piece has arrived.
    panel.classList.toggle(`in-${name}`, value >= 1)
  }
}

/** Pans the two panels, brings their pieces in and sweeps each card from before to after. */
function placePanels(track: HTMLElement, cards: HTMLElement[], pose: JourneyPose, width: number) {
  track.style.transform = `translate3d(${-pose.pan * width}px, 0, 0)`
  pose.reveals.forEach((reveal, i) => revealPanel(track.children[i] as HTMLElement, reveal))
  cards.forEach((card, i) => {
    card.style.setProperty('--wipe', String(pose.wipes[i]))
    const after = pose.wipes[i] > 0.5
    card.classList.toggle('is-after', after)
    // Read out only the picture that is showing.
    card.querySelector('.journey-before')?.setAttribute('aria-hidden', String(after))
    card.querySelector('.journey-after')?.setAttribute('aria-hidden', String(!after))
  })
}

/** Matches the backing store to the element, at a capped pixel ratio. */
function sizeCanvas(target: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const [width, height] = [target.clientWidth, target.clientHeight]
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
  target.width = width * dpr
  target.height = height * dpr
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { width, height }
}

export function useJourney(refs: JourneyRefs, reducedMotion: boolean, theme: string): void {
  useEffect(() => {
    if (reducedMotion) return
    const section = refs.section.current
    const canvas = refs.canvas.current
    const track = refs.track.current
    const context = canvas?.getContext('2d')
    if (!section || !canvas || !track || !context) return

    let frame = 0
    let previous: number | null = null
    const rested = createCooldown(ARRIVAL_REST_MS)
    let size = { width: 1, height: 1 }
    let palette = readPalette()
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.journey-card'))

    const resize = () => {
      size = sizeCanvas(canvas, context)
      palette = readPalette()
    }

    const render = (now: number) => {
      const u = sectionUnits(section.getBoundingClientRect().top, size.height)
      journeyStore.set({ active: onStage(u), u, stage: size })
      if (previous !== null && arrives(previous, u) && rested(section, now)) audioEngine.effect('arrival')
      previous = u
      const pose = journeyPose(u, size.width, size.height)
      placePanels(track, cards, pose, size.width)
      drawPath(context, pose, size.width, size.height, now / 1000, palette)
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      render(now)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(loop)
      else render(performance.now())
    })

    resize()
    visibility.observe(section)
    window.addEventListener('resize', resize)
    return () => {
      visibility.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      journeyStore.set({ active: false, u: 0, stage: size })
    }
  }, [refs, reducedMotion, theme])
}
