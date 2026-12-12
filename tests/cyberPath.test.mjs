import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cyberSpline, sampleCyberFraming, sampleCyberPath, sectionAnchorT } from '../src/animations/cyberPath.ts'
import { SECTION_ORDER } from '../src/animations/sections.ts'
import { SECTION_CYBER_CONFIG } from '../src/components/Cyber/cyberStates.ts'

test('every section maps to its authored spline anchor', () => {
  for (const section of SECTION_ORDER) {
    const t = sectionAnchorT(section)
    const distance = sampleCyberPath(t).position.distanceTo(cyberSpline.getPoint(t))
    assert.ok(distance < 1e-6, `${section} misses its anchor by ${distance}`)
  }
})

test('every scroll section has an explicit transit and arrival animation', () => {
  assert.deepEqual(Object.keys(SECTION_CYBER_CONFIG).sort(), [...SECTION_ORDER].sort())
  for (const section of SECTION_ORDER) {
    const config = SECTION_CYBER_CONFIG[section]
    assert.equal(config.transitClip, 'TRAVEL', `${section} should use the shared travel clip in motion`)
    assert.ok(config.forwardArrival.length > 0, `${section} needs a downward arrival sequence`)
    assert.ok(config.reverseArrival.length > 0, `${section} needs an upward arrival sequence`)
  }
})

test('desktop framing slides across the same path on either side of a section boundary', () => {
  // Work (right) hands over to About (left): the first adjacent pair that swaps sides.
  const start = sectionAnchorT('projects')
  const end = sectionAnchorT('about')
  const halfway = (start + end) / 2
  const before = sampleCyberFraming(end - 0.0001, false)
  const after = sampleCyberFraming(end + 0.0001, false)
  assert.ok(sampleCyberFraming(start, false).x < 0)
  assert.ok(sampleCyberFraming(end, false).x > 0)
  assert.ok(Math.abs(before.x - after.x) < 0.01)
  assert.ok(sampleCyberFraming(halfway, false).scale < sampleCyberFraming(start, false).scale)
})

test('portrait framing stays centered and blends to the contact scale', () => {
  assert.equal(sampleCyberFraming(0.43, true).x, 0)
  assert.ok(Math.abs(sampleCyberFraming(0.999, true).scale - sampleCyberFraming(1, true).scale) < 0.01)
})

for (const filename of ['cyber.glb', 'cyber-mobile.glb']) {
  test(`${filename} includes every section and interaction clip`, () => {
    const file = readFileSync(new URL(`../public/models/${filename}`, import.meta.url))
    const jsonLength = file.readUInt32LE(12)
    const { animations } = JSON.parse(file.toString('utf8', 20, 20 + jsonLength))
    const clips = new Set(animations.map(({ name }) => name))
    const required = new Set(['CLICK_REACT', 'FLIP', 'WAVE', 'BOW'])
    for (const config of Object.values(SECTION_CYBER_CONFIG)) {
      for (const clip of [config.idleClip, config.transitClip, ...config.forwardArrival, ...config.reverseArrival]) {
        required.add(clip)
      }
    }
    for (const clip of required) assert.ok(clips.has(clip), `${filename} is missing ${clip}`)
  })
}
