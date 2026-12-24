import type Lenis from 'lenis'

/** The active smooth scroller, so code outside the scroll hook can move the page. */
let lenis: Lenis | null = null

export const scroller = {
  attach(instance: Lenis | null): void {
    lenis = instance
  },
  to(element: HTMLElement, immediate: boolean): void {
    if (lenis) lenis.scrollTo(element, { immediate, force: true })
    else element.scrollIntoView({ behavior: 'instant' })
  },
  /** Stops the page moving behind a dialog, and lets it go again. */
  hold(held: boolean): void {
    if (held) lenis?.stop()
    else lenis?.start()
    document.documentElement.style.overflow = held ? 'hidden' : ''
  },
  /** Straight to a scroll position, in pixels from the top. */
  at(y: number): void {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
    else window.scrollTo({ top: y, behavior: 'instant' })
  },
}
