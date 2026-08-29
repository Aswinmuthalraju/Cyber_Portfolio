import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'ghost'

interface BaseProps {
  children: ReactNode
  variant?: Variant
  className?: string
}

type ButtonAsButton = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & { href?: undefined }

type ButtonAsAnchor = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> & { href: string }

type ButtonProps = ButtonAsButton | ButtonAsAnchor

export default function Button({ children, variant = 'primary', className = '', href, ...rest }: ButtonProps) {
  const classes = `group relative isolate inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-display text-xs tracking-[0.15em] uppercase transition-transform duration-300 ease-[var(--ease-cyber)] hover:scale-[1.02] overflow-hidden ${
    variant === 'primary' ? 'text-accent-cyan' : 'text-white/80'
  } ${className}`

  const content = (
    <>
      <span
        className="pointer-events-none absolute inset-0 -z-10 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: 'conic-gradient(from var(--btn-angle, 0deg), transparent 0%, var(--accent-cyan) 15%, transparent 30%)',
          animation: 'btn-border-spin 2.4s linear infinite',
          padding: 1,
        }}
      />
      <span className="absolute inset-[1px] -z-10 rounded-full bg-void" />
      <span className="absolute inset-0 -z-10 rounded-full border border-white/15" />
      <span className="relative">{children}</span>
      <style>{`
        @property --btn-angle {
          syntax: '<angle>';
          inherits: false;
          initial-value: 0deg;
        }
        @keyframes btn-border-spin {
          from { --btn-angle: 0deg; }
          to { --btn-angle: 360deg; }
        }
      `}</style>
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  )
}
