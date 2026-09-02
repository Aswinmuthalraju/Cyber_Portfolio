import { Suspense, useEffect, useState } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import { useAppStore } from '@/store/useAppStore'
import Galaxy from '@/components/Galaxy/Galaxy'
import CyberController from '@/components/Cyber/CyberController'
import CameraRig from './CameraRig'
import Effects from './Effects'

function isWebGLSupported(): boolean {
  if (typeof window === 'undefined') return false
  let gl: RenderingContext | null = null
  try {
    const canvas = document.createElement('canvas')
    gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    return !!(window.WebGLRenderingContext && gl)
  } catch {
    return false
  } finally {
    // Released immediately — see the same note in useQualityTier.detectGpuTier. This probe runs
    // moments before <Canvas> requests the context the scene actually renders with.
    ;(gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

function LoadProgressBridge() {
  const { progress, active } = useProgress()
  const setLoadProgress = useAppStore((s) => s.setLoadProgress)
  const setLoaded = useAppStore((s) => s.setLoaded)

  useEffect(() => {
    setLoadProgress(progress / 100)
    if (!active && progress >= 100) setLoaded(true)
  }, [progress, active, setLoadProgress, setLoaded])

  return null
}

function SceneSetup() {
  return (
    <>
      <color attach="background" args={['#050611']} />
      <fog attach="fog" args={['#050611', 220, 680]} />
    </>
  )
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.5} color="#5a4fae" />
      <hemisphereLight args={['#8fb4ff', '#0a0d24', 0.55]} />
      <directionalLight position={[4, 6, 6]} intensity={1.8} color="#c9d8ff" />
      <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#3fd8ff" />
      <pointLight position={[1.6, 1.6, 3]} intensity={25} color="#ffffff" distance={16} decay={2} />
      <pointLight position={[-1, -0.5, -1]} intensity={16} color="#7c5cff" distance={12} decay={2} />
    </>
  )
}

export default function SceneCanvas() {
  const qualityTier = useAppStore((s) => s.qualityTier)
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const [webGLAvailable] = useState(isWebGLSupported)

  useEffect(() => {
    if (!webGLAvailable) {
      console.warn('[SceneCanvas] WebGL not supported on this client. Activating 2D cosmic view.')
      useAppStore.getState().setLoaded(true)
    }
  }, [webGLAvailable])

  if (!webGLAvailable) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 70% 30%, rgba(63, 216, 255, 0.08), transparent 60%), radial-gradient(ellipse 60% 50% at 20% 70%, rgba(124, 92, 255, 0.08), transparent 60%), var(--void)',
        }}
      />
    )
  }

  /*
   * Canvas pixel ratio caps. These matter more here than on a typical site, because the fragment
   * cost of this scene (eight domain-warped nebula clouds, heavily overdrawn) scales directly
   * with them: at dpr 1.5 a Retina laptop renders 2.25x the fragments of a dpr-1 screen, and the
   * scene measured 17-21fps there against 30-49 at dpr 1.
   *
   * The usual objection to capping dpr — that text goes soft — does not apply. Every word on this
   * site is DOM, rendered by the browser at the display's true density; the canvas carries only
   * the sky and the character. 1.25 keeps the character's edges clean while cutting a third of
   * the fragment work off the most expensive layer.
   */
  const dpr: [number, number] = qualityTier === 'low' ? [1, 1] : [1, 1.25]

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-auto"
      // pan-y (not none): vertical touch scrolling must keep working across this full-viewport
      // layer, but horizontal swipes/taps on Cyber must reach our pointer handlers instead of
      // being claimed by the browser's scroll-gesture recognizer (which cancels them).
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <Canvas
        dpr={dpr}
        // EffectComposer (Effects.tsx) renders to its own MSAA framebuffer, so canvas-level
        // antialias would be a second, wasted multisample buffer underneath it.
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          // Neutral (Khronos PBR Neutral), not ACES. ACES applies a strong desaturating
          // "path to white" on bright saturated colour, which is the wrong response for a
          // scene whose whole subject is saturated emissive nebula against black — the
          // magentas and cyans were being tone-mapped toward pale blue-white before they
          // ever reached the screen. Neutral preserves hue and saturation into the
          // highlights and only rolls off luminance.
          gl.toneMapping = THREE.NeutralToneMapping
          gl.toneMappingExposure = 1.15
        }}
        camera={{ fov: 48, near: 0.1, far: 700, position: [1, 1.5, 5.4] }}
      >
        <LoadProgressBridge />
        <SceneSetup />
        <Lighting />
        <Suspense fallback={null}>
          <Galaxy qualityTier={qualityTier} reducedMotion={isReducedMotion} />
          <CyberController />
        </Suspense>
        <CameraRig />
        <Effects qualityTier={qualityTier} />
      </Canvas>
    </div>
  )
}
