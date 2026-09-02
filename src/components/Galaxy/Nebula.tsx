import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import './materials'

export interface NebulaProps {
  /** Deep outer colour — the thin edges of the cloud. */
  colorA?: string
  /** Body colour — carries the cloud's hue over most of its area. */
  colorB?: string
  /** Hot accent — dense cores and filament veins only, and the colour Bloom lifts. */
  colorC?: string
  position?: [number, number, number]
  /** World size of the cloud. Every plane offset and size below is a multiple of this, so this
   * single number governs the whole cloud's on-screen footprint. */
  scale?: number
  opacity?: number
  qualityTier?: 'high' | 'medium' | 'low'
  reducedMotion?: boolean
}

interface PlaneLayer {
  /** Offset from the cloud's centre, in multiples of `scale` (the parent group applies it). */
  x: number
  y: number
  z: number
  /** In-plane roll, so the layers don't share an axis once billboarded. */
  roll: number
  /** Quad size, in multiples of `scale`. */
  size: number
  /** Noise domain span across the quad — higher = finer structure. */
  freq: number
  /** Per-layer drift rate, so the layers slide past each other instead of moving as one sheet. */
  speed: number
}

/**
 * Layer geometry is expressed ENTIRELY as multiples of the nebula's `scale`, and the parent
 * group applies that scale exactly once.
 *
 * This is the fix for the background reading as a plain blue wash. The previous version wrote
 * offsets as `cfg.x * 45` and sizes as `cfg.scale * 60` INSIDE a group that was itself scaled
 * by 220-270, so every multiplier compounded: a quad nominally "60 units" ended up ~13,800
 * world units across, sitting ~300 units from a camera whose 48° vertical FOV spans only ~280
 * world units at that distance. Each plane was therefore about 40x the height of the screen,
 * and the visible window onto its noise field was ~1/40th of the quad — a patch small enough
 * that fbm over it is essentially linear. What reached the screen was a near-uniform gradient,
 * which is exactly "it looks like a normal blue background", and an almost-flat gradient is
 * also the worst case for 8-bit quantisation, which is where the contour lines came from.
 *
 * Sizes here put the largest layer at ~1.8x `scale` (a little over one screen height at the
 * depths in Galaxy.tsx), so several octaves of structure land inside the frame and the soft
 * edge falls off within view — while leaving sky around it rather than tiling the viewport.
 */
const PLANE_LAYERS: PlaneLayer[] = [
  { x: 0.0, y: 0.0, z: 0.0, roll: 0.15, size: 1.8, freq: 1.0, speed: 0.018 },
  { x: 0.4, y: -0.24, z: -0.3, roll: -0.75, size: 1.35, freq: 1.5, speed: 0.012 },
  { x: -0.36, y: 0.28, z: 0.34, roll: 1.1, size: 1.05, freq: 2.1, speed: 0.026 },
]

function NebulaPlanes({
  colorA,
  colorB,
  colorC,
  opacity,
  qualityTier,
  reducedMotion,
}: Required<Pick<NebulaProps, 'colorA' | 'colorB' | 'colorC' | 'opacity' | 'qualityTier' | 'reducedMotion'>>) {
  // Fewer, smaller planes than before. Each one now covers real screen area with real
  // structure, so three stacked layers read richer than the old five flat ones did — and with
  // five clouds in the scene, each plane costing three domain-warped fbm evaluations per pixel,
  // overdraw is the entire performance budget. Measured on an M2 at 1440x900 / dpr 1.5: the
  // first attempt at this (four planes, 4 octaves, largest layer 2.6x scale) ran 17fps against
  // the old code's 26; this shape runs comfortably above both.
  const planeCount = qualityTier === 'high' ? 3 : 2
  const layers = useMemo(() => PLANE_LAYERS.slice(0, planeCount), [planeCount])
  const materialRefs = useRef<(THREE.ShaderMaterial | null)[]>([])
  const billboardRefs = useRef<(THREE.Group | null)[]>([])
  // Compile-time constant, so a tier change must remount the meshes (keyed below) to recompile.
  // Lower than before at both tiers: the domain warp buys back more apparent detail than the
  // dropped octaves carried.
  const fbmOctaves = qualityTier === 'high' ? 3 : 2

  useFrame(({ camera }, delta) => {
    if (!reducedMotion) {
      for (const mat of materialRefs.current) {
        if (mat) mat.uniforms.uTime.value += delta
      }
    }
    // Manual billboarding instead of drei's <Billboard>: that component clones a THREE.Euler
    // every frame per instance (pure GC pressure, since this scene never locks an axis).
    // Copying the camera quaternion directly is allocation-free.
    for (const group of billboardRefs.current) {
      if (group) group.quaternion.copy(camera.quaternion)
    }
  })

  return (
    <>
      {/* Billboarded: flat planes with fixed rotations showed their rectangular silhouette as a
          hard straight edge whenever the scrolling camera viewed them near edge-on. Facing the
          camera every frame removes that case; each plane keeps its own roll for variety. */}
      {layers.map((layer, i) => (
        <group
          key={`${qualityTier}-${i}`}
          ref={(el) => {
            billboardRefs.current[i] = el
          }}
          position={[layer.x, layer.y, layer.z]}
        >
          <mesh rotation={[0, 0, layer.roll]} scale={layer.size} frustumCulled={false}>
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
              uNoiseScale={layer.freq}
              uDriftSpeed={layer.speed}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}

/** Multi-stop radial gradient rather than the old three-stop one: three stops over a 256px
 * canvas is a slow enough ramp to band on its own, which defeats the point of using a texture
 * to keep the low tier cheap. */
function createRadialTexture(colorHexes: [string, string]) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.Texture()
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, colorHexes[0])
  gradient.addColorStop(0.28, colorHexes[1])
  gradient.addColorStop(0.62, `${colorHexes[1]}55`)
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/** Sizes here are multiples of `scale` too, for the same reason as PLANE_LAYERS. */
const STATIC_LAYERS: { pos: [number, number, number]; roll: number; size: number; opacity: number }[] = [
  { pos: [0.15, 0.1, -0.2], roll: 0.2, size: 2.4, opacity: 1 },
  { pos: [-0.32, -0.2, 0.25], roll: -0.4, size: 1.7, opacity: 0.8 },
]

function NebulaStatic({ colorA, colorB, opacity }: Required<Pick<NebulaProps, 'colorA' | 'colorB' | 'opacity'>>) {
  const texture = useMemo(() => createRadialTexture([colorA, colorB]), [colorA, colorB])
  useEffect(() => () => texture.dispose(), [texture])

  const billboardRefs = useRef<(THREE.Group | null)[]>([])
  useFrame(({ camera }) => {
    for (const group of billboardRefs.current) {
      if (group) group.quaternion.copy(camera.quaternion)
    }
  })

  return (
    <>
      {/* Billboarded for the same edge-on silhouette reason as NebulaPlanes — manual quaternion
          copy instead of drei's <Billboard>, see NebulaPlanes' useFrame for why. */}
      {STATIC_LAYERS.map((layer, i) => (
        <group
          key={i}
          ref={(el) => {
            billboardRefs.current[i] = el
          }}
          position={layer.pos}
        >
          <mesh rotation={[0, 0, layer.roll]} scale={layer.size} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={texture}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              opacity={opacity * layer.opacity}
            />
          </mesh>
        </group>
      ))}
    </>
  )
}

export default function Nebula({
  colorA = '#1B0B3A',
  colorB = '#5B2BD6',
  colorC = '#9D6BFF',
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
