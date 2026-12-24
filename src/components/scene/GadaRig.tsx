import { useEffect, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { LightingPreset } from '../../config/lighting'
import type { Theme } from '../../config/themes'
import { KEYFRAMES, type Pose } from '../../scroll/choreography'
import { poseStore } from '../../scroll/poseStore'
import { scrollState } from '../../scroll/scrollState'

const POSE_KEYS = Object.keys(KEYFRAMES[0].pose) as (keyof Pose)[]
const MAX_VELOCITY = 60
/** Rim lights sit behind the model, this far round from the camera. */
const RIM_ANGLE = Math.PI * 0.75
const RIM_RADIUS = 6

function orbit(light: THREE.Light | null, angle: number, height: number): void {
  light?.position.set(Math.sin(angle) * RIM_RADIUS, height, Math.cos(angle) * RIM_RADIUS)
}

interface GadaRigProps {
  animate: boolean
  theme: Theme
  lighting: LightingPreset
  children: ReactNode
}

/**
 * Eases towards the scroll target each frame and applies it to the camera, the
 * Gada and the lights that travel with the view.
 */
export function GadaRig({ animate, theme, lighting, children }: GadaRigProps) {
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const key = useRef<THREE.DirectionalLight>(null)
  const rim = useRef<THREE.DirectionalLight>(null)
  const counterRim = useRef<THREE.DirectionalLight>(null)
  const current = useRef<Pose>({ ...poseStore.get() })
  const scratch = useRef({ cool: new THREE.Color(), hot: new THREE.Color() })

  // In demand mode (reduced motion) nothing renders unless asked.
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => invalidate(), [animate, theme, lighting, invalidate])

  useFrame((state, delta) => {
    const target = poseStore.get()
    const pose = current.current
    // Per-frame scratch state: updated in place to avoid allocating 60 times a second.
    for (const name of POSE_KEYS) {
      pose[name] = animate ? THREE.MathUtils.damp(pose[name], target[name], theme.damping, delta) : target[name]
    }

    const { camera, size, gl } = state
    const portrait = size.width < size.height
    // Pull back on narrow screens so the mace stays in frame and clear of the text column.
    const squeeze = THREE.MathUtils.clamp(1.65 / (size.width / size.height), 1, 1.35)
    const distance = pose.distance * theme.distance * (portrait ? 1.85 : squeeze)
    camera.position.set(Math.sin(pose.azimuth) * distance, pose.height, Math.cos(pose.azimuth) * distance)
    camera.lookAt(0, 0, 0)

    // Shift the framing rather than the model, so orbiting stays centred on the Gada.
    const shiftX = portrait ? 0 : pose.screenX * size.width
    const shiftY = portrait ? size.height * 0.23 * pose.presence : 0
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.setViewOffset(size.width, size.height, -shiftX, shiftY, size.width, size.height)
    }
    gl.domElement.style.opacity = portrait ? String(pose.presence) : '1'

    // Keep the rims behind the model while orbiting, leading on the side the Gada sits.
    const side = pose.screenX >= 0 ? 1 : -1
    orbit(key.current, pose.azimuth + side * 0.6, 5)
    orbit(rim.current, pose.azimuth - side * RIM_ANGLE, 2)
    orbit(counterRim.current, pose.azimuth + side * RIM_ANGLE, -1)

    const { cool, hot } = scratch.current
    cool.set(lighting.rim.cool)
    hot.set(lighting.rim.hot)
    rim.current?.color.lerpColors(cool, hot, pose.warmth)
    counterRim.current?.color.lerpColors(cool, hot, pose.warmth * 0.6)

    tilt.current?.rotation.set(pose.tiltX, 0, pose.tiltZ)
    if (spin.current && animate) {
      const speed = Math.min(Math.abs(scrollState.velocity()), MAX_VELOCITY)
      spin.current.rotation.y += delta * (theme.spin + speed * theme.velocitySpin)
    }
  })

  return (
    <>
      <directionalLight ref={key} intensity={lighting.key.intensity} color={lighting.key.color} />
      <directionalLight ref={rim} intensity={lighting.rim.intensity} />
      <directionalLight ref={counterRim} intensity={lighting.rim.intensity * 0.55} />
      <group ref={tilt}>
        <group ref={spin}>{children}</group>
      </group>
    </>
  )
}
