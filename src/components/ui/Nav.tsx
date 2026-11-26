import { useEffect, useRef, useState } from 'react'
import { SECTION_ORDER, SECTION_LABELS } from '@/animations/sections'
import { useAppStore } from '@/store/useAppStore'

interface NavProps {
  showScene: boolean
  canToggleScene: boolean
  onToggleScene: () => void
}

export default function Nav({ showScene, canToggleScene, onToggleScene }: NavProps) {
  const currentSection = useAppStore((state) => state.currentSection)
  const [menuOpen, setMenuOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const progress = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function update(value: number) {
      if (progress.current) progress.current.style.transform = `scaleX(${value})`
    }
    update(useAppStore.getState().scrollProgress)
    return useAppStore.subscribe((state, previous) => {
      if (state.scrollProgress !== previous.scrollProgress) update(state.scrollProgress)
    })
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      toggle.current?.focus()
    }
    function close() {
      setMenuOpen(false)
    }
    const desktop = matchMedia('(min-width: 900px)')
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    desktop.addEventListener('change', close)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
      desktop.removeEventListener('change', close)
    }
  }, [menuOpen])

  return (
    <header ref={header} className="site-header">
      <div className="site-header-inner">
        <a href="#hero" className="site-brand" onClick={() => setMenuOpen(false)}>
          <span className="site-brand-mark" aria-hidden="true">A<span>.</span></span>
          <span>Aswin <span className="site-brand-surname">Muthalraju</span></span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          ref={toggle}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <nav id="site-navigation" aria-label="Portfolio" className="site-nav" data-open={menuOpen}>
          <ul>
            {SECTION_ORDER.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={id === currentSection ? 'location' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {SECTION_LABELS[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {canToggleScene && (
          <button type="button" className="scene-toggle" aria-pressed={showScene} onClick={onToggleScene}>
            <span aria-hidden="true" />
            <span className="sr-only">Interactive </span>3D
          </button>
        )}
      </div>
      <div ref={progress} className="nav-progress" aria-hidden="true" />
    </header>
  )
}
