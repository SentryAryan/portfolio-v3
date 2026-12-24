import { Suspense, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { GADA_MODEL_URL } from '../../data/site'
import { ErrorBoundary } from '../ErrorBoundary'
import { ProceduralGada } from './ProceduralGada'

/** Height of the procedural model; a .glb is scaled to match so the choreography still fits. */
const TARGET_HEIGHT = 5.8

/** Expects an upright (+Y) model. drei's loader handles Draco compression. */
function GlbGada({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const { scale, offset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    return { scale: TARGET_HEIGHT / size.y, offset: center.negate() }
  }, [scene])

  return (
    <group scale={scale}>
      <primitive object={scene} position={offset} />
    </group>
  )
}

export function GadaModel() {
  if (!GADA_MODEL_URL) return <ProceduralGada />

  return (
    <ErrorBoundary fallback={<ProceduralGada />}>
      <Suspense fallback={<ProceduralGada />}>
        <GlbGada url={GADA_MODEL_URL} />
      </Suspense>
    </ErrorBoundary>
  )
}
