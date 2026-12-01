import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import { FarStarfield, MidStarfield, NearStarfield } from './Starfield'
import Nebula from './Nebula'
import type { NebulaProps } from './Nebula'
import DeepSky from './DeepSky'
import MilkyWayBand from './MilkyWayBand'
import Particles from './Particles'
import ShootingStars from './ShootingStars'

type QualityTier = 'high' | 'medium' | 'low'

type NebulaConfig = Omit<NebulaProps, 'qualityTier' | 'reducedMotion'>

interface GalaxyProps {
  qualityTier: QualityTier
  reducedMotion?: boolean
  nebulaLayout?: NebulaLayout[]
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
 * The cloud field, defined in FRAME-RELATIVE coordinates rather than world coordinates.
 *
 * `u` and `v` are multiples of the half-width and half-height the camera actually sees at that
 * cloud's own depth, so `u = 1` is the right edge of frame and `u = -1` the left. World
 * positions are computed at runtime from the live camera fov and aspect (see toWorld below).
 *
 * This indirection is the whole point. An earlier version hard-coded world x/y, tuned against a
 * measured 1440x900 viewport — and every other aspect ratio broke it: at 16:10 the half-width at
 * depth 330 is ~235 units, at 1.85:1 it is ~272, so the leftmost cloud slid from 8% across the
 * frame to ~16% and reopened exactly the black left edge it was placed to fill. Viewport-relative
 * placement holds on any screen, which is the only way this can be right for everyone.
 *
 * The field is centred on where the camera looks ON AVERAGE, not on the world origin. CameraRig
 * yaws per section (up to ~29 degrees) and tilts up (~13-19 degrees), so the visible window swings
 * a long way and is never centred on zero — measured centres across the seven sections average
 * about -0.15 half-widths horizontally and +0.27 half-heights vertically.
 *
 * Spread runs past +/-1 on purpose: a cloud out at u = 1.5 is off-frame in the sections whose
 * window has swung left, and carries the right edge in those that have swung right. That costs
 * nothing — the meshes are frustumCulled={false} so the draw call stays, but every fragment of an
 * off-screen quad is clipped.
 *
 * There is a limit to that, though, and the left of frame is where it bites. Hero's window sits
 * at about -0.49 half-widths, so it spans u -1.49..+0.51 in these coordinates: a cloud further
 * left than about u = -1.34 has its dense middle OUTSIDE the hero frame and contributes only a
 * thin edge, which is what kept the top-left corner reading as black. Keep the leftmost clouds
 * inside that bound — pushing them further out to "cover more" does the opposite.
 */
const FIELD_CENTER_U = -0.15
const FIELD_CENTER_V = 0.27

interface NebulaLayout {
  /** Horizontal position in half-widths from the field centre (-1 = left edge of frame). */
  u: number
  /** Vertical position in half-heights from the field centre. */
  v: number
  /** Distance in front of the camera. Also sets how large the frame is at that plane. */
  depth: number
  /** Cloud size as a multiple of the mean half-extent at its depth, so it tracks the viewport. */
  sizeK: number
  colorA: string
  colorB: string
  colorC: string
  opacity: number
}

/**
 * Colours run deep -> body -> hot: `colorA` shows only on the thinnest edges, `colorB` carries the
 * hue across the bulk, `colorC` is confined by the shader to the densest regions. Mixing all three
 * across the whole cloud averages to a desaturated grey-blue however vivid the inputs are.
 *
 * Opacity is a ceiling the dense cores reach, not the level the whole cloud sits at. The other
 * half of "how solid does this look" is the density exponent in nebula.frag.glsl.ts — that is the
 * knob for thin-vs-substantial; this one is for loud-vs-quiet.
 */
const NEBULA_LAYOUT: NebulaLayout[] = [
  // Violet — far left, high. Carries the left edge of the right-biased sections (hero, skills,
  // projects, achievements).
  { u: -1.18, v: 0.78, depth: 330, sizeK: 1.55, colorA: '#180A38', colorB: '#5B2BD6', colorC: '#C79BFF', opacity: 0.22 },
  // Teal — far left, mid height. Closes the gap between the high and low left clouds.
  { u: -0.98, v: 0.02, depth: 310, sizeK: 1.5, colorA: '#04202B', colorB: '#128FA8', colorC: '#6FF2FF', opacity: 0.24 },
  // Magenta — left, low, nearest the camera.
  { u: -0.68, v: -0.6, depth: 285, sizeK: 1.35, colorA: '#26061E', colorB: '#C0248C', colorC: '#FF86DC', opacity: 0.25 },
  // Cyan — left of centre, high.
  { u: -0.4, v: 1.0, depth: 400, sizeK: 1.4, colorA: '#04202F', colorB: '#1782B8', colorC: '#7FE6FF', opacity: 0.2 },
  // Deep blue — centre, furthest back: the sky behind everything else.
  { u: 0.1, v: -0.4, depth: 440, sizeK: 1.55, colorA: '#07132F', colorB: '#2555C8', colorC: '#8FB8FF', opacity: 0.19 },
  // Ember — right of centre, high. Warm counterweight to all the violet.
  { u: 0.6, v: 0.8, depth: 360, sizeK: 1.35, colorA: '#26100A', colorB: '#C2551B', colorC: '#FFC07A', opacity: 0.23 },
  // Emerald — right, low, deep. The coolest note.
  { u: 1.05, v: -0.3, depth: 470, sizeK: 1.45, colorA: '#03201A', colorB: '#0E9E78', colorC: '#74FFCC', opacity: 0.2 },
  // Violet again — far right, closing the comb for the left-biased sections (about, experience)
  // whose window swings furthest right.
  { u: 1.5, v: 0.6, depth: 390, sizeK: 1.4, colorA: '#1B0B33', colorB: '#6B34C4', colorC: '#B98BFF', opacity: 0.21 },
]

const NEBULA_LAYOUT_BY_TIER: Record<QualityTier, NebulaLayout[]> = {
  high: NEBULA_LAYOUT,
  medium: NEBULA_LAYOUT.slice(0, 6),
  low: [],
}

/** Frame-relative layout -> world placement, using the camera's real fov and aspect. */
function toWorld(layout: NebulaLayout, fovDeg: number, aspect: number): NebulaConfig {
  const halfH = layout.depth * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2)
  const halfW = halfH * aspect
  return {
    colorA: layout.colorA,
    colorB: layout.colorB,
    colorC: layout.colorC,
    opacity: layout.opacity,
    position: [(FIELD_CENTER_U + layout.u) * halfW, (FIELD_CENTER_V + layout.v) * halfH, -layout.depth],
    // Blend both half-extents so a cloud grows somewhat on a wide screen instead of leaving gaps
    // between neighbours, without ballooning vertically at the same time.
    scale: layout.sizeK * (halfH + halfW) * 0.5,
  }
}

