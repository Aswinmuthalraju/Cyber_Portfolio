import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'

const DOT_FACTOR = 0.38
const RING_FACTOR = 0.16

export default function Cursor() {
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const [isCoarsePointer, setIsCoarsePointer] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  )
  const [isHoveringLink, setIsHoveringLink] = useState(false)

  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: -100, y: -100 })
  const dotPos = useRef({ x: -100, y: -100 })
  const ringPos = useRef({ x: -100, y: -100 })

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)')
    const onChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const active = !isCoarsePointer && !isReducedMotion

  useEffect(() => {
    if (!active) return

    const prevCursor = document.body.style.cursor
    document.body.style.cursor = 'none'

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX
      target.current.y = e.clientY
    }
    const onOver = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a, button, [data-cursor="link"]')) setIsHoveringLink(true)
    }
    const onOut = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a, button, [data-cursor="link"]')) setIsHoveringLink(false)
    }

    window.addEventListener('pointermove', onMove)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseout', onOut)

    let raf = 0
    const loop = () => {
      dotPos.current.x += (target.current.x - dotPos.current.x) * DOT_FACTOR
      dotPos.current.y += (target.current.y - dotPos.current.y) * DOT_FACTOR
      ringPos.current.x += (target.current.x - ringPos.current.x) * RING_FACTOR
      ringPos.current.y += (target.current.y - ringPos.current.y) * RING_FACTOR

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseout', onOut)
      cancelAnimationFrame(raf)
      document.body.style.cursor = prevCursor
    }
  }, [active])

  if (!active) return null

  return (
    <>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[200] h-1.5 w-1.5 rounded-full bg-accent-cyan pointer-events-none"
        style={{ boxShadow: '0 0 6px 1px var(--accent-cyan)' }}
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[200] rounded-full border pointer-events-none transition-transform duration-200 ease-[var(--ease-cyber)]"
        style={{
          width: 28,
          height: 28,
          borderColor: 'var(--accent-cyan)',
          opacity: 0.6,
          transform: `translate(-50%, -50%) scale(${isHoveringLink ? 1.6 : 1})`,
        }}
      />
    </>
  )
}
