import * as THREE from 'three'
import { shaderMaterial } from '@react-three/drei'
import { extend } from '@react-three/fiber'
import { starsVert, starsFrag, nebulaVert, nebulaFrag } from '@/shaders'

export const StarsMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uPixelRatio: 1,
    uSize: 1,
    uColor: new THREE.Color('#ffffff'),
    uOpacity: 1,
  },
  starsVert,
  starsFrag,
)

export const NebulaMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColorA: new THREE.Color('#24104A'),
    uColorB: new THREE.Color('#352080'),
    uColorC: new THREE.Color('#145D70'),
    uOpacity: 0.5,
    uSeed: 0,
  },
  nebulaVert,
  nebulaFrag,
)

extend({ StarsMaterialImpl, NebulaMaterialImpl })

declare module '@react-three/fiber' {
  interface ThreeElements {
    starsMaterialImpl: ThreeElements['shaderMaterial'] & {
      uTime?: number
      uPixelRatio?: number
      uSize?: number
      uColor?: THREE.Color | string
      uOpacity?: number
    }
    nebulaMaterialImpl: ThreeElements['shaderMaterial'] & {
      uTime?: number
      uColorA?: THREE.Color | string
      uColorB?: THREE.Color | string
      uColorC?: THREE.Color | string
      uOpacity?: number
      uSeed?: number
    }
  }
}
