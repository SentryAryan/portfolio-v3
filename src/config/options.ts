export const THEME_IDS = ['temple', 'ember', 'sacred'] as const
export const LIGHT_IDS = ['forge', 'studio', 'solar'] as const
export const MODEL_IDS = ['auto', 'procedural', 'glb'] as const
export const AUDIO_IDS = ['temple', 'tanpura', 'clicks'] as const
export const CLICK_IDS = ['auto', 'synth'] as const

export type ThemeId = (typeof THEME_IDS)[number]
export type LightId = (typeof LIGHT_IDS)[number]
export type ModelId = (typeof MODEL_IDS)[number]
export type AudioId = (typeof AUDIO_IDS)[number]
export type ClickId = (typeof CLICK_IDS)[number]
