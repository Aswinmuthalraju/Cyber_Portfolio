import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'

interface TypewriterProps {
  /** Lines to cycle through — pass existing data-layer copy only. */
  lines: string[]
  className?: string
  style?: React.CSSProperties
}

const TYPE_MS = 55
const DELETE_MS = 28
const HOLD_MS = 2200

/** Types/deletes through `lines` in a loop with a blinking caret. Renders the first line
 * statically when the user prefers reduced motion. */
export default function Typewriter({ lines, className = '', style }: TypewriterProps) {
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const [lineIndex, setLineIndex] = useState(0)
  const [length, setLength] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (isReducedMotion || lines.length === 0) return
    const line = lines[lineIndex % lines.length]
    let timer: ReturnType<typeof setTimeout>
    if (!deleting && length < line.length) {
      timer = setTimeout(() => setLength(length + 1), TYPE_MS)
    } else if (!deleting && length === line.length) {
      // Single line: type it once and stop — no delete loop.
      if (lines.length > 1) timer = setTimeout(() => setDeleting(true), HOLD_MS)
    } else if (deleting && length > 0) {
      timer = setTimeout(() => setLength(length - 1), DELETE_MS)
    } else {
      timer = setTimeout(() => {
        setDeleting(false)
        setLineIndex((i) => (i + 1) % lines.length)
      }, 300)
    }
    return () => clearTimeout(timer)
  }, [isReducedMotion, lines, lineIndex, length, deleting])

  if (lines.length === 0) return null
  if (isReducedMotion) {
    return (
      <p className={className} style={style}>
        {lines[0]}
      </p>
    )
  }

  const line = lines[lineIndex % lines.length]
  return (
    <p className={`grid ${className}`} style={style}>
      <span className="sr-only">{lines.join('. ')}</span>
      {lines.map((text) => (
        <span key={text} className="invisible col-start-1 row-start-1 pr-1" aria-hidden="true">{text}</span>
      ))}
      <span className="col-start-1 row-start-1" aria-hidden="true">
        {line.slice(0, length)}
        <span
          className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-pulse"
          style={{ background: 'var(--accent-cyan)' }}
        />
      </span>
    </p>
  )
}
