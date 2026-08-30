import { lazy, Suspense } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useQualityTier } from '@/hooks/useQualityTier'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import SceneErrorBoundary from '@/components/Scene/SceneErrorBoundary'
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

// Lazy-load the heavy 3D scene (Three.js, R3F, Drei, Postprocessing) so the initial bundle
// is lightweight and never blocks the first paint of text and critical CTAs.
const SceneCanvas = lazy(() => import('@/components/Scene/SceneCanvas'))

export default function App() {
  useReducedMotion()
  useQualityTier()
  useScrollProgress()

  return (
    <>
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <SceneCanvas />
        </Suspense>
      </SceneErrorBoundary>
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
