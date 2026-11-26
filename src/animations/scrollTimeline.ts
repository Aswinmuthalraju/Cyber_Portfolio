import type { ContentSectionId } from './sections'

interface SectionPosition {
  id: ContentSectionId
  top: number
  contentTop?: number
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

export function measureTimeline(sections: SectionPosition[], viewportHeight: number, maxScroll: number, headerHeight = 0) {
  return {
    sections,
    viewportHeight,
    maxScroll,
    starts: sections.map(({ top, contentTop = top }, index) => {
      if (index === 0) return 0
      // On stacked layouts the stage is part of the section's padding. Wait for its content
      // to enter view, while keeping native fragment targets inside the active section.
      const start = Math.min(top - headerHeight, Math.max(top - viewportHeight * 0.38, contentTop - viewportHeight * 0.62))
      return Math.min(maxScroll, Math.max(0, start))
    }),
  }
}

export function readTimeline(timeline: ReturnType<typeof measureTimeline>, scroll: number) {
  const { sections, starts, viewportHeight, maxScroll } = timeline
  let index = 0
  while (index + 1 < starts.length && starts[index + 1] <= scroll) index += 1
  const start = starts[index]
  const hasNext = index < sections.length - 1
  const end = hasNext ? starts[index + 1] : maxScroll
  const span = end - start
  const travelDistance = Math.min(viewportHeight * 0.65, span * 0.55)
  const travel = hasNext && travelDistance > 0 ? clamp01((scroll - end + travelDistance) / travelDistance) : 0
  const easedTravel = travel * travel * (3 - 2 * travel)

  return {
    currentSection: sections[index].id,
    scrollProgress: maxScroll > 0 ? clamp01(scroll / maxScroll) : 0,
    sectionProgress: span > 0 ? clamp01((scroll - start) / span) : 1,
    pathProgress: (index + easedTravel) / Math.max(1, sections.length - 1),
  }
}
