import type { StrikePose } from './timeline'

const IDLE: StrikePose = { weight: 0, headX: 0, headY: 0, tilt: 0 }

/** Written by the storm scene, read by the Gada rig every frame. */
let current: StrikePose = IDLE

export const strikeStore = {
  get: (): StrikePose => current,
  set(pose: StrikePose): void {
    current = pose
    // Lifts the 3D layer above the glass while the Gada is striking it.
    document.documentElement.classList.toggle('storm-striking', pose.weight > 0.01)
  },
  reset(): void {
    this.set(IDLE)
  },
}
