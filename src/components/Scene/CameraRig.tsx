import { useRef, type RefObject } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { isNarrowViewport, sampleCyberFraming } from '@/animations/cyberPath'

export default function CameraRig({ character, motionProgressRef }: {
  character: RefObject<Group | null>
  motionProgressRef: RefObject<number | null>
}) {
  const { camera, size } = useThree()
  const narrow = isNarrowViewport(size.width, size.height)
  const frame = useRef(new Vector3())
  const look = useRef(new Vector3())
  const initialized = useRef(false)

  useFrame((_, delta) => {
    const anchor = character.current?.position
    if (!anchor || motionProgressRef.current === null) return

    const framing = sampleCyberFraming(motionProgressRef.current, narrow)
    const aspectScale = Math.min(1.25, size.width / Math.max(1, size.height) / 1.6)
    const x = framing.x * aspectScale
    const y = framing.y + (narrow ? Math.max(0, 520 - size.height) * 0.005 : 0)
    const z = narrow ? 7.4 : 5.6
    const alpha = initialized.current ? 1 - Math.exp(-9 * Math.min(delta, 0.05)) : 1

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
