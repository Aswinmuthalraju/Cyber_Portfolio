import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useAppStore } from '@/store/useAppStore'
import { deepSkyVert, deepSkyFrag } from '@/shaders'

interface DeepSkyProps {
  opacity?: number
  reducedMotion?: boolean
  qualityTier?: 'high' | 'medium' | 'low'
}

/**
 * Distance in front of the camera. Anywhere inside the far plane (700) works — the quad is
 * scaled to the frustum at whatever distance this is, so it fills the frame identically either
 * way. Sitting it behind the furthest nebula (470) and the star shells (560) keeps the draw
 * order intuitive even though depth testing is off.
 */
const SKY_DISTANCE = 620
/** A hair over 1 so no sub-pixel seam can appear at the frame edge after the camera damps. */
const OVERSCAN = 1.04

const _forward = new THREE.Vector3()

/* oxlint-disable react/immutability -- uniform objects are built once and mutated in the frame
   loop on purpose; rebuilding them per frame is what this avoids. Same pattern as MilkyWayBand
   and Particles. */

/**
 * A frustum-filling quad locked to the camera, painting the base colour of the sky.
 *
 * See the header of deepsky.frag.glsl.ts for why this layer is in frame space rather than world
 * space. In short: it is the one layer whose coverage cannot be broken by an unusual viewport,
 * because the quad IS the viewport.
 *
 * Locked to the camera means it never parallaxes — correct for something meant to read as
 * effectively infinitely distant, and it leaves the world clouds and starfields in front of it
 * doing all the depth work.
 */
/**
 * Peak alpha. Set by eye against a rendered frame, and it is a sensitive knob: this quad covers
 * every pixel, so its value lands on the whole image at once. At 0.5 the frame washed out to a
 * flat teal haze with the stars barely visible; the useful range is roughly 0.08-0.16.
 */
const SKY_OPACITY = 0.16

export default function DeepSky({
  opacity = SKY_OPACITY,
  reducedMotion = false,
  qualityTier = 'high',
}: DeepSkyProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const aspect = size.width / size.height

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uAspect: { value: aspect },
      uScroll: { value: 0 },
    }),
    // Deliberately built once and mutated below: rebuilding the uniform object on resize would
    // hand the material new uniform objects every drag of a window edge.
    // oxlint-disable-next-line exhaustive-deps
    [],
  )

  // Same rule as the nebula planes and the Milky Way band: FBM_OCTAVES is a compile-time define,
  // so the material is keyed by tier to force a rebuild rather than mutated in place. Two octaves
  // is plenty here — this layer is a wash, and it is the single largest thing on screen, so every
  // octave costs a full frame's worth of pixels.
  const defines = useMemo(() => ({ FBM_OCTAVES: qualityTier === 'high' ? 2 : 1 }), [qualityTier])

  useFrame((_, delta) => {
    const mesh = meshRef.current
    if (!mesh) return

    if (!reducedMotion) uniforms.uTime.value += delta
    uniforms.uScroll.value = useAppStore.getState().scrollProgress
    uniforms.uAspect.value = camera.aspect

    // Park the quad square in front of the camera every frame. Cheaper and more predictable than
    // parenting it to the camera object, which R3F does not necessarily keep in the scene graph.
    mesh.quaternion.copy(camera.quaternion)
    _forward.set(0, 0, -SKY_DISTANCE).applyQuaternion(camera.quaternion)
    mesh.position.copy(camera.position).add(_forward)

    // Exactly the frustum's extent at SKY_DISTANCE, recomputed rather than cached because fov
    // and aspect both change with the viewport.
    const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * SKY_DISTANCE
    mesh.scale.set(height * camera.aspect * OVERSCAN, height * OVERSCAN, 1)
  })

  return (
    <mesh
      ref={meshRef}
      frustumCulled={false}
      // Painted before everything else in the scene and never occluding any of it: depth testing
      // off (it is nominally 620 units out but must behave as an infinite backdrop) plus the
      // lowest render order in the scene.
      renderOrder={-10}
    >
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        key={qualityTier}
        uniforms={uniforms}
        defines={defines}
        vertexShader={deepSkyVert}
        fragmentShader={deepSkyFrag}
        /*
         * transparent={false} with an additive blend, deliberately.
         *
         * three assigns a mesh to the opaque or the transparent queue by this flag alone, and the
         * transparent queue is drawn AFTER every opaque object — including Cyber. Flagged
         * transparent, this backdrop was therefore additively blended ON TOP of the character,
         * tinting him with whatever sky happened to be behind him. Blending is applied from
         * `blending` regardless of the flag, so clearing it puts the quad in the opaque queue,
         * where renderOrder -10 draws it first and everything else paints over it normally.
         */
        transparent={false}
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}
