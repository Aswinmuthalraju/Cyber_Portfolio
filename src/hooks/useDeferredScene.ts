import { useEffect, useState } from 'react'

type NetworkInfo = { saveData?: boolean; effectiveType?: string }

/** True when the visitor asked to save data or is on a very slow link: keep the CSS backdrop only. */
export function prefersLightweight(
  connection: NetworkInfo | undefined = typeof navigator === 'undefined'
    ? undefined
    : (navigator as Navigator & { connection?: NetworkInfo }).connection,
): boolean {
  if (!connection) return false
  return Boolean(connection.saveData) || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g'
}

/**
 * Holds the 3D scene back until the page has loaded and the main thread is idle, so text, fonts
 * and the first paint never compete with ~1 MB of WebGL code and the Cyber model. Never resolves
 * on Save-Data or 2G connections.
 */
export function useDeferredScene(enabled: boolean): boolean {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!enabled) return
    if (prefersLightweight()) return

    let idleId: number | undefined
    let timer: number | undefined
    const start = () => {
      // Safari before 18 has no requestIdleCallback.
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => setReady(true), { timeout: 1500 })
      } else {
        timer = globalThis.setTimeout(() => setReady(true), 200) as unknown as number
      }
    }

    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })

    return () => {
      window.removeEventListener('load', start)
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
      if (timer !== undefined) globalThis.clearTimeout(timer)
    }
  }, [enabled])

  return enabled && ready
}
