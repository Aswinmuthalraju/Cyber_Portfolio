import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import {
  sampleCyberPath,
  sectionToGlobalT,
  isNarrowViewport,
  SECTION_FRAMING,
  type ContentSectionId,
} from '@/animations/cyberPath'

const CAM_DAMP = 3.2
/** How far (world units at Cyber's depth) the look-target pans sideways to push Cyber toward
 * the viewport edge opposite each section's text column. ~1.75 lands him around the 25%/75%
 * horizontal mark at typical desktop aspect ratios. */
const SIDE_LOOK_BIAS = 1.75
const BIAS_DAMP = 2.5
/** Every section's text runs full-width on narrow viewports (there's no side column to keep
 * Cyber clear of, unlike desktop), so on mobile he's framed further back and looking down at him
 * from higher up, which pushes his on-screen silhouette toward the top of the viewport and keeps
 * the vertically-centered text below the fold clear of him — verified by rendered screenshot,
 * not assumed (see project_cyber_portfolio_gotchas memory). */
const CAMERA_OFFSET_MOBILE = new THREE.Vector3(0, 1.15, 6.9)
/**
 * Negative on purpose, and by a lot. Raising this bias tilts the camera up, which pushes Cyber
 * DOWN the frame; a narrow screen needs the opposite, because its copy is centred and full-width
 * and there is no side column to hide him in. Together with the `pt-[30vh]` band the sections
 * reserve at this breakpoint, it parks him in the top third with the text starting below him,
 * rather than rendered straight through the middle of the hero heading.
 */
const LOOK_Y_BIAS_MOBILE = -1.3

/**
 * Desktop per-section camera framing. Root cause of "moving ANCHOR_POINTS doesn't visibly
 * reposition Cyber": the rig used to hold ONE global desktop offset for every section, so his
 * on-screen size/position barely changed section to section regardless of anchor X. Each section
 * now gets its own offset/lookYBias — sign conventions: larger offset.x moves him LEFT on
 * screen, larger lookYBias moves him DOWN, larger offset.z shrinks/pushes him back. First-pass
 * values, tuned by eye against real-GPU screenshots.
 */
const CAMERA_FRAME_DESKTOP: Record<ContentSectionId, { offset: THREE.Vector3; lookYBias: number }> = {
  hero: { offset: new THREE.Vector3(0, 0.6, 5.2), lookYBias: 1.44 },
  about: { offset: new THREE.Vector3(0.1, 0.6, 5.2), lookYBias: 1.37 },
  skills: { offset: new THREE.Vector3(-0.15, 0.8, 5.2), lookYBias: 1.27 },
  projects: { offset: new THREE.Vector3(0.1, 0.7, 5.2), lookYBias: 1.17 },
  experience: { offset: new THREE.Vector3(-0.6, 0.7, 5.0), lookYBias: 1.26 },
  achievements: { offset: new THREE.Vector3(-0.15, 0.7, 5.2), lookYBias: 1.2 },
  contact: { offset: new THREE.Vector3(0, 0.85, 5.3), lookYBias: 1.26 },
}

const _anchor = new THREE.Vector3()
const _camTarget = new THREE.Vector3()
const _lookTarget = new THREE.Vector3()

export default function CameraRig() {
  const { camera, size } = useThree()
  const lookBias = useRef({ x: 0, y: 0 })
  const isMobile = isNarrowViewport(size.width, size.height)

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)
    const state = useAppStore.getState()

    let anchorPos: THREE.Vector3
    const section = state.currentSection === 'loading' ? 'hero' : (state.currentSection as ContentSectionId)
    if (state.currentSection === 'loading') {
      anchorPos = _anchor.set(1.6, 0.4, 0)
    } else {
      const t = sectionToGlobalT(section, state.sectionProgress)
      anchorPos = sampleCyberPath(t).position
    }

    const frame = isMobile
      ? { offset: CAMERA_OFFSET_MOBILE, lookYBias: LOOK_Y_BIAS_MOBILE }
      : CAMERA_FRAME_DESKTOP[section]

    _camTarget.copy(anchorPos).add(frame.offset)
    // oxlint-disable-next-line react/immutability
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTarget.x, CAM_DAMP, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTarget.y, CAM_DAMP, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTarget.z, CAM_DAMP, delta)

    // Per-section side framing: panning the look-target toward the text column's side pushes
    // Cyber's on-screen silhouette toward the opposite side, clear of the text (SECTION_FRAMING
    // is the single source of truth pairing each section's text side with Cyber's side). Mobile
    // keeps him centered — its framing puts him above the text instead of beside it.
    let biasTargetX = 0
    let biasTargetY = 0
    if (!isMobile && state.currentSection !== 'loading') {
      const framing = SECTION_FRAMING[state.currentSection as ContentSectionId]
      const bias = framing.bias ?? SIDE_LOOK_BIAS
      biasTargetX = framing.side === 'right' ? -bias : framing.side === 'left' ? bias : 0
      biasTargetY = framing.lookYAdjust ?? 0
    }
    lookBias.current.x = THREE.MathUtils.damp(lookBias.current.x, biasTargetX, BIAS_DAMP, delta)
    lookBias.current.y = THREE.MathUtils.damp(lookBias.current.y, biasTargetY, BIAS_DAMP, delta)

    _lookTarget.copy(anchorPos)
    _lookTarget.x += lookBias.current.x
    _lookTarget.y += frame.lookYBias + lookBias.current.y
    camera.lookAt(_lookTarget)
  })

  return null
}
