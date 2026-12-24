/** Scroll velocity (Lenis units) treated as "as fast as it gets". */
const MAX_VELOCITY = 60
const REST_CUTOFF = 800
const CUTOFF_RANGE = 1600
const SWELL_RANGE = 0.25

export interface Mix {
  /** Low-pass cutoff in Hz. */
  cutoff: number
  /** Gain multiplier on the music bus. */
  swell: number
}

export function velocityToMix(velocity: number): Mix {
  const amount = Math.min(Math.abs(velocity) / MAX_VELOCITY, 1)
  return { cutoff: REST_CUTOFF + CUTOFF_RANGE * amount, swell: 1 + SWELL_RANGE * amount }
}

export function createCooldown(windowMs: number): (target: object, now: number) => boolean {
  const last = new WeakMap<object, number>()
  return (target, now) => {
    const previous = last.get(target)
    if (previous !== undefined && now - previous < windowMs) return false
    last.set(target, now)
    return true
  }
}

export const isAudioType = (contentType: string): boolean =>
  contentType.startsWith('audio/') || contentType === 'application/ogg'
