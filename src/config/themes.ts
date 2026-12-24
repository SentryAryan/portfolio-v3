import type { LightId, ThemeId } from './options'

/** The three visual directions. Colours and type live in index.css under [data-theme]. */
export interface Theme {
  label: string
  blurb: string
  /** Lighting preset used until one is picked explicitly. */
  light: LightId
  /** How quickly the camera catches up with the scroll target. Lower glides. */
  damping: number
  /** Idle rotation, radians per second. */
  spin: number
  /** Extra rotation per unit of scroll velocity (ties the Gada to "throughput"). */
  velocitySpin: number
  /** Camera distance multiplier. Higher leaves more negative space. */
  distance: number
  auraOpacity: number
  auraSize: number
  emberCount: number
  revealDuration: number
  /** Lenis smoothing: higher is brisker. */
  lerp: number
  lotusRing: boolean
  telemetry: boolean
}

export const THEMES: Record<ThemeId, Theme> = {
  temple: {
    label: 'Temple Brass & Obsidian',
    blurb: 'Editorial luxury, slow glides',
    light: 'forge',
    damping: 2.6,
    spin: 0.16,
    velocitySpin: 0,
    distance: 1,
    auraOpacity: 0.5,
    auraSize: 6,
    emberCount: 80,
    revealDuration: 1.1,
    lerp: 0.07,
    lotusRing: false,
    telemetry: false,
  },
  ember: {
    label: 'Ember Telemetry',
    blurb: 'Hairline grid, brisk, live readouts',
    light: 'solar',
    damping: 7,
    spin: 0.3,
    velocitySpin: 0.09,
    distance: 1,
    auraOpacity: 0.4,
    auraSize: 5,
    emberCount: 110,
    revealDuration: 0.45,
    lerp: 0.14,
    lotusRing: false,
    telemetry: true,
  },
  sacred: {
    label: 'Sacred Geometry Minimal',
    blurb: 'Airy, sculptural, lotus ring',
    light: 'studio',
    damping: 3.2,
    spin: 0.11,
    velocitySpin: 0,
    distance: 1.14,
    auraOpacity: 0.34,
    auraSize: 9,
    emberCount: 50,
    revealDuration: 0.9,
    lerp: 0.09,
    lotusRing: true,
    telemetry: false,
  },
}
