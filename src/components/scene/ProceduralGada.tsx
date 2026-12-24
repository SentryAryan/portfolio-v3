import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import type { LightingPreset } from '../../config/lighting'
import { applySurface } from './materials'

const HEAD_Y = 1.35
const HEAD_RADIUS = 1.05
const FLUTES = 12
const STUDS = 24

const COLORS = {
  saffron: '#ff6b00',
  deepSaffron: '#b34700',
  gold: '#d4af37',
  paleGold: '#f0cf6a',
}

/** `count` evenly spaced angles around a full turn. */
const ring = (count: number): number[] => Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2)

/** Sphere with vertical flutes: saffron grooves rising into gold ridges. */
function createFlutedHead(): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(HEAD_RADIUS, 192, 96)
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const groove = new THREE.Color(COLORS.deepSaffron)
  const ridge = new THREE.Color(COLORS.saffron).lerp(new THREE.Color(COLORS.paleGold), 0.45)
  const vertex = new THREE.Vector3()
  const color = new THREE.Color()

  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i)
    const theta = Math.atan2(vertex.z, vertex.x)
    const flute = Math.pow(Math.abs(Math.sin((theta * FLUTES) / 2)), 0.45)
    const poleFade = Math.hypot(vertex.x, vertex.z) / HEAD_RADIUS
    vertex.multiplyScalar(1 - 0.1 * (1 - flute) * poleFade)
    position.setXYZ(i, vertex.x, vertex.y, vertex.z)
    color.copy(groove).lerp(ridge, flute).toArray(colors, i * 3)
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

function createPetal(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.3, 0.12, 0.24, 0.48, 0, 0.72)
  shape.bezierCurveTo(-0.24, 0.48, -0.3, 0.12, 0, 0)
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 16,
  })
}

/** Turned spire crowning the head (profile is radius, height). */
function createFinial(): THREE.BufferGeometry {
  const profile: [number, number][] = [
    [0.001, 0], [0.42, 0], [0.45, 0.06], [0.3, 0.12], [0.2, 0.16], [0.27, 0.26], [0.29, 0.34],
    [0.2, 0.43], [0.09, 0.48], [0.13, 0.54], [0.09, 0.6], [0.045, 0.66], [0.001, 0.86],
  ]
  return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48)
}

function createGripWrap(): THREE.BufferGeometry {
  const turns = 9
  const points = Array.from({ length: turns * 16 + 1 }, (_, i) => {
    const angle = (i / 16) * Math.PI * 2
    return new THREE.Vector3(Math.cos(angle) * 0.155, -1.85 + (i / (turns * 16)) * 0.85, Math.sin(angle) * 0.155)
  })
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), turns * 48, 0.022, 6)
}

function useGadaAssets(lighting: LightingPreset) {
  const assets = useMemo(
    () => ({
      head: createFlutedHead(),
      petal: createPetal(),
      finial: createFinial(),
      wrap: createGripWrap(),
      headMaterial: new THREE.MeshStandardMaterial({ vertexColors: true }),
      gold: new THREE.MeshStandardMaterial(),
      saffron: new THREE.MeshStandardMaterial(),
      grip: new THREE.MeshStandardMaterial(),
    }),
    [],
  )

  useEffect(() => () => Object.values(assets).forEach((asset) => asset.dispose()), [assets])
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    applySurface(assets.headMaterial, lighting.saffron, lighting.headTint)
    applySurface(assets.gold, lighting.gold)
    applySurface(assets.saffron, lighting.saffron)
    applySurface(assets.grip, lighting.bronze)
    invalidate()
  }, [assets, lighting, invalidate])

  return assets
}

type Assets = ReturnType<typeof useGadaAssets>

interface BandProps {
  y: number
  radius: number
  tube: number
  material: THREE.Material
}

function Band({ y, radius, tube, material }: BandProps) {
  return (
    <mesh position-y={y} rotation-x={Math.PI / 2} material={material}>
      <torusGeometry args={[radius, tube, 16, 64]} />
    </mesh>
  )
}

