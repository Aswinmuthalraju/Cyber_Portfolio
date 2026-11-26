import type { ContentSectionId } from './sections'

interface SectionPosition {
  id: ContentSectionId
  top: number
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

export function measureTimeline(sections: SectionPosition[], viewportHeight: number, maxScroll: number) {
  return {
    sections,
    viewportHeight,
    maxScroll,
    starts: sections.map(({ top }, index) =>
      index === 0 ? 0 : Math.min(maxScroll, Math.max(0, top - viewportHeight * 0.38)),
    ),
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
