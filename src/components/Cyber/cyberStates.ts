import type { ContentSectionId } from '@/animations/cyberPath'
import type { CyberClip } from '@/animations/cyberAnimations'

export interface SectionCyberConfig {
  /** Clip Cyber settles into once resting in this section (may itself be a held "once" clip, e.g. POINT/POWER_POSE). */
  idleClip: CyberClip
  /** Scripted clips played in order the first time this section is entered while scrolling down. */
  forwardArrival: CyberClip[]
  /** Scripted clips played when entering this section while scrolling up — never a directional flourish like FLIP or LAND. */
  reverseArrival: CyberClip[]
  /** Clip used while merely transiting through the spline toward/away from this section. */
  transitClip: CyberClip
  /** True for sections where the idle clip's playback is itself scroll-bound rather than a static loop (e.g. the Experience slide rail). */
  scrollBoundIdle?: boolean
  /** Optional Y-axis yaw rotation offset (in radians) when settled in this section (positive = turn toward screen right). */
  settledYawOffset?: number
}

export const SECTION_CYBER_CONFIG: Record<ContentSectionId, SectionCyberConfig> = {
  hero: {
    idleClip: 'IDLE_FLOAT',
    forwardArrival: ['WAVE'],
    reverseArrival: ['WAVE'],
    transitClip: 'TRAVEL',
  },
  about: {
    idleClip: 'POINT',
    forwardArrival: ['TRAVEL', 'LAND', 'POINT'],
    reverseArrival: ['TRAVEL', 'POINT'],
    transitClip: 'TRAVEL',
    settledYawOffset: 0.8,
  },
  skills: {
    idleClip: 'SIT_IDLE',
    forwardArrival: ['TRAVEL', 'SIT'],
    reverseArrival: ['TRAVEL', 'SIT'],
    transitClip: 'TRAVEL',
  },
  projects: {
    idleClip: 'WALK',
    forwardArrival: ['WALK'],
    reverseArrival: ['WALK'],
    transitClip: 'WALK',
  },
  experience: {
    idleClip: 'Cyber_Experience_Float',
    forwardArrival: ['TRAVEL'],
    reverseArrival: ['TRAVEL'],
    transitClip: 'TRAVEL',
  },
  achievements: {
    idleClip: 'IDLE_FLOAT',
    forwardArrival: ['TRAVEL', 'Cyber_Achievement_Flex'],
    reverseArrival: ['TRAVEL', 'Cyber_Achievement_Flex'],
    transitClip: 'TRAVEL',
  },
  contact: {
    idleClip: 'IDLE_FLOAT',
    forwardArrival: ['BOW'],
    reverseArrival: ['GOODBYE_WAVE'],
    transitClip: 'TRAVEL',
  },
}

/** Sections whose forward arrival flourish should never be re-played once already seen this session. */
export const ONE_SHOT_ENTRANCE: Partial<Record<ContentSectionId, boolean>> = {
  about: true,
}