interface LotusProps {
  assets: Assets
  y: number
  count: number
  radius: number
  spread: number
  scale: number
  material: THREE.Material
  twist?: number
  inverted?: boolean
}

function Lotus({ assets, y, count, radius, spread, scale, material, twist = 0, inverted = false }: LotusProps) {
  return (
    <group position-y={y} rotation-x={inverted ? Math.PI : 0}>
      {ring(count).map((angle) => (
        <group key={angle} rotation-y={angle + twist}>
          <mesh
            geometry={assets.petal}
            material={material}
            position-z={radius}
            rotation-x={spread}
            scale={scale}
          />
        </group>
      ))}
    </group>
  )
}

function Head({ assets }: { assets: Assets }) {
  return (
    <group position-y={HEAD_Y}>
      <mesh geometry={assets.head} material={assets.headMaterial} />
      {ring(FLUTES).map((angle) => (
        <group key={angle} rotation-y={angle}>
          <mesh rotation-z={-Math.PI / 2} material={assets.gold}>
            <torusGeometry args={[HEAD_RADIUS * 0.915, 0.02, 8, 48, Math.PI]} />
          </mesh>
        </group>
      ))}
      <Band y={0} radius={HEAD_RADIUS * 1.005} tube={0.065} material={assets.gold} />
      <Band y={0.13} radius={HEAD_RADIUS * 1.0} tube={0.022} material={assets.saffron} />
      <Band y={-0.13} radius={HEAD_RADIUS * 1.0} tube={0.022} material={assets.saffron} />
      {ring(STUDS).map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * HEAD_RADIUS * 1.065, 0, Math.sin(angle) * HEAD_RADIUS * 1.065]}
          material={assets.saffron}
        >
          <sphereGeometry args={[0.045, 12, 12]} />
        </mesh>
      ))}
      <Band y={0.93} radius={0.48} tube={0.06} material={assets.gold} />
      <mesh geometry={assets.finial} material={assets.gold} position-y={0.92} />
    </group>
  )
}

function Handle({ assets }: { assets: Assets }) {
  return (
    <group>
      <mesh position-y={-0.95} material={assets.grip}>
        <cylinderGeometry args={[0.16, 0.12, 2.5, 32]} />
      </mesh>
      <mesh geometry={assets.wrap} material={assets.saffron} />
      <Band y={0.05} radius={0.18} tube={0.05} material={assets.gold} />
      <Band y={-0.55} radius={0.155} tube={0.03} material={assets.gold} />
      <Band y={-0.95} radius={0.15} tube={0.045} material={assets.gold} />
      <Band y={-1.9} radius={0.135} tube={0.045} material={assets.gold} />
      <Lotus assets={assets} y={-2.2} count={10} radius={0.11} spread={0.85} scale={0.45} material={assets.gold} inverted />
      <mesh position-y={-2.36} material={assets.saffron}>
        <sphereGeometry args={[0.21, 32, 32]} />
      </mesh>
      <Band y={-2.36} radius={0.212} tube={0.028} material={assets.gold} />
      <mesh position-y={-2.67} rotation-x={Math.PI} material={assets.gold}>
        <coneGeometry args={[0.09, 0.24, 24]} />
      </mesh>
    </group>
  )
}

/** Gada built from primitives: head up, centred near the origin, about 5.8 units tall. */
export function ProceduralGada({ lighting }: { lighting: LightingPreset }) {
  const assets = useGadaAssets(lighting)
  return (
    <group position-y={-0.15}>
      <Head assets={assets} />
      <Lotus assets={assets} y={0.14} count={12} radius={0.17} spread={1.05} scale={1.05} material={assets.gold} />
      <Lotus
        assets={assets}
        y={0.08}
        count={12}
        radius={0.16}
        spread={1.45}
        scale={0.85}
        twist={Math.PI / 12}
        material={assets.saffron}
      />
      <Handle assets={assets} />
    </group>
  )
}
