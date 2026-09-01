import { useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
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
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    // GLTFLoader already assigns correct color spaces (sRGB for albedo/emissive); anisotropy
    // however defaults to 1, which blurs the 2K textures badly at oblique viewing angles.
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = false
        obj.receiveShadow = false
        obj.frustumCulled = false
        const mat = obj.material as THREE.MeshStandardMaterial
        for (const tex of [mat?.map, mat?.emissiveMap, mat?.normalMap, mat?.roughnessMap, mat?.metalnessMap, mat?.aoMap]) {
          if (tex && tex.anisotropy < maxAniso) {
            tex.anisotropy = maxAniso
            tex.needsUpdate = true
          }
        }
      }
    })
  }, [scene, gl])

  useEffect(() => {
    onReady(actions, mixer)
  }, [actions, mixer, onReady])

  return <primitive object={scene} />
}

// Self-hosted decoder: the default drei path (gstatic.com) is blocked in prod by our
// CSP's connect-src 'self', so DRACO-compressed GLBs silently fail to load on Vercel
// while still working in local dev (no CSP enforced there).
useGLTF.setDecoderPath('/draco/')
useGLTF.preload('/models/cyber.glb')
