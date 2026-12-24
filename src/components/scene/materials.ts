import * as THREE from 'three'
import type { LightingPreset, Surface } from '../../config/lighting'

const SELF_GLOW = new THREE.Color('#ff6b00')

export function applySurface(material: THREE.MeshStandardMaterial, surface: Surface, color = surface.color): void {
  material.color.set(color)
  material.metalness = surface.metalness
  material.roughness = surface.roughness
  material.emissive.copy(SELF_GLOW)
  material.emissiveIntensity = surface.glow
}

/** Material names written by blender/build_gada.py. */
export function surfaceByName(preset: LightingPreset, name: string): Surface | undefined {
  if (name.startsWith('GadaGold')) return preset.gold
  if (name.startsWith('GadaSaffron')) return preset.saffron
  if (name.startsWith('GadaBronze')) return preset.bronze
  return undefined
}
