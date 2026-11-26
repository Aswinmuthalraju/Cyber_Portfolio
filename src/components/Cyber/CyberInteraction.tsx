import { useCallback, type ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'

interface CyberInteractionProps {
  children: ReactNode
  onCyberPointerDown: (event: PointerEvent) => void
  onHoverChange: (hovered: boolean) => void
}

/**
 * Owns only hit-testing + hover affordance. Click-vs-drag distinction and the drag gesture
 * itself are handled by CyberController via window-level pointermove/pointerup listeners once a
 * pointerdown lands here — that's the only reliable way to keep tracking the drag once the
 * pointer moves off Cyber's mesh bounds mid-gesture (R3F's own pointer events won't fire for
 * that), and it lets us cleanly distinguish "click" from "drag released" in one place.
 */
export default function CyberInteraction({ children, onCyberPointerDown, onHoverChange }: CyberInteractionProps) {
  const handlePointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (e.button !== 0 || !e.isPrimary) return
      e.stopPropagation()
      onCyberPointerDown(e.nativeEvent)
    },
    [onCyberPointerDown],
  )

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      onHoverChange(true)
    },
    [onHoverChange],
  )

  const handlePointerOut = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      onHoverChange(false)
    },
    [onHoverChange],
  )

  return (
    <group onPointerDown={handlePointerDown} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
      {children}
    </group>
  )
}
