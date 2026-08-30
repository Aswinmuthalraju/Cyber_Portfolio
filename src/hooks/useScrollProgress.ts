import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { useAppStore, type ScrollDirection } from '@/store/useAppStore'
import type { SectionId } from '@/animations/cyberPath'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

let lenisInstance: Lenis | null = null

export function scrollToSection(id: SectionId) {
  const el = document.querySelector<HTMLElement>(`[data-section="${id}"]`)
  if (!el) return
  if (lenisInstance) lenisInstance.scrollTo(el, { duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/** Cumulative pixels of movement (from the last direction anchor) required before scrollDirection
 * is allowed to flip. Without hysteresis, sub-pixel jitter as Lenis settles could flip direction
 * every frame — and a direction flip re-seeds CyberController's arrival sequence, restarting the
 * section's clip choreography mid-play. */
const DIRECTION_FLIP_MIN_DELTA_PX = 4

export function useScrollProgress() {
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const directionAnchorRef = useRef(0)
  const directionRef = useRef<ScrollDirection>('down')

  useEffect(() => {
    const setScroll = useAppStore.getState().setScroll

    const evaluate = (scroll: number) => {
      const doc = document.documentElement
      const maxScroll = doc.scrollHeight - window.innerHeight
      const globalProgress = maxScroll > 0 ? clamp(scroll / maxScroll, 0, 1) : 0
      // Anchor-based hysteresis: direction only flips once scroll has moved at least the
      // threshold away from where it last changed course, then the anchor follows along.
      const anchorDelta = scroll - directionAnchorRef.current
      if (Math.abs(anchorDelta) >= DIRECTION_FLIP_MIN_DELTA_PX) {
        directionRef.current = anchorDelta > 0 ? 'down' : 'up'
        directionAnchorRef.current = scroll
      }
      const direction = directionRef.current

      const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'))
      if (sections.length === 0) return
      const viewportCenter = scroll + window.innerHeight / 2
      let current = sections[0]
      for (const el of sections) {
        if (el.offsetTop <= viewportCenter) current = el
      }
      const id = current.dataset.section as SectionId
      const sectionProgress = clamp((scroll - current.offsetTop) / current.offsetHeight, 0, 1)
      setScroll({ scrollProgress: globalProgress, currentSection: id, sectionProgress, direction })
    }

    if (isReducedMotion) {
      const onNativeScroll = () => evaluate(window.scrollY)
      window.addEventListener('scroll', onNativeScroll, { passive: true })
      evaluate(window.scrollY)
      return () => window.removeEventListener('scroll', onNativeScroll)
    }

    const lenis = new Lenis({ lerp: 0.075, duration: 1.2, smoothWheel: true })
    lenisInstance = lenis

    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    lenis.on('scroll', ({ scroll }: { scroll: number }) => evaluate(scroll))
    evaluate(0)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisInstance = null
    }
  }, [isReducedMotion])
}
