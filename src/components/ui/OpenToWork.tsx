import { profile } from '@/data/profile'

interface OpenToWorkProps {
  /** Tighter paddings/type for the nav bar placement. */
  compact?: boolean
  className?: string
}

/** Availability pill with a pinging status dot — placed in nav, hero, and contact. */
export default function OpenToWork({ compact = false, className = '' }: OpenToWorkProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border whitespace-nowrap backdrop-blur-md ${
        compact ? 'gap-2 px-3 py-1' : 'gap-2.5 px-4 py-1.5'
      } ${className}`}
      style={{ borderColor: 'rgb(73 209 125 / 30%)', background: 'rgb(73 209 125 / 6%)' }}
    >
      <span className={`relative flex ${compact ? 'h-1.5 w-1.5' : 'h-2 w-2'}`} aria-hidden="true">
        <span
          className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
          style={{ background: 'var(--accent-green)' }}
        />
        <span className="relative inline-flex h-full w-full rounded-full" style={{ background: 'var(--accent-green)' }} />
      </span>
      <span
        className={`font-display tracking-[0.2em] uppercase ${compact ? 'text-[9px]' : 'text-[10px]'}`}
        style={{ color: 'var(--accent-green)' }}
      >
        {profile.availability}
      </span>
    </span>
  )
}
