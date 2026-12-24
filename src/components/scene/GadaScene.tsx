import { lazy, Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import type { LightingPreset } from '../../config/lighting'
import { useLook } from '../../settings/store'
import { ErrorBoundary } from '../ErrorBoundary'
import { Aura } from './Aura'
import { Embers } from './Embers'
import { GadaModel } from './GadaModel'
import { GadaRig } from './GadaRig'
import { LotusRing } from './LotusRing'

const JourneyActor = lazy(() => import('./JourneyActor'))
/** The journey's models wait this long, so they do not compete with the hero's first paint. */
const JOURNEY_LOAD_DELAY_MS = 1500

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

/** The page's single WebGL canvas. */
export default function GadaScene({ reducedMotion, onContextLost }: GadaSceneProps) {
  const [maxDpr, setMaxDpr] = useState(START_DPR)
  const { theme, lightId, lighting } = useLook()
  const [journeyWanted, setJourneyWanted] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setJourneyWanted(true), JOURNEY_LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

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
      {!reducedMotion && journeyWanted && (
        // If the models fail to load, the journey simply plays without them.
        <ErrorBoundary fallback={null}>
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
