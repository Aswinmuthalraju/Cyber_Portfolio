import { useAppStore } from '@/store/useAppStore'
import { SECTION_ORDER, type ContentSectionId } from '@/animations/cyberPath'
import { scrollToSection } from '@/hooks/useScrollProgress'

const LABELS: Record<ContentSectionId, string> = {
  hero: 'HERO',
  about: 'ABOUT',
  skills: 'SKILLS',
  projects: 'PROJECTS',
  experience: 'EXPERIENCE',
  achievements: 'ACHIEVEMENTS',
  contact: 'CONTACT',
}

export default function Nav() {
  const currentSection = useAppStore((s) => s.currentSection)
  const scrollProgress = useAppStore((s) => s.scrollProgress)

  if (currentSection === 'loading') return null

  const scrolled = scrollProgress > 0.01

  const activeIndex = SECTION_ORDER.indexOf(currentSection as ContentSectionId)

  return (
    <nav
      className={`fixed top-0 left-0 z-50 w-full pointer-events-auto transition-all duration-300 ${
        scrolled ? 'bg-void/50 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="flex items-center justify-between gap-6 px-6 py-4 md:px-16">
        <span
          className="font-display text-sm tracking-[0.25em]"
          style={{ color: 'var(--text-heading)' }}
        >
          ASWIN
        </span>

        <div className="flex items-center gap-4">
          {/* Persistent HUD-style readout of the active section, separate from the index ticks
              below — avoids the index pill itself growing/shrinking as its label appends and
              disappears, which read as an unfinished dev affordance rather than intentional UI. */}
          <span
            key={currentSection}
            className="hidden font-display text-[11px] tracking-[0.3em] uppercase animate-[navReveal_0.35s_var(--ease-cyber)_forwards] sm:inline"
            style={{ color: 'var(--accent-cyan)', textShadow: '0 0 12px rgb(63 216 255 / 45%)' }}
          >
            {String(activeIndex + 1).padStart(2, '0')} — {LABELS[currentSection as ContentSectionId]}
          </span>

          <ul className="flex items-center gap-1">
            {SECTION_ORDER.map((id, i) => {
              const isActive = id === currentSection
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(id)}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`Go to ${LABELS[id]} section`}
                    className="group relative flex h-8 w-8 items-center justify-center"
                  >
                    <span
                      className="font-display text-[10px] tracking-[0.1em] transition-colors duration-300"
                      style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-meta)' }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="absolute bottom-1 h-[3px] w-[3px] rounded-full transition-all duration-300 ease-[var(--ease-cyber)] group-hover:opacity-100"
                      style={{
                        background: 'var(--accent-cyan)',
                        opacity: isActive ? 1 : 0,
                        boxShadow: isActive ? '0 0 6px 1px var(--accent-cyan)' : 'none',
                        transform: isActive ? 'scale(1.4)' : 'scale(1)',
                      }}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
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

      <style>{`
        @keyframes navReveal {
          from { opacity: 0; transform: translateY(-2px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </nav>
  )
}
