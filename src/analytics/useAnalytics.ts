import { useEffect } from 'react'
import { booted } from '../boot'
import { describePress } from './actions'
import { initAnalytics, track } from './analytics'
import { across, enter, leave, NEW_VISIT, SECTIONS, type Visit, type VisitEvent } from './sections'

function inView(): { section: string; depth: number } | null {
  const boxes = SECTIONS.flatMap((section) => {
    const rect = document.getElementById(section)?.getBoundingClientRect()
    return rect ? [{ section, top: rect.top, height: rect.height }] : []
  })
  return across(boxes, window.innerHeight)
}

export function useAnalytics(): void {
  useEffect(() => {
    let visit: Visit = NEW_VISIT
    let frame = 0
    let live = false
    // Development runs effects twice; the discarded run must not report anything.
    let disposed = false

    const apply = (result: { visit: Visit; events: VisitEvent[] }) => {
      visit = result.visit
      for (const [name, properties] of result.events) track(name, properties)
    }
    const look = () => {
      frame = 0
      if (!live || document.visibilityState === 'hidden') return
      const found = inView()
      if (found) apply(enter(visit, found.section, found.depth, performance.now()))
    }
    const onScroll = () => (frame ||= requestAnimationFrame(look))
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') apply(leave(visit, performance.now(), true))
      else look()
    }
    const onClick = (event: MouseEvent) => {
      const element = (event.target as Element).closest<HTMLElement>('a, button')
      if (!element) return
      const pressed = describePress({
        track: element.dataset.track,
        href: element.getAttribute('href') ?? undefined,
        label: element.getAttribute('aria-label') ?? undefined,
        text: element.textContent ?? undefined,
      })
      const section = element.closest('section[id]')?.id ?? (element.closest('header') ? 'navbar' : 'page')
      track('section_action', { section, ...pressed })
    }

    // Time behind the loading screen is nobody's reading time; how long it took is worth knowing.
    void booted.then(() => {
      if (disposed) return
      live = true
      track('page_ready', { seconds: Math.round(performance.now() / 100) / 10 })
      look()
    })
    void initAnalytics()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    // Capture phase, so a handler that stops the click does not hide it.
    document.addEventListener('click', onClick, true)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('click', onClick, true)
    }
  }, [])
}
