import { create } from 'zustand'
import type { ContentSectionId } from '@/animations/sections'

export type QualityTier = 'high' | 'medium' | 'low'
export type ScrollDirection = 'up' | 'down'
export type InteractionState = 'idle' | 'hovered'

interface AppState {
  isLoaded: boolean
  currentSection: ContentSectionId
  scrollProgress: number
  sectionProgress: number
  pathProgress: number
  scrollDirection: ScrollDirection

  interactionState: InteractionState
  reactionRequest: number

  isReducedMotion: boolean

  setLoaded: (v: boolean) => void
  setScroll: (partial: {
    scrollProgress: number
    currentSection: ContentSectionId
    sectionProgress: number
    pathProgress: number
    scrollDirection: ScrollDirection
  }) => void
  setInteractionState: (s: InteractionState) => void
  requestReaction: () => void
  setReducedMotion: (v: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  isLoaded: false,
  currentSection: 'hero',
  scrollProgress: 0,
  sectionProgress: 0,
  pathProgress: 0,
  scrollDirection: 'down',

  interactionState: 'idle',
  reactionRequest: 0,

  isReducedMotion: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,

  setLoaded: (v) => set({ isLoaded: v }),

  setScroll: (scroll) => set(scroll),

  setInteractionState: (s) => set({ interactionState: s }),
  requestReaction: () => set((state) => ({ reactionRequest: state.reactionRequest + 1 })),

  setReducedMotion: (v) => set({ isReducedMotion: v }),
}))
