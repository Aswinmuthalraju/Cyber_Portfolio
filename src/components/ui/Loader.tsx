import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'

const STEPS = [
  { at: 0, text: 'INITIALIZING CYBER..........' },
  { at: 0.25, text: 'LOADING GALAXY ASSETS.........' },
  { at: 0.6, text: 'CALIBRATING NAVIGATION........' },
  { at: 0.95, text: 'SYSTEM ONLINE' },
]

const MIN_DISPLAY_MS = 800
const EXIT_MS = 700

export default function Loader() {
  const isLoaded = useAppStore((s) => s.isLoaded)
  const loadProgress = useAppStore((s) => s.loadProgress)

  const [canHide, setCanHide] = useState(false)
  const [closing, setClosing] = useState(false)
  const [mounted, setMounted] = useState(true)
  const mountTimeRef = useRef(performance.now())

  useEffect(() => {
    const elapsed = performance.now() - mountTimeRef.current
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed)
    const timer = setTimeout(() => setCanHide(true), remaining)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (isLoaded && canHide && !closing) {
      setClosing(true)
      const fallback = setTimeout(() => setMounted(false), EXIT_MS + 100)
      return () => clearTimeout(fallback)
    }
  }, [isLoaded, canHide, closing])

  if (!mounted) return null

  const step = [...STEPS].reverse().find((s) => loadProgress >= s.at) ?? STEPS[0]

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void transition-all"
      style={{
        opacity: closing ? 0 : 1,
        transform: closing ? 'scale(1.02)' : 'scale(1)',
        transitionDuration: `${EXIT_MS}ms`,
        transitionTimingFunction: 'var(--ease-cyber)',
        pointerEvents: closing ? 'none' : 'auto',
      }}
      onTransitionEnd={() => {
        if (closing) setMounted(false)
      }}
      aria-hidden="true"
    >
      <p
        className="font-display text-xs tracking-[0.2em] uppercase mb-6"
        style={{ color: 'var(--text-body)' }}
      >
        {step.text}
      </p>

      <div className="relative h-px w-64 max-w-[70vw] bg-white/10 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-accent-cyan"
          style={{
            width: `${Math.round(loadProgress * 100)}%`,
            boxShadow: '0 0 8px 1px var(--accent-cyan)',
            transition: 'width 200ms ease-out',
          }}
        />
      </div>

      <p
        className="font-display text-[10px] tracking-[0.3em] mt-4 tabular-nums"
        style={{ color: 'var(--text-meta)' }}
      >
        {Math.round(loadProgress * 100)}%
      </p>
    </div>
  )
}
