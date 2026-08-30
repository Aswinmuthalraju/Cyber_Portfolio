import type { ReactNode } from 'react'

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
}: SectionHeaderProps) {
  return (
    <header className={align === 'center' ? 'flex flex-col items-center text-center' : ''}>
      <p
        className="inline-flex items-center gap-2.5 self-start rounded-full border border-white/10 px-3.5 py-1.5 backdrop-blur-md"
        style={{ background: 'rgb(255 255 255 / 4%)', ...(align === 'center' ? { alignSelf: 'center' } : {}) }}
      >
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
            style={{ background: 'var(--accent-cyan)' }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent-cyan)' }} />
        </span>
        <span className="font-display text-[10px] tracking-[0.3em]" style={{ color: 'var(--accent-cyan)' }}>
          {index}
        </span>
        <span className="h-3 w-px bg-white/15" aria-hidden="true" />
        <span className="font-display text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--text-meta)' }}>
          {label}
        </span>
      </p>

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
