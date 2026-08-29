import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import './materials'

interface ParticlesProps {
  count?: number
  bounds?: number
  reducedMotion?: boolean
}

function wrap(value: number, bound: number) {
  const range = bound * 2
  let r = (value + bound) % range
  if (r < 0) r += range
  return r - bound
}

function useDustAttributes(count: number, bounds: number) {
  return useMemo(() => {
    const size = Math.max(count, 1)
    const positions = new Float32Array(size * 3)
    const velocities = new Float32Array(size * 3)
    const sizes = new Float32Array(size)
    const brightness = new Float32Array(size)
    const seeds = new Float32Array(size)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * bounds
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * bounds
      positions[i * 3 + 2] = (Math.random() * 2 - 1) * bounds
      velocities[i * 3] = (Math.random() - 0.5) * 0.6
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.35
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.6
      sizes[i] = THREE.MathUtils.lerp(1.3, 3, Math.random())
      brightness[i] = THREE.MathUtils.lerp(0.35, 0.85, Math.random())
      seeds[i] = Math.random()
    }

    return { positions, velocities, sizes, brightness, seeds }
  }, [count, bounds])
}

export default function Particles({ count = 400, bounds = 30, reducedMotion = false }: ParticlesProps) {
  const { positions, velocities, sizes, brightness, seeds } = useDustAttributes(count, bounds)
  const geoRef = useRef<THREE.BufferGeometry>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const dpr = useThree((s) => s.viewport.dpr)

  useFrame((_, delta) => {
    if (materialRef.current && !reducedMotion) {
      materialRef.current.uniforms.uTime.value += delta
    }
    if (reducedMotion) return
    const posAttr = geoRef.current?.getAttribute('position') as THREE.BufferAttribute | undefined
    if (!posAttr) return
    for (let i = 0; i < count; i++) {
      positions[i * 3] = wrap(positions[i * 3] + velocities[i * 3] * delta, bounds)
      positions[i * 3 + 1] = wrap(positions[i * 3 + 1] + velocities[i * 3 + 1] * delta, bounds)
      positions[i * 3 + 2] = wrap(positions[i * 3 + 2] + velocities[i * 3 + 2] * delta, bounds)
    }
    posAttr.needsUpdate = true
  })

  if (count <= 0) return null

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aBrightness" args={[brightness, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <starsMaterialImpl
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uColor="#7C5CFF"
        uOpacity={0.8}
        uPixelRatio={dpr}
        uSize={1.6}
      />
    </points>
  )
}
