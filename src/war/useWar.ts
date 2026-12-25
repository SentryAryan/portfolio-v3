import { useEffect, type RefObject } from 'react'
import { invalidate } from '@react-three/fiber'
import { audioEngine } from '../audio/AudioEngine'
import { booted } from '../boot'
import { showViewfinder } from '../components/nav/aperture'
import { readPalette } from '../storm/pane'
import { clamp, smooth, type Point } from '../storm/timeline'
import { buildField, drawField, type Field } from './canvas'
import { CALLOUTS } from './content'
import { warStore } from './store'
import { CONTACT_AT, meetingPoint, RELEASE_AT, SWAP_AT, WAR, WAR_SCROLL, warriors } from './timeline'

/** The net and glows are soft, so one canvas pixel per CSS pixel is plenty. */
const MAX_DPR = 1
/** More progress than this in one frame is a jump, not a scroll, and stays silent. */
const JUMP = 0.35
/** Seconds per character of a callout, in scroll progress. */
const TYPING = 0.035

export interface WarRefs {
  section: RefObject<HTMLElement | null>
  canvas: RefObject<HTMLCanvasElement | null>
  text: RefObject<HTMLDivElement | null>
  title: RefObject<HTMLHeadingElement | null>
  callouts: RefObject<HTMLDivElement | null>
}

/** Matches the backing store to the element, at a capped pixel ratio. */
function sizeCanvas(target: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const [width, height] = [target.clientWidth, target.clientHeight]
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
  target.width = width * dpr
  target.height = height * dpr
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { width, height }
}

const part = (p: number, [start, end]: readonly [number, number]) => clamp((p - start) / (end - start))

/** The first scroll step throws the headline at the viewer and clears the overlay. */
function placeText({ text, title, callouts }: WarRefs, p: number): void {
  const gone = part(p, WAR.textOut)
  if (text.current) {
    // Out of reach of the keyboard once it has all but faded.
    text.current.toggleAttribute('inert', gone > 0.5)
    text.current.style.opacity = String(1 - smooth(gone))
    text.current.style.visibility = gone >= 1 ? 'hidden' : 'visible'
  }
  if (title.current) title.current.style.transform = `scale(${1 + 0.38 * gone * gone})`

  CALLOUTS.forEach((callout, i) => {
    const element = callouts.current?.children[i] as HTMLElement | undefined
    if (!element) return
    const shown = p > callout.from && p < callout.to
    element.style.opacity = shown ? String(1 - smooth(part(p, [callout.to - 0.04, callout.to]))) : '0'
    if (!shown) return
    const typed = Math.ceil(clamp((p - callout.from) / TYPING) * callout.text.length)
    const percent = Math.round(part(p, [callout.from + 0.02, callout.from + 0.09]) * 100)
    const status = typed < callout.text.length ? '' : percent < 100 ? ` ${percent}%` : ' OK'
    const line = callout.text.slice(0, typed) + status
    if (element.textContent !== line) element.textContent = line
  })
}

/** Light bursting from the meeting point, then a full white-out. Appended to the body so it covers the page. */
function createLight() {
  const flash = document.createElement('div')
  flash.className = 'war-flash'
  const white = document.createElement('div')
  white.className = 'war-white'
  for (const element of [flash, white]) element.setAttribute('aria-hidden', 'true')
  document.body.append(flash, white)

  return {
    set(p: number, meet: Point): void {
      const released = p >= RELEASE_AT
      // Scrubbed on the way in; let go over time once the white has peaked.
      flash.style.transition = white.style.transition = released ? 'opacity 0.45s ease, visibility 0s 0.46s' : 'none'
      const lit = released ? 0 : smooth(part(p, WAR.flash))
      const scale = 0.04 + part(p, WAR.flash) ** 1.4
      flash.style.opacity = String(lit)
      flash.style.visibility = lit > 0.002 ? 'visible' : 'hidden'
      flash.style.transform = `translate3d(${meet.x}px, ${meet.y}px, 0) scale(${scale})`
      const full = released ? 0 : smooth(part(p, WAR.white))
      white.style.opacity = String(full)
      white.style.visibility = full > 0.002 ? 'visible' : 'hidden'
    },
    remove(): void {
      flash.remove()
      white.remove()
    },
  }
}

export function useWar(refs: WarRefs, reducedMotion: boolean, theme: string): void {
  useEffect(() => {
    const section = refs.section.current
    if (!section) return

    // Still image: the two Gadas stand ready, and give way once the hero has gone.
    if (reducedMotion) {
      const update = () => {
        warStore.set({ active: window.scrollY < window.innerHeight * 0.6, p: 0 })
        invalidate()
      }
      update()
      window.addEventListener('scroll', update, { passive: true })
      return () => {
        window.removeEventListener('scroll', update)
        warStore.set({ active: false, p: 0 })
      }
    }

    const canvas = refs.canvas.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const light = createLight()
    let field: Field | null = null
    let palette = readPalette()
    let pointer: Point | null = null
    let frame = 0
    let previous = 1
    // Measured in the stage's own units, so a phone's collapsing toolbar cannot skew it.
    const progress = () => clamp(-section.getBoundingClientRect().top / (canvas.clientHeight * WAR_SCROLL))
    let drawn = true

    const resize = () => {
      const { width, height } = sizeCanvas(canvas, context)
      palette = readPalette()
      field = buildField(width, height, palette)
    }

    const render = (now: number) => {
      if (!field) return
      const p = progress()
      const { width, height } = field
      const active = p < SWAP_AT
      warStore.set({ active, p, stage: { width, height } })
      light.set(p, meetingPoint(width, height))
      placeText(refs, p)
      // The blow lands once, on the way down.
      if (previous < CONTACT_AT && p >= CONTACT_AT && p - previous < JUMP) audioEngine.effect('clash')
      previous = p
      if (active) {
        drawField(context, field, { pair: warriors(p, now / 1000, width, height), p, time: now / 1000, pointer }, palette)
        drawn = true
      } else if (drawn) {
        context.clearRect(0, 0, width, height)
        drawn = false
      }
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      render(now)
    }
    // Idle once the hero is gone, after one last frame that settles its state.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(loop)
      else render(performance.now())
    })

    const track = (event: PointerEvent) => {
      pointer = event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null
    }

    // Arriving at the top racks the lens into focus, viewfinder and all, once it can be seen.
    let gone = false
    if (window.scrollY < 10) void booted.then(() => !gone && showViewfinder())
    // A reload further down must not replay the blow.
    resize()
    previous = progress()
    visibility.observe(section)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', track, { passive: true })
    return () => {
      gone = true
      visibility.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', track)
      light.remove()
      warStore.set({ active: false, p: 0 })
    }
  }, [refs, reducedMotion, theme])
}
