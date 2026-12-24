/** Latest scroll speed, shared by the Gada, the telemetry readout and the audio. */
const IDLE_AFTER_MS = 120

let speed = 0
let at = 0

export const scrollState = {
  report: (velocity: number): void => {
    speed = velocity
    at = performance.now()
  },
  /** Zero once scrolling has stopped reporting. */
  velocity: (): number => (performance.now() - at > IDLE_AFTER_MS ? 0 : speed),
}
