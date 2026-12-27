import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { DRACO_DECODER_PATH, HANUMAN_MODEL_URL, PARVAT_MODEL_URL } from '../../data/site'
import { bootPart, journeyAfterLift } from '../../boot'
import { journeyStore } from '../../journey/store'
import { journeyPose, STEP } from '../../journey/timeline'
import { useLook } from '../../settings/store'
import type { Point } from '../../storm/timeline'
import { Aura } from './Aura'
import { GadaModel } from './GadaModel'
import { warmUp } from './warmUp'

/** Where the fist closes on the handle, in Gada units from its centre. */
const HANDLE = new THREE.Vector3(0, -1.7, 0)
/** Sizes relative to Hanuman Ji's model units. */
const GADA_SIZE = 0.21
const GADA_RIDING = 0.34
const MOUNTAIN_SIZE = 1.02
/** From the mountain's origin down to its torn root, in mountain units. */
const ROOT_DEPTH = 0.39

/**
 * Hanuman Ji, the Gada in his hand and the Sanjeevani mountain. The Gada rig
 * holds the camera square on while the journey is on stage.
 */
export default function JourneyActor() {
  const hanuman = useGLTF(HANUMAN_MODEL_URL, DRACO_DECODER_PATH)
  const parvat = useGLTF(PARVAT_MODEL_URL, DRACO_DECODER_PATH)
  const { lighting } = useLook()
  const maxAnisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy())
  // Lit a little from within, so his face reads against the dark page.
  useEffect(() => {
    hanuman.scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial)) return
      // A skinned mesh is culled by its rest pose, which he has long left.
      node.frustumCulled = false
      const { material } = node
      material.emissive.set('#ffffff')
      material.emissiveMap = material.map
      material.emissiveIntensity = material.map ? 0.18 : 0.04
      // Keeps the skin crisp where a limb turns away from the viewer.
      if (material.map) {
        material.map.anisotropy = maxAnisotropy
        material.map.needsUpdate = true
      }
      material.needsUpdate = true
    })
  }, [hanuman.scene, maxAnisotropy])

  const get = useThree((state) => state.get)
  useEffect(() => {
    bootPart('journey')
    // Arriving after the loading screen, so the warm-up there never saw it.
    if (journeyAfterLift) void warmUp(get())
  }, [get])

  // The clip is not played: scroll picks the moment in it.
  const mixer = useRef<THREE.AnimationMixer | null>(null)
  useEffect(() => {
    const made = new THREE.AnimationMixer(hanuman.scene)
    for (const clip of hanuman.animations) {
      const action = made.clipAction(clip)
      action.setLoop(THREE.LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
    }
    mixer.current = made
    return () => {
      made.stopAllAction()
      mixer.current = null
    }
  }, [hanuman])
  const marks = useMemo(
    () => ({ grip: hanuman.scene.getObjectByName('grip_r'), palm: hanuman.scene.getObjectByName('palm_l') }),
    [hanuman.scene],
  )
  const root = useRef<THREE.Group>(null)
  const lean = useRef<THREE.Group>(null)
  const turn = useRef<THREE.Group>(null)
  const gada = useRef<THREE.Group>(null)
  const mountain = useRef<THREE.Group>(null)
  const scratch = useRef({ grip: new THREE.Vector3(), palm: new THREE.Vector3(), from: new THREE.Vector3(), handle: new THREE.Vector3() })

  useFrame(({ camera, size, clock }) => {
    const state = journeyStore.get()
    if (!root.current) return
    root.current.visible = state.active
    if (!state.active || !(camera instanceof THREE.PerspectiveCamera)) return
    if (!lean.current || !turn.current || !gada.current || !mountain.current) return

    const pose = journeyPose(state.u, state.stage.width, state.stage.height)
    const perPixel = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / size.height
    const place = (target: THREE.Vector3, point: Point) =>
      target.set((point.x - size.width / 2) * perPixel, (size.height / 2 - point.y) * perPixel, 0)
    const time = clock.elapsedTime
    const unit = pose.unit * perPixel
    const { grip, palm, from, handle } = scratch.current

    place(lean.current.position, { x: pose.hero.x, y: pose.hero.y + Math.sin(time * 2.1) * pose.unit * 0.05 })
    lean.current.rotation.z = pose.lean
    lean.current.scale.setScalar(unit)
    turn.current.rotation.y = pose.yaw
    mixer.current?.setTime(pose.body)
    lean.current.updateWorldMatrix(true, true)
    marks.grip?.getWorldPosition(grip)
    marks.palm?.getWorldPosition(palm)

    // The Gada tumbles in along the line of light and settles into his fist.
    const caught = pose.caught
    const tumble = (state.u / STEP.catch[1] - 1) * Math.PI * 4
    gada.current.rotation.set(0, 0, THREE.MathUtils.lerp(-0.7, 0.5 + pose.lean, caught) - (caught < 1 ? tumble * (1 - caught) : 0))
    gada.current.scale.setScalar(THREE.MathUtils.lerp(unit * GADA_RIDING, unit * GADA_SIZE, caught))
    handle.copy(HANDLE).multiplyScalar(unit * GADA_SIZE).applyEuler(gada.current.rotation)
    place(from, pose.gada)
    gada.current.position.copy(grip).sub(handle)
    gada.current.position.lerpVectors(from, gada.current.position, caught)

    place(mountain.current.position, pose.mountain)
    palm.y += ROOT_DEPTH * unit * MOUNTAIN_SIZE * 1.12
    mountain.current.position.lerp(palm, pose.lifted)
    mountain.current.scale.setScalar(unit * MOUNTAIN_SIZE)
    mountain.current.rotation.set(0.16, Math.sin(time * 0.3) * 0.18 - 0.2, pose.lean * 0.15 * pose.lifted)
  })

  return (
    <group ref={root} visible={false}>
      <group ref={lean}>
        <group position={[0, 0.1, -0.9]}>
          <Aura color={lighting.aura} opacity={0.4} size={4.4} />
        </group>
        <group ref={turn}>
          <primitive object={hanuman.scene} />
        </group>
      </group>
      <group ref={gada}>
        <GadaModel />
      </group>
      <group ref={mountain}>
        <primitive object={parvat.scene} />
      </group>
    </group>
  )
}
