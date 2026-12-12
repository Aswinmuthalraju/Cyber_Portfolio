import { lazy, Suspense, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useScrollProgress } from '@/hooks/useScrollProgress'
import { prefersLightweight, useDeferredScene } from '@/hooks/useDeferredScene'
import { useAppStore } from '@/store/useAppStore'
import { SECTION_ORDER, type ContentSectionId } from '@/animations/sections'
import SceneErrorBoundary from '@/components/Scene/SceneErrorBoundary'
import Nav from '@/components/ui/Nav'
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

const SECTION_COMPONENTS = {
  hero: Hero,
  projects: Projects,
  about: About,
  skills: Skills,
  experience: Experience,
  achievements: Achievements,
  contact: Contact,
} satisfies Record<ContentSectionId, () => React.JSX.Element>

export default function App() {
  useReducedMotion()
  useScrollProgress()
  const reducedMotion = useAppStore((state) => state.isReducedMotion)
  const [lightweight] = useState(() => prefersLightweight())
  // The scene mounts only after load + idle, and never under reduced motion or Save-Data.
  // sceneAllowed is decided up front so the layout (Cyber's stage band) never jumps when the
  // scene arrives a moment later.
  const sceneAllowed = !reducedMotion && !lightweight
  const showScene = useDeferredScene(sceneAllowed)

  return (
    <>
      <div className="procedural-backdrop" aria-hidden="true" />
      <a href="#content" className="skip-link">Skip to content</a>
      {showScene && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <SceneCanvas />
          </Suspense>
        </SceneErrorBoundary>
      )}
      <Nav />
      <Cursor />
      <main id="content" tabIndex={-1} data-scene={sceneAllowed} className="relative z-0 pointer-events-none">
        {SECTION_ORDER.map((id) => {
          const Section = SECTION_COMPONENTS[id]
          return <Section key={id} />
        })}
      </main>
    </>
  )
}
