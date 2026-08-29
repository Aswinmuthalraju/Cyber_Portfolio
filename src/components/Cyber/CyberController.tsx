import { useCallback, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import {
  sampleCyberPath,
  sectionToGlobalT,
  scaleForSection,
  type ContentSectionId,
} from '@/animations/cyberPath'
import { CLIP_CONFIG, CLICK_REACT_DEBOUNCE_MS, type CyberClip } from '@/animations/cyberAnimations'
import { SECTION_CYBER_CONFIG } from './cyberStates'
import Cyber from './Cyber'
import CyberInteraction from './CyberInteraction'

const POSITION_DAMP = 4.5
const ROTATION_DAMP = 5
const SCALE_DAMP = 5
/** Forward axis of the exported model relative to +Z; flip to PI if Cyber visibly faces backwards once checked in-browser. */
const MODEL_FORWARD_OFFSET = 0

const UP = new THREE.Vector3(0, 1, 0)
const _targetQuat = new THREE.Quaternion()
const _forwardOffsetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, MODEL_FORWARD_OFFSET, 0))
const _lookMatrix = new THREE.Matrix4()
const _forwardPoint = new THREE.Vector3()
const _settledQuat = new THREE.Quaternion()
  .setFromEuler(new THREE.Euler(0, Math.PI, 0))
  .multiply(_forwardOffsetQuat)

