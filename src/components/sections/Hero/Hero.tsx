import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { useAppStore } from '@/store/useAppStore'
import ScrollIndicator from '@/components/ui/ScrollIndicator'
import Button from '@/components/ui/Button'
import SectionBadge from '@/components/ui/SectionBadge'
import OpenToWork from '@/components/ui/OpenToWork'
import Typewriter from '@/components/ui/Typewriter'

/** Bottom stat strip — every value traces to the data layer (projects count, OSSOME HACKS
 * result, education), no invented numbers. */
const STATS = [
  { value: String(projects.length).padStart(2, '0'), caption: 'Projects' },
  { value: '1st', caption: 'OSSOME HACKS 3.0' },
  { value: 'B.Tech CSE', caption: 'SRM IST, Chennai' },
]

export default function Hero() {
  const currentSection = useAppStore((s) => s.currentSection)
  const isHero = currentSection === 'hero' || currentSection === 'loading'

  return (
    <section
      id="hero"
      data-section="hero"
      // pt-[30vh] + items-start below `wide:`: on a narrow or portrait screen the copy runs full
      // width, so Cyber has nowhere to stand beside it and CameraRig frames him in the top third
      // instead (see LOOK_Y_BIAS_MOBILE). This reserves that band so the two never share pixels.
      className="relative flex min-h-screen w-full items-start px-6 pt-[30vh] pointer-events-none md:px-10 wide:items-center wide:pt-0"
    >
      {/* 12-col split: text lives in the left ~7 columns; the right columns stay empty as
          Cyber's stage (SECTION_FRAMING.hero = 'right'). pointer-events-auto only on the text
          cell so clicks/drags on the empty area still reach Cyber on the canvas beneath. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-12">
        <div className="pointer-events-auto lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3 opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.1s_forwards]">
            <OpenToWork />
            <SectionBadge index="01" label="Hello, explorer." />
          </div>

          <h1
            className="mt-6 text-balance font-display font-bold uppercase leading-[0.94] tracking-[-0.02em] break-words opacity-0 animate-[reveal_0.9s_var(--ease-cyber)_0.3s_forwards]"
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

          <Typewriter
            lines={[profile.roleLine, profile.secondaryIdentity]}
            className="mt-5 min-h-[1.75rem] font-display text-lg tracking-tight opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.55s_forwards] md:text-xl"
            style={{ color: 'var(--accent-cyan)' }}
          />

          <p
            className="mt-6 max-w-md text-base leading-relaxed opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.75s_forwards]"
            style={{ color: 'var(--text-body)' }}
          >
            I build interfaces that feel as considered as the systems behind them.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4 opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.95s_forwards]">
            <Button href="#about">Explore My Universe</Button>
            <Button href={profile.github} variant="secondary" target="_blank" rel="noopener noreferrer">
              GitHub
            </Button>
            <Button href="#contact" variant="ghost">
              Contact →
            </Button>
          </div>

          <dl className="mt-14 flex max-w-md items-stretch gap-6 opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_1.15s_forwards] sm:gap-10">
            {STATS.map((stat, i) => (
              <div key={stat.caption} className={`flex items-center gap-6 sm:gap-10 ${i > 0 ? '' : ''}`}>
                {i > 0 && <span className="h-10 w-px self-center bg-white/10" aria-hidden="true" />}
                <div>
                  <dd className="font-display text-xl font-bold" style={{ color: 'var(--text-heading)' }}>
                    {stat.value}
                  </dd>
                  <dt className="mt-1 text-[11px] tracking-[0.15em] uppercase" style={{ color: 'var(--text-meta)' }}>
                    {stat.caption}
                  </dt>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ScrollIndicator visible={isHero} />

      <style>{`
        @keyframes reveal {
          from { opacity: 0; transform: translateY(18px); filter: blur(6px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
      `}</style>
    </section>
  )
}
