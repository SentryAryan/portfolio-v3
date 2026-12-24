import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = pow(max(1.0 - d, 0.0), 2.4);
    float pulse = 0.9 + 0.1 * sin(uTime * 1.3);
    gl_FragColor = vec4(uColor, glow * 0.55 * pulse);
    #include <colorspace_fragment>
  }
`

/** Soft saffron halo behind the mace head; a cheap stand-in for bloom. */
export function Aura() {
  const material = useRef<THREE.ShaderMaterial>(null)
  const [uniforms] = useState(() => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color('#ff6b00') } }))

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta
  })

  return (
    <Billboard position={[0, 1.2, 0]}>
      <mesh position-z={-1.2}>
        <planeGeometry args={[6, 6]} />
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </Billboard>
  )
}
