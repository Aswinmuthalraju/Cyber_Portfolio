import { useRef, type RefObject } from 'react'
import { Vector3, type Group } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { isNarrowViewport, sampleCyberFraming } from '@/animations/cyberPath'

export default function CameraRig({ character, motionProgressRef }: {
  character: RefObject<Group | null>
  motionProgressRef: RefObject<number | null>
}) {
  const { camera, size } = useThree()
  const narrow = isNarrowViewport(size.width, size.height)
  const look = useRef(new Vector3())

  useFrame(() => {
    const anchor = character.current?.position
    if (!anchor || motionProgressRef.current === null) return

    const framing = sampleCyberFraming(motionProgressRef.current, narrow)
    const aspectScale = Math.min(1.25, size.width / Math.max(1, size.height) / 1.6)
    const x = framing.x * aspectScale
    const y = framing.y + (narrow ? Math.max(0, 520 - size.height) * 0.005 : 0)
    const z = narrow ? 7.4 : 5.6
    // The character path is already damped; follow its framing directly instead of adding a
    // second camera spring that makes the model visibly trail behind scroll.
    camera.position.set(anchor.x, anchor.y + (narrow ? 1.05 : 0.7), anchor.z + z)
    look.current.set(anchor.x + x, anchor.y + y, anchor.z)
    camera.lookAt(look.current)
  })

  return null
}
