import { useEffect, useState } from 'react'
import { profile } from '@/data/profile'
import { useAppStore } from '@/store/useAppStore'
import ScrollIndicator from '@/components/ui/ScrollIndicator'
import Button from '@/components/ui/Button'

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
      className="relative flex min-h-screen w-full items-center px-6 md:px-16"
    >
      <div className="max-w-3xl">
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.1s_forwards]"
          style={{ color: 'var(--text-meta)' }}
        >
          Hello, explorer.
        </p>

        <h1
          className="font-display font-bold uppercase leading-[0.92] tracking-[-0.03em] opacity-0 animate-[reveal_0.9s_var(--ease-cyber)_0.3s_forwards]"
          style={{ fontSize: 'clamp(3rem, 9vw, 8rem)', color: 'var(--text-heading)' }}
        >
          {profile.name}
        </h1>

        <p
          className="mt-4 font-display text-lg tracking-tight opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.55s_forwards] md:text-2xl"
          style={{ color: 'var(--accent-cyan)' }}
        >
          {profile.roleLine}
        </p>

        <p
          className="mt-6 max-w-lg text-base leading-relaxed opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.75s_forwards]"
          style={{ color: 'var(--text-body)' }}
        >
          I build interfaces that feel as considered as the systems behind them.
        </p>

        <div className="mt-10 opacity-0 animate-[reveal_0.8s_var(--ease-cyber)_0.95s_forwards]">
          <Button href="#about">Explore My Universe</Button>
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
