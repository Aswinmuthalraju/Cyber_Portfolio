import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { scrollToSection } from '@/hooks/useScrollProgress'
import type { SectionId } from '@/animations/cyberPath'

type Variant = 'primary' | 'secondary' | 'ghost'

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

const BASE =
  'group relative isolate inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-display text-xs tracking-[0.15em] uppercase transition-all duration-300 ease-[var(--ease-cyber)] overflow-hidden'

/**
 * The one shared button. Variants:
 * - primary: filled accent + glow shadow — the single main call-to-action of a view
 * - secondary: glassy outline with the spinning conic-border hover flourish
 * - ghost: bare text affordance for tertiary actions
 */
export default function Button({ children, variant = 'primary', className = '', href, ...rest }: ButtonProps) {
  const variantClasses =
    variant === 'primary'
      ? 'font-bold hover:scale-[1.03]'
      : variant === 'secondary'
        ? 'text-accent-cyan hover:scale-[1.02]'
        : 'px-3 py-1.5 text-white/70 hover:text-accent-cyan'

  const classes = `${BASE} ${variantClasses} ${className}`

  const primaryStyle =
    variant === 'primary'
      ? {
          background: 'var(--accent-cyan)',
          color: 'var(--void)',
          boxShadow: '0 0 24px -4px rgb(63 216 255 / 55%), 0 8px 28px -10px rgb(63 216 255 / 45%)',
        }
      : undefined

  const content = (
    <>
      {variant === 'secondary' && (
        <>
          <span
            className="pointer-events-none absolute inset-0 -z-10 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'conic-gradient(from var(--btn-angle, 0deg), transparent 0%, var(--accent-cyan) 15%, transparent 30%)',
              animation: 'btn-border-spin 2.4s linear infinite',
              padding: 1,
            }}
          />
          <span className="absolute inset-[1px] -z-10 rounded-full" style={{ background: 'rgb(255 255 255 / 4%)' }} />
          <span className="absolute inset-[1px] -z-10 rounded-full bg-void/70 backdrop-blur-md" />
          <span className="absolute inset-0 -z-10 rounded-full border border-white/15" />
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
      )}
      <span className="relative">{children}</span>
    </>
  )

  if (href) {
    const isAnchor = href.startsWith('#')
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (isAnchor) {
        e.preventDefault()
        const targetId = href.slice(1) as SectionId
        scrollToSection(targetId)
      }
      (rest as AnchorHTMLAttributes<HTMLAnchorElement>).onClick?.(e)
    }

    return (
      <a
        href={href}
        className={classes}
        style={primaryStyle}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        onClick={handleClick}
      >
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} style={primaryStyle} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  )
}
