import { partsToAwait, type Part } from './bootParts'

/**
 * Lifts the loading screen drawn by index.html once the 3D models are in and the
 * page is drawing smoothly, so neither stand-ins nor the work of loading is seen.
 * Touch screens are the exception: there the flight's models arrive after it lifts.
 * Their warm-up then runs while the page is in use, a possible brief hitch we accept.
 */
const MIN_MS = 900
/** Frames this close together, this many in a row, mean the heavy work is over. */
const SMOOTH_FRAME_MS = 40
const SMOOTH_FRAMES = 4
const SETTLE_MS = 1500
/** Never hold the page hostage to a model that will not load. */
const MAX_MS = 8000
const FADE_MS = 500

let lift: () => void = () => {}
/** Resolves as the loading screen starts to fade. */
export const booted = new Promise<void>((resolve) => {
  lift = resolve
})

/** A touch screen: the flight's models are fetched after the screen lifts, not behind it. */
export const journeyAfterLift = window.matchMedia('(pointer: coarse)').matches

const waiting = new Set<Part>(partsToAwait(journeyAfterLift))
let arrive: () => void = () => {}
/** Resolves once every model the first screens need has mounted. */
export const modelsLoaded = new Promise<void>((resolve) => {
  arrive = resolve
})

/** A model is in, or will never be and need not be waited for. */
export function bootPart(part: Part): void {
  waiting.delete(part)
  if (waiting.size === 0) arrive()
}

/** Calls `done` after a short run of quick frames, or anyway after a while. */
function whenSmooth(done: () => void): void {
  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    window.clearTimeout(giveUp)
    done()
  }
  // Frames stop in a background tab; the timer does not.
  const giveUp = window.setTimeout(finish, SETTLE_MS)
  let last = performance.now()
  let run = 0
  const step = (now: number) => {
    run = now - last < SMOOTH_FRAME_MS ? run + 1 : 0
    last = now
    if (run >= SMOOTH_FRAMES) finish()
    else if (!finished) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

let requested = false

export function finishBoot(): void {
  if (requested) return
  requested = true
  window.setTimeout(
    () =>
      whenSmooth(() => {
        const screen = document.getElementById('boot')
        screen?.classList.add('is-done')
        window.setTimeout(() => screen?.remove(), FADE_MS)
        lift()
      }),
    Math.max(0, MIN_MS - performance.now()),
  )
}

window.setTimeout(finishBoot, MAX_MS)
