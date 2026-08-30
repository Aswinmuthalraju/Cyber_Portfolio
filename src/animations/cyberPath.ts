import * as THREE from 'three'

export const SECTION_ORDER = [
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'achievements',
  'contact',
] as const

export type ContentSectionId = (typeof SECTION_ORDER)[number]
export type SectionId = 'loading' | ContentSectionId

const ANCHOR_POINTS: Record<ContentSectionId, THREE.Vector3Tuple> = {
  hero: [1.6, 0.4, 0],
  about: [-1.4, 0.1, -6],
  skills: [1.3, 0.6, -13],
  projects: [1.2, -0.1, -20],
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
  hero: { side: 'right', bias: 2.05, lookYAdjust: 0.35 },
  about: { side: 'left', bias: 2.7, lookYAdjust: 0.25 },
  skills: { side: 'right', bias: 2.9, lookYAdjust: 0.15 },
  projects: { side: 'right', bias: 2.75, lookYAdjust: 0.05 },
  experience: { side: 'left', bias: 2.7 },
  achievements: { side: 'right', bias: 2.85, lookYAdjust: 0.1 },
  contact: { side: 'center', lookYAdjust: -0.15 },
}

export const SECTION_SCALE: Record<ContentSectionId, number> = {
  hero: 1.35,
  about: 1.3,
  skills: 1.28,
  projects: 1.28,
  experience: 1.26,
  achievements: 1.28,
  contact: 1.25,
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

export function sectionToGlobalT(section: ContentSectionId, sectionProgress: number): number {
  const idx = SECTION_ORDER.indexOf(section)
  const span = 1 / (SECTION_ORDER.length - 1)
  const t = idx * span + sectionProgress * span
  return THREE.MathUtils.clamp(t, 0, 1)
}

export function sectionAnchorT(section: ContentSectionId): number {
  return SECTION_T[section]
}

const _pos = new THREE.Vector3()
const _tangent = new THREE.Vector3()

export interface CyberTransformSample {
  position: THREE.Vector3
  tangent: THREE.Vector3
}

/** Samples the path at global t in [0,1], reusing internal vectors — caller must clone if persisting. */
export function sampleCyberPath(t: number): CyberTransformSample {
  const clamped = THREE.MathUtils.clamp(t, 0, 1)
  cyberSpline.getPointAt(clamped, _pos)
  cyberSpline.getTangentAt(clamped, _tangent)
  return { position: _pos, tangent: _tangent }
}

export function scaleForSection(section: ContentSectionId, blend = 1): number {
  return THREE.MathUtils.lerp(SECTION_SCALE.hero, SECTION_SCALE[section], blend)
}
