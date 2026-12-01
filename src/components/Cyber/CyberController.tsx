import { useCallback, useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import {
  sampleCyberPath,
  sampleCyberFraming,
  isNarrowViewport,
  type ContentSectionId,
} from '@/animations/cyberPath'
import { CLIP_CONFIG, CLICK_REACT_DEBOUNCE_MS, type CyberClip } from '@/animations/cyberAnimations'
import { SECTION_CYBER_CONFIG, ONE_SHOT_ENTRANCE } from './cyberStates'
import Cyber from './Cyber'
import CyberInteraction from './CyberInteraction'

const PATH_DAMP = 5.4
const ROTATION_DAMP = 5
const TRAVEL_START = 0.007
const TRAVEL_END = 0.0025
/**
 * Maps the model's authored front axis onto three.js's lookAt convention (local -Z = forward).
 * Verified empirically against the real exported GLB via rendered screenshots — see
 * project_cyber_portfolio_gotchas memory. Flip to Math.PI if Cyber ever visibly faces
 * backwards again after a model re-export.
 */
const MODEL_FORWARD_OFFSET = Math.PI
/** Camera sits at this offset from Cyber's anchor (mirrors CameraRig's CAMERA_OFFSET) — used to
 * derive a straight, upright "face the camera" resting orientation without backward tilt. */
const CAMERA_RELATIVE_DIR = new THREE.Vector3(-0.35, -0.25, 5.4).normalize()

const LOOP_CLIP_ADVANCE_MS = 650

/** Drag-to-orbit tuning: pixels of drag → radians of rotation, click-vs-drag distance
 * threshold, and how fast released drag momentum decays back to the scroll-driven orientation. */
const DRAG_YAW_PER_PIXEL = 0.012
const DRAG_PITCH_PER_PIXEL = 0.012
const DRAG_CLICK_THRESHOLD_PX = 12
const INERTIA_DECAY = 3.5
const INERTIA_STOP_EPS = 0.03
const MAX_DRAG_ANGULAR_VELOCITY = 14

/** Expressive clips clicking Cyber cycles through, independent of scroll/section state. Includes FLIP acrobatics. */
const REACTION_CLIPS: CyberClip[] = ['CLICK_REACT', 'FLIP', 'WAVE', 'BOW']

const UP = new THREE.Vector3(0, 1, 0)
const RIGHT = new THREE.Vector3(1, 0, 0)
const ZERO = new THREE.Vector3(0, 0, 0)
const _targetQuat = new THREE.Quaternion()
const _forwardOffsetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, MODEL_FORWARD_OFFSET, 0))
const _lookMatrix = new THREE.Matrix4()
const _forwardPoint = new THREE.Vector3()
const _dragYawQuat = new THREE.Quaternion()
const _dragPitchQuat = new THREE.Quaternion()
const _sectionYawQuat = new THREE.Quaternion()
// Resting orientation: face the camera's relative direction, using the same forward-axis
// correction as the directional (travel) case below, so both stay consistent.
const _settledQuat = new THREE.Quaternion()
  .setFromRotationMatrix(new THREE.Matrix4().lookAt(ZERO, CAMERA_RELATIVE_DIR, UP))
  .multiply(_forwardOffsetQuat)

/** Reused scratch objects for the dev-only screen-bounds measurement below — avoids per-call
 * allocation since it's polled repeatedly from Playwright during sizing QA. */
const _box = new THREE.Box3()
const _corner = new THREE.Vector3()

