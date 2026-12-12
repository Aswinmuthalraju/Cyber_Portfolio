import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prefersLightweight } from '../src/hooks/useDeferredScene.ts'

test('the 3D scene is skipped on Save-Data and 2G, kept elsewhere', () => {
  assert.equal(prefersLightweight({ saveData: true }), true)
  assert.equal(prefersLightweight({ effectiveType: '2g' }), true)
  assert.equal(prefersLightweight({ effectiveType: 'slow-2g' }), true)
  assert.equal(prefersLightweight({ effectiveType: '4g' }), false)
  assert.equal(prefersLightweight({}), false)
})
