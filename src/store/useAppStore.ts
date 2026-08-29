import { create } from 'zustand'
import type { SectionId } from '@/animations/cyberPath'

export type QualityTier = 'high' | 'medium' | 'low'
export type ScrollDirection = 'up' | 'down'
export type InteractionState = 'idle' | 'clicked' | 'hovered'

interface ClickSignal {
  id: number
  point: [number, number, number] | null
}

interface AppState {
  isLoaded: boolean
  loadProgress: number

  currentSection: SectionId
  previousSection: SectionId
  scrollProgress: number
  sectionProgress: number
  scrollDirection: ScrollDirection

  interactionState: InteractionState
  activeProjectIndex: number
  clickSignal: ClickSignal

  qualityTier: QualityTier
  isReducedMotion: boolean
  pointer: { x: number; y: number }

  setLoadProgress: (n: number) => void
  setLoaded: (v: boolean) => void
  setScroll: (partial: {
    scrollProgress: number
    currentSection: SectionId
    sectionProgress: number
    direction: ScrollDirection
  }) => void
  setInteractionState: (s: InteractionState) => void
  setActiveProjectIndex: (i: number) => void
  triggerClick: (point: [number, number, number] | null) => void
  setQualityTier: (t: QualityTier) => void
  setReducedMotion: (v: boolean) => void
  setPointer: (x: number, y: number) => void
}

export const useAppStore = create<AppState>((set) => ({
  isLoaded: false,
  loadProgress: 0,

  currentSection: 'loading',
  previousSection: 'loading',
  scrollProgress: 0,
  sectionProgress: 0,
  scrollDirection: 'down',

  interactionState: 'idle',
  activeProjectIndex: 0,
  clickSignal: { id: 0, point: null },

  qualityTier: 'high',
  isReducedMotion: false,
  pointer: { x: 0, y: 0 },

  setLoadProgress: (n) => set({ loadProgress: n }),
  setLoaded: (v) => set({ isLoaded: v }),

  setScroll: ({ scrollProgress, currentSection, sectionProgress, direction }) =>
    set((state) => ({
      scrollProgress,
      sectionProgress,
      scrollDirection: direction,
      previousSection: currentSection !== state.currentSection ? state.currentSection : state.previousSection,
      currentSection,
    })),

  setInteractionState: (s) => set({ interactionState: s }),
  setActiveProjectIndex: (i) => set({ activeProjectIndex: i }),
  triggerClick: (point) => set((state) => ({ clickSignal: { id: state.clickSignal.id + 1, point } })),

  setQualityTier: (t) => set({ qualityTier: t }),
  setReducedMotion: (v) => set({ isReducedMotion: v }),
  setPointer: (x, y) => set({ pointer: { x, y } }),
}))
