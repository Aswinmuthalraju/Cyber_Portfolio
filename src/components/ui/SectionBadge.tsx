interface SectionBadgeProps {
  /** Zero-padded section number, e.g. '02'. */
  index: string
  /** Short uppercase label. */
  label: string
  className?: string
}

/** The pill badge that opens every section: pulsing accent dot + section number + label. */
export default function SectionBadge({ index, label, className = '' }: SectionBadgeProps) {
  return (
    <p
      className={`inline-flex items-center gap-2.5 rounded-full border border-white/10 px-3.5 py-1.5 backdrop-blur-md ${className}`}
      style={{ background: 'rgb(255 255 255 / 4%)' }}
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
  )
}
