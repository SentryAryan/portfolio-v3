import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Line } from '@react-three/drei'
import type { Group } from 'three'

const PETALS = 24
const INNER = 3.15
const OUTER = 3.75
const SEGMENTS = 128

type Point = [number, number, number]

const polar = (radius: number, angle: number): Point => [Math.cos(angle) * radius, Math.sin(angle) * radius, 0]

const circle = (radius: number): Point[] =>
  Array.from({ length: SEGMENTS + 1 }, (_, i) => polar(radius, (i / SEGMENTS) * Math.PI * 2))

/** Pointed arches between the two circles, drawn as one continuous line. */
const petals = (): Point[] =>
  Array.from({ length: PETALS * 16 + 1 }, (_, i) => {
    const t = (i % 16) / 16
    const lift = Math.pow(Math.sin(t * Math.PI), 0.6) * (1 - 0.25 * Math.abs(Math.cos(t * Math.PI)))
    return polar(INNER + (OUTER - INNER) * lift, (i / (PETALS * 16)) * Math.PI * 2)
  })

/** Architectural halo framing the Gada, always facing the viewer. */
export function LotusRing({ animate }: { animate: boolean }) {
  const spin = useRef<Group>(null)
  const lines = useMemo(() => [circle(INNER - 0.18), circle(INNER), petals(), circle(OUTER + 0.22)], [])

  useFrame((_, delta) => {
    if (animate && spin.current) spin.current.rotation.z += delta * 0.03
  })

  return (
    <Billboard>
      <group ref={spin} position-z={-0.6}>
        {lines.map((points, index) => (
          <Line key={index} points={points} color="#d4af37" lineWidth={1} transparent opacity={0.28} depthWrite={false} />
        ))}
      </group>
    </Billboard>
  )
}
