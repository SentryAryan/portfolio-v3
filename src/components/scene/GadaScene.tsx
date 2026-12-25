import { lazy, Suspense, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { bootPart, finishBoot, modelsLoaded } from '../../boot'
import type { LightingPreset } from '../../config/lighting'
import { useLook } from '../../settings/store'
import { ErrorBoundary } from '../ErrorBoundary'
import { Aura } from './Aura'
import { Embers } from './Embers'
import { GadaModel } from './GadaModel'
import { GadaRig } from './GadaRig'
import { LotusRing } from './LotusRing'

const JourneyActor = lazy(() => import('./JourneyActor'))

// The canvas covers the whole viewport; 1.5 keeps fill rate within reach of a GTX 1650.
const START_DPR = 1.5
const LOW_DPR = 1
const CAMERA = { fov: 35, position: [0, 0.4, 11.5] as [number, number, number] }
const GL_OPTIONS = { antialias: true, alpha: true, powerPreference: 'high-performance' as const }

interface GadaSceneProps {
  reducedMotion: boolean
  onContextLost: () => void
}

/** Baked once per preset: gives the metal something to reflect without downloading an HDR. */
function Reflections({ lighting }: { lighting: LightingPreset }) {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer intensity={2.5} color={lighting.key.color} position={[0, 5, 2]} scale={[8, 2, 1]} />
      <Lightformer intensity={3} color={lighting.rim.hot} position={[-5, 0, 1]} scale={[2, 8, 1]} />
      <Lightformer intensity={1.6} color={lighting.aura} position={[5, 1, 2]} scale={[1.5, 6, 1]} />
      <Lightformer intensity={1} color={lighting.gold.color} position={[0, -4, 3]} scale={[8, 1.5, 1]} />
      <Lightformer intensity={0.8} color={lighting.key.color} position={[1, 1, 7]} scale={[1, 5, 1]} />
    </Environment>
  )
}

const TEXTURE_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'] as const

/**
 * Compiles every shader and uploads every texture while the loading screen is
 * still up, so none of it stalls a frame the first time a model is shown.
 */
function WarmUp() {
  const get = useThree((state) => state.get)
  useEffect(() => {
    let cancelled = false
    void modelsLoaded.then(async () => {
      if (cancelled) return
      const { gl, scene, camera } = get()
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
      finishBoot()
    })
    return () => {
      cancelled = true
    }
  }, [get])
  return null
}

/** Stands in for journey models that would not load. */
function Missing() {
  useEffect(() => bootPart('journey'), [])
  return null
}

/** The page's single WebGL canvas. */
export default function GadaScene({ reducedMotion, onContextLost }: GadaSceneProps) {
  const [maxDpr, setMaxDpr] = useState(START_DPR)
  const { theme, lightId, lighting } = useLook()
  // With reduced motion there is no flight, so nothing to wait for.
  useEffect(() => {
    if (reducedMotion) bootPart('journey')
  }, [reducedMotion])

  return (
    <Canvas
      dpr={[1, maxDpr]}
      camera={CAMERA}
      gl={GL_OPTIONS}
      frameloop={reducedMotion ? 'demand' : 'always'}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true })}
    >
      <PerformanceMonitor onDecline={() => setMaxDpr(LOW_DPR)} />
      <ambientLight intensity={lighting.ambient} color="#ffd9b0" />
      <Reflections key={lightId} lighting={lighting} />
      <GadaRig
        animate={!reducedMotion}
        theme={theme}
        lighting={lighting}
        rival={
          <>
            <GadaModel />
            <Aura color={lighting.aura} opacity={theme.auraOpacity} size={theme.auraSize} />
          </>
        }
      >
        <GadaModel />
        <Aura color={lighting.aura} opacity={theme.auraOpacity} size={theme.auraSize} />
      </GadaRig>
      <WarmUp />
      {!reducedMotion && (
        // If the models fail to load, the journey simply plays without them.
        <ErrorBoundary fallback={<Missing />}>
          <Suspense fallback={null}>
            <JourneyActor />
          </Suspense>
        </ErrorBoundary>
      )}
      {theme.lotusRing && <LotusRing animate={!reducedMotion} />}
      {!reducedMotion && <Embers count={theme.emberCount} />}
    </Canvas>
  )
}
