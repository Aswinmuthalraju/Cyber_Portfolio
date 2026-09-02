import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import { FarStarfield, MidStarfield, NearStarfield } from './Starfield'
import Nebula from './Nebula'
import type { NebulaProps } from './Nebula'
import MilkyWayBand from './MilkyWayBand'
import Particles from './Particles'
import ShootingStars from './ShootingStars'

type QualityTier = 'high' | 'medium' | 'low'

type NebulaConfig = Omit<NebulaProps, 'qualityTier' | 'reducedMotion'>

interface GalaxyProps {
  qualityTier: QualityTier
  reducedMotion?: boolean
  nebulaConfigs?: NebulaConfig[]
}

interface TierCounts {
  far: number
  mid: number
  near: number
  dust: number
}

const TIER_COUNTS: Record<QualityTier, TierCounts> = {
  high: { far: 4000, mid: 1500, near: 400, dust: 400 },
  medium: { far: 2000, mid: 800, near: 200, dust: 200 },
  low: { far: 1200, mid: 400, near: 0, dust: 0 },
}

/**
 * Five overlapping clouds, each with its own hue identity.
 *
 * Colours run deep -> body -> hot: `colorA` only ever shows on the thinnest edges, `colorB`
 * carries the hue across the bulk of the cloud, and `colorC` is confined by the shader to
 * filament veins and dense cores. That split is deliberate — the previous palette mixed all
 * three across the whole cloud, which averages to a desaturated grey-blue no matter how vivid
 * the individual colours are. Concentrating the vivid colour where the cloud is dense is what
 * makes a hue actually register.
 *
 * Opacities sit above the 0.09 the vivid clouds used to run at, but not far above. That 0.09
 * was a workaround for the sizing bug (see PLANE_LAYERS in Nebula.tsx): every plane covered the
 * whole screen with a near-flat fill, so any real opacity became a saturated wash. Now that
 * alpha tracks actual cloud density most pixels are at exactly zero, so a given number here
 * goes much further than it used to — these are ceilings the dense cores reach, not the level
 * the whole cloud sits at. This is the knob to reach for first if the background wants to be
 * louder or quieter; everything else is shape.
 */
const DEFAULT_NEBULAE: NebulaConfig[] = [
  // Violet — the anchor cloud, biggest and most central.
  {
    colorA: '#180A38',
    colorB: '#5B2BD6',
    colorC: '#B98BFF',
    position: [-135, 40, -320],
    scale: 260,
    opacity: 0.15,
  },
  // Deep blue into cyan, furthest back — reads as the sky behind everything else.
  {
    colorA: '#07132F',
    colorB: '#2555C8',
    colorC: '#7FE6FF',
    position: [165, -60, -430],
    scale: 310,
    opacity: 0.13,
  },
  // Magenta, nearest the camera and offset left — the hue that carries Hero/About.
  {
    colorA: '#26061E',
    colorB: '#C0248C',
    colorC: '#FF86DC',
    position: [-95, 55, -255],
    scale: 210,
    opacity: 0.16,
  },
  // Ember, mid depth on the right — warm counterweight to all the violet.
  {
    colorA: '#26100A',
    colorB: '#C2551B',
    colorC: '#FFC07A',
    position: [135, -55, -365],
    scale: 235,
    opacity: 0.14,
  },
  // Emerald, deep and low-left — the coolest note, visible toward the end of the scroll.
  {
    colorA: '#03201A',
    colorB: '#0E9E78',
    colorC: '#74FFCC',
    position: [-105, -60, -470],
    scale: 255,
    opacity: 0.13,
  },
]

/** World units the cloud field drifts over the full scroll. The camera itself only travels ~42
 * units on z, which is nothing against clouds 250-470 units away — without this the background
 * is effectively frozen for the entire page. Moving the field instead of the camera gives real
 * parallax against the starfield and brings a different hue forward per section. */
const NEBULA_SCROLL_DRIFT = new THREE.Vector3(70, -34, 150)
/** Deliberately slow. This is depth cueing, not motion the eye should track — anything faster
 * reads as the background sliding around rather than as travel. */
const NEBULA_DRIFT_DAMP = 0.9

function NebulaField({
  configs,
  qualityTier,
  reducedMotion,
}: {
  configs: NebulaConfig[]
  qualityTier: QualityTier
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, rawDelta) => {
    const group = groupRef.current
    if (!group || reducedMotion) return
    const delta = Math.min(rawDelta, 1 / 30)
    // getState(), never a reactive subscription: scrollProgress changes every Lenis tick, and a
    // subscription here would re-render the whole canvas tree 60x/sec.
    const p = useAppStore.getState().scrollProgress
    group.position.x = THREE.MathUtils.damp(group.position.x, NEBULA_SCROLL_DRIFT.x * p, NEBULA_DRIFT_DAMP, delta)
    group.position.y = THREE.MathUtils.damp(group.position.y, NEBULA_SCROLL_DRIFT.y * p, NEBULA_DRIFT_DAMP, delta)
    group.position.z = THREE.MathUtils.damp(group.position.z, NEBULA_SCROLL_DRIFT.z * p, NEBULA_DRIFT_DAMP, delta)
  })

  return (
    <group ref={groupRef}>
      {configs.map((cfg, i) => (
        <Nebula key={i} {...cfg} qualityTier={qualityTier} reducedMotion={reducedMotion} />
      ))}
    </group>
  )
}

export default function Galaxy({ qualityTier, reducedMotion = false, nebulaConfigs = DEFAULT_NEBULAE }: GalaxyProps) {
  const counts = TIER_COUNTS[qualityTier]

  return (
    <group>
      <FarStarfield count={counts.far} reducedMotion={reducedMotion} />
      <MidStarfield count={counts.mid} reducedMotion={reducedMotion} />
      {counts.near > 0 && <NearStarfield count={counts.near} reducedMotion={reducedMotion} />}

      <NebulaField configs={nebulaConfigs} qualityTier={qualityTier} reducedMotion={reducedMotion} />

      <MilkyWayBand reducedMotion={reducedMotion} qualityTier={qualityTier} />

      {counts.dust > 0 && <Particles count={counts.dust} reducedMotion={reducedMotion} />}

      <ShootingStars enabled={qualityTier !== 'low' && !reducedMotion} />
    </group>
  )
}
