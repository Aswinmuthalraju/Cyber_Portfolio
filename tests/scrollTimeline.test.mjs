import assert from 'node:assert/strict'
import { test } from 'node:test'
import { measureTimeline, readTimeline } from '../src/animations/scrollTimeline.ts'

const sections = [
  { id: 'hero', top: 0 },
  { id: 'projects', top: 1000 },
  { id: 'contact', top: 2600 },
]

test('Cyber holds its anchor while the active section is being read', () => {
  const timeline = measureTimeline(sections, 800, 2600)
  const state = readTimeline(timeline, 1300)
  assert.equal(state.currentSection, 'projects')
  assert.equal(state.pathProgress, 0.5)
  assert.ok(state.sectionProgress > 0)
})

test('the path arrives continuously at the next anchor', () => {
  const timeline = measureTimeline(sections, 800, 2600)
  const boundary = timeline.starts[1]
  assert.ok(readTimeline(timeline, boundary - 1).pathProgress > 0.499)
  assert.equal(readTimeline(timeline, boundary).pathProgress, 0.5)
  assert.equal(readTimeline(timeline, boundary).currentSection, 'projects')
})

test('measuring a shortened page keeps the final section and progress reachable', () => {
  const shortened = [{ ...sections[0] }, { ...sections[1] }, { id: 'contact', top: 1450 }]
  const timeline = measureTimeline(shortened, 800, 1260)
  const state = readTimeline(timeline, 1260)
  assert.equal(state.currentSection, 'contact')
  assert.equal(state.scrollProgress, 1)
  assert.equal(state.sectionProgress, 1)
  assert.equal(state.pathProgress, 1)
})

test('portrait stage padding keeps the current section active until the next copy enters view', () => {
  const portrait = sections.map((section) => ({ ...section, contentTop: section.top + 310 }))
  const timeline = measureTimeline(portrait, 760, 2600, 72)
  assert.equal(readTimeline(timeline, 730).currentSection, 'hero')
  assert.equal(readTimeline(timeline, 928).currentSection, 'projects')
})
