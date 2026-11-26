import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'

const DOT_FACTOR = 0.38
const RING_FACTOR = 0.16
/** Sub-pixel distance at which the chase is finished and the rAF loop can stop. */
const SETTLE_EPS = 0.05
/** Per-frame approach rate for the ring's hover scale. */
const SCALE_FACTOR = 0.2
const RING_SCALE_IDLE = 1
const RING_SCALE_HOVER = 1.6

export default function Cursor() {
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const [isCoarsePointer, setIsCoarsePointer] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  )
  const [isHoveringLink, setIsHoveringLink] = useState(false)

  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: -100, y: -100 })
  const dotPos = useRef({ x: -100, y: -100 })
  const ringPos = useRef({ x: -100, y: -100 })
  /** Ring scale, written by the same rAF as its position — see the note in the loop. */
  const ringScale = useRef(RING_SCALE_IDLE)
  const ringScaleTarget = useRef(RING_SCALE_IDLE)

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)')
    const onChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const active = !isCoarsePointer && !isReducedMotion

  useEffect(() => {
    if (!active) return
    ringScaleTarget.current = isHoveringLink ? RING_SCALE_HOVER : RING_SCALE_IDLE
  }, [active, isHoveringLink])

  useEffect(() => {
    if (!active) return

    let raf = 0
    let running = false

    const loop = () => {
      dotPos.current.x += (target.current.x - dotPos.current.x) * DOT_FACTOR
      dotPos.current.y += (target.current.y - dotPos.current.y) * DOT_FACTOR
      ringPos.current.x += (target.current.x - ringPos.current.x) * RING_FACTOR
      ringPos.current.y += (target.current.y - ringPos.current.y) * RING_FACTOR
      ringScale.current += (ringScaleTarget.current - ringScale.current) * SCALE_FACTOR

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        // The hover scale has to be part of THIS transform. It used to live in the element's JSX
        // style as `translate(-50%,-50%) scale(...)`, which this line overwrote on the very next
        // frame — so the ring never actually grew over a link after the first pointer move.
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%) scale(${ringScale.current})`
      }

      // Stop once both markers have caught up. An exponential chase never mathematically arrives,
      // so without this the loop wakes the compositor 60 times a second for the entire session
      // even with the pointer parked — on a page that is already spending its whole frame budget
      // on a WebGL scene.
      const settled =
        Math.abs(target.current.x - dotPos.current.x) < SETTLE_EPS &&
        Math.abs(target.current.y - dotPos.current.y) < SETTLE_EPS &&
        Math.abs(target.current.x - ringPos.current.x) < SETTLE_EPS &&
        Math.abs(target.current.y - ringPos.current.y) < SETTLE_EPS &&
        Math.abs(ringScaleTarget.current - ringScale.current) < 0.001
      if (settled) {
        running = false
        return
      }
      raf = requestAnimationFrame(loop)
    }

    const kick = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (overlayRef.current) overlayRef.current.style.visibility = 'visible'
      target.current.x = e.clientX
      target.current.y = e.clientY
      kick()
    }
    const onOver = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a, button, [data-cursor="link"]')) {
        setIsHoveringLink(true)
        // The scale is applied by the loop, so a hover change while the pointer is still needs to
        // wake it — otherwise the ring only resizes on the next mouse movement.
        kick()
      }
    }
    const onOut = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a, button, [data-cursor="link"]')) {
        setIsHoveringLink(false)
        kick()
      }
    }

    const hide = () => {
      if (overlayRef.current) overlayRef.current.style.visibility = 'hidden'
      cancelAnimationFrame(raf)
      running = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('blur', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseout', onOut)
    kick()

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseout', onOut)
      cancelAnimationFrame(raf)
    }
  }, [active])

  if (!active) return null

  return (
    <div ref={overlayRef} aria-hidden="true" className="pointer-events-none invisible">
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[200] h-1.5 w-1.5 rounded-full bg-accent-cyan pointer-events-none"
        style={{ boxShadow: '0 0 6px 1px var(--accent-cyan)' }}
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[200] rounded-full border pointer-events-none"
        style={{
          width: 28,
          height: 28,
          borderColor: 'var(--accent-cyan)',
          opacity: 0.6,
        }}
      />
    </div>
  )
}
