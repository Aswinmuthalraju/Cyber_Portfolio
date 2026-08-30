import { useLayoutEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { SECTION_ORDER, type ContentSectionId } from '@/animations/cyberPath'
import { scrollToSection } from '@/hooks/useScrollProgress'
import OpenToWork from './OpenToWork'

const LABELS: Record<ContentSectionId, string> = {
  hero: 'HERO',
  about: 'ABOUT',
  skills: 'SKILLS',
  projects: 'PROJECTS',
  experience: 'EXPERIENCE',
  achievements: 'ACHIEVEMENTS',
  contact: 'CONTACT',
}

/** Spring-ish overshoot for the sliding active indicator. */
const SPRING_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

export default function Nav() {
  const currentSection = useAppStore((s) => s.currentSection)
  const scrollProgress = useAppStore((s) => s.scrollProgress)
  const listRef = useRef<HTMLUListElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)

  // Measure the active link and slide the pill indicator behind it. Re-measured on section
  // change and on resize (label visibility flips at the lg breakpoint, changing widths).
  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current
      if (!list || currentSection === 'loading') return
      const el = list.querySelector<HTMLElement>(`[data-nav-id="${currentSection}"]`)
      if (!el) return
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [currentSection])

  if (currentSection === 'loading') return null

  return (
    <nav className="fixed top-0 left-0 z-50 w-full pointer-events-auto">
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-10">
        <div className="flex items-center gap-4">
          <span className="font-display text-sm tracking-[0.25em]" style={{ color: 'var(--text-heading)' }}>
            ASWIN
          </span>
          <OpenToWork compact className="hidden md:inline-flex" />
        </div>

        {/* Glassmorphic pill nav with a spring-animated sliding indicator behind the active link. */}
        <ul
          ref={listRef}
          className="relative flex items-center rounded-full border border-white/10 p-1 backdrop-blur-xl"
          style={{ background: 'rgb(10 13 36 / 55%)' }}
        >
          {indicator && (
            <li
              className="absolute top-1 bottom-1 rounded-full"
              style={{
                left: 0,
                width: indicator.width,
                transform: `translateX(${indicator.left}px)`,
                transition: `transform 0.55s ${SPRING_EASE}, width 0.55s ${SPRING_EASE}`,
                background: 'rgb(255 255 255 / 8%)',
                border: '1px solid rgb(63 216 255 / 25%)',
                boxShadow: '0 0 14px -2px rgb(63 216 255 / 30%) inset, 0 0 12px -4px rgb(63 216 255 / 35%)',
              }}
              aria-hidden="true"
            />
          )}
          {SECTION_ORDER.map((id, i) => {
            const isActive = id === currentSection
            return (
              // data-nav-id lives on the li (offsetParent = the ul) — the button's own
              // offsetLeft would be measured against this li and always read ~0.
              <li key={id} data-nav-id={id} className="relative">
                <button
                  type="button"
                  onClick={() => scrollToSection(id)}
                  aria-current={isActive ? 'true' : undefined}
                  aria-label={`Go to ${LABELS[id]} section`}
                  className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3"
                >
                  <span
                    className="font-display text-[10px] tracking-[0.1em] transition-colors duration-300"
                    style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-meta)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="hidden font-display text-[10px] tracking-[0.18em] uppercase transition-colors duration-300 lg:inline"
                    style={{ color: isActive ? 'var(--text-heading)' : 'var(--text-meta)' }}
                  >
                    {LABELS[id]}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="relative h-px w-full bg-white/5">
        <div
          className="absolute inset-y-0 left-0 bg-accent-cyan"
          style={{
            width: `${scrollProgress * 100}%`,
            boxShadow: '0 0 8px 1px var(--accent-cyan)',
            transition: 'width 120ms linear',
          }}
        />
      </div>
    </nav>
  )
}
