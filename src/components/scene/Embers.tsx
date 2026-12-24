import { useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/** Largest count any theme asks for; fewer are drawn via drawRange. */
const COUNT = 110
const HEIGHT = 9

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aSize;
  varying float vFade;
  varying float vHeat;
  void main() {
    vec3 p = position;
    float travel = mod(p.y + uTime * aSpeed, ${HEIGHT.toFixed(1)});
    p.y = travel - ${(HEIGHT / 2).toFixed(1)};
    p.x += sin(uTime * 0.6 + aPhase) * 0.25;
    p.z += cos(uTime * 0.5 + aPhase) * 0.2;
    vFade = smoothstep(0.0, 1.5, travel) * (1.0 - smoothstep(${(HEIGHT - 2.5).toFixed(1)}, ${HEIGHT.toFixed(1)}, travel));
    vHeat = fract(aPhase);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (11.0 / -mv.z);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uHot;
  uniform vec3 uCool;
  varying float vFade;
  varying float vHeat;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = pow(max(1.0 - d, 0.0), 1.6) * vFade;
    gl_FragColor = vec4(mix(uCool, uHot, vHeat), alpha);
    #include <colorspace_fragment>
  }
`

/** Deterministic pseudo-random in [0, 1). */
const noise = (n: number): number => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

const attribute = (size: number, value: (i: number) => number): Float32Array =>
  Float32Array.from({ length: size }, (_, i) => value(i))

const positions = attribute(COUNT * 3, (i) => {
  const axis = i % 3
  const spread = axis === 1 ? HEIGHT : 7
  return axis === 1 ? noise(i) * spread : (noise(i) - 0.5) * spread
})
const speeds = attribute(COUNT, (i) => 0.18 + noise(i + 1000) * 0.45)
const phases = attribute(COUNT, (i) => noise(i + 2000) * Math.PI * 2)
const sizes = attribute(COUNT, (i) => 2.5 + noise(i + 3000) * 6)

/** Rising sparks, animated entirely on the GPU. */
export function Embers({ count }: { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const pixelRatio = useThree((state) => state.viewport.dpr)
  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uHot: { value: new THREE.Color('#ffb347') },
    uCool: { value: new THREE.Color('#ff6b00') },
  }))

  useFrame((_, delta) => {
    if (!material.current) return
    material.current.uniforms.uTime.value += delta
    material.current.uniforms.uPixelRatio.value = pixelRatio
  })

  return (
    <points frustumCulled={false}>
      <bufferGeometry drawRange={{ start: 0, count: Math.min(count, COUNT) }}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
