import { useEffect, type RefObject } from 'react'
import { audioEngine } from '../audio/AudioEngine'
import { placeCard } from './card'
import type { Flip } from './flip'
import { readPalette } from './pane'
import { buildScene, drawScene, type Scene } from './scene'
import { strikeStore } from './strike'
import { clamp, PHASE, progress, smooth, strikePose, TOTAL_UNITS } from './timeline'

const MAX_DPR = 1.5
/** More scroll than this in one frame is a jump, and stays silent. */
const JUMP = 0.5
/** Past this the glass and net are gone, so the canvas is left empty. */
const CANVAS_END = 1.85
/** Height of the headline block's centre, as a fraction of the stage. */
const ANSWER_TOP = 0.46

export interface StormRefs {
  section: RefObject<HTMLElement | null>
  canvas: RefObject<HTMLCanvasElement | null>
  problem: RefObject<HTMLHeadingElement | null>
  answer: RefObject<HTMLDivElement | null>
  card: RefObject<HTMLDivElement | null>
  slab: RefObject<HTMLDivElement | null>
}

interface StormOptions {
  reducedMotion: boolean
  /** The visitor's own turning of the card. */
  flip: Flip
  /** Told when the card has changed sides, however it happened. */
  onSide: () => void
  theme: string
}

/** Positions the DOM layers for a scroll position. */
function placeText({ problem, answer }: StormRefs, u: number): void {
  if (problem.current) {
    const gone = progress(u, [PHASE.shatter[0], PHASE.shatter[0] + 0.12])
    problem.current.style.opacity = String(1 - gone)
    problem.current.style.transform = `translateY(${-40 * gone}px)`
  }
  // The words hold the middle of the screen, then clear it for the card.
  const lift = smooth(progress(u, PHASE.move))
  if (answer.current) {
    answer.current.style.opacity = String(progress(u, PHASE.title) * (1 - lift))
    answer.current.style.transform = `translateY(${-0.22 * lift * window.innerHeight}px)`
    const headline = answer.current.firstElementChild as HTMLElement
    // A sweep of light crosses the finished words.
    headline.style.setProperty('--shine', `${100 - 100 * progress(u, [PHASE.title[1], PHASE.sub[1]])}%`)
    const sub = answer.current.lastElementChild as HTMLElement
    sub.style.opacity = String(progress(u, PHASE.sub))
    sub.style.translate = `0 ${14 * (1 - progress(u, PHASE.sub))}px`
  }
}

/** Drives the storm from the section's scroll position while it is on screen. */
export function useStorm(refs: StormRefs, { reducedMotion, flip, onSide, theme }: StormOptions): void {
  useEffect(() => {
    if (reducedMotion) return
    const section = refs.section.current
    const canvas = refs.canvas.current
    const context = canvas?.getContext('2d')
    if (!section || !canvas || !context) return

    let scene: Scene | null = null
    let frame = 0
    let painted = false
    let previous: number | null = null

    const build = () => {
      const [width, height] = [canvas.clientWidth, canvas.clientHeight]
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const block = refs.answer.current
      const headline = block?.firstElementChild as HTMLElement | null | undefined
      const style = headline ? getComputedStyle(headline) : null
      // The net has to gather exactly where the real headline will appear.
      const y = block && headline ? height * ANSWER_TOP - block.offsetHeight / 2 + headline.offsetHeight / 2 : height * ANSWER_TOP
      const font = style ? `${style.fontWeight} ${style.fontSize} ${style.fontFamily}` : '900 64px serif'
      scene = buildScene(width, height, dpr, readPalette(), { font, y })
    }

    const render = (now: number) => {
      frame = requestAnimationFrame(render)
      if (!scene) return
      const { top } = section.getBoundingClientRect()
      const u = clamp(-top / scene.height, 0, TOTAL_UNITS)
      if (u <= CANVAS_END) {
        drawScene(context, scene, u, now / 1000)
        painted = true
      } else if (painted) {
        context.clearRect(0, 0, scene.width, scene.height)
        painted = false
      }
      // Each blow sounds once, as it happens on the way down.
      if (previous !== null && u - previous < JUMP) {
        if (previous < PHASE.crack[0] && u >= PHASE.crack[0]) audioEngine.effect('strike')
        if (previous < PHASE.shatter[0] && u >= PHASE.shatter[0]) audioEngine.effect('shatter')
      }
      previous = u
      // The page's quiet web waits until this one has gone.
      document.documentElement.classList.toggle('storm-net', u < PHASE.netOff[1] && top < scene.height * 0.5)
      placeText(refs, u)
      const { card, slab } = refs
      if (card.current && slab.current) placeCard({ card: card.current, slab: slab.current }, u, flip, now)
      onSide()
      const pose = strikePose(u, { x: scene.impact.x / scene.width, y: scene.impact.y / scene.height }, scene.width < scene.height)
      strikeStore.set(top <= scene.height * 0.5 ? pose : { ...pose, weight: 0 })
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previous = null
      strikeStore.reset()
      document.documentElement.classList.remove('storm-net')
    }

    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
      else if (!frame) {
        if (!scene) build()
        frame = requestAnimationFrame(render)
      }
    })

    let settle = 0
    const rebuild = () => {
      window.clearTimeout(settle)
      settle = window.setTimeout(() => scene && build(), 150)
    }

    // Sprites bake the fonts in, so build after they have loaded.
    let disposed = false
    void document.fonts.ready.then(() => !disposed && visibility.observe(section))
    window.addEventListener('resize', rebuild)
    return () => {
      disposed = true
      visibility.disconnect()
      window.removeEventListener('resize', rebuild)
      window.clearTimeout(settle)
      stop()
    }
  }, [refs, reducedMotion, flip, onSide, theme])
}
