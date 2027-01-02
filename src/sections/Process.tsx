import { useEffect, useRef } from 'react'
import { SectionHeading } from '../components/SectionHeading'
import { mount, still, wake } from '../breaks/drawing/stage'
import { newStreet, step } from '../breaks/drawing/rooms/steps'
import { PROCESS } from '../data/services'
import '../breaks/process.css'

/**
 * Four drawings on one street. Aryan walks to whichever step is pointed at, and
 * the pointer does that step's work in the drawing.
 */
export function Process() {
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const element = list.current
    if (!element) return
    const street = newStreet(still)
    const items = [...element.querySelectorAll<HTMLElement>('[data-step]')]
    const stacked = matchMedia('(max-width: 60rem)')
    const hovers = matchMedia('(hover: hover) and (pointer: fine)')
    const stop = new AbortController()
    const { signal } = stop

    const go = (index: number, over = true) => {
      if (street.active === index && street.over === over) return
      street.active = index
      street.over = over
      items.forEach((item, at) => item.toggleAttribute('data-on', over && at === index))
      wake()
    }

    const rooms = items.map((item, index) => {
      item.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && go(index), { signal })
      item.addEventListener('pointermove', (event) => event.pointerType === 'mouse' && still() && wake(), { signal })
      item.addEventListener('click', () => go(index), { signal })
      return mount(item.querySelector('canvas')!, step(index, street))
    })
    element.addEventListener('pointerleave', (event) => event.pointerType === 'mouse' && go(street.active, false), { signal })

    // Without a mouse, the step nearest the middle of the screen plays by itself.
    const nearest = () => {
      street.stacked = stacked.matches
      if (hovers.matches || !stacked.matches) return
      const middle = innerHeight * 0.45
      const gaps = items.map((item) => {
        const box = item.querySelector('canvas')!.getBoundingClientRect()
        return Math.abs(box.top + box.height / 2 - middle)
      })
      const best = gaps.indexOf(Math.min(...gaps))
      go(best, gaps[best] < innerHeight * 0.45)
    }
    addEventListener('scroll', nearest, { passive: true, signal })
    stacked.addEventListener('change', nearest, { signal })
    nearest()

    return () => {
      stop.abort()
      rooms.forEach((room) => room.destroy())
    }
  }, [])

  return (
    <section id="process" aria-labelledby="process-heading" className="launch section-pad">
      <div className="launch-sheet">
        <div className="launch-head">
          <SectionHeading id="process-heading" eyebrow="Process" title="From demo to launch." />
          <p className="max-w-sm text-lg leading-relaxed text-muted">
            The dangerous problems come first. <span className="launch-try">Move over a step to do the work yourself.</span>
          </p>
        </div>
        <ol ref={list} className="stages">
          {PROCESS.map((each, index) => (
            <li key={each.name} data-step={index}>
              <canvas aria-hidden="true" />
              <div className="stage-words">
                <h3 className="font-display font-bold text-parchment">{each.name}</h3>
                <p className="text-parchment/90">{each.body}</p>
                <p className="text-muted">
                  <strong className="text-gold">You get</strong> {each.get.charAt(0).toLowerCase() + each.get.slice(1)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
