import * as THREE from 'three'
import { SECTION_ORDER, type ContentSectionId } from './sections.ts'

// Re-exported so scene-side modules keep a single import site for path + section identity.
// The definitions live in ./sections precisely because that module must stay three-free — see
// the note there.
export { SECTION_ORDER, SECTION_LABELS } from './sections.ts'
export type { ContentSectionId } from './sections.ts'

// Depth (z) must fall monotonically in SECTION_ORDER so the spline never doubles back.
const ANCHOR_POINTS: Record<ContentSectionId, THREE.Vector3Tuple> = {
  hero: [1.6, 0.4, 0],
  projects: [1.2, -0.1, -6],
  about: [-1.4, 0.1, -13],
  skills: [1.3, 0.6, -20],
  experience: [-1.5, -0.6, -28],
  achievements: [1.1, 0.3, -35],
  contact: [0, 0.3, -42],
}

/**
 * Which side of the VIEWPORT Cyber occupies per section — the camera follows him with a fixed
 * offset, so his world-space X barely affects where he renders on screen; the actual side is
 * produced by CameraRig panning its look-target laterally by SIDE_LOOK_BIAS. Each section's DOM
 * layout must put its text column on the OPPOSITE side (see the lg:grid-cols-12 splits in
 * src/components/sections/*) — keep the two in sync through this one config.
 * `lookYAdjust` shifts him vertically instead (negative = he renders higher on screen); contact
 * uses it to hold him above its centered text. `bias` overrides the default lateral pan magnitude
 * (CameraRig's SIDE_LOOK_BIAS) for sections whose arrival pose reaches further across the frame
 * (About's FLIP/LAND flourish, Experience's diagonal SLIDE) and need extra clearance from text.
 */
export interface SectionFraming {
  side: 'left' | 'right' | 'center'
  bias?: number
  lookYAdjust?: number
}

export const SECTION_FRAMING: Record<ContentSectionId, SectionFraming> = {
  hero: { side: 'right', bias: 2.05, lookYAdjust: 0.15 },
  about: { side: 'left', bias: 2.7, lookYAdjust: 0.25 },
  skills: { side: 'right', bias: 2.9, lookYAdjust: 0.15 },
  projects: { side: 'right', bias: 2.75, lookYAdjust: 0.05 },
  experience: { side: 'left', bias: 2.7 },
  achievements: { side: 'right', bias: 2.85, lookYAdjust: 0.1 },
  contact: { side: 'center', lookYAdjust: -1.9 },
}

/**
 * Viewport width below which Cyber is framed for a narrow screen (text runs full width, so he is
 * placed ABOVE the copy rather than beside it).
 *
 * Both CameraRig and CyberController need this decision and each used to hold its own copy of the
 * number — the exact setup where one gets tuned and the other doesn't.
 */
const NARROW_MAX_WIDTH = 1024
/**
 * ...and the aspect ratio below which the same is true regardless of width.
 *
 * Width alone was wrong, and visibly so: a 1024x1366 portrait tablet is not `< 1024`, so it took
 * the DESKTOP framing — which pans the camera's look-target sideways by SIDE_LOOK_BIAS to clear a
 * text column that, in a portrait layout, isn't there. Cyber was pushed hard right and rendered
 * half outside the frame. Any viewport taller than it is wide wants the narrow treatment.
 */
const NARROW_MAX_ASPECT = 1.2

/** True when the viewport wants the narrow (stacked) framing rather than the side-by-side one. */
export function isNarrowViewport(width: number, height: number): boolean {
  return width < NARROW_MAX_WIDTH || width / Math.max(height, 1) < NARROW_MAX_ASPECT
}

export const SECTION_SCALE: Record<ContentSectionId, number> = {
  hero: 1.35,
  about: 1.3,
  skills: 1.28,
  projects: 1.28,
  experience: 1.26,
  achievements: 1.28,
  contact: 0.6,
}

const curvePoints = SECTION_ORDER.map((id) => new THREE.Vector3(...ANCHOR_POINTS[id]))

export const cyberSpline = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.4)
cyberSpline.arcLengthDivisions = 400

const SECTION_T = SECTION_ORDER.reduce<Record<ContentSectionId, number>>(
  (acc, id, i) => {
    acc[id] = i / (SECTION_ORDER.length - 1)
    return acc
  },
  {} as Record<ContentSectionId, number>,
)

export function sectionAnchorT(section: ContentSectionId): number {
  return SECTION_T[section]
}

const _pos = new THREE.Vector3()
const _tangent = new THREE.Vector3()
const sample = { position: _pos, tangent: _tangent }

export interface CyberTransformSample {
  position: THREE.Vector3
  tangent: THREE.Vector3
}

/** Samples the path at global t in [0,1], reusing internal vectors — caller must clone if persisting. */
export function sampleCyberPath(t: number): CyberTransformSample {
  const clamped = THREE.MathUtils.clamp(t, 0, 1)
  // Curve parameters, rather than arc-length fractions, land on the authored control points.
  cyberSpline.getPoint(clamped, _pos)
  cyberSpline.getTangent(clamped, _tangent)
  return sample
}

function desktopPan(section: ContentSectionId) {
  const { side, bias = 2.15 } = SECTION_FRAMING[section]
  return side === 'center' ? 0 : side === 'right' ? -bias : bias
}

export function sampleCyberFraming(t: number, narrow: boolean) {
  const index = THREE.MathUtils.clamp(t, 0, 1) * (SECTION_ORDER.length - 1)
  const first = Math.floor(index)
  const from = SECTION_ORDER[first]
  const to = SECTION_ORDER[Math.min(first + 1, SECTION_ORDER.length - 1)]
  const blend = index - first
  const lerp = THREE.MathUtils.lerp

  if (narrow) {
    const fromScale = from === 'contact' ? 0.74 : SECTION_SCALE[from] * 0.62
    const toScale = to === 'contact' ? 0.74 : SECTION_SCALE[to] * 0.62
    return { x: 0, y: -0.88, scale: lerp(fromScale, toScale, blend) }
  }

  const fromX = desktopPan(from)
  const toX = desktopPan(to)
  // A shallow arc keeps Cyber above the copy when a section swaps the text and character sides.
  const arc = fromX * toX < 0 ? Math.sin(Math.PI * blend) ** 2 : 0
  return {
    x: lerp(fromX, toX, blend),
    y: 1.2 + lerp(SECTION_FRAMING[from].lookYAdjust ?? 0, SECTION_FRAMING[to].lookYAdjust ?? 0, blend) - arc * 0.9,
    scale: lerp(SECTION_SCALE[from], SECTION_SCALE[to], blend) * (1 - arc * 0.19),
  }
}
