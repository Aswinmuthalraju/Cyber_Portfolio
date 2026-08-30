import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import './materials'

export interface NebulaProps {
  colorA?: string
  colorB?: string
  colorC?: string
  position?: [number, number, number]
  scale?: number
  opacity?: number
  qualityTier?: 'high' | 'medium' | 'low'
  reducedMotion?: boolean
}

interface PlaneOffset {
  x: number
  y: number
  z: number
  rot: number
  scale: number
}

const PLANE_OFFSETS: PlaneOffset[] = [
  { x: 0, y: 0, z: 0, rot: 0.15, scale: 1 },
  { x: 0.35, y: -0.2, z: -0.4, rot: -0.35, scale: 0.85 },
  { x: -0.4, y: 0.25, z: 0.5, rot: 0.6, scale: 0.7 },
  { x: 0.15, y: 0.4, z: -0.9, rot: -0.8, scale: 0.55 },
  { x: -0.25, y: -0.35, z: 0.9, rot: 1.1, scale: 0.65 },
]

function NebulaPlanes({
  colorA,
  colorB,
  colorC,
  opacity,
  qualityTier,
  reducedMotion,
}: Required<Pick<NebulaProps, 'colorA' | 'colorB' | 'colorC' | 'opacity' | 'qualityTier' | 'reducedMotion'>>) {
  const planeCount = qualityTier === 'high' ? 5 : 3
  const configs = useMemo(() => PLANE_OFFSETS.slice(0, planeCount), [planeCount])
  const materialRefs = useRef<(THREE.ShaderMaterial | null)[]>([])
  // Compile-time constant, so a tier change must remount the meshes (keyed below) to recompile.
  const fbmOctaves = qualityTier === 'high' ? 5 : 4

  useFrame((_, delta) => {
    if (reducedMotion) return
    for (const mat of materialRefs.current) {
      if (mat) mat.uniforms.uTime.value += delta
    }
  })

  return (
    <>
      {/* Billboarded: flat planes with fixed rotations showed their rectangular silhouette as a
          hard straight edge whenever the scrolling camera viewed them near edge-on. Facing the
          camera every frame removes that case; each plane keeps its z-rot as in-plane roll for
          variety. */}
      {configs.map((cfg, i) => (
        <Billboard key={`${qualityTier}-${i}`} position={[cfg.x * 45, cfg.y * 45, cfg.z * 35]}>
          <mesh rotation={[0, 0, cfg.rot]} scale={cfg.scale * 60} frustumCulled={false}>
            <planeGeometry args={[1, 1, 1, 1]} />
            <nebulaMaterialImpl
              ref={(el) => {
                materialRefs.current[i] = el
              }}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              defines={{ FBM_OCTAVES: fbmOctaves }}
              uColorA={colorA}
              uColorB={colorB}
              uColorC={colorC}
              uOpacity={opacity}
              uSeed={i * 3.7}
            />
          </mesh>
        </Billboard>
      ))}
    </>
  )
}

function createRadialTexture(colorHexes: [string, string]) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.Texture()
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, colorHexes[0])
  gradient.addColorStop(0.45, colorHexes[1])
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function NebulaStatic({ colorA, colorB, opacity }: Required<Pick<NebulaProps, 'colorA' | 'colorB' | 'opacity'>>) {
  const texture = useMemo(() => createRadialTexture([colorA, colorB]), [colorA, colorB])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <>
      {/* Billboarded for the same edge-on silhouette reason as NebulaPlanes. */}
      <Billboard position={[10, 8, -20]}>
        <mesh rotation={[0, 0, 0.2]} scale={75} frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={texture}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            opacity={opacity}
          />
        </mesh>
      </Billboard>
      <Billboard position={[-18, -10, 15]}>
        <mesh rotation={[0, 0, -0.4]} scale={58} frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={texture}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            opacity={opacity * 0.8}
          />
        </mesh>
      </Billboard>
    </>
  )
}

export default function Nebula({
  colorA = '#24104A',
  colorB = '#352080',
  colorC = '#145D70',
  position = [0, 0, 0],
  scale = 1,
  opacity = 0.45,
  qualityTier = 'high',
  reducedMotion = false,
}: NebulaProps) {
  return (
    <group position={position} scale={scale}>
      {qualityTier === 'low' ? (
        <NebulaStatic colorA={colorA} colorB={colorB} opacity={opacity} />
      ) : (
        <NebulaPlanes
          colorA={colorA}
          colorB={colorB}
          colorC={colorC}
          opacity={opacity}
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  )
}
