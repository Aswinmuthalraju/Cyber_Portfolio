import { useEffect } from 'react'
import { useProgress } from '@react-three/drei'
import { useAppStore } from '@/store/useAppStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useQualityTier } from '@/hooks/useQualityTier'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import SceneCanvas from '@/components/Scene/SceneCanvas'
import Nav from '@/components/ui/Nav'
import Loader from '@/components/ui/Loader'
import Cursor from '@/components/ui/Cursor'
import Hero from '@/components/sections/Hero/Hero'
import About from '@/components/sections/About/About'
import Skills from '@/components/sections/Skills/Skills'
import Projects from '@/components/sections/Projects/Projects'
import Experience from '@/components/sections/Experience/Experience'
import Achievements from '@/components/sections/Achievements/Achievements'
import Contact from '@/components/sections/Contact/Contact'

function LoadProgressBridge() {
  const { progress, active } = useProgress()
  const setLoadProgress = useAppStore((s) => s.setLoadProgress)
  const setLoaded = useAppStore((s) => s.setLoaded)

  useEffect(() => {
    setLoadProgress(progress / 100)
    if (!active && progress >= 100) setLoaded(true)
  }, [progress, active, setLoadProgress, setLoaded])

  return null
}

export default function App() {
  useReducedMotion()
  useQualityTier()
  useScrollProgress()

  return (
    <>
      <LoadProgressBridge />
      <SceneCanvas />
      <Cursor />
      <Nav />
      <Loader />
      {/* pointer-events-none here lets clicks/drags on the empty space around Cyber reach the
          canvas beneath; each section re-enables pointer-events-auto on its own content column
          so links/buttons/cards still work normally. */}
      <main className="relative z-0 pointer-events-none">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Achievements />
        <Contact />
      </main>
    </>
  )
}
