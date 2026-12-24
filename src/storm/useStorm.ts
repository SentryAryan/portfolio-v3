import { useEffect, type RefObject } from 'react'
import { audioEngine } from '../audio/AudioEngine'
import { readPalette } from './pane'
import { buildScene, drawScene, type Scene } from './scene'
import { strikeStore } from './strike'
import { cardAngle, clamp, easeOut, PHASE, progress, smooth, strikePose, TOTAL_UNITS } from './timeline'

const MAX_DPR = 1.5
/** Per second; the flip takes about half a second at any frame rate. */
const FLIP_RATE = 8
/** More scroll than this in one frame is a jump, and stays silent. */
const JUMP = 0.5
/** Past this the glass and net are gone, so the canvas is left empty. */
const CANVAS_END = 1.35
/** Height of the headline block's centre, as a fraction of the stage. */
const ANSWER_TOP = 0.22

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
  /** Extra half turn asked for with the flip button. */
  flipped: RefObject<boolean>
  theme: string
}

/** Positions the DOM layers for a scroll position. */
function placeText({ problem, answer, card, slab }: StormRefs, u: number, turn: number): void {
  if (problem.current) {
    const gone = progress(u, [PHASE.shatter[0], PHASE.shatter[0] + 0.12])
    problem.current.style.opacity = String(1 - gone)
    problem.current.style.transform = `translateY(${-40 * gone}px)`
  }
  const lift = smooth(progress(u, PHASE.move))
  if (answer.current) {
    const shown = progress(u, PHASE.title)
    answer.current.style.opacity = String(shown)
    answer.current.style.transform = `translateY(${-0.02 * lift * window.innerHeight}px)`
    const headline = answer.current.firstElementChild as HTMLElement
    headline.style.backgroundPositionX = `${100 - 100 * progress(u, [PHASE.title[0], PHASE.move[0]])}%`
    ;(answer.current.lastElementChild as HTMLElement).style.opacity = String(progress(u, PHASE.sub))
  }
  if (card.current && slab.current) {
    const entered = easeOut(progress(u, PHASE.card))
    card.current.style.opacity = String(entered)
    card.current.style.visibility = entered > 0 ? 'visible' : 'hidden'
    card.current.style.transform = `translate(${-22 * (1 - entered)}vw, ${34 * (1 - entered)}vh)`
    const angle = cardAngle(u) + turn
    slab.current.style.transform = `rotateY(${angle}deg)`
    // Only the face turned towards the viewer is read out.
    const demoFacing = Math.cos((angle * Math.PI) / 180) > 0
    if (slab.current.dataset.facing !== String(demoFacing)) {
      slab.current.dataset.facing = String(demoFacing)
      slab.current.querySelector('.storm-face-demo')?.setAttribute('aria-hidden', String(!demoFacing))
      slab.current.querySelector('.storm-face-production')?.setAttribute('aria-hidden', String(demoFacing))
    }
  }
}

/** Drives the storm from the section's scroll position while it is on screen. */
export function useStorm(refs: StormRefs, { reducedMotion, flipped, theme }: StormOptions): void {
  useEffect(() => {
    if (reducedMotion) return
    const section = refs.section.current
    const canvas = refs.canvas.current
    const context = canvas?.getContext('2d')
    if (!section || !canvas || !context) return

    let scene: Scene | null = null
    let frame = 0
    let turn = 0
    let last = 0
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
      const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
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
      turn += ((flipped.current ? 180 : 0) - turn) * (1 - Math.exp(-FLIP_RATE * elapsed))
      placeText(refs, u, turn)
      const pose = strikePose(u, { x: scene.impact.x / scene.width, y: scene.impact.y / scene.height }, scene.width < scene.height)
      strikeStore.set(top <= scene.height * 0.5 ? pose : { ...pose, weight: 0 })
    }

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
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
  }, [refs, reducedMotion, flipped, theme])
}
