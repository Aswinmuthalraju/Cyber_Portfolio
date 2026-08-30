import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { SECTION_ORDER, type ContentSectionId } from '@/animations/cyberPath'
import { scrollToSection } from '@/hooks/useScrollProgress'
import { profile } from '@/data/profile'
import OpenToWork from './OpenToWork'
import Button from './Button'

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
  const isLoading = currentSection === 'loading'
  const progressBarRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  // Measure the active link and slide the pill indicator behind it. Re-measured on section
  // change and on resize (label visibility flips at the xl breakpoint, changing widths).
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

  // scrollProgress changes every Lenis tick — a reactive subscription would re-render the whole
  // nav each scroll frame on top of the WebGL loop. Drive the progress bar's width via a
  // transient store subscription writing straight to the DOM node instead. Re-runs once the
  // loading gate lifts so the bar node (which only exists post-loading) gets its initial width.
  useEffect(() => {
    const apply = (progress: number) => {
      if (progressBarRef.current) progressBarRef.current.style.width = `${progress * 100}%`
    }
    apply(useAppStore.getState().scrollProgress)
    return useAppStore.subscribe((state, prev) => {
      if (state.scrollProgress !== prev.scrollProgress) apply(state.scrollProgress)
    })
  }, [isLoading])

  if (isLoading) return null

  const go = (id: ContentSectionId) => {
    setMenuOpen(false)
    scrollToSection(id)
  }

  return (
    <nav className="fixed top-0 left-0 z-50 w-full pointer-events-auto">
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-10">
        {/* Brand: mark + name/role */}
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-display text-sm tracking-[0.25em]" style={{ color: 'var(--text-heading)' }}>
            ASWIN
          </span>
          <span
            className="hidden truncate text-[10px] tracking-[0.15em] uppercase xl:inline"
            style={{ color: 'var(--text-meta)' }}
          >
            {profile.roleLine}
          </span>
        </div>

        {/* Glassmorphic pill nav with a spring-animated sliding indicator behind the active link. */}
        <ul
          ref={listRef}
          className="relative hidden items-center rounded-full border border-white/10 p-1 backdrop-blur-xl md:flex"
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
                  onClick={() => go(id)}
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
                    className="hidden font-display text-[10px] tracking-[0.18em] uppercase transition-colors duration-300 xl:inline"
                    style={{ color: isActive ? 'var(--text-heading)' : 'var(--text-meta)' }}
                  >
                    {LABELS[id]}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* Right cluster: availability + primary CTA (desktop), hamburger (mobile) */}
        <div className="flex items-center gap-3">
          <OpenToWork compact className="hidden md:inline-flex" />
          <Button href="#contact" className="hidden !px-4 !py-1.5 !text-[10px] md:inline-flex">
            Contact
          </Button>

          <button
            type="button"
            className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] rounded-full border border-white/10 backdrop-blur-xl md:hidden"
            style={{ background: 'rgb(10 13 36 / 55%)' }}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span
              className="h-px w-4 transition-transform duration-300"
              style={{
                background: 'var(--text-heading)',
                transform: menuOpen ? 'translateY(3px) rotate(45deg)' : 'none',
              }}
            />
            <span
              className="h-px w-4 transition-transform duration-300"
              style={{
                background: 'var(--text-heading)',
                transform: menuOpen ? 'translateY(-3px) rotate(-45deg)' : 'none',
              }}
            />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <div
        className="overflow-hidden px-4 transition-[max-height,opacity] duration-300 ease-[var(--ease-cyber)] md:hidden"
        style={{ maxHeight: menuOpen ? 420 : 0, opacity: menuOpen ? 1 : 0 }}
        aria-hidden={!menuOpen}
      >
        <ul
          className="mb-3 flex flex-col gap-1 rounded-2xl border border-white/10 p-2 backdrop-blur-xl"
          style={{ background: 'rgb(10 13 36 / 80%)' }}
        >
          {SECTION_ORDER.map((id, i) => {
            const isActive = id === currentSection
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => go(id)}
                  tabIndex={menuOpen ? 0 : -1}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left"
                  style={{ background: isActive ? 'rgb(255 255 255 / 7%)' : 'transparent' }}
                >
                  <span
                    className="font-display text-[10px] tracking-[0.1em]"
                    style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-meta)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="font-display text-xs tracking-[0.18em] uppercase"
                    style={{ color: isActive ? 'var(--text-heading)' : 'var(--text-body)' }}
                  >
                    {LABELS[id]}
                  </span>
                </button>
              </li>
            )
          })}
          <li className="px-2 pt-1 pb-2">
            <OpenToWork compact />
          </li>
        </ul>
      </div>

      <div className="relative h-px w-full bg-white/5">
        <div
          ref={progressBarRef}
          className="absolute inset-y-0 left-0 bg-accent-cyan"
          style={{
            width: `${useAppStore.getState().scrollProgress * 100}%`,
            boxShadow: '0 0 8px 1px var(--accent-cyan)',
          }}
        />
      </div>
    </nav>
  )
}
