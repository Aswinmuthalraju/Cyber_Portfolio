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
  length = 1600,
  width = 150,
  angle = -38,
  position = [0, 20, -260],
  opacity = 0.46,
  reducedMotion = false,
  qualityTier = 'high',
}: MilkyWayBandProps) {
  // Sized to overshoot the frame in both axes so the band reads as continuous sky rather than a
  // painted stripe with ends. At this depth the camera sees roughly 375-500 world units across
  // the diagonal over the whole scroll, so 1600 long puts both fade-outs comfortably off-screen.
  // Width went 90 -> 190 now that the profile actually reaches zero before the quad's edge: the
  // old width was chosen to keep a hard cut-off out of frame, not because the band read well.
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#35156F') },
      uColorB: { value: new THREE.Color('#9A57EF') },
      uColorC: { value: new THREE.Color('#B6F3FF') },
      uOpacity: { value: opacity },
    }),
    [opacity],
  )

  // Same rule as the nebula planes: FBM_OCTAVES is a compile-time define, so the material is
  // keyed by tier to force a rebuild rather than mutated in place.
  const defines = useMemo(() => ({ FBM_OCTAVES: qualityTier === 'high' ? 3 : 1 }), [qualityTier])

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
