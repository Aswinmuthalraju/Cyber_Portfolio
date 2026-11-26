import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cyberSpline, sampleCyberPath, sectionAnchorT } from '../src/animations/cyberPath.ts'
import { SECTION_ORDER } from '../src/animations/sections.ts'
import { SECTION_CYBER_CONFIG } from '../src/components/Cyber/cyberStates.ts'

test('every section maps to its authored spline anchor', () => {
  for (const section of SECTION_ORDER) {
    const t = sectionAnchorT(section)
    const distance = sampleCyberPath(t).position.distanceTo(cyberSpline.getPoint(t))
    assert.ok(distance < 1e-6, `${section} misses its anchor by ${distance}`)
  }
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
