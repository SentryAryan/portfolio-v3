import type { LightId } from './options'

export interface Surface {
  color: string
  metalness: number
  roughness: number
  /** Saffron self-glow strength. */
  glow: number
}

export interface LightingPreset {
  label: string
  ambient: number
  key: { color: string; intensity: number }
  /** Rim colour is mixed from cool to hot by each section's `warmth`. */
  rim: { cool: string; hot: string; intensity: number }
  aura: string
  gold: Surface
  saffron: Surface
  bronze: Surface
  /** Tint multiplied over the procedural head's baked vertex colours. */
  headTint: string
}

export const LIGHTING: Record<LightId, LightingPreset> = {
  forge: {
    label: 'Forge Rim',
    ambient: 0.22,
    key: { color: '#ffe2bd', intensity: 1.5 },
    rim: { cool: '#d4af37', hot: '#ff5a00', intensity: 4.6 },
    aura: '#ff6b00',
    gold: { color: '#d4af37', metalness: 1, roughness: 0.24, glow: 0 },
    saffron: { color: '#ff6b00', metalness: 0.85, roughness: 0.32, glow: 0.12 },
    bronze: { color: '#3a1606', metalness: 0.6, roughness: 0.52, glow: 0 },
    headTint: '#ffffff',
  },
  studio: {
    label: 'Studio Brass',
    ambient: 0.55,
    key: { color: '#fff4e2', intensity: 2.4 },
    rim: { cool: '#f3e3bd', hot: '#ff9500', intensity: 2.4 },
    aura: '#c98a2e',
    gold: { color: '#c3a052', metalness: 1, roughness: 0.42, glow: 0 },
    saffron: { color: '#d2691e', metalness: 0.9, roughness: 0.45, glow: 0.03 },
    bronze: { color: '#46301c', metalness: 0.8, roughness: 0.5, glow: 0 },
    headTint: '#ecd9b0',
  },
  solar: {
    label: 'Solar Ember',
    ambient: 0.18,
    key: { color: '#ffc58a', intensity: 1.2 },
    rim: { cool: '#ff9500', hot: '#ff3d00', intensity: 6 },
    aura: '#ff7a00',
    gold: { color: '#eab13c', metalness: 1, roughness: 0.2, glow: 0.05 },
    saffron: { color: '#ff5500', metalness: 0.75, roughness: 0.26, glow: 0.24 },
    bronze: { color: '#2a0c02', metalness: 0.6, roughness: 0.4, glow: 0.06 },
    headTint: '#ffc9a0',
  },
}
