import {
  AUDIO_IDS,
  CLICK_IDS,
  LIGHT_IDS,
  MODEL_IDS,
  THEME_IDS,
  type AudioId,
  type ClickId,
  type LightId,
  type ModelId,
  type ThemeId,
} from '../config/options'

export interface Settings {
  theme: ThemeId
  /** `null` follows the theme's own lighting. */
  light: LightId | null
  model: ModelId
  audio: AudioId
  click: ClickId
  soundOn: boolean
}

/** Change these once you have picked your favourites. */
export const DEFAULT_SETTINGS: Settings = {
  theme: 'temple',
  light: null,
  model: 'auto',
  audio: 'tanpura',
  click: 'auto',
  soundOn: false,
}

const pick = <T extends string>(allowed: readonly T[], value: unknown): T | undefined =>
  allowed.find((option) => option === value)

function readStored(stored: string | null): Record<string, unknown> {
  if (!stored) return {}
  try {
    const value: unknown = JSON.parse(stored)
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  } catch {
    // Corrupt storage is not worth breaking the page over.
    return {}
  }
}

/**
 * What to save after a choice: what was picked before, plus this. Defaults are
 * never written down, so changing one still reaches returning visitors.
 */
export const remember = (stored: string | null, patch: Partial<Settings>): string => JSON.stringify({ ...readStored(stored), ...patch })

/** Precedence: URL query, then stored choice, then default. */
export function parseSettings(stored: string | null, search: string): Settings {
  const saved = readStored(stored)
  const url = new URLSearchParams(search)
  const choose = <T extends string>(key: string, allowed: readonly T[]): T | undefined =>
    pick(allowed, url.get(key)) ?? pick(allowed, saved[key])

  return {
    theme: choose('theme', THEME_IDS) ?? DEFAULT_SETTINGS.theme,
    // A link to a direction shows that direction's lighting unless it names one.
    light: (pick(THEME_IDS, url.get('theme')) ? pick(LIGHT_IDS, url.get('light')) : choose('light', LIGHT_IDS)) ?? DEFAULT_SETTINGS.light,
    model: choose('model', MODEL_IDS) ?? DEFAULT_SETTINGS.model,
    audio: choose('audio', AUDIO_IDS) ?? DEFAULT_SETTINGS.audio,
    click: choose('click', CLICK_IDS) ?? DEFAULT_SETTINGS.click,
    // Never restored: browsers block autoplay, so a saved "on" would show a button that lies.
    soundOn: DEFAULT_SETTINGS.soundOn,
  }
}
