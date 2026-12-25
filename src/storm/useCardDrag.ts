import { useEffect, type RefObject } from 'react'
import type { Flip } from './flip'

/** Lets the card be taken hold of and turned. A mostly vertical swipe still scrolls. */
export function useCardDrag(card: RefObject<HTMLDivElement | null>, flip: Flip, onSettle: () => void): void {
  useEffect(() => {
    const element = card.current
    if (!element) return

    let pointer: number | null = null
    let lastX = 0
    let lastAt = 0
    let speed = 0

    const down = (event: PointerEvent) => {
      const onButton = (event.target as HTMLElement).closest('button')
      if (event.button !== 0 || onButton || !element.classList.contains('is-in')) return
      pointer = event.pointerId
      lastX = event.clientX
      lastAt = event.timeStamp
      speed = 0
      element.setPointerCapture(pointer)
      element.classList.add('is-held')
      flip.grab(performance.now())
    }

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      const width = element.getBoundingClientRect().width
      const dx = event.clientX - lastX
      const elapsed = Math.max(1, event.timeStamp - lastAt)
      speed = (dx / width) * (180 / elapsed)
      lastX = event.clientX
      lastAt = event.timeStamp
      flip.drag(dx, width)
    }

    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      pointer = null
      element.classList.remove('is-held')
      // A hand that rested before letting go has not flung it.
      flip.release(event.timeStamp - lastAt > 80 ? 0 : speed, performance.now())
      onSettle()
    }

    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', up)
    return () => {
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerup', up)
      element.removeEventListener('pointercancel', up)
    }
  }, [card, flip, onSettle])
}
