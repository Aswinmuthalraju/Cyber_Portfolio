import { useEffect, useState } from 'react'
import { profile } from '@/data/profile'
import { useAppStore } from '@/store/useAppStore'
import ScrollIndicator from '@/components/ui/ScrollIndicator'
import Button from '@/components/ui/Button'
import SectionBadge from '@/components/ui/SectionBadge'
import OpenToWork from '@/components/ui/OpenToWork'

export default function Hero() {
  const currentSection = useAppStore((s) => s.currentSection)
  const [hasScrolled, setHasScrolled] = useState(false)

  useEffect(() => {
    if (currentSection !== 'hero') setHasScrolled(true)
  }, [currentSection])

  return (
    <section
      id="hero"
      data-section="hero"
      className="relative flex min-h-screen w-full items-center px-6 pointer-events-none md:px-16"
    >
      {/* Column is capped narrower than Cyber's on-screen position (he sits centered-right,
          tracked by the camera regardless of world anchor) so his silhouette never collides
          with the headline — verified by screenshot, not assumed. pointer-events-auto here (and
          -none on the section) lets clicks/drags on the empty canvas area around Cyber reach him
          instead of being captured by this section's full-viewport bounding box. */}
      <div className="pointer-events-auto max-w-md lg:max-w-lg">
        <div className="mb-6 flex flex-wrap items-center gap-3 opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.1s_forwards]">
          <SectionBadge index="01" label="Hello, explorer." />
          <OpenToWork className="md:hidden" />
        </div>

        <h1
          className="text-balance font-display font-bold uppercase leading-[0.94] tracking-[-0.02em] break-words opacity-0 animate-[reveal_0.9s_var(--ease-cyber)_0.3s_forwards]"
          style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)', color: 'var(--text-heading)' }}
        >
          {profile.name}
        </h1>

        <p
          className="mt-5 font-display text-lg tracking-tight opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.55s_forwards] md:text-xl"
          style={{ color: 'var(--accent-cyan)' }}
        >
          {profile.roleLine}
        </p>

        <p
          className="mt-6 text-base leading-relaxed opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.75s_forwards]"
          style={{ color: 'var(--text-body)' }}
        >
          I build interfaces that feel as considered as the systems behind them.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4 opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.95s_forwards]">
          <Button href="#about">Explore My Universe</Button>
          <Button href={profile.github} variant="secondary" target="_blank" rel="noopener noreferrer">
            GitHub
          </Button>
        </div>
      </div>

      <ScrollIndicator visible={!hasScrolled} />

      <style>{`
        @keyframes reveal {
          from { opacity: 0; transform: translateY(18px); filter: blur(6px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
      `}</style>
    </section>
  )
}
