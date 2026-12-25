import { useSyncExternalStore } from 'react'
import { LIGHTING, type LightingPreset } from '../config/lighting'
import type { LightId } from '../config/options'
import { THEMES, type Theme } from '../config/themes'
import { parseSettings, remember, type Settings } from './settings'

const STORAGE_KEY = 'portfolio-choices'

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // Storage can be blocked; settings then last for this visit only.
  }
}

let current: Settings = parseSettings(readStorage(), window.location.search)
const listeners = new Set<() => void>()

export function updateSettings(patch: Partial<Settings>): void {
  current = { ...current, ...patch }
  try {
    window.localStorage.setItem(STORAGE_KEY, remember(readStorage(), patch))
  } catch {
    // See readStorage.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, () => current)
}

export interface Look {
  theme: Theme
  lightId: LightId
  lighting: LightingPreset
}

export function useLook(): Look {
  const settings = useSettings()
  const theme = THEMES[settings.theme]
  const lightId = settings.light ?? theme.light
  return { theme, lightId, lighting: LIGHTING[lightId] }
}
