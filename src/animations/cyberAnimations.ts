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
  'WALK',
  'POWER_POSE',
  'BOW',
  'GOODBYE_WAVE',
  'CLICK_REACT',
  'Cyber_Experience_Float',
  'Cyber_Achievement_Flex',
] as const

export type CyberClip = (typeof CYBER_CLIPS)[number]

/** What plays after a finished one-shot clip is decided by CyberController's sequence queue
 * falling back to the section's idleClip (SECTION_CYBER_CONFIG) — not configured here. */
interface ClipConfig {
  loop: boolean
  fadeDuration: number
  /** Number of times to play before finishing (defaults to 1 for non-loop, Infinity for loop). */
  repetitions?: number
  /**
   * Playback rate multiplier, applied via `setEffectiveTimeScale` in CyberController's
   * crossfadeTo. Below 1 = slower. Defaults to 1.
   *
   * Safe for one-shot clips: they leave the arrival queue on the mixer's 'finished' event, so a
   * slower clip simply holds the queue longer. Do NOT slow a clip that sits at the head of an
   * arrival sequence as a LOOPING clip (TRAVEL) — those are advanced past by
   * LOOP_CLIP_ADVANCE_PROGRESS / LOOP_CLIP_ADVANCE_MS instead, which are wall-clock and
   * scroll-based and know nothing about playback rate.
   */
  timeScale?: number
}

export const CLIP_CONFIG: Record<CyberClip, ClipConfig> = {
  IDLE_FLOAT: { loop: true, fadeDuration: 0.45 },
  // Greeting and bow both deliberately under-cranked — at 1.0 they snapped past before reading
  // as a gesture. Longer fades to match, so the ease in and out doesn't look abrupt against the
  // slower body motion.
  WAVE: { loop: false, fadeDuration: 0.5, timeScale: 0.6 },
  FLIP: { loop: false, fadeDuration: 0.3 },
  TRAVEL: { loop: true, fadeDuration: 0.35 },
  LAND: { loop: false, fadeDuration: 0.3 },
  POINT: { loop: false, fadeDuration: 0.35 },
  SIT: { loop: false, fadeDuration: 0.3 },
  SIT_IDLE: { loop: true, fadeDuration: 0.4 },
  SLIDE: { loop: true, fadeDuration: 0.3 },
  SLIDE_RECOVER: { loop: false, fadeDuration: 0.25 },
  WALK: { loop: true, fadeDuration: 0.35 },
  POWER_POSE: { loop: true, fadeDuration: 0.35 },
  BOW: { loop: false, fadeDuration: 0.5, timeScale: 0.55 },
  GOODBYE_WAVE: { loop: false, fadeDuration: 0.35 },
  CLICK_REACT: { loop: false, fadeDuration: 0.15 },
  Cyber_Experience_Float: { loop: true, fadeDuration: 0.45 },
  Cyber_Achievement_Flex: { loop: false, fadeDuration: 0.35, repetitions: 2 },
}

export const DEFAULT_FADE_DURATION = 0.35
export const TRAVEL_MAX_SPEED = 0.35
export const CLICK_REACT_DEBOUNCE_MS = 1000
