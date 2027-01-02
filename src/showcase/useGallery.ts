import { useEffect, useRef, type RefObject } from 'react'
import { track as capture } from '../analytics/analytics'
import { depth, fling, glide, START, wrap, type Marquee } from './marquee'

/** Sideways travel, in pixels, that turns a press into a drag. */
const DRAG_START = 6
/** A hand that rested this long before letting go has not flung the row. */
const RESTED_MS = 80

/**
 * Drifts the row for ever and lets it be taken hold of: by dragging, by a
 * sideways wheel or trackpad swipe, or by tabbing to a card. The row holds its
 * cards twice, so one copy can stand in while the other wraps round.
 */
export function useGallery(track: RefObject<HTMLUListElement | null>, reducedMotion: boolean, paused: boolean): void {
  const stopped = useRef(paused)
  useEffect(() => {
    stopped.current = paused
  }, [paused])

  useEffect(() => {
    const row = track.current
    if (reducedMotion || !row) return

    let state: Marquee = START
    let frame = 0
    let last = 0
    let loop = 0
    let pointer: number | null = null
    let startX = 0
    let lastX = 0
    let lastAt = 0
    let speed = 0
    let dragged = false
    let focused = false
    let houses: { card: HTMLElement; centre: number; side: string }[] = []
    let screen = 0

    const measure = () => {
      const cards = row.children
      const first = cards[0] as HTMLElement | undefined
      const copy = cards[cards.length / 2] as HTMLElement | undefined
      loop = first && copy ? copy.offsetLeft - first.offsetLeft : 0
      screen = window.innerWidth
      // Measured once, so turning the houses costs no layout while the row drifts.
      houses = Array.from(cards as HTMLCollectionOf<HTMLElement>, (card) => ({
        card,
        centre: card.offsetLeft - row.offsetLeft + card.offsetWidth / 2,
        side: '',
      }))
    }
    const place = () => {
      row.style.transform = `translate3d(${-state.x}px, 0, 0)`
      for (const house of houses) {
        const side = depth(house.centre - state.x, screen).toFixed(2)
        if (side === house.side) continue
        house.side = side
        house.card.style.setProperty('--p', side)
      }
    }
    const shift = (by: number) => {
      state = { x: wrap(state.x + by, loop), speed: 0, idle: 0 }
      place()
    }

    const render = (now: number) => {
      frame = requestAnimationFrame(render)
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      state = glide(state, dt, loop, pointer !== null, focused || stopped.current)
      place()
    }

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || pointer !== null) return
      pointer = event.pointerId
      startX = lastX = event.clientX
      lastAt = event.timeStamp
      speed = 0
      dragged = false
      state = { ...state, speed: 0, idle: 0 }
    }
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      if (!dragged) {
        if (Math.abs(event.clientX - startX) < DRAG_START) return
        dragged = true
        lastX = startX
        // Captured only now, so a plain click still lands on the card.
        row.setPointerCapture(event.pointerId)
        row.classList.add('is-held')
        capture('gallery_dragged')
      }
      const dx = event.clientX - lastX
      speed = (-dx / Math.max(1, event.timeStamp - lastAt)) * 1000
      lastX = event.clientX
      lastAt = event.timeStamp
      shift(-dx)
    }
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      // A cancel means the browser took the gesture to scroll the page: that is no fling.
      const flung = event.type === 'pointerup' && dragged && event.timeStamp - lastAt <= RESTED_MS
      release()
      if (flung) state = { ...state, speed: fling(speed) }
    }
    // Also for a window that loses focus mid-drag, which may never send the pointerup.
    const release = () => {
      pointer = null
      row.classList.remove('is-held')
    }
    // The click that ends a drag must not open the card under the hand.
    const click = (event: MouseEvent) => {
      // A click from the keyboard or a screen reader counts no presses, and is never the end of a drag.
      if (!dragged || event.detail === 0) return
      event.preventDefault()
      event.stopPropagation()
      dragged = false
    }
    const wheel = (event: WheelEvent) => {
      const sideways = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX
      if (!sideways || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return
      event.preventDefault()
      shift(sideways)
    }
    const focusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement
      // A mouse click focuses too, and must not move the row.
      if (!target.matches(':focus-visible')) return
      focused = true
      const card = target.closest('li')
      if (card) shift(card.offsetLeft - row.offsetLeft - 24 - state.x)
    }
    const focusOut = () => (focused = false)

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(render)
    })
    const resize = new ResizeObserver(measure)
    measure()
    visibility.observe(row.parentElement ?? row)
    resize.observe(row)
    row.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('blur', release)
    row.addEventListener('click', click, true)
    row.addEventListener('wheel', wheel, { passive: false })
    row.addEventListener('focusin', focusIn)
    row.addEventListener('focusout', focusOut)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resize.disconnect()
      row.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('blur', release)
      row.removeEventListener('click', click, true)
      row.removeEventListener('wheel', wheel)
      row.removeEventListener('focusin', focusIn)
      row.removeEventListener('focusout', focusOut)
      row.style.transform = ''
      for (const house of houses) house.card.style.removeProperty('--p')
    }
  }, [track, reducedMotion])
}
