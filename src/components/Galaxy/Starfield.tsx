import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import { createSeededRng } from './rng'
import './materials'

interface StarfieldProps {
  layer: 'far' | 'mid' | 'near'
  count: number
  reducedMotion?: boolean
}

interface LayerConfig {
  radius: number
  innerRadius: number
  sizeRange: [number, number]
  brightnessRange: [number, number]
  baseSize: number
  opacity: number
  color: string
  driftSpeed: number
  parallaxFactor: number
  /** Ceiling on this layer's sprite size, in CSS px. */
  maxSize: number
  /** Distance under which a point of this layer fades out. See stars.vert.glsl.ts. */
  nearFade: number
}

const LAYER_CONFIG: Record<StarfieldProps['layer'], LayerConfig> = {
  far: {
    radius: 560,
    innerRadius: 220,
    sizeRange: [0.6, 1.5],
    brightnessRange: [0.35, 0.85],
    baseSize: 1,
    opacity: 0.85,
    color: '#c7d2ff',
    driftSpeed: 0.0015,
    parallaxFactor: 0,
    maxSize: 3.5,
    nearFade: 0,
  },
  mid: {
    radius: 230,
    innerRadius: 90,
    sizeRange: [1.1, 2.4],
    brightnessRange: [0.5, 1],
    baseSize: 1.4,
    opacity: 0.9,
    color: '#9fd8ff',
    driftSpeed: 0.005,
    parallaxFactor: 0.5,
    maxSize: 6,
    nearFade: 30,
  },
  near: {
    radius: 68,
    innerRadius: 22,
    sizeRange: [2, 4.2],
    brightnessRange: [0.7, 1],
    baseSize: 2,
    opacity: 1,
    color: '#eaf2ff',
    driftSpeed: 0.012,
    parallaxFactor: 1.4,
    maxSize: 11,
    nearFade: 16,
  },
}

/** World units the parallax-enabled layers travel (scaled by parallaxFactor) over the full
 * scroll range. Was previously computed in Galaxy from a reactive scrollProgress prop, which
 * re-rendered the entire canvas tree every scroll tick — now read via getState() per frame. */
const PARALLAX_TRAVEL_Y = -12

function useStarAttributes(count: number, cfg: LayerConfig) {
  return useMemo(() => {
    const rng = createSeededRng(cfg.radius + count)
    const positions = new Float32Array(Math.max(count, 1) * 3)
    const sizes = new Float32Array(Math.max(count, 1))
    const brightness = new Float32Array(Math.max(count, 1))
    const seeds = new Float32Array(Math.max(count, 1))

    for (let i = 0; i < count; i++) {
      const r = cfg.innerRadius + (cfg.radius - cfg.innerRadius) * Math.cbrt(rng())
      const theta = rng() * Math.PI * 2
      const phi = Math.acos(2 * rng() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
      sizes[i] = THREE.MathUtils.lerp(cfg.sizeRange[0], cfg.sizeRange[1], rng())
      brightness[i] = THREE.MathUtils.lerp(cfg.brightnessRange[0], cfg.brightnessRange[1], rng())
      seeds[i] = rng()
    }

    return { positions, sizes, brightness, seeds }
  }, [count, cfg])
}

function StarLayer({ layer, count, reducedMotion = false }: StarfieldProps) {
  const cfg = LAYER_CONFIG[layer]
  const { positions, sizes, brightness, seeds } = useStarAttributes(count, cfg)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const groupRef = useRef<THREE.Group>(null)
  const dpr = useThree((s) => s.viewport.dpr)

  useFrame((_, delta) => {
    if (materialRef.current && !reducedMotion) {
      materialRef.current.uniforms.uTime.value += delta
    }
    if (groupRef.current) {
      if (!reducedMotion && cfg.driftSpeed > 0) {
        groupRef.current.rotation.y += delta * cfg.driftSpeed
      }
      if (cfg.parallaxFactor > 0) {
        const scrollProgress = useAppStore.getState().scrollProgress
        groupRef.current.position.y = scrollProgress * PARALLAX_TRAVEL_Y * cfg.parallaxFactor
      }
    }
  })

  if (count <= 0) return null

  return (
    <group ref={groupRef}>
      <points frustumCulled={false}>
        <bufferGeometry>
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
          uColor={cfg.color}
          uOpacity={cfg.opacity}
          uPixelRatio={dpr}
          uSize={cfg.baseSize}
          uMaxSize={cfg.maxSize}
          uNearFade={cfg.nearFade}
        />
      </points>
    </group>
  )
}

export function FarStarfield(props: Omit<StarfieldProps, 'layer'>) {
  return <StarLayer layer="far" {...props} />
}

export function MidStarfield(props: Omit<StarfieldProps, 'layer'>) {
  return <StarLayer layer="mid" {...props} />
}

export function NearStarfield(props: Omit<StarfieldProps, 'layer'>) {
  return <StarLayer layer="near" {...props} />
}
