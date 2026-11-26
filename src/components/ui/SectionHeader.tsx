import type { ReactNode } from 'react'

interface SectionHeaderProps {
  title: ReactNode
  secondary?: ReactNode
}

export default function SectionHeader({ title, secondary }: SectionHeaderProps) {
  return (
    <header className="section-heading">
      <h2>{title}</h2>
      {secondary && <p>{secondary}</p>}
    </header>
  )
}
