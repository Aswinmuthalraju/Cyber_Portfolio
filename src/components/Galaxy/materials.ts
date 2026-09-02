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
    // Ceiling on sprite size in CSS px, and the distance under which a point fades out. Both
    // guard the camera flying through these point clouds — see stars.vert.glsl.ts.
    uMaxSize: 8,
    uNearFade: 12,
    // Only read under the DUST_DRIFT define (Particles.tsx); declared here because
    // drei's shaderMaterial builds its uniform set from this object once.
    uDriftBounds: 30,
  },
  starsVert,
  starsFrag,
)

export const NebulaMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uColorA: new THREE.Color('#1B0B3A'),
    uColorB: new THREE.Color('#5B2BD6'),
    uColorC: new THREE.Color('#9D6BFF'),
    uOpacity: 0.5,
    uSeed: 0,
    // Noise domain span across the quad, and drift rate. Per-plane rather than baked into the
    // shader so the stacked layers of one cloud differ in both structure size and speed — a
    // stack that shares them just looks like one sheet drawn several times.
    uNoiseScale: 3,
    uDriftSpeed: 0.02,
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
      uMaxSize?: number
      uNearFade?: number
      uDriftBounds?: number
    }
    nebulaMaterialImpl: ThreeElements['shaderMaterial'] & {
      uTime?: number
      uColorA?: THREE.Color | string
      uColorB?: THREE.Color | string
      uColorC?: THREE.Color | string
      uOpacity?: number
      uSeed?: number
      uNoiseScale?: number
      uDriftSpeed?: number
    }
  }
}
