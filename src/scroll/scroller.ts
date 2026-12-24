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
}
