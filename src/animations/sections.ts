/**
 * Section identity — deliberately free of any `three` import.
 *
 * This module exists to keep the critical path off three.js. `Nav` needs SECTION_ORDER to render
 * the pill nav on first paint, and it used to take it from `cyberPath.ts`, which imports
 * `* as THREE`. That single value import dragged the whole of three.js, @react-three and
 * postprocessing into the ENTRY chunk — so the browser downloaded and parsed ~1MB of WebGL
 * runtime (modulepreloaded from index.html, ahead of everything) before it could paint a word of
 * text, and the `lazy(() => import('SceneCanvas'))` split in App.tsx bought nothing at all.
 *
 * Anything that must be reachable from eagerly-rendered UI belongs here. `cyberPath.ts` re-exports
 * these so the scene-side modules keep importing from one place.
 */

export const SECTION_ORDER = [
  'hero',
  // Work comes straight after the hero: a recruiter should reach the case studies in one scroll.
  'projects',
  'about',
  'skills',
  'experience',
  'achievements',
  'contact',
] as const

export type ContentSectionId = (typeof SECTION_ORDER)[number]
export type SectionId = 'loading' | ContentSectionId

/** Nav labels, keyed by section. */
export const SECTION_LABELS: Record<ContentSectionId, string> = {
  hero: 'Home',
  projects: 'Work',
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  achievements: 'Achievements',
  contact: 'Contact',
}
