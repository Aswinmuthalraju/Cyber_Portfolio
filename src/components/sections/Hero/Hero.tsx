import { profile } from '@/data/profile'
import { caseStudies } from '@/data/projects'
import { useAppStore } from '@/store/useAppStore'
import ScrollIndicator from '@/components/ui/ScrollIndicator'
import Button from '@/components/ui/Button'
import SectionBadge from '@/components/ui/SectionBadge'
import OpenToWork from '@/components/ui/OpenToWork'

/** Featured work strip: each card's proof line is the case study's first verified result. */
const FEATURED = caseStudies.map((p) => {
  const first = p.caseStudy.results.find((r) => !('todo' in r))
  return {
    id: p.id,
    title: p.title,
    tagline: p.tagline,
    proof: first && 'value' in first ? `${first.value} · ${first.label}` : undefined,
    accent: `var(${p.hue})`,
  }
})

/** One short, staggered entrance: the whole first screen is readable inside ~0.8 s.
 * Classes are spelled out (hero-in-0 … hero-in-5) so they exist as literal CSS. */
const reveal = (step: 0 | 1 | 2 | 3 | 4 | 5) => `hero-in hero-in-${step}`

export default function Hero() {
  const currentSection = useAppStore((s) => s.currentSection)
  const sceneReady = useAppStore((s) => s.isLoaded)
  const isHero = currentSection === 'hero'

  return (
    <section
      id="hero"
      data-section="hero"
      tabIndex={-1}
      // pt-[30vh] + items-start below `wide:`: on a narrow or portrait screen the copy runs full
      // width, so Cyber has nowhere to stand beside it and CameraRig frames him in the top third
      // instead (see LOOK_Y_BIAS_MOBILE). This reserves that band so the two never share pixels.
      className="relative flex min-h-svh w-full items-start px-6 pt-[30svh] pb-16 pointer-events-none md:px-10 wide:items-center wide:py-20"
    >
      {/* 12-col split: text lives in the left ~7 columns; the right columns stay empty as
          Cyber's stage (SECTION_FRAMING.hero = 'right'). pointer-events-auto only on the text
          cell so clicks/drags on the empty area still reach Cyber on the canvas beneath. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 wide:grid-cols-12">
        <div className="pointer-events-auto wide:col-span-7">
          <div className={`flex flex-wrap items-center gap-3 ${reveal(0)}`}>
            <OpenToWork />
            <SectionBadge index="01" label="B.Tech CSE · SRM IST · 2028" />
          </div>

          <h1
            className={`mt-6 text-balance font-display font-bold uppercase leading-[0.94] tracking-[-0.02em] break-words ${reveal(1)}`}
            style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)' }}
          >
            <span
              className="text-gradient-fill"
              style={{
                background: 'linear-gradient(100deg, #ffffff 0%, #ffffff 42%, var(--accent-cyan) 78%, var(--accent-blue) 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {profile.name}
            </span>
          </h1>

          <p
            className={`mt-5 font-display text-lg tracking-tight md:text-xl ${reveal(2)}`}
            style={{ color: 'var(--accent-cyan)' }}
          >
            {profile.roleLine} <span style={{ color: 'var(--text-meta)' }}>·</span> {profile.secondaryIdentity}
          </p>

          <p
            className={`mt-4 max-w-xl text-base leading-relaxed md:text-[17px] ${reveal(3)}`}
            style={{ color: 'var(--text-body)' }}
          >
            I build interfaces that feel as considered as the systems behind them: an AI floor-plan
            copilot with my team, and an agent safety layer that won OSSOME HACKS 3.0.
          </p>

          <div className={`mt-8 flex flex-wrap items-center gap-3 ${reveal(4)}`}>
            <Button href="#work">View case studies</Button>
            <Button href={`mailto:${profile.email}`} variant="secondary">
              Email me
            </Button>
            <Button href={profile.github} variant="ghost" target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </Button>
          </div>

          <ul className={`mt-8 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2 ${reveal(5)}`} aria-label="Featured work">
            {FEATURED.map((f) => (
              <li key={f.id}>
                <a
                  href={`#${f.id}`}
                  className="hero-feature glass-panel glass-panel-hover flex h-full min-h-11 flex-col gap-1 px-4 py-3"
                  style={{ '--cs-accent': f.accent } as React.CSSProperties}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-bold" style={{ color: 'var(--text-heading)' }}>
                      {f.title}
                    </span>
                    <span aria-hidden="true" style={{ color: f.accent }}>→</span>
                  </span>
                  <span className="text-[13px] leading-snug" style={{ color: 'var(--text-meta)' }}>
                    {f.tagline}
                  </span>
                  {f.proof && (
                    <span className="mt-1 font-display text-[11px] tracking-[0.12em] uppercase" style={{ color: f.accent }}>
                      {f.proof}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-2 min-h-11">
            {sceneReady && (
              <Button variant="ghost" className="min-h-11" onClick={() => useAppStore.getState().requestReaction()}>
                Interact with Cyber
              </Button>
            )}
          </div>
        </div>
      </div>

      <ScrollIndicator visible={isHero} />

      <style>{`
        .hero-in { animation: reveal 0.5s var(--ease-cyber) both; }
        .hero-in-1 { animation-delay: 0.05s; }
        .hero-in-2 { animation-delay: 0.1s; }
        .hero-in-3 { animation-delay: 0.15s; }
        .hero-in-4 { animation-delay: 0.2s; }
        .hero-in-5 { animation-delay: 0.28s; }
        @keyframes reveal {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  )
}
