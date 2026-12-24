import { useEffect, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { LightingPreset } from '../../config/lighting'
import type { Theme } from '../../config/themes'
import { journeyStore } from '../../journey/store'
import { KEYFRAMES, type Pose } from '../../scroll/choreography'
import { poseStore } from '../../scroll/poseStore'
import { scrollState } from '../../scroll/scrollState'
import { strikeStore } from '../../storm/strike'
import { warStore } from '../../war/store'
import { HEAD_OFFSET, headDirection, warriors, type Warrior } from '../../war/timeline'

const POSE_KEYS = Object.keys(KEYFRAMES[0].pose) as (keyof Pose)[]
const MAX_VELOCITY = 60
/** Rim lights sit behind the model, this far round from the camera. */
const RIM_ANGLE = Math.PI * 0.75
const RIM_RADIUS = 6
/** Camera distance for the strike, close enough for the head to dwarf a notification. */
const STRIKE_DISTANCE = 12
/** Far enough that the two battling Gadas are barely distorted by perspective. */
const WAR_DISTANCE = 18
/**
 * How far one Gada stands in front of the middle plane and the other behind, in
 * model units. More than a head radius, so the heads can pass without clipping.
 */
const CROSS_DEPTH = 1.15

/** Stands a Gada so that its head lands on the warrior's screen position. */
function stand(group: THREE.Group | null, warrior: Warrior, width: number, height: number, worldPerPixel: number, depth: number): void {
  if (!group) return
  const direction = headDirection(warrior.roll)
  const x = warrior.head.x - direction.x * HEAD_OFFSET * warrior.unit
  const y = warrior.head.y - direction.y * HEAD_OFFSET * warrior.unit
  const z = depth * warrior.unit * worldPerPixel
  // Shrunk towards the camera axis by the same amount it comes nearer, so depth never shows.
  const scale = worldPerPixel * (1 - z / WAR_DISTANCE)
  group.position.set((x - width / 2) * scale, (height / 2 - y) * scale, z)
  group.rotation.set(0, 0, warrior.roll)
  group.scale.setScalar(warrior.unit * scale)
}

function orbit(light: THREE.Light | null, angle: number, height: number): void {
  light?.position.set(Math.sin(angle) * RIM_RADIUS, height, Math.cos(angle) * RIM_RADIUS)
}

interface GadaRigProps {
  animate: boolean
  theme: Theme
  lighting: LightingPreset
  children: ReactNode
  /** The second Gada, on stage only during the hero's battle. */
  rival: ReactNode
}

/**
 * Eases towards the scroll target each frame and applies it to the camera, the
 * Gada and the lights that travel with the view.
 */
export function GadaRig({ animate, theme, lighting, children, rival }: GadaRigProps) {
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const opponent = useRef<THREE.Group>(null)
  const opponentSpin = useRef<THREE.Group>(null)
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
    const scrollDistance = pose.distance * theme.distance * (portrait ? 1.85 : squeeze)
    const strike = strikeStore.get()
    const mix = THREE.MathUtils.lerp
    const distance = mix(scrollDistance, STRIKE_DISTANCE * (portrait ? 1.85 : squeeze), strike.weight)
    const azimuth = mix(pose.azimuth, 0, strike.weight)
    camera.position.set(Math.sin(azimuth) * distance, mix(pose.height, 0, strike.weight), Math.cos(azimuth) * distance)
    camera.lookAt(0, 0, 0)

    // Shift the framing rather than the model, so orbiting stays centred on the Gada.
    let shiftX = portrait ? 0 : pose.screenX * size.width
    let shiftY = portrait ? size.height * 0.23 * pose.presence : 0
    if (camera instanceof THREE.PerspectiveCamera) {
      if (strike.weight > 0) {
        // Put the head, not the centre, on the point the storm scene asks for.
        const reach = (HEAD_OFFSET * size.height) / (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))
        const centreX = strike.headX * size.width + Math.sin(strike.tilt) * reach
        const centreY = strike.headY * size.height + Math.cos(strike.tilt) * reach
        shiftX = mix(shiftX, centreX - size.width / 2, strike.weight)
        shiftY = mix(shiftY, size.height / 2 - centreY, strike.weight)
      }
      camera.setViewOffset(size.width, size.height, -shiftX, shiftY, size.width, size.height)
    }
    gl.domElement.style.opacity = portrait ? String(mix(pose.presence, 1, strike.weight)) : '1'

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

    tilt.current?.rotation.set(mix(pose.tiltX, 0, strike.weight), 0, mix(pose.tiltZ, strike.tilt, strike.weight))
    const war = warStore.get()
    if (opponent.current) opponent.current.visible = war.active
    // On the journey the Gada is in Hanuman Ji's hand, drawn by the actor.
    const journey = !war.active && journeyStore.get().active
    if (tilt.current) tilt.current.visible = !journey
    if (war.active && camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(0, 0, WAR_DISTANCE)
      camera.lookAt(0, 0, 0)
      camera.clearViewOffset()
      gl.domElement.style.opacity = '1'
      orbit(key.current, 0.6, 5)
      orbit(rim.current, -RIM_ANGLE, 2)
      orbit(counterRim.current, RIM_ANGLE, -1)
      const worldPerPixel = (2 * WAR_DISTANCE * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / size.height
      const stage = war.stage ?? size
      const [left, right] = warriors(war.p, animate ? state.clock.elapsedTime : 0, stage.width, stage.height)
      stand(tilt.current, left, size.width, size.height, worldPerPixel, CROSS_DEPTH)
      stand(opponent.current, right, size.width, size.height, worldPerPixel, -CROSS_DEPTH)
      if (opponentSpin.current && spin.current) opponentSpin.current.rotation.y = -spin.current.rotation.y
    } else if (journey && camera instanceof THREE.PerspectiveCamera) {
      camera.position.set(0, 0, WAR_DISTANCE)
      camera.lookAt(0, 0, 0)
      camera.clearViewOffset()
      gl.domElement.style.opacity = '1'
      orbit(key.current, 0.4, 5)
      orbit(rim.current, -RIM_ANGLE, 2)
      orbit(counterRim.current, RIM_ANGLE, -1)
    } else {
      tilt.current?.position.set(0, 0, 0)
      tilt.current?.scale.setScalar(1)
    }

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
      <group ref={opponent} visible={false}>
        <group ref={opponentSpin}>{rival}</group>
      </group>
    </>
  )
}
