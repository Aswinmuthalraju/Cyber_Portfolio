import { profile } from '@/data/profile'
import { useAppStore } from '@/store/useAppStore'
import Button from '@/components/ui/Button'
import OpenToWork from '@/components/ui/OpenToWork'

export default function Hero() {
  const sceneReady = useAppStore((state) => state.isLoaded)

  return (
    <section id="hero" tabIndex={-1} className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <OpenToWork />
          <h1>{profile.name.split(' ')[0]}<br />{profile.name.split(' ').slice(1).join(' ')}<span aria-hidden="true">.</span></h1>
          <p className="hero-role">{profile.roleLine}</p>
          <p className="hero-description">
            I build interactive web experiences and work across the stack, from the interface to local AI systems.
          </p>
          <div className="hero-actions">
            <Button href="#projects">View projects <span aria-hidden="true">↘</span></Button>
            <Button href={profile.github} variant="secondary" target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </Button>
          </div>
        </div>
        <div className="hero-stage">
          <div className="hero-orbit" aria-hidden="true"><span /></div>
          {sceneReady && (
            <button type="button" className="cyber-reaction" onClick={() => useAppStore.getState().requestReaction()}>
              Interact with Cyber <span aria-hidden="true">✦</span>
            </button>
          )}
        </div>
        <p className="hero-location">{profile.location}</p>
      </div>
    </section>
  )
}
