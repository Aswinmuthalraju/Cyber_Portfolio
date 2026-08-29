import { useEffect } from 'react'
import * as THREE from 'three'
import { useGLTF, useAnimations } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'

interface CyberGLTF extends GLTF {
  nodes: Record<string, THREE.Object3D>
  materials: Record<string, THREE.Material>
}

interface CyberProps {
  modelPath: string
  onReady: (actions: Record<string, THREE.AnimationAction | null>, mixer: THREE.AnimationMixer) => void
}

export default function Cyber({ modelPath, onReady }: CyberProps) {
  const { scene, animations } = useGLTF(modelPath) as unknown as CyberGLTF
  const { actions, mixer } = useAnimations(animations, scene)

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = false
        obj.receiveShadow = false
        obj.frustumCulled = false
      }
    })
  }, [scene])

  useEffect(() => {
    onReady(actions, mixer)
  }, [actions, mixer, onReady])

  return <primitive object={scene} />
}

useGLTF.preload('/models/cyber.glb')
