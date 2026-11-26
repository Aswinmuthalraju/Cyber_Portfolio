import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

interface BaseProps {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  className?: string
}

type AnchorProps = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type ActionProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }

export default function Button(props: AnchorProps | ActionProps) {
  const { variant = 'primary', className = '', ...rest } = props
  const classes = `action action--${variant} ${className}`

  if (rest.href !== undefined) return <a {...rest} className={classes} />
  return <button type="button" {...rest} className={classes} />
}
