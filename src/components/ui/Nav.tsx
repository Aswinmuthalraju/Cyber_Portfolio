import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { SECTION_ORDER, SECTION_LABELS } from '@/animations/sections'
import { profile } from '@/data/profile'
import OpenToWork from './OpenToWork'
import Button from './Button'

/** Spring-ish overshoot for the sliding active indicator. */
const SPRING_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

interface NavProps {
  showScene: boolean
  canToggleScene: boolean
  onToggleScene: () => void
}

export default function Nav({ showScene, canToggleScene, onToggleScene }: NavProps) {
  const currentSection = useAppStore((s) => s.currentSection)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  // Measure the active link and slide the pill indicator behind it. Re-measured on section
  // change and on resize (label visibility flips at the xl breakpoint, changing widths).
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const el = list.querySelector<HTMLElement>(`[data-nav-id="${currentSection}"]`)
      if (!el) return
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    list.querySelectorAll('li[data-nav-id]').forEach((link) => observer.observe(link))
    return () => observer.disconnect()
  }, [currentSection])

  // scrollProgress changes every Lenis tick — a reactive subscription would re-render the whole
  // nav each scroll frame on top of the WebGL loop. Drive the progress bar's width via a
  // transient store subscription writing straight to the DOM node instead.
  useEffect(() => {
    const apply = (progress: number) => {
      if (progressBarRef.current) progressBarRef.current.style.transform = `scaleX(${progress})`
    }
    apply(useAppStore.getState().scrollProgress)
    return useAppStore.subscribe((state, prev) => {
      if (state.scrollProgress !== prev.scrollProgress) apply(state.scrollProgress)
    })
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setMenuOpen(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    function closeMenu() {
      setMenuOpen(false)
    }
    const desktop = matchMedia('(min-width: 768px)')
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    desktop.addEventListener('change', closeMenu)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
      desktop.removeEventListener('change', closeMenu)
    }
  }, [menuOpen])

  return (
    <nav ref={navRef} aria-label="Portfolio" className="fixed top-0 left-0 z-50 w-full pointer-events-auto">
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-10">
        {/* Brand: mark + name/role */}
        <div className="flex min-w-0 items-center gap-3">
          <a href="#hero" aria-label="Aswin, home" onClick={() => setMenuOpen(false)} className="inline-flex min-h-11 items-center font-display text-sm tracking-[0.25em]" style={{ color: 'var(--text-heading)' }}>
            ASWIN
          </a>
          <span
            className="hidden truncate text-[10px] tracking-[0.15em] uppercase 2xl:inline"
            style={{ color: 'var(--text-meta)' }}
          >
            {profile.roleLine}
          </span>
        </div>

        {/* Glassmorphic pill nav with a spring-animated sliding indicator behind the active link. */}
        <ul
          ref={listRef}
          className="relative hidden items-center rounded-full border border-white/10 p-1 backdrop-blur-md md:flex"
          style={{ background: 'rgb(10 13 36 / 55%)' }}
        >
          {indicator && (
            <li
              className="pointer-events-none absolute top-1 bottom-1 rounded-full"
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
                <a
                  href={`#${id}`}
                  aria-current={isActive ? 'location' : undefined}
                  aria-label={SECTION_LABELS[id]}
                  className="flex min-h-9 items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3"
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
                    {SECTION_LABELS[id]}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>

        {/* Right cluster: availability + primary CTA (desktop), hamburger (mobile) */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden lg:block"><OpenToWork compact /></div>
          <div className="hidden md:block">
            <Button href="#contact" className="!px-4 !py-1.5 !text-[10px]">Contact</Button>
          </div>

          {canToggleScene && (
            <button
              type="button"
              aria-label="Interactive 3D"
              aria-pressed={showScene}
              onClick={onToggleScene}
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-void-2/70 font-display text-[11px] tracking-wider text-[color:var(--text-meta)] backdrop-blur-md hover:border-accent-cyan/50 aria-pressed:text-accent-cyan"
            >
              3D
            </button>
          )}
          <button
            type="button"
            ref={menuButtonRef}
            className="flex size-11 flex-col items-center justify-center gap-[5px] rounded-full border border-white/10 backdrop-blur-md md:hidden"
            style={{ background: 'rgb(10 13 36 / 55%)' }}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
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
        id="mobile-navigation"
        className="overflow-hidden px-4 transition-[max-height,opacity] duration-300 ease-[var(--ease-cyber)] md:hidden"
        style={{ maxHeight: menuOpen ? 'min(28rem, calc(100dvh - 4.5rem))' : 0, opacity: menuOpen ? 1 : 0, overflowY: menuOpen ? 'auto' : 'hidden' }}
        inert={!menuOpen}
        aria-hidden={!menuOpen}
      >
        <ul
          className="mb-3 flex flex-col gap-1 rounded-2xl border border-white/10 p-2 backdrop-blur-md"
          style={{ background: 'rgb(10 13 36 / 80%)' }}
        >
          {SECTION_ORDER.map((id, i) => {
            const isActive = id === currentSection
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setMenuOpen(false)}
                  aria-label={SECTION_LABELS[id]}
                  aria-current={isActive ? 'location' : undefined}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left"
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
                    {SECTION_LABELS[id]}
                  </span>
                </a>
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
          className="absolute inset-y-0 left-0 w-full origin-left bg-accent-cyan"
          style={{
            transform: 'scaleX(0)',
            boxShadow: '0 0 8px 1px var(--accent-cyan)',
          }}
        />
      </div>
    </nav>
  )
}
