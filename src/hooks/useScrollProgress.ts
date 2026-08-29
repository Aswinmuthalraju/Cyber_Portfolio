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

export function useScrollProgress() {
  const isReducedMotion = useAppStore((s) => s.isReducedMotion)
  const lastScrollRef = useRef(0)

  useEffect(() => {
    const setScroll = useAppStore.getState().setScroll

    const evaluate = (scroll: number) => {
      const doc = document.documentElement
      const maxScroll = doc.scrollHeight - window.innerHeight
      const globalProgress = maxScroll > 0 ? clamp(scroll / maxScroll, 0, 1) : 0
      const direction: ScrollDirection = scroll >= lastScrollRef.current ? 'down' : 'up'
      lastScrollRef.current = scroll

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
