import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Aura } from './Aura'
import { Embers } from './Embers'
import { GadaModel } from './GadaModel'
import { GadaRig } from './GadaRig'

// The canvas covers the whole viewport; 1.5 keeps fill rate within reach of a GTX 1650.
const START_DPR = 1.5
const LOW_DPR = 1
const CAMERA = { fov: 35, position: [0, 0.4, 11.5] as [number, number, number] }
const GL_OPTIONS = { antialias: true, alpha: true, powerPreference: 'high-performance' as const }

interface GadaSceneProps {
  reducedMotion: boolean
  onContextLost: () => void
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.25} color="#ffd9b0" />
      <directionalLight position={[4, 5, 6]} intensity={1.6} color="#ffe2bd" />
      <directionalLight position={[-6, 2, -4]} intensity={4} color="#ff6b00" />
      <directionalLight position={[6, -1, -5]} intensity={2.2} color="#ff9500" />
      {/* Baked once: gives the metal something to reflect without downloading an HDR. */}
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.5} color="#fff1d6" position={[0, 5, 2]} scale={[8, 2, 1]} />
        <Lightformer intensity={3} color="#ff6b00" position={[-5, 0, 1]} scale={[2, 8, 1]} />
        <Lightformer intensity={1.6} color="#ffb347" position={[5, 1, 2]} scale={[1.5, 6, 1]} />
        <Lightformer intensity={1} color="#d4af37" position={[0, -4, 3]} scale={[8, 1.5, 1]} />
        <Lightformer intensity={0.8} color="#fff1d6" position={[1, 1, 7]} scale={[1, 5, 1]} />
      </Environment>
    </>
  )
}

/** The page's single WebGL canvas. */
export default function GadaScene({ reducedMotion, onContextLost }: GadaSceneProps) {
  const [maxDpr, setMaxDpr] = useState(START_DPR)

  return (
    <Canvas
      dpr={[1, maxDpr]}
      camera={CAMERA}
      gl={GL_OPTIONS}
      frameloop={reducedMotion ? 'demand' : 'always'}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true })}
    >
      <PerformanceMonitor onDecline={() => setMaxDpr(LOW_DPR)} />
      <Lighting />
      <GadaRig animate={!reducedMotion}>
        <GadaModel />
        <Aura />
      </GadaRig>
      {!reducedMotion && <Embers />}
    </Canvas>
  )
}
