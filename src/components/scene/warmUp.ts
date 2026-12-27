import type { RootState } from '@react-three/fiber'
import * as THREE from 'three'

const TEXTURE_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'] as const

/**
 * Compiles every shader and uploads every texture ahead of the first time a model
 * is shown, so neither stalls a frame then.
 */
export async function warmUp({ gl, scene, camera }: RootState): Promise<void> {
  try {
    await gl.compileAsync(scene, camera)
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial)) return
      for (const slot of TEXTURE_SLOTS) {
        const texture = node.material[slot]
        if (texture) gl.initTexture(texture)
      }
    })
  } catch (error) {
    // Only a head start is lost: everything still compiles when first drawn.
    console.warn('The 3D scene could not be warmed up', error)
  }
}
