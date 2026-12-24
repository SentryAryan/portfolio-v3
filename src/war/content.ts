export const WAR_COPY = {
  trust: 'Jai Bajrangbali · From demo to lakhs of users',
  hud: { camera: 'REC · AS-CAM 01', exposure: 'ISO 100 · f/8 · 1/125', focus: 'AF-S · ', locked: 'FOCUS LOCK', format: '4K · RAW' },
} as const

export interface Callout {
  text: string
  /** Position as fractions of the viewport. */
  x: number
  y: number
  from: number
  to: number
}

const call = (text: string, x: number, y: number, from: number): Callout => ({ text, x, y, from, to: Math.min(from + 0.24, 0.78) })

/** Loading lines that pop up on the net while the charge builds. */
export const CALLOUTS: readonly Callout[] = [
  call('Lifting the Gada', 0.1, 0.24, 0.07),
  call('Indexing the database', 0.66, 0.78, 0.11),
  call('Warming the nagada', 0.12, 0.84, 0.18),
  call('Queuing the jobs', 0.76, 0.6, 0.24),
  call('Blowing the shankh', 0.3, 0.14, 0.3),
  call('Caching the hot path', 0.08, 0.46, 0.36),
  call('Load test: 1 lakh users', 0.64, 0.14, 0.42),
  call('Gathering strength', 0.42, 0.88, 0.48),
  call('Charging', 0.74, 0.42, 0.54),
]