export default function CyberController() {
  const groupRef = useRef<THREE.Group>(null)
  const actionsRef = useRef<Record<string, THREE.AnimationAction | null>>({})
  const mixerRef = useRef<THREE.AnimationMixer | null>(null)
  const activeClipRef = useRef<CyberClip | null>(null)
  const sequenceRef = useRef<CyberClip[]>([])
  const clickPlayingRef = useRef(false)
  const lastClickTimeRef = useRef(0)
  const emissiveMatsRef = useRef<{ mat: THREE.MeshStandardMaterial; base: number }[]>([])

  const qualityTier = useAppStore((s) => s.qualityTier)
  const currentSection = useAppStore((s) => s.currentSection)
  const scrollDirection = useAppStore((s) => s.scrollDirection)
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)

  const modelPath = qualityTier === 'low' ? '/models/cyber-mobile.glb' : '/models/cyber.glb'

  useEffect(() => {
    const { position } = sampleCyberPath(0)
    groupRef.current?.position.copy(position)
    groupRef.current?.quaternion.copy(_settledQuat)
  }, [])

  const crossfadeTo = useCallback((clip: CyberClip) => {
    const actions = actionsRef.current
    const next = actions[clip]
    if (!next) return
    const prevName = activeClipRef.current
    const prev = prevName ? actions[prevName] : null
    const cfg = CLIP_CONFIG[clip]

    next.reset()
    next.setLoop(cfg.loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity)
    next.clampWhenFinished = !cfg.loop
    next.fadeIn(cfg.fadeDuration)
    next.play()
    if (prev && prev !== next) prev.fadeOut(cfg.fadeDuration)
    activeClipRef.current = clip
  }, [])

  const handleReady = useCallback(
    (actions: Record<string, THREE.AnimationAction | null>, mixer: THREE.AnimationMixer) => {
      actionsRef.current = actions
      mixerRef.current = mixer
      activeClipRef.current = null

      emissiveMatsRef.current = []
      groupRef.current?.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const mat = obj.material as THREE.MeshStandardMaterial
          if (mat?.emissiveIntensity !== undefined) {
            emissiveMatsRef.current.push({ mat, base: mat.emissiveIntensity })
          }
        }
      })

      const onFinished = (e: { action: THREE.AnimationAction }) => {
        const finished = Object.entries(actionsRef.current).find(([, a]) => a === e.action)?.[0] as
          | CyberClip
          | undefined
        if (!finished) return

        if (clickPlayingRef.current && finished === 'CLICK_REACT') {
          clickPlayingRef.current = false
          activeClipRef.current = null
          return
        }
        if (sequenceRef.current.length && finished === sequenceRef.current[0]) {
          sequenceRef.current = sequenceRef.current.slice(1)
          activeClipRef.current = null
        }
      }
      mixer.addEventListener('finished', onFinished)
    },
    [],
  )

  useEffect(() => {
    if (currentSection === 'loading') return
    const cfg = SECTION_CYBER_CONFIG[currentSection as ContentSectionId]
    const forward = scrollDirection === 'down'
    const seq = forward
      ? cfg.forwardArrival.length
        ? cfg.forwardArrival
        : [cfg.idleClip]
      : cfg.reverseArrival.length
        ? cfg.reverseArrival
        : [cfg.idleClip]
    sequenceRef.current = seq
  }, [currentSection, scrollDirection])

  const handleCyberClick = useCallback((point: [number, number, number]) => {
    const now = performance.now()
    if (now - lastClickTimeRef.current < CLICK_REACT_DEBOUNCE_MS) return
    lastClickTimeRef.current = now
    clickPlayingRef.current = true
    useAppStore.getState().triggerClick(point)
  }, [])

  const handleHoverChange = useCallback((hovered: boolean) => {
    useAppStore.getState().setInteractionState(hovered ? 'hovered' : 'idle')
  }, [])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30)
    const state = useAppStore.getState()
    const group = groupRef.current
    const mixer = mixerRef.current
    if (!group) return

    if (isReducedMotion) {
      if (activeClipRef.current !== 'IDLE_FLOAT') crossfadeTo('IDLE_FLOAT')
      group.position.lerp(_forwardPoint.set(1.6, 0.4, 0), 0.05)
      group.quaternion.slerp(_settledQuat, 0.05)
      group.scale.setScalar(THREE.MathUtils.damp(group.scale.x, 1, SCALE_DAMP, delta))
    } else if (state.currentSection !== 'loading') {
      const section = state.currentSection as ContentSectionId
      const t = sectionToGlobalT(section, state.sectionProgress)
      const { position, tangent } = sampleCyberPath(t)

      group.position.x = THREE.MathUtils.damp(group.position.x, position.x, POSITION_DAMP, delta)
      group.position.y = THREE.MathUtils.damp(group.position.y, position.y, POSITION_DAMP, delta)
      group.position.z = THREE.MathUtils.damp(group.position.z, position.z, POSITION_DAMP, delta)

      const cfg = SECTION_CYBER_CONFIG[section]

      let desired: CyberClip
      if (clickPlayingRef.current) {
        desired = 'CLICK_REACT'
      } else if (sequenceRef.current.length > 0) {
        desired = sequenceRef.current[0]
      } else {
        desired = cfg.idleClip
      }

      const isDirectional = desired === 'TRAVEL' || desired === 'FLIP' || desired === 'SLIDE'

      if (isDirectional && tangent.lengthSq() > 0.0001) {
        _forwardPoint.copy(group.position).add(tangent)
        _lookMatrix.lookAt(group.position, _forwardPoint, UP)
        _targetQuat.setFromRotationMatrix(_lookMatrix).multiply(_forwardOffsetQuat)
      } else {
        _targetQuat.copy(_settledQuat)
      }
      group.quaternion.slerp(_targetQuat, 1 - Math.exp(-ROTATION_DAMP * delta))

      const targetScale = scaleForSection(section)
      const s = THREE.MathUtils.damp(group.scale.x, targetScale, SCALE_DAMP, delta)
      group.scale.setScalar(s)

      if (desired !== activeClipRef.current) crossfadeTo(desired)
    }

    const hoverBoost = state.interactionState === 'hovered' ? 1.15 : 1
    for (const { mat, base } of emissiveMatsRef.current) {
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, base * hoverBoost, 6, delta)
    }

    mixer?.update(delta)
  })

  return (
    <group ref={groupRef}>
      <pointLight position={[0.6, 0.9, 1.4]} intensity={22} color="#ffffff" distance={8} decay={2} />
      <pointLight position={[-0.8, 0.2, -0.6]} intensity={10} color="#3fd8ff" distance={6} decay={2} />
      <CyberInteraction onCyberClick={handleCyberClick} onHoverChange={handleHoverChange}>
        <Cyber key={modelPath} modelPath={modelPath} onReady={handleReady} />
      </CyberInteraction>
    </group>
  )
}
