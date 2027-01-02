/**
 * Lifts the loading screen drawn by index.html once the Gada is in and the page is
 * drawing smoothly. The flight's models are most of the download and out of sight,
 * so they arrive afterwards; their warm-up may cost a brief hitch we accept.
 * A return visit in the same tab has no loading screen at all.
 */
const MIN_MS = 300
/** Frames this close together, this many in a row, mean the heavy work is over. */
const SMOOTH_FRAME_MS = 40
const SMOOTH_FRAMES = 4
const SETTLE_MS = 1000
/** Never hold the page hostage to a model that will not load. */
const MAX_MS = 8000
const FADE_MS = 300

let lift: () => void = () => {}
/** Resolves as the loading screen starts to fade, or at once when there is none. */
export const booted = new Promise<void>((resolve) => {
  lift = resolve
})

let arrive: () => void = () => {}
/** Resolves once the model the first screen needs has mounted. */
export const modelsLoaded = new Promise<void>((resolve) => {
  arrive = resolve
})

/** The Gada is in. */
export function gadaLoaded(): void {
  arrive()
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
        performance.mark('boot-lifted')
        screen?.classList.add('is-done')
        window.setTimeout(() => screen?.remove(), FADE_MS)
        // index.html reads this to leave the screen out next time.
        try {
          sessionStorage.setItem('booted', '1')
        } catch {
          // Private modes may refuse; the screen simply shows again.
        }
        lift()
      }),
    Math.max(0, MIN_MS - performance.now()),
  )
}

if (document.getElementById('boot')) window.setTimeout(finishBoot, MAX_MS)
else {
  requested = true
  lift()
}
