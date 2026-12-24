import { Suspense, useEffect, useMemo, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { assetExists } from '../../assets-check'
import type { LightingPreset } from '../../config/lighting'
import { DRACO_DECODER_PATH, GADA_MODEL_URL } from '../../data/site'
import { useLook, useSettings } from '../../settings/store'
import { ErrorBoundary } from '../ErrorBoundary'
import { applySurface, surfaceByName } from './materials'
import { ProceduralGada } from './ProceduralGada'

/** Height of the procedural model; a .glb is scaled to match so the choreography still fits. */
const TARGET_HEIGHT = 5.8

/** Clone so preset tweaks never touch drei's cached original. */
function cloneWithMaterials(source: THREE.Object3D): THREE.Object3D {
  const copy = source.clone(true)
  copy.traverse((node) => {
    if (node instanceof THREE.Mesh) node.material = (node.material as THREE.Material).clone()
  })
  return copy
}

/** Expects an upright (+Y) model. */
function GlbGada({ url, lighting }: { url: string; lighting: LightingPreset }) {
  const { scene } = useGLTF(url, DRACO_DECODER_PATH)
  const invalidate = useThree((state) => state.invalidate)
  const model = useMemo(() => cloneWithMaterials(scene), [scene])
  const { scale, offset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    return { scale: TARGET_HEIGHT / size.y, offset: center.negate() }
  }, [scene])

  useEffect(
    () => () => {
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) (node.material as THREE.Material).dispose()
      })
    },
    [model],
  )

  useEffect(() => {
    model.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial)) return
      const surface = surfaceByName(lighting, node.material.name)
      if (surface) applySurface(node.material, surface)
    })
    invalidate()
  }, [model, lighting, invalidate])

  return (
    <group scale={scale}>
      <primitive object={model} position={offset} />
    </group>
  )
}

/** The .glb when it is wanted and present, otherwise the procedural mace. */
export function GadaModel() {
  const { model } = useSettings()
  const { lighting } = useLook()
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    let cancelled = false
    void assetExists(GADA_MODEL_URL).then((exists) => !cancelled && setAvailable(exists))
    return () => {
      cancelled = true
    }
  }, [])

  const procedural = <ProceduralGada lighting={lighting} />
  if (model === 'procedural' || !available) return procedural

  return (
    <ErrorBoundary fallback={procedural}>
      <Suspense fallback={procedural}>
        <GlbGada url={GADA_MODEL_URL} lighting={lighting} />
      </Suspense>
    </ErrorBoundary>
  )
}
