import { useMemo } from 'react'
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
  scrollProgress?: number
  pointer?: { x: number; y: number }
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

const DEFAULT_NEBULAE: NebulaConfig[] = [
  {
    colorA: '#24104A',
    colorB: '#352080',
    colorC: '#145D70',
    position: [-140, 45, -320],
    scale: 230,
    opacity: 0.5,
  },
  {
    colorA: '#352080',
    colorB: '#7C5CFF',
    colorC: '#145D70',
    position: [160, -70, -440],
    scale: 270,
    opacity: 0.4,
  },
]

export default function Galaxy({
  qualityTier,
  scrollProgress = 0,
  pointer,
  reducedMotion = false,
  nebulaConfigs = DEFAULT_NEBULAE,
}: GalaxyProps) {
  const counts = TIER_COUNTS[qualityTier]

  const parallax = useMemo(
    () => ({
      x: (pointer?.x ?? 0) * 8,
      y: (pointer?.y ?? 0) * 8 - scrollProgress * 12,
    }),
    [pointer?.x, pointer?.y, scrollProgress],
  )

  return (
    <group>
      <FarStarfield count={counts.far} reducedMotion={reducedMotion} />
      <MidStarfield count={counts.mid} parallax={parallax} reducedMotion={reducedMotion} />
      {counts.near > 0 && <NearStarfield count={counts.near} parallax={parallax} reducedMotion={reducedMotion} />}

      {nebulaConfigs.map((cfg, i) => (
        <Nebula key={i} {...cfg} qualityTier={qualityTier} reducedMotion={reducedMotion} />
      ))}

      <MilkyWayBand reducedMotion={reducedMotion} />

      {counts.dust > 0 && <Particles count={counts.dust} reducedMotion={reducedMotion} />}

      <ShootingStars enabled={qualityTier !== 'low' && !reducedMotion} />
    </group>
  )
}
