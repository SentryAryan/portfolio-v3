import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { Theme } from '../config/themes'
import { KEYFRAMES, resolveStops, samplePose, type SectionBox, type SectionId, type Stop } from './choreography'
import { poseStore } from './poseStore'
import { scroller } from './scroller'
import { scrollState } from './scrollState'

gsap.registerPlugin(ScrollTrigger)

const RESIZE_SETTLE_MS = 150

function measureStops(): Stop[] {
  const sections: Partial<Record<SectionId, SectionBox>> = {}
  for (const { section } of KEYFRAMES) {
    const element = document.getElementById(section)
    if (!element) continue
    const box = element.getBoundingClientRect()
    sections[section] = { top: box.top + window.scrollY, height: box.height }
  }
  return resolveStops(sections, window.innerHeight, ScrollTrigger.maxScroll(window))
}

/** Smooth scrolling, Gada choreography and section reveals. All off for reduced motion. */
export function useScrollExperience(reducedMotion: boolean, theme: Theme): void {
  useEffect(() => {
    if (reducedMotion) {
      poseStore.set(KEYFRAMES[0].pose)
      const trigger = ScrollTrigger.create({
        trigger: '#storm',
        start: 'top 60%',
        end: 'max',
        toggleClass: { targets: document.documentElement, className: 'past-hero' },
      })
      return () => {
        trigger.kill()
        document.documentElement.classList.remove('past-hero')
      }
    }

    const lenis = new Lenis({ autoRaf: false, lerp: theme.lerp })
    scroller.attach(lenis)
    const tick = (seconds: number) => lenis.raf(seconds * 1000)
    lenis.on('scroll', () => {
      scrollState.report(lenis.velocity)
      ScrollTrigger.update()
    })
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const context = gsap.context(() => {
      let stops: Stop[] = []
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onRefresh: (self) => {
          stops = measureStops()
          poseStore.set(samplePose(stops, self.scroll()))
        },
        onUpdate: (self) => poseStore.set(samplePose(stops, self.scroll())),
      })

      gsap.set('[data-reveal]', { opacity: 0, y: 28 })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 90%',
        once: true,
        onEnter: (elements) =>
          gsap.to(elements, { opacity: 1, y: 0, duration: theme.revealDuration, ease: 'power3.out', stagger: 0.08 }),
      })
    })

    // Fonts, filters and drawers all change section heights after first layout.
    let settle = 0
    const observer = new ResizeObserver(() => {
      window.clearTimeout(settle)
      settle = window.setTimeout(() => ScrollTrigger.refresh(), RESIZE_SETTLE_MS)
    })
    const main = document.getElementById('main')
    if (main) observer.observe(main)

    return () => {
      observer.disconnect()
      window.clearTimeout(settle)
      context.revert()
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33) // GSAP's defaults
      scroller.attach(null)
      lenis.destroy()
    }
  }, [reducedMotion, theme])
}
