import { useEffect, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { KEYFRAMES, type Pose } from '../../scroll/choreography'
import { poseStore } from '../../scroll/poseStore'

const DAMPING = 4
const SPIN_SPEED = 0.25
const POSE_KEYS = Object.keys(KEYFRAMES[0].pose) as (keyof Pose)[]

interface GadaRigProps {
  animate: boolean
  children: ReactNode
}

/** Eases towards the scroll target each frame and applies it to the camera and the Gada. */
export function GadaRig({ animate, children }: GadaRigProps) {
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const current = useRef<Pose>({ ...poseStore.get() })

  // Switching to reduced motion stops the render loop, so ask for one frame with the reset pose.
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => invalidate(), [animate, invalidate])

  useFrame((state, delta) => {
    const target = poseStore.get()
    const pose = current.current
    // Per-frame scratch state: updated in place to avoid allocating 60 times a second.
    for (const key of POSE_KEYS) {
      pose[key] = animate ? THREE.MathUtils.damp(pose[key], target[key], DAMPING, delta) : target[key]
    }

    const { camera, size, gl } = state
    const portrait = size.width < size.height
    // Pull back on narrow screens so the mace stays in frame and clear of the text column.
    const squeeze = THREE.MathUtils.clamp(1.65 / (size.width / size.height), 1, 1.35)
    const distance = pose.distance * (portrait ? 1.85 : squeeze)
    camera.position.set(Math.sin(pose.azimuth) * distance, pose.height, Math.cos(pose.azimuth) * distance)
    camera.lookAt(0, 0, 0)

    // Shift the framing rather than the model, so orbiting stays centred on the Gada.
    const shiftX = portrait ? 0 : pose.screenX * size.width
    const shiftY = portrait ? size.height * 0.23 * pose.presence : 0
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.setViewOffset(size.width, size.height, -shiftX, shiftY, size.width, size.height)
    }
    gl.domElement.style.opacity = portrait ? String(pose.presence) : '1'

    tilt.current?.rotation.set(pose.tiltX, 0, pose.tiltZ)
    if (spin.current && animate) spin.current.rotation.y += delta * SPIN_SPEED
  })

  return (
    <group ref={tilt}>
      <group ref={spin}>{children}</group>
    </group>
  )
}
