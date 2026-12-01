import { lazy, Suspense, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useScrollProgress } from '@/hooks/useScrollProgress'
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
  const [sceneEnabled, setSceneEnabled] = useState(true)
  const showScene = sceneEnabled && !reducedMotion

  return (
    <>
      <div className="galaxy-backdrop" aria-hidden="true" />
      <a href="#content" className="skip-link">Skip to content</a>
      {showScene && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <SceneCanvas />
          </Suspense>
        </SceneErrorBoundary>
      )}
      <Nav showScene={showScene} canToggleScene={!reducedMotion} onToggleScene={() => setSceneEnabled(!sceneEnabled)} />
      <Cursor />
      <main id="content" tabIndex={-1} data-scene={!reducedMotion} className="relative z-0 pointer-events-none">
        {SECTION_ORDER.map((id) => {
          const Section = SECTION_COMPONENTS[id]
          return <Section key={id} />
        })}
      </main>
      <footer className="sky-credit">
        Milky Way photo by <a href="https://www.eso.org/public/images/eso0932a/">ESO/S. Brunier</a>
        {' · '}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </footer>
    </>
  )
}
