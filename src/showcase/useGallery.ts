import { useEffect, type RefObject } from 'react'
import { scroller } from '../scroll/scroller'

export interface GalleryRefs {
  section: RefObject<HTMLElement | null>
  track: RefObject<HTMLUListElement | null>
}

/** How far the row has to travel for its last card to come fully into view. */
const travel = (track: HTMLElement): number => Math.max(0, track.scrollWidth - document.documentElement.clientWidth)

function move(section: HTMLElement, track: HTMLElement): void {
  const distance = travel(track)
  const scrolled = Math.min(distance, Math.max(0, -section.getBoundingClientRect().top))
  track.style.transform = `translate3d(${-scrolled}px, 0, 0)`
}

/** Sizes the section so vertical scroll carries the row sideways. */
function fit(section: HTMLElement, track: HTMLElement): void {
  section.style.height = `calc(100svh + ${travel(track)}px)`
  move(section, track)
}

export function useGallery({ section, track }: GalleryRefs, reducedMotion: boolean): void {
  useEffect(() => {
    const outer = section.current
    const row = track.current
    if (reducedMotion || !outer || !row) return

    const onScroll = () => move(outer, row)
    const onResize = () => fit(outer, row)
    // A card reached by keyboard may be off to the side: scroll to where it shows.
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement
      // A mouse click focuses too, and must not move the page.
      if (!target.matches(':focus-visible')) return
      const card = target.closest('li')
      if (!card) return
      const offset = Math.min(travel(row), Math.max(0, card.offsetLeft - 24))
      scroller.at(outer.getBoundingClientRect().top + window.scrollY + offset)
    }

    fit(outer, row)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    row.addEventListener('focusin', onFocus)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      row.removeEventListener('focusin', onFocus)
      outer.style.height = ''
      row.style.transform = ''
    }
  }, [section, track, reducedMotion])
}
