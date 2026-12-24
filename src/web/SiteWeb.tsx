import { useEffect, useRef } from 'react'
import { readPalette } from '../storm/pane'
import { buildGlyphs } from './glyphs'
import { buildWeb, drawWeb, type Web, type WebStyle } from './web'

const MAX_DPR = 1.5
/** It drifts slowly, so half the frame rate is indistinguishable. */
const FRAME_MS = 1000 / 30

/**
 * The quiet version of the hero's web, behind every other section. It steps
 * aside while the hero or the storm is showing its own.
 */
export function SiteWeb({ reducedMotion, theme }: { reducedMotion: boolean; theme: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    let web: Web | null = null
    let style: WebStyle | null = null
    let frame = 0
    let last = 0

    const draw = (now: number) => {
      if (!web || !style) return
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      drawWeb(context, web, reducedMotion ? 0 : now / 1000, style)
    }

    const build = () => {
      const [width, height] = [canvas.clientWidth, canvas.clientHeight]
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const palette = readPalette()
      const narrow = width < 700
      web = buildWeb(width, height, narrow ? 22 : 56, narrow ? 2 : 5, 29)
      style = { line: palette.gold, lineAlpha: 0.11, glyphs: buildGlyphs(palette.gold, 12), glyphAlpha: 0.26 }
      draw(performance.now())
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      const hidden = document.documentElement.matches('.war-on, .storm-net')
      if (hidden || now - last < FRAME_MS) return
      last = now
      draw(now)
    }

    // A phone's toolbar fires resize over and over while it slides; rebuild once it settles.
    let settle = 0
    const rebuild = () => {
      window.clearTimeout(settle)
      settle = window.setTimeout(build, 200)
    }

    build()
    window.addEventListener('resize', rebuild)
    if (!reducedMotion) frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      window.removeEventListener('resize', rebuild)
    }
  }, [reducedMotion, theme])

  return <canvas ref={ref} className="site-web" aria-hidden="true" />
}
