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

  return (
    <nav
      className={`fixed top-0 left-0 z-50 w-full pointer-events-auto transition-all duration-300 ${
        scrolled ? 'bg-void/40 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="flex items-center justify-between px-6 py-4">
        <span
          className="font-display text-sm tracking-[0.25em]"
          style={{ color: 'var(--text-heading)' }}
        >
          ASWIN
        </span>

        <ul className="flex items-center gap-1.5">
          {SECTION_ORDER.map((id, i) => {
            const isActive = id === currentSection
            const index = String(i + 1).padStart(2, '0')
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(id)}
                  aria-current={isActive ? 'true' : undefined}
                  aria-label={`Go to ${LABELS[id]} section`}
                  className={`font-display text-[11px] tracking-[0.15em] uppercase rounded-full transition-all duration-300 ease-[var(--ease-cyber)] ${
                    isActive
                      ? 'px-3 py-1.5 bg-accent-cyan/10 text-accent-cyan'
                      : 'px-2 py-1.5 hover:text-accent-cyan/80'
                  }`}
                  style={!isActive ? { color: 'var(--text-meta)' } : undefined}
                >
                  {isActive ? `${index} — ${LABELS[id]}` : index}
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
