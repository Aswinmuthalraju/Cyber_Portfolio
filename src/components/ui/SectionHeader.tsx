import type { ReactNode } from 'react'
import SectionBadge from './SectionBadge'

interface SectionHeaderProps {
  /** Zero-padded section number, e.g. '02'. */
  index: string
  /** Short uppercase label shown inside the pill badge. */
  label: string
  /** Large section title. */
  title: ReactNode
  /** Optional one-line subhead under the title — only ever existing data-layer copy. */
  secondary?: ReactNode
  align?: 'left' | 'center'
  /** Contact's closing title runs a size up. */
  titleScale?: 'default' | 'large'
  /** Per-section accent for the badge dot/number (CSS color value, usually a var()). */
  accent?: string
}

/**
 * The uniform header pattern for all 7 sections: pill badge (pulsing accent dot + section
 * number + label) → large display title → optional shorter secondary line. Keeps the type
 * scale and vertical rhythm identical everywhere instead of per-section one-offs.
 */
export default function SectionHeader({
  index,
  label,
  title,
  secondary,
  align = 'left',
  titleScale = 'default',
  accent = 'var(--accent-cyan)',
}: SectionHeaderProps) {
  return (
    <header
      className={`text-scrim -mx-5 -my-4 px-5 py-4 ${align === 'center' ? 'flex flex-col items-center text-center' : ''}`}
    >
      <SectionBadge
        index={index}
        label={label}
        accent={accent}
        className={align === 'center' ? 'self-center' : 'self-start'}
      />

      <h2
        className="mt-6 text-balance font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
        style={{
          fontSize: titleScale === 'large' ? 'clamp(2.25rem, 6vw, 5rem)' : 'clamp(2.25rem, 5.5vw, 4.5rem)',
          color: 'var(--text-heading)',
        }}
      >
        {title}
      </h2>

      {secondary && (
        <p className="mt-4 max-w-xl text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
          {secondary}
        </p>
      )}
    </header>
  )
}
