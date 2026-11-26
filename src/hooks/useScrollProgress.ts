import { useLayoutEffect } from 'react'
import { measureTimeline, readTimeline } from '@/animations/scrollTimeline'
import { SECTION_ORDER } from '@/animations/sections'
import { useAppStore, type ScrollDirection } from '@/store/useAppStore'

export function useScrollProgress() {
  useLayoutEffect(() => {
    const elements = SECTION_ORDER.flatMap((id) => {
      const element = document.getElementById(id)
      return element ? [{ id, element }] : []
    })
    if (elements.length === 0) return

    let frame = 0
    let needsMeasurement = true
    let timeline: ReturnType<typeof measureTimeline>
    let direction: ScrollDirection = 'down'
    let directionAnchor = window.scrollY

    function update() {
      frame = 0
      const rawScroll = window.scrollY
      const layoutChanged = needsMeasurement
      if (layoutChanged) {
        const viewportHeight = document.documentElement.clientHeight
        timeline = measureTimeline(
          elements.map(({ id, element }) => {
            const top = element.getBoundingClientRect().top + rawScroll
            return { id, top, contentTop: top + (parseFloat(getComputedStyle(element).paddingTop) || 0) }
          }),
          viewportHeight,
          Math.max(0, document.documentElement.scrollHeight - viewportHeight),
          parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
        )
        needsMeasurement = false
      }

      const scroll = Math.min(timeline.maxScroll, Math.max(0, rawScroll))
      const distance = scroll - directionAnchor
      if (layoutChanged) {
        directionAnchor = scroll
      } else if (Math.abs(distance) >= 4) {
        direction = distance > 0 ? 'down' : 'up'
        directionAnchor = scroll
      }
      useAppStore.getState().setScroll({ ...readTimeline(timeline, scroll), scrollDirection: direction })
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function remeasure() {
      needsMeasurement = true
      schedule()
    }

    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    update()

    const observer = new ResizeObserver(remeasure)
    elements.forEach(({ element }) => observer.observe(element))
    window.addEventListener('resize', remeasure)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
}