export default function CyberController({ character: groupRef, motionProgressRef, modelPath }: {
  character: RefObject<THREE.Group | null>
  motionProgressRef: RefObject<number | null>
  modelPath: string
}) {
  const { camera, size } = useThree()
  /** Inner group: per-section scale + facing/drag rotation + the model itself. */
  const modelRef = useRef<THREE.Group>(null)
  const actionsRef = useRef<Record<string, THREE.AnimationAction | null>>({})
  const mixerRef = useRef<THREE.AnimationMixer | null>(null)
  const activeClipRef = useRef<CyberClip | null>(null)
  const sequenceRef = useRef<CyberClip[]>([])
  const clickPlayingRef = useRef(false)
  const lastClickTimeRef = useRef(0)
  const lastTapTimeRef = useRef(0)
  const tapTimerRef = useRef<number | null>(null)
  const reactionIndexRef = useRef(0)
  const currentReactionClipRef = useRef<CyberClip>('CLICK_REACT')
  const visitedEntranceRef = useRef<Partial<Record<ContentSectionId, true>>>({})
  const prevSectionRef = useRef<ContentSectionId | null>(null)
  const clipStartedAt = useRef(0)
  /** Delayed entrances start once Cyber settles into frame. */
  const pendingArrivalRef = useRef<{ sequence: CyberClip[]; delayMs: number; startedAtMs: number | null } | null>(
    null,
  )
  const emissiveMatsRef = useRef<{ mat: THREE.MeshStandardMaterial; base: number }[]>([])

  // Drag-to-orbit state. dragActiveRef gates the window-level listeners below; the rotation
  // itself is applied directly to group.quaternion as raw deltas come in (see effect below), so
  // it never fights the scroll-driven slerp in useFrame — that slerp is simply skipped while
  // dragActiveRef or |inertiaVelocityRef| is nonzero, and resumes gracefully once both settle.
  const dragActiveRef = useRef(false)
  const dragStartXRef = useRef(0)
  const dragStartYRef = useRef(0)
  const dragLastXRef = useRef(0)
  const dragLastYRef = useRef(0)
  const dragLastTimeRef = useRef(0)
  const dragTotalMovedRef = useRef(0)
  const dragVelocityRef = useRef({ yaw: 0, pitch: 0 })
  const inertiaVelocityRef = useRef({ yaw: 0, pitch: 0 })

  const activePointer = useRef<number | null>(null)
  const traveling = useRef(false)
  const travelDirection = useRef(1)
  const previousRequest = useRef(useAppStore.getState().reactionRequest)

  const crossfadeTo = useCallback((clip: CyberClip) => {
    const actions = actionsRef.current
    const next = actions[clip]
    if (!next) {
      // An empty map just means the GLB hasn't finished loading — only warn on a real mismatch.
      if (Object.keys(actions).length > 0) {
        console.warn(`[Cyber] clip "${clip}" not found in loaded GLB — have: ${Object.keys(actions).join(', ')}`)
      }
      return
    }
    const cfg = CLIP_CONFIG[clip]

    next.reset()
    // After reset(), which does not clear it. Must be set every time: these actions are reused
    // across sections, so a rate left over from a previous clip would persist.
    next.setEffectiveTimeScale(cfg.timeScale ?? 1)
    const reps = cfg.repetitions ?? (cfg.loop ? Infinity : 1)
    next.setLoop(cfg.loop || reps > 1 ? THREE.LoopRepeat : THREE.LoopOnce, reps)
    next.clampWhenFinished = !cfg.loop
    next.fadeIn(cfg.fadeDuration)
    next.play()
    // Fade out every OTHER action still contributing weight — not just the previously started
    // one. A finished "once" clip clamps its last frame at full weight without counting as
    // running, so tracking a single prev leaked every clamped pose into the blend forever and
    // three.js's weighted averaging rendered the same muddy stance in every section.
    for (const action of Object.values(actions)) {
      if (action && action !== next && (action.isRunning() || action.getEffectiveWeight() > 0)) {
        action.fadeOut(cfg.fadeDuration)
      }
    }
    activeClipRef.current = clip
    clipStartedAt.current = performance.now()
  }, [])

  const cameraRef = useRef(camera)
  const sizeRef = useRef(size)
  const onFinishedHandlerRef = useRef<((e: { action: THREE.AnimationAction }) => void) | null>(null)

  useEffect(() => {
    cameraRef.current = camera
    sizeRef.current = size
  }, [camera, size])

  useEffect(() => {
    return () => {
      if (mixerRef.current && onFinishedHandlerRef.current) {
        mixerRef.current.removeEventListener('finished', onFinishedHandlerRef.current)
      }
    }
  }, [])

  const handleReady = useCallback(
    (actions: Record<string, THREE.AnimationAction | null>, mixer: THREE.AnimationMixer) => {
      actionsRef.current = actions
      if (mixerRef.current && onFinishedHandlerRef.current) {
        mixerRef.current.removeEventListener('finished', onFinishedHandlerRef.current)
      }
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
        if (!finished || finished !== activeClipRef.current) return

        // NOTE: activeClipRef must keep pointing at the finished clip — it's what the next
        // crossfadeTo fades out, and it stops an identical desired clip (e.g. POINT finishing
        // into a POINT idle) from being reset and replayed instead of holding its last frame.
        if (clickPlayingRef.current && finished === currentReactionClipRef.current) {
          clickPlayingRef.current = false
        }
        if (sequenceRef.current.length && finished === sequenceRef.current[0]) {
          sequenceRef.current = sequenceRef.current.slice(1)
          const section = prevSectionRef.current
          if (section && ONE_SHOT_ENTRANCE[section] && finished === 'LAND') visitedEntranceRef.current[section] = true
        }
      }
      onFinishedHandlerRef.current = onFinished
      mixer.addEventListener('finished', onFinished)

      useAppStore.getState().setLoaded(true)

      // Dev-only introspection for Playwright/console verification of clip state + orientation.
      if (import.meta.env.DEV) {
        ;(window as unknown as Record<string, unknown>).__cyberDebug = {
          clips: Object.keys(actions),
          // `group` = the rotated/scaled model group (quaternion checks read this);
          // `root` = the outer spline-positioned group (position checks read this).
          group: modelRef.current,
          root: groupRef.current,
          getActiveClip: () => activeClipRef.current,
          getSequence: () => [...sequenceRef.current],
          getWeights: () =>
            Object.fromEntries(
              Object.entries(actionsRef.current).map(([k, a]) => [k, a ? +a.getEffectiveWeight().toFixed(3) : 0]),
            ),
          getClipTime: (clip: CyberClip) => {
            const a = actionsRef.current[clip]
            return a
              ? {
                  time: +a.time.toFixed(3),
                  paused: a.paused,
                  duration: +a.getClip().duration.toFixed(3),
                  // Read the rate directly rather than inferring it from wall-clock timing:
                  // an arrival sequence can re-trigger and reset .time mid-measurement, which
                  // silently corrupts any rate derived from sampling.
                  timeScale: +a.getEffectiveTimeScale().toFixed(3),
                }
              : null
          },
          // On-screen bounding box of the model in CSS pixels — used to verify apparent size
          // per section against the viewport instead of eyeballing screenshots.
          getScreenBounds: () => {
            const model = modelRef.current
            if (!model) return null
            _box.setFromObject(model)
            if (_box.isEmpty()) return null
            const cam = cameraRef.current
            const sz = sizeRef.current
            let minX = Infinity
            let maxX = -Infinity
            let minY = Infinity
            let maxY = -Infinity
            for (let i = 0; i < 8; i++) {
              _corner.set(
                i & 1 ? _box.max.x : _box.min.x,
                i & 2 ? _box.max.y : _box.min.y,
                i & 4 ? _box.max.z : _box.min.z,
              )
              _corner.project(cam)
              const sx = ((_corner.x + 1) / 2) * sz.width
              const sy = ((1 - _corner.y) / 2) * sz.height
              minX = Math.min(minX, sx)
              maxX = Math.max(maxX, sx)
              minY = Math.min(minY, sy)
              maxY = Math.max(maxY, sy)
            }
            return {
              minX,
              maxX,
              minY,
              maxY,
              heightPx: maxY - minY,
              widthPx: maxX - minX,
              heightPct: (maxY - minY) / sz.height,
              widthPct: (maxX - minX) / sz.width,
              viewportW: sz.width,
              viewportH: sz.height,
            }
          },
        }
      }
    },
    [groupRef],
  )

  const triggerReaction = useCallback(() => {
    const now = performance.now()
    if (now - lastClickTimeRef.current < CLICK_REACT_DEBOUNCE_MS) return
    lastClickTimeRef.current = now
    currentReactionClipRef.current = REACTION_CLIPS[reactionIndexRef.current % REACTION_CLIPS.length]
    reactionIndexRef.current += 1
    clickPlayingRef.current = true
  }, [])

  const triggerFlip = useCallback(() => {
    currentReactionClipRef.current = 'FLIP'
    clickPlayingRef.current = true
    crossfadeTo('FLIP')
  }, [crossfadeTo])

  const handleCyberPointerDown = useCallback(({ clientX, clientY, pointerId }: PointerEvent) => {
    if (activePointer.current !== null) return
    activePointer.current = pointerId
    dragActiveRef.current = true
    dragStartXRef.current = clientX
    dragStartYRef.current = clientY
    dragLastXRef.current = clientX
    dragLastYRef.current = clientY
    dragLastTimeRef.current = performance.now()
    dragTotalMovedRef.current = 0
    dragVelocityRef.current = { yaw: 0, pitch: 0 }
    inertiaVelocityRef.current = { yaw: 0, pitch: 0 }
    document.body.style.cursor = 'grabbing'
  }, [])

  const handleHoverChange = useCallback((hovered: boolean) => {
    useAppStore.getState().setInteractionState(hovered ? 'hovered' : 'idle')
    if (!dragActiveRef.current) document.body.style.cursor = hovered ? 'grab' : 'auto'
  }, [])

  // Window-level drag tracking: pointerdown on Cyber (via CyberInteraction) arms this; pointermove
  // rotates the model directly by raw pixel deltas (horizontal for yaw spin, vertical for pitch/flip),
  // so dragging feels 1:1 and never fights the scroll-driven slerp; pointerup either resolves as a
  // double-tap (triggering FLIP acrobatics), a single-tap (cycling reaction clips), or lets released
  // angular velocities decay as 2-axis inertia.
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== activePointer.current || !modelRef.current) return
      const now = performance.now()
      const dt = Math.max((now - dragLastTimeRef.current) / 1000, 1 / 240)
      const dx = e.clientX - dragLastXRef.current
      const dy = e.clientY - dragLastYRef.current
      dragLastXRef.current = e.clientX
      dragLastYRef.current = e.clientY
      dragLastTimeRef.current = now
      const totalMoved = Math.hypot(e.clientX - dragStartXRef.current, e.clientY - dragStartYRef.current)
      dragTotalMovedRef.current = Math.max(dragTotalMovedRef.current, totalMoved)

      const yawDelta = dx * DRAG_YAW_PER_PIXEL
      const pitchDelta = dy * DRAG_PITCH_PER_PIXEL

      // Pitch rotates around model's local horizontal axis (flip forward/back)
      modelRef.current.quaternion.multiply(_dragPitchQuat.setFromAxisAngle(RIGHT, pitchDelta))
      // Yaw rotates around world UP axis (spin left/right)
      modelRef.current.quaternion.premultiply(_dragYawQuat.setFromAxisAngle(UP, yawDelta))

      dragVelocityRef.current = {
        yaw: THREE.MathUtils.clamp(yawDelta / dt, -MAX_DRAG_ANGULAR_VELOCITY, MAX_DRAG_ANGULAR_VELOCITY),
        pitch: THREE.MathUtils.clamp(pitchDelta / dt, -MAX_DRAG_ANGULAR_VELOCITY, MAX_DRAG_ANGULAR_VELOCITY),
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== activePointer.current) return
      activePointer.current = null
      dragActiveRef.current = false
      const isHovered = useAppStore.getState().interactionState === 'hovered'
      document.body.style.cursor = isHovered ? 'grab' : 'auto'
      if (event.type === 'pointercancel') return
      if (dragTotalMovedRef.current < DRAG_CLICK_THRESHOLD_PX) {
        const now = performance.now()
        const timeSinceLastTap = now - lastTapTimeRef.current

        if (timeSinceLastTap > 30 && timeSinceLastTap < 350) {
          // Double-tap on Cyber detected: perform acrobatic FLIP!
          lastTapTimeRef.current = 0
          if (tapTimerRef.current !== null) {
            window.clearTimeout(tapTimerRef.current)
            tapTimerRef.current = null
          }
          triggerFlip()
        } else {
          // Single tap: queue standard reaction after short debounce window
          lastTapTimeRef.current = now
          if (tapTimerRef.current !== null) {
            window.clearTimeout(tapTimerRef.current)
          }
          tapTimerRef.current = window.setTimeout(() => {
            tapTimerRef.current = null
            triggerReaction()
          }, 350)
        }
      } else {
        inertiaVelocityRef.current = { ...dragVelocityRef.current }
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    return () => {
      if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current)
      useAppStore.getState().setInteractionState('idle')
      document.body.style.removeProperty('cursor')
      if (import.meta.env.DEV) Reflect.deleteProperty(window, '__cyberDebug')
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }
  }, [triggerReaction, triggerFlip])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const state = useAppStore.getState()
    const group = groupRef.current
    const model = modelRef.current
    const mixer = mixerRef.current
    if (!group || !model) return

    const section = state.currentSection
    const cfg = SECTION_CYBER_CONFIG[section]
    const target = state.pathProgress
    const previous = motionProgressRef.current ?? target
    const difference = target - previous
    const progress = Math.abs(difference) < 0.0001 ? target : THREE.MathUtils.damp(previous, target, PATH_DAMP, delta)
    motionProgressRef.current = progress
    const { position, tangent } = sampleCyberPath(progress)
    group.position.copy(position)
    const inTransit = Math.abs(difference) > (traveling.current ? TRAVEL_END : TRAVEL_START)
    traveling.current = inTransit
    if (inTransit) travelDirection.current = Math.sign(difference)

    const now = performance.now()
    if (prevSectionRef.current !== section) {
      const forward = state.scrollDirection === 'down'
      const arrival = forward ? cfg.forwardArrival : cfg.reverseArrival
      const seen = forward && ONE_SHOT_ENTRANCE[section] && visitedEntranceRef.current[section]
      const entrance = seen ? [] : arrival
      const delayMs = cfg.arrivalDelayMs ?? 0
      if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current)
      tapTimerRef.current = null
      lastTapTimeRef.current = 0
      clickPlayingRef.current = false
      pendingArrivalRef.current = delayMs > 0 && entrance.length
        ? { sequence: entrance, delayMs, startedAtMs: null }
        : null
      sequenceRef.current = pendingArrivalRef.current ? [] : entrance
      prevSectionRef.current = section
    }

    const pending = pendingArrivalRef.current
    if (pending) {
      if (inTransit) pending.startedAtMs = null
      else {
        pending.startedAtMs ??= now
        if (now - pending.startedAtMs >= pending.delayMs) {
          sequenceRef.current = pending.sequence
          pendingArrivalRef.current = null
        }
      }
    }

    // A queued clip missing from the loaded GLB would never fire 'finished' and would stall
    // the sequence forever — skip it loudly instead. Only once actions are actually loaded
    // (mixer set), so an in-flight model load doesn't drain the queue.
    while (mixer && sequenceRef.current.length > 0 && !actionsRef.current[sequenceRef.current[0]]) {
      console.warn(`[Cyber] skipping queued clip "${sequenceRef.current[0]}" — not in loaded GLB`)
      sequenceRef.current = sequenceRef.current.slice(1)
    }

    // A looping arrival has no mixer finish event.
    if (
      !inTransit && activeClipRef.current && sequenceRef.current[0] === activeClipRef.current &&
      CLIP_CONFIG[activeClipRef.current].loop && now - clipStartedAt.current > LOOP_CLIP_ADVANCE_MS
    ) {
      sequenceRef.current = sequenceRef.current.slice(1)
    }

    if (state.reactionRequest !== previousRequest.current) {
      previousRequest.current = state.reactionRequest
      triggerReaction()
    }

    let desired: CyberClip
    if (clickPlayingRef.current) {
      desired = currentReactionClipRef.current
    } else if (inTransit) {
      desired = cfg.transitClip
    } else if (sequenceRef.current.length > 0) {
      desired = sequenceRef.current[0]
    } else {
      desired = cfg.idleClip
    }

    // While the user is actively dragging (or released drag momentum is still decaying),
    // rotation is user-owned — skip the scroll-driven facing entirely so it can't fight the
    // gesture. Position keeps following the scroll spline underneath either way. Once drag and
    // inertia both settle, the slerp below naturally eases back to the scroll-driven facing.
    const hasInertia =
      Math.abs(inertiaVelocityRef.current.yaw) > INERTIA_STOP_EPS ||
      Math.abs(inertiaVelocityRef.current.pitch) > INERTIA_STOP_EPS
    if (dragActiveRef.current || hasInertia) {
      if (!dragActiveRef.current && hasInertia) {
        if (Math.abs(inertiaVelocityRef.current.pitch) > INERTIA_STOP_EPS) {
          model.quaternion.multiply(_dragPitchQuat.setFromAxisAngle(RIGHT, inertiaVelocityRef.current.pitch * delta))
          inertiaVelocityRef.current.pitch *= Math.exp(-INERTIA_DECAY * delta)
          if (Math.abs(inertiaVelocityRef.current.pitch) <= INERTIA_STOP_EPS) {
            inertiaVelocityRef.current.pitch = 0
          }
        }
        if (Math.abs(inertiaVelocityRef.current.yaw) > INERTIA_STOP_EPS) {
          model.quaternion.premultiply(_dragYawQuat.setFromAxisAngle(UP, inertiaVelocityRef.current.yaw * delta))
          inertiaVelocityRef.current.yaw *= Math.exp(-INERTIA_DECAY * delta)
          if (Math.abs(inertiaVelocityRef.current.yaw) <= INERTIA_STOP_EPS) {
            inertiaVelocityRef.current.yaw = 0
          }
        }
      }
      // dragActiveRef case: rotation is already applied directly by the pointermove listener.
    } else {
      // SLIDE is deliberately excluded even though it's a directional-looking clip: once
      // scroll-scrubbed (see scrollBoundIdle above) it's Experience's whole resting pose, not a
      // brief pass-through like TRAVEL/FLIP — facing the path tangent pointed Cyber's back at
      // the camera for the entire section (the spline runs mostly along -Z, near-parallel to
      // the camera's view axis). Facing the camera like every other section's idle reads far
      // better and isn't in tension with a scroll-scrubbed "sliding down a rail" pose.
      const isDirectional = desired === 'TRAVEL'
      if (isDirectional && tangent.lengthSq() > 0.0001) {
        _forwardPoint.copy(group.position).addScaledVector(tangent, travelDirection.current)
        _lookMatrix.lookAt(group.position, _forwardPoint, UP)
        _targetQuat.setFromRotationMatrix(_lookMatrix).multiply(_forwardOffsetQuat)
      } else {
        _targetQuat.copy(_settledQuat)
        if (cfg.settledYawOffset) {
          _targetQuat.premultiply(_sectionYawQuat.setFromAxisAngle(UP, cfg.settledYawOffset))
        }
      }
      model.quaternion.slerp(_targetQuat, 1 - Math.exp(-ROTATION_DAMP * delta))
    }

    const narrow = isNarrowViewport(size.width, size.height)
    model.scale.setScalar(sampleCyberFraming(progress, narrow).scale)

    if (desired !== activeClipRef.current) crossfadeTo(desired)

    const hoverBoost = state.interactionState === 'hovered' || dragActiveRef.current ? 1.15 : 1
    for (const { mat, base } of emissiveMatsRef.current) {
      // oxlint-disable-next-line react/immutability
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, base * hoverBoost, 6, delta)
    }

    mixer?.update(delta)
  }, -1)

  return (
    <group ref={groupRef}>
      {/* Softened point lights on Cyber to avoid specular blowout and reveal armor texture details. */}
      <pointLight position={[0.6, 0.9, 1.4]} intensity={5} color="#ffffff" distance={8} decay={2} />
      <pointLight position={[-0.8, 0.2, -0.6]} intensity={4} color="#3fd8ff" distance={6} decay={2} />
      <group ref={modelRef}>
        <CyberInteraction onCyberPointerDown={handleCyberPointerDown} onHoverChange={handleHoverChange}>
          <Cyber key={modelPath} modelPath={modelPath} onReady={handleReady} />
        </CyberInteraction>
      </group>
    </group>
  )
}
