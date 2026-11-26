import { useEffect, useState } from 'react'
import { useAppStore, type QualityTier } from '@/store/useAppStore'

let detectedTier: QualityTier | null | undefined

export function detectQualityTier(): QualityTier | null {
  if (detectedTier !== undefined) return detectedTier

  let gl: WebGL2RenderingContext | null = null
  try {
    gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return (detectedTier = null)
    const extension = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = extension ? String(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)) : ''
    const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number }
    const memory = navigatorWithMemory.deviceMemory ?? 8
    const cores = navigator.hardwareConcurrency || 4

    if (/swiftshader|software|llvmpipe|microsoft basic/i.test(renderer) || memory <= 4) {
      return (detectedTier = 'low')
    }
    const mobile = matchMedia('(pointer: coarse)').matches
    return (detectedTier = !mobile && cores >= 8 && memory >= 8 ? 'high' : 'medium')
  } catch {
    return (detectedTier = null)
  } finally {
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

export function useQualityTier(initialTier: QualityTier) {
  const [tier, setTier] = useState(initialTier)
  const ready = useAppStore((state) => state.isLoaded)

  useEffect(() => {
    if (!ready || tier !== 'high') return
    let frame = 0
    let start = 0
    let frames = 0
    let slowWindows = 0

    function sample(time: number) {
      if (!start || document.hidden) {
        start = time
        frames = 0
        slowWindows = 0
      } else {
        frames += 1
      }
      if (time - start >= 2000) {
        slowWindows = (frames * 1000) / (time - start) < 42 ? slowWindows + 1 : 0
        start = time
        frames = 0
      }
      if (slowWindows >= 2) setTier('medium')
      else frame = requestAnimationFrame(sample)
    }

    function reset() {
      start = 0
    }

    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(sample)
    }, 1500)
    document.addEventListener('visibilitychange', reset)
    return () => {
      document.removeEventListener('visibilitychange', reset)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [ready, tier])

  return tier
}
