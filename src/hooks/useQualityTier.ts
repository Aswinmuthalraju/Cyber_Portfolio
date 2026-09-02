import { useEffect } from 'react'
import { useAppStore, type QualityTier } from '@/store/useAppStore'

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number
}

function detectGpuTier(): 'high' | 'medium' | 'low' {
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return 'low'
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = ext ? (gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) as string) : ''
    const lower = renderer.toLowerCase()
    if (/(swiftshader|software|llvmpipe|microsoft basic)/.test(lower)) return 'low'
    if (/(apple m|nvidia|radeon rx|adreno 6|adreno 7|mali-g7)/.test(lower)) return 'high'
    return 'medium'
  } catch (err) {
    console.warn('[useQualityTier] GPU tier detection failed, defaulting to medium tier:', err)
    return 'medium'
  }
}

function heuristicTier(): QualityTier {
  const nav = navigator as NavigatorWithMemory
  const memory = nav.deviceMemory ?? 8
  const cores = navigator.hardwareConcurrency ?? 4
  const gpu = detectGpuTier()
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

  let score = 0
  score += memory >= 8 ? 2 : memory >= 4 ? 1 : 0
  score += cores >= 8 ? 2 : cores >= 4 ? 1 : 0
  score += gpu === 'high' ? 2 : gpu === 'medium' ? 1 : 0
  if (isMobile) score -= 1

  if (score >= 5) return 'high'
  if (score >= 2) return 'medium'
  return 'low'
}

const TIER_STEP_DOWN: Record<QualityTier, QualityTier> = { high: 'medium', medium: 'low', low: 'low' }

/** Frames per second below which the current tier is judged too expensive for this machine. */
const FPS_FLOOR = 45
/** Length of one measurement window. Long enough that a single stutter (a GC pause, a shader
 * compile, the OS scheduling something else) can't sink the average on its own. */
const SAMPLE_MS = 2000
/** Grace period after the scene reports loaded, before the first window opens. The first frames
 * after load are the most expensive the page ever renders — every material still has to compile
 * and upload — and they are not representative of steady state. */
const SETTLE_MS = 1200
/** How many windows may fail before stepping down, and the ceiling on total step-downs. */
const FAILING_WINDOWS_TO_STEP = 2
const MAX_STEP_DOWNS = 2

/**
 * Picks a starting tier from device hints, then watches real frame rate and steps down if the
 * machine can't hold it.
 *
 * The measurement used to be a single window over the first 3000ms after mount — which is
 * exactly the window in which the Draco-compressed character GLB is being fetched and decoded,
 * every shader in the scene is compiling, and textures are uploading. A capable machine
 * routinely measured well under 45fps there and was demoted to `medium` for the rest of the
 * session on the strength of its own loading screen, permanently losing the high-tier nebula,
 * starfield density and post-processing. Now: wait for loaded, let it settle, then judge steady
 * state over repeated windows and require two consecutive failures before acting.
 */
export function useQualityTier() {
  const setQualityTier = useAppStore((s) => s.setQualityTier)

  useEffect(() => {
    setQualityTier(heuristicTier())

    let raf = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let cancelled = false
    let stepDowns = 0
    let failures = 0

    const measureWindow = () => {
      let frames = 0
      const start = performance.now()
      const tick = () => {
        if (cancelled) return
        const elapsed = performance.now() - start
        if (elapsed < SAMPLE_MS) {
          frames += 1
          raf = requestAnimationFrame(tick)
          return
        }
        const fps = (frames / elapsed) * 1000

        if (fps < FPS_FLOOR) {
          failures += 1
          if (failures >= FAILING_WINDOWS_TO_STEP) {
            const current = useAppStore.getState().qualityTier
            const next = TIER_STEP_DOWN[current]
            failures = 0
            if (next !== current) {
              setQualityTier(next)
              stepDowns += 1
            }
          }
        } else {
          // Only consecutive failures count. One bad window in isolation is a hiccup, not a
          // machine that can't keep up.
          failures = 0
        }

        // Deliberately one-way: a tier is never restored. Stepping back up on a good window
        // would oscillate on any machine sitting near the threshold, and remounting the scene's
        // materials to change tier is itself a visible stutter — the exact thing this is
        // supposed to prevent.
        if (stepDowns < MAX_STEP_DOWNS && useAppStore.getState().qualityTier !== 'low') {
          // Re-measure after a gap so this isn't sampling continuously for the whole session.
          timer = setTimeout(measureWindow, SAMPLE_MS)
        }
      }
      raf = requestAnimationFrame(tick)
    }

    const waitForLoad = () => {
      if (cancelled) return
      if (useAppStore.getState().isLoaded) {
        timer = setTimeout(measureWindow, SETTLE_MS)
        return
      }
      timer = setTimeout(waitForLoad, 250)
    }
    waitForLoad()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [setQualityTier])
}
