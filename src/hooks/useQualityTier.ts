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

export function useQualityTier() {
  const setQualityTier = useAppStore((s) => s.setQualityTier)

  useEffect(() => {
    setQualityTier(heuristicTier())

    let frames = 0
    let raf = 0
    const start = performance.now()

    const tick = () => {
      frames += 1
      const elapsed = performance.now() - start
      if (elapsed < 3000) {
        raf = requestAnimationFrame(tick)
        return
      }
      const fps = (frames / elapsed) * 1000
      if (fps < 45) {
        const current = useAppStore.getState().qualityTier
        setQualityTier(TIER_STEP_DOWN[current])
      }
    }
    raf = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(raf)
  }, [setQualityTier])
}
