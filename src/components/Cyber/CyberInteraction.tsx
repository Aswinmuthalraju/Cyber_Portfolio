import { useCallback, type ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'

interface CyberInteractionProps {
  children: ReactNode
  onCyberClick: (point: [number, number, number]) => void
  onHoverChange: (hovered: boolean) => void
}

export default function CyberInteraction({ children, onCyberClick, onHoverChange }: CyberInteractionProps) {
  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      onCyberClick([e.point.x, e.point.y, e.point.z])
    },
    [onCyberClick],
  )

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      onHoverChange(true)
      document.body.style.cursor = 'pointer'
    },
    [onHoverChange],
  )

  const handlePointerOut = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      onHoverChange(false)
      document.body.style.cursor = 'auto'
    },
    [onHoverChange],
  )

  return (
    <group onClick={handleClick} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
      {children}
    </group>
  )
}
