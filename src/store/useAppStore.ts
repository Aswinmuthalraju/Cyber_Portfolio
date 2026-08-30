import { create } from 'zustand'
import type { SectionId } from '@/animations/cyberPath'

export type QualityTier = 'high' | 'medium' | 'low'
export type ScrollDirection = 'up' | 'down'
export type InteractionState = 'idle' | 'hovered'

interface AppState {
  isLoaded: boolean
  loadProgress: number

  currentSection: SectionId
  scrollProgress: number
  sectionProgress: number
  scrollDirection: ScrollDirection

  interactionState: InteractionState

  qualityTier: QualityTier
  isReducedMotion: boolean

  setLoadProgress: (n: number) => void
  setLoaded: (v: boolean) => void
  setScroll: (partial: {
    scrollProgress: number
    currentSection: SectionId
    sectionProgress: number
    direction: ScrollDirection
  }) => void
  setInteractionState: (s: InteractionState) => void
  setQualityTier: (t: QualityTier) => void
  setReducedMotion: (v: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  isLoaded: false,
  loadProgress: 0,

  currentSection: 'loading',
  scrollProgress: 0,
  sectionProgress: 0,
  scrollDirection: 'down',

  interactionState: 'idle',

  qualityTier: 'high',
  isReducedMotion: false,

  setLoadProgress: (n) => set({ loadProgress: n }),
  setLoaded: (v) => set({ isLoaded: v }),

  setScroll: ({ scrollProgress, currentSection, sectionProgress, direction }) =>
    set({ scrollProgress, sectionProgress, scrollDirection: direction, currentSection }),

  setInteractionState: (s) => set({ interactionState: s }),

  setQualityTier: (t) => set({ qualityTier: t }),
  setReducedMotion: (v) => set({ isReducedMotion: v }),
}))
