import { useRef, type RefObject } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { isNarrowViewport, SECTION_FRAMING } from '@/animations/cyberPath'
import { useAppStore } from '@/store/useAppStore'

export default function CameraRig({ character }: { character: RefObject<Group | null> }) {
  const { camera, size } = useThree()
  const narrow = isNarrowViewport(size.width, size.height)
  const frame = useRef(new Vector3())
  const look = useRef(new Vector3())
  const initialized = useRef(false)

  useFrame((_, delta) => {
    const anchor = character.current?.position
    if (!anchor) return

    const { side, bias = 2.15, lookYAdjust = 0 } = SECTION_FRAMING[useAppStore.getState().currentSection]
    const aspectScale = Math.min(1.25, size.width / Math.max(1, size.height) / 1.6)
    const x = narrow || side === 'center' ? 0 : (side === 'right' ? -bias : bias) * aspectScale
    const y = narrow ? -0.88 + Math.max(0, 520 - size.height) * 0.005 : 1.2 + lookYAdjust
    const z = narrow ? 7.4 : 5.6
    const alpha = initialized.current ? 1 - Math.exp(-4 * Math.min(delta, 0.05)) : 1

    initialized.current = true
    frame.current.set(
      MathUtils.lerp(frame.current.x, x, alpha),
      MathUtils.lerp(frame.current.y, y, alpha),
      MathUtils.lerp(frame.current.z, z, alpha),
    )
    camera.position.set(anchor.x, anchor.y + (narrow ? 1.05 : 0.7), anchor.z + frame.current.z)
    look.current.set(anchor.x + frame.current.x, anchor.y + frame.current.y, anchor.z)
    camera.lookAt(look.current)
  })

  return null
}
