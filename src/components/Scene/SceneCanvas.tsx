import { Suspense, useCallback, useEffect } from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import Galaxy from '@/components/Galaxy/Galaxy'
import CyberController from '@/components/Cyber/CyberController'
import CameraRig from './CameraRig'
import Effects from './Effects'

function SceneSetup() {
  const { gl } = useThree()
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 1.3
  }, [gl])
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
      <ambientLight intensity={0.55} color="#5a4fae" />
      <hemisphereLight args={['#8fb4ff', '#0a0d24', 0.6]} />
      <directionalLight position={[4, 6, 6]} intensity={3.2} color="#c9d8ff" />
      <directionalLight position={[-5, 2, -3]} intensity={1.1} color="#3fd8ff" />
      <pointLight position={[1.6, 1.6, 3]} intensity={55} color="#ffffff" distance={16} decay={2} />
      <pointLight position={[-1, -0.5, -1]} intensity={30} color="#7c5cff" distance={12} decay={2} />
    </>
  )
}

export default function SceneCanvas() {
  const qualityTier = useAppStore((s) => s.qualityTier)
  const scrollProgress = useAppStore((s) => s.scrollProgress)
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const pointer = useAppStore((s) => s.pointer)
  const setPointer = useAppStore((s) => s.setPointer)

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = (e.clientY / window.innerHeight) * 2 - 1
      setPointer(x, y)
    },
    [setPointer],
  )

  const dpr: [number, number] = qualityTier === 'high' ? [1, 2] : qualityTier === 'medium' ? [1, 1.5] : [1, 1.25]

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-auto"
      // pan-y (not none): vertical touch scrolling must keep working across this full-viewport
      // layer, but horizontal swipes/taps on Cyber must reach our pointer handlers instead of
      // being claimed by the browser's scroll-gesture recognizer (which cancels them).
      style={{ touchAction: 'pan-y' }}
      onPointerMove={isReducedMotion ? undefined : handlePointerMove}
      aria-hidden="true"
    >
      <Canvas
        dpr={dpr}
        gl={{ antialias: qualityTier !== 'low', powerPreference: 'high-performance' }}
        camera={{ fov: 45, near: 0.1, far: 700, position: [1, 1.5, 5.4] }}
      >
        <SceneSetup />
        <Lighting />
        <Suspense fallback={null}>
          <Galaxy
            qualityTier={qualityTier}
            scrollProgress={scrollProgress}
            pointer={pointer}
            reducedMotion={isReducedMotion}
          />
          <CyberController />
        </Suspense>
        <CameraRig />
        <Effects qualityTier={qualityTier} />
      </Canvas>
    </div>
  )
}
