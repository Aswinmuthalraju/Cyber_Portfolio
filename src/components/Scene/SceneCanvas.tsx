import { Suspense, useEffect, useRef, useState } from 'react'
import { Group, NeutralToneMapping } from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { detectQualityTier, useQualityTier } from '@/hooks/useQualityTier'
import { useAppStore, type QualityTier } from '@/store/useAppStore'
import Galaxy from '@/components/Galaxy/Galaxy'
import CyberController from '@/components/Cyber/CyberController'
import CameraRig from './CameraRig'
import Effects from './Effects'

function ContextStatus({ onLost }: { onLost: () => void }) {
  const element = useThree((state) => state.gl.domElement)

  useEffect(() => {
    element.addEventListener('webglcontextlost', onLost)
    return () => element.removeEventListener('webglcontextlost', onLost)
  }, [element, onLost])

  return null
}

function ActiveScene({ initialTier }: { initialTier: QualityTier }) {
  const [lost, setLost] = useState(false)
  const qualityTier = useQualityTier(initialTier)
  const loaded = useAppStore((state) => state.isLoaded)
  const character = useRef<Group>(null)
  const modelPath = initialTier === 'low' ? '/models/cyber-mobile.glb' : '/models/cyber.glb'

  useEffect(() => () => useAppStore.getState().setLoaded(false), [])

  if (lost) return null

  return (
    <div className="scene-layer" data-ready={loaded} aria-hidden="true">
      <Canvas
        dpr={qualityTier === 'high' ? [1, 1.25] : 1}
        gl={{ antialias: false, powerPreference: 'default' }}
        onCreated={({ gl }) => {
          gl.toneMapping = NeutralToneMapping
          gl.toneMappingExposure = 1.15
        }}
        camera={{ fov: 48, near: 0.1, far: 700 }}
      >
        <ContextStatus onLost={() => {
          useAppStore.getState().setLoaded(false)
          setLost(true)
        }} />
        <color attach="background" args={['#080b18']} />
        <fog attach="fog" args={['#080b18', 220, 680]} />
        <ambientLight intensity={0.5} color="#5a4fae" />
        <hemisphereLight args={['#8fb4ff', '#0a0d24', 0.55]} />
        <directionalLight position={[4, 6, 6]} intensity={1.8} color="#c9d8ff" />
        <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#3fd8ff" />
        <Suspense fallback={null}>
          <Galaxy qualityTier={qualityTier} reducedMotion={false} />
          <CyberController character={character} modelPath={modelPath} />
          <CameraRig character={character} />
        </Suspense>
        <Effects qualityTier={qualityTier} />
      </Canvas>
    </div>
  )
}

export default function SceneCanvas() {
  const [tier] = useState(detectQualityTier)
  return tier ? <ActiveScene initialTier={tier} /> : null
}
