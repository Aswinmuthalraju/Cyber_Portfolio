import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { milkyWayVert, milkyWayFrag } from '@/shaders'

interface MilkyWayBandProps {
  length?: number
  width?: number
  angle?: number
  position?: [number, number, number]
  opacity?: number
  reducedMotion?: boolean
  qualityTier?: 'high' | 'medium' | 'low'
}

/* oxlint-disable react/immutability */
export default function MilkyWayBand({
  length = 620,
  width = 130,
  angle = -38,
  position = [0, 20, -260],
  opacity = 0.42,
  reducedMotion = false,
  qualityTier = 'high',
}: MilkyWayBandProps) {
  // Wider than it used to be (90 -> 130) now that the profile actually fades to zero before the
  // quad's edge: the old width was chosen to keep the hard cut-off out of frame, not because
  // the band read well at it.
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#2B1470') },
      uColorB: { value: new THREE.Color('#7C5CFF') },
      uColorC: { value: new THREE.Color('#9BE9FF') },
      uOpacity: { value: opacity },
    }),
    [opacity],
  )

  // Same rule as the nebula planes: FBM_OCTAVES is a compile-time define, so the material is
  // keyed by tier to force a rebuild rather than mutated in place.
  const defines = useMemo(() => ({ FBM_OCTAVES: qualityTier === 'high' ? 4 : 3 }), [qualityTier])

  useFrame((_, delta) => {
    if (!reducedMotion) uniforms.uTime.value += delta
  })

  return (
    <mesh position={position} rotation={[0, 0, THREE.MathUtils.degToRad(angle)]} frustumCulled={false}>
      <planeGeometry args={[length, width, 1, 1]} />
      <shaderMaterial
        key={qualityTier}
        uniforms={uniforms}
        defines={defines}
        vertexShader={milkyWayVert}
        fragmentShader={milkyWayFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
