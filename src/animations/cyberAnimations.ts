export const CYBER_CLIPS = [
  'IDLE_FLOAT',
  'WAVE',
  'FLIP',
  'TRAVEL',
  'LAND',
  'POINT',
  'SIT',
  'SIT_IDLE',
  'SLIDE',
  'SLIDE_RECOVER',
  'POWER_POSE',
  'BOW',
  'GOODBYE_WAVE',
  'CLICK_REACT',
] as const

export type CyberClip = (typeof CYBER_CLIPS)[number]

interface ClipConfig {
  loop: boolean
  fadeDuration: number
  /** For a "once" clip, the clip to cross-fade into automatically when it finishes (undefined = hold last frame). */
  settleTo?: CyberClip
}

export const CLIP_CONFIG: Record<CyberClip, ClipConfig> = {
  IDLE_FLOAT: { loop: true, fadeDuration: 0.45 },
  WAVE: { loop: false, fadeDuration: 0.35, settleTo: 'IDLE_FLOAT' },
  FLIP: { loop: false, fadeDuration: 0.3 },
  TRAVEL: { loop: true, fadeDuration: 0.35 },
  LAND: { loop: false, fadeDuration: 0.3 },
  POINT: { loop: false, fadeDuration: 0.35 },
  SIT: { loop: false, fadeDuration: 0.3, settleTo: 'SIT_IDLE' },
  SIT_IDLE: { loop: true, fadeDuration: 0.4 },
  SLIDE: { loop: true, fadeDuration: 0.3 },
  SLIDE_RECOVER: { loop: false, fadeDuration: 0.25, settleTo: 'SLIDE' },
  POWER_POSE: { loop: false, fadeDuration: 0.35 },
  BOW: { loop: false, fadeDuration: 0.35 },
  GOODBYE_WAVE: { loop: false, fadeDuration: 0.35, settleTo: 'IDLE_FLOAT' },
  CLICK_REACT: { loop: false, fadeDuration: 0.15 },
}

export const DEFAULT_FADE_DURATION = 0.35
export const TRAVEL_MAX_SPEED = 0.35
export const CLICK_REACT_DEBOUNCE_MS = 1000