/** World units the cloud field drifts over the full scroll. The camera itself only travels ~42
 * units on z, which is nothing against clouds 285-470 units away — without this the background is
 * effectively frozen for the entire page. Moving the field instead of the camera gives real
 * parallax against the starfield and brings a different hue forward per section.
 *
 * Kept small, especially on z. The clouds are placed relative to the frame at their own depth
 * (see NEBULA_LAYOUT), and depth is what converts a frame position into a world one — so a large
 * z drift would pull the comb out of alignment by the end of the page and reopen the empty-edge
 * problem it was laid out to solve. */
const NEBULA_SCROLL_DRIFT = new THREE.Vector3(25, -28, 60)
/** Deliberately slow. This is depth cueing, not motion the eye should track. */
const NEBULA_DRIFT_DAMP = 0.9

function NebulaField({
  layout,
  qualityTier,
  reducedMotion,
}: {
  layout: NebulaLayout[]
  qualityTier: QualityTier
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  // `size` is a safe reactive subscription — unlike scroll state it only changes on resize, and
  // a resize is exactly when the frame-relative placement has to be recomputed.
  const size = useThree((s) => s.size)

  const configs = useMemo(
    () => layout.map((l) => toWorld(l, camera.fov, size.width / size.height)),
    [layout, camera.fov, size.width, size.height],
  )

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

export default function Galaxy({ qualityTier, reducedMotion = false, nebulaLayout }: GalaxyProps) {
  const counts = TIER_COUNTS[qualityTier]
  const cloudLayout = nebulaLayout ?? NEBULA_LAYOUT_BY_TIER[qualityTier]

  return (
    <group>
      <FarStarfield count={counts.far} reducedMotion={reducedMotion} />
      <MidStarfield count={counts.mid} reducedMotion={reducedMotion} />
      {counts.near > 0 && <NearStarfield count={counts.near} reducedMotion={reducedMotion} />}

      {qualityTier !== 'low' && (
        <>
          <DeepSky reducedMotion={reducedMotion} qualityTier={qualityTier} />
          <NebulaField layout={cloudLayout} qualityTier={qualityTier} reducedMotion={reducedMotion} />
          <MilkyWayBand reducedMotion={reducedMotion} qualityTier={qualityTier} />
        </>
      )}

      {counts.dust > 0 && <Particles count={counts.dust} reducedMotion={reducedMotion} />}

      {qualityTier !== 'low' && <ShootingStars enabled={!reducedMotion} />}
    </group>
  )
}
