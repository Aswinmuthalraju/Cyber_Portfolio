import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

interface ShootingStarsProps {
  intervalRange?: [number, number]
  enabled?: boolean
}

interface StreakSlot {
  active: boolean
  elapsed: number
  duration: number
  start: THREE.Vector3
  dir: THREE.Vector3
  travelDistance: number
  trailLength: number
  width: number
}

const MAX_STREAKS = 2
const X_AXIS = new THREE.Vector3(1, 0, 0)

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function createStreakTexture() {
  const w = 128
  const h = 16
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.Texture()
  const grad = ctx.createLinearGradient(0, 0, w, 0)
  grad.addColorStop(0, 'rgba(124,92,255,0)')
  grad.addColorStop(0.55, 'rgba(63,216,255,0.35)')
  grad.addColorStop(0.85, 'rgba(180,235,255,0.85)')
  grad.addColorStop(1, 'rgba(255,255,255,1)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function spawnSlot(slot: StreakSlot) {
  slot.start.set(randomBetween(-160, 160), randomBetween(30, 130), randomBetween(-220, -60))
  slot.dir.set(randomBetween(-1, 1), randomBetween(-0.6, -0.1), randomBetween(-1, 1)).normalize()
  slot.travelDistance = randomBetween(130, 260)
  slot.trailLength = randomBetween(28, 62)
  slot.width = randomBetween(0.5, 1.1)
  slot.duration = randomBetween(0.5, 1.1)
  slot.elapsed = 0
  slot.active = true
}

function alphaCurve(t: number) {
  const fadeIn = Math.min(t / 0.12, 1)
  const fadeOut = 1 - Math.max((t - 0.7) / 0.3, 0)
  return Math.min(fadeIn, fadeOut)
}

export default function ShootingStars({ intervalRange = [12, 25], enabled = true }: ShootingStarsProps) {
  const texture = useMemo(() => createStreakTexture(), [])
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), [])
  const materials = useMemo(
    () =>
      Array.from(
        { length: MAX_STREAKS },
        () =>
          new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: 0,
            side: THREE.DoubleSide,
          }),
      ),
    [texture],
  )

  const slotsRef = useRef<StreakSlot[]>(
    Array.from({ length: MAX_STREAKS }, () => ({
      active: false,
      elapsed: 0,
      duration: 0,
      start: new THREE.Vector3(),
      dir: new THREE.Vector3(1, 0, 0),
      travelDistance: 0,
      trailLength: 0,
      width: 1,
    })),
  )
  const meshRefs = useRef<(THREE.Mesh | null)[]>([])
  const spawnTimer = useRef(randomBetween(intervalRange[0], intervalRange[1]))
  const scratch = useMemo(() => new THREE.Vector3(), [])

  useEffect(
    () => () => {
      texture.dispose()
      geometry.dispose()
      materials.forEach((m) => m.dispose())
    },
    [texture, geometry, materials],
  )

  useFrame((_, delta) => {
    if (!enabled) {
      for (const mesh of meshRefs.current) if (mesh) mesh.visible = false
      return
    }

    const slots = slotsRef.current
    spawnTimer.current -= delta
    if (spawnTimer.current <= 0) {
      const idx = slots.findIndex((s) => !s.active)
      if (idx !== -1) spawnSlot(slots[idx])
      spawnTimer.current = randomBetween(intervalRange[0], intervalRange[1])
    }

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]
      const mesh = meshRefs.current[i]
      if (!mesh) continue
      if (!slot.active) {
        mesh.visible = false
        continue
      }
      slot.elapsed += delta
      const t = slot.elapsed / slot.duration
      if (t >= 1) {
        slot.active = false
        mesh.visible = false
        continue
      }
      mesh.visible = true
      scratch.copy(slot.dir).multiplyScalar(slot.travelDistance * t).add(slot.start)
      mesh.position.copy(scratch)
      mesh.quaternion.setFromUnitVectors(X_AXIS, slot.dir)
      mesh.scale.set(slot.trailLength, slot.width, 1)
      // oxlint-disable-next-line react/immutability
      materials[i].opacity = alphaCurve(t)
    }
  })

  return (
    <>
      {materials.map((material, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el
          }}
          geometry={geometry}
          material={material}
          visible={false}
          frustumCulled={false}
        />
      ))}
    </>
  )
}
