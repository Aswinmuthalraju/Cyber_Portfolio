import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { createSeededRng } from './rng'
import './materials'

interface ParticlesProps {
  count?: number
  bounds?: number
  reducedMotion?: boolean
}

function useDustAttributes(count: number, bounds: number) {
  return useMemo(() => {
    const rng = createSeededRng(count * 7 + bounds)
    const size = Math.max(count, 1)
    const positions = new Float32Array(size * 3)
    const velocities = new Float32Array(size * 3)
    const sizes = new Float32Array(size)
    const brightness = new Float32Array(size)
    const seeds = new Float32Array(size)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() * 2 - 1) * bounds
      positions[i * 3 + 1] = (rng() * 2 - 1) * bounds
      positions[i * 3 + 2] = (rng() * 2 - 1) * bounds
      velocities[i * 3] = (rng() - 0.5) * 0.6
      velocities[i * 3 + 1] = (rng() - 0.5) * 0.35
      velocities[i * 3 + 2] = (rng() - 0.5) * 0.6
      sizes[i] = THREE.MathUtils.lerp(1.3, 3, rng())
      brightness[i] = THREE.MathUtils.lerp(0.35, 0.85, rng())
      seeds[i] = rng()
    }

    return { positions, velocities, sizes, brightness, seeds }
  }, [count, bounds])
}

/**
 * Near-field dust motes.
 *
 * Drift is computed in the vertex shader (see the DUST_DRIFT block in stars.vert.glsl.ts). It
 * used to run as a JS loop in useFrame that advanced and wrapped every mote's three coordinates
 * and then flagged the whole position buffer for re-upload — every frame, forever, for a value
 * that is a closed-form function of time. All that remains on the CPU is one uniform write.
 */
export default function Particles({ count = 400, bounds = 30, reducedMotion = false }: ParticlesProps) {
  const { positions, velocities, sizes, brightness, seeds } = useDustAttributes(count, bounds)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const pointsRef = useRef<THREE.Points>(null)
  const dpr = useThree((s) => s.viewport.dpr)

  const defines = useMemo(() => ({ DUST_DRIFT: '' }), [])

  useFrame(({ camera }, delta) => {
    if (materialRef.current && !reducedMotion) {
      // oxlint-disable-next-line react/immutability
      materialRef.current.uniforms.uTime.value += delta
    }
    // The dust volume rides with the camera instead of sitting in a fixed box at the world
    // origin. The camera travels z=+5 to z=-42 over the scroll, which is further than this
    // box is deep — so a fixed box meant the foreground was thick with dust at the top of the
    // page and completely empty by the end, one more reason the field looked unevenly
    // distributed. Snapping to the camera keeps the density constant the whole way down.
    pointsRef.current?.position.copy(camera.position)
  })

  if (count <= 0) return null

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aVelocity" args={[velocities, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aBrightness" args={[brightness, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <starsMaterialImpl
        ref={materialRef}
        defines={defines}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uColor="#7C5CFF"
        uOpacity={0.8}
        uPixelRatio={dpr}
        uSize={1.6}
        // Dust is the closest layer to the camera, so it is the one that most needs the sprite
        // ceiling and the near fade — see stars.vert.glsl.ts.
        uMaxSize={9}
        uNearFade={9}
        uDriftBounds={bounds}
      />
    </points>
  )
}
