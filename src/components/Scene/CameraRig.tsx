import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import { sampleCyberPath, sectionToGlobalT, type ContentSectionId } from '@/animations/cyberPath'

const CAM_DAMP = 3.2
const PARALLAX_MAX_YAW = 0.035
const PARALLAX_MAX_PITCH = 0.02
const CAMERA_OFFSET_DESKTOP = new THREE.Vector3(-0.6, 1.15, 5.4)
/** Every section's text runs full-width on narrow viewports (there's no side column to keep
 * Cyber clear of, unlike desktop), so on mobile he's framed further back and looking down at him
 * from higher up, which pushes his on-screen silhouette toward the top of the viewport and keeps
 * the vertically-centered text below the fold clear of him — verified by rendered screenshot,
 * not assumed (see project_cyber_portfolio_gotchas memory). */
const CAMERA_OFFSET_MOBILE = new THREE.Vector3(0, 2.6, 8.5)
const LOOK_Y_BIAS_DESKTOP = 0.3
const LOOK_Y_BIAS_MOBILE = -2.1
const MOBILE_BREAKPOINT = 768

const _anchor = new THREE.Vector3()
const _camTarget = new THREE.Vector3()
const _lookTarget = new THREE.Vector3()

export default function CameraRig() {
  const { camera, size } = useThree()
  const dampedPointer = useRef({ x: 0, y: 0 })
  const isMobile = size.width < MOBILE_BREAKPOINT
  const cameraOffset = isMobile ? CAMERA_OFFSET_MOBILE : CAMERA_OFFSET_DESKTOP
  const lookYBias = isMobile ? LOOK_Y_BIAS_MOBILE : LOOK_Y_BIAS_DESKTOP

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)
    const state = useAppStore.getState()

    let anchorPos: THREE.Vector3
    if (state.currentSection === 'loading') {
      anchorPos = _anchor.set(1.6, 0.4, 0)
    } else {
      const t = sectionToGlobalT(state.currentSection as ContentSectionId, state.sectionProgress)
      anchorPos = sampleCyberPath(t).position
    }

    _camTarget.copy(anchorPos).add(cameraOffset)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTarget.x, CAM_DAMP, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTarget.y, CAM_DAMP, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTarget.z, CAM_DAMP, delta)

    _lookTarget.copy(anchorPos).setY(anchorPos.y + lookYBias)
    camera.lookAt(_lookTarget)

    if (!state.isReducedMotion) {
      dampedPointer.current.x = THREE.MathUtils.damp(dampedPointer.current.x, state.pointer.x, 4, delta)
      dampedPointer.current.y = THREE.MathUtils.damp(dampedPointer.current.y, state.pointer.y, 4, delta)
      camera.rotateY(-dampedPointer.current.x * PARALLAX_MAX_YAW)
      camera.rotateX(dampedPointer.current.y * PARALLAX_MAX_PITCH)
    }
  })

  return null
}
