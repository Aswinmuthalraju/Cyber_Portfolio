import assert from 'node:assert/strict'
import { test } from 'node:test'
import { caseStudies, isPending, otherProjects, projects } from '../src/data/projects.ts'
import { SECTION_ORDER } from '../src/animations/sections.ts'
import { sampleCyberPath, sectionAnchorT } from '../src/animations/cyberPath.ts'

test('ArchAdapt and ENFORX are the case studies, in that order', () => {
  assert.deepEqual(caseStudies.map((p) => p.id), ['archadapt', 'enforx'])
  assert.equal(caseStudies.length + otherProjects.length, projects.length)
})

test('every case study is complete: problem, design, pipeline and at least one verified result', () => {
  for (const { id, caseStudy: cs } of caseStudies) {
    assert.ok(cs.problem.length > 80, `${id} needs a real problem statement`)
    assert.ok(cs.design.length >= 3, `${id} needs at least three design points`)
    assert.ok(cs.pipeline.length >= 4, `${id} pipeline is too short to explain anything`)
    assert.ok(cs.results.some((r) => !isPending(r)), `${id} needs at least one verified result`)
  }
})

test('unconfirmed facts stay typed as pending, never as plain copy', () => {
  for (const p of projects) {
    const plain = JSON.stringify({ ...p, caseStudy: p.caseStudy && {
      ...p.caseStudy,
      role: isPending(p.caseStudy.role) ? '' : p.caseStudy.role,
      results: p.caseStudy.results.filter((r) => !isPending(r)),
    } })
    assert.doesNotMatch(plain, /\bTODO\b|lorem|placeholder/i, `${p.id} has unconfirmed text outside a PendingFact`)
  }
})

test('ArchAdapt is presented as a team project and does not link its private repository', () => {
  const arch = projects.find((p) => p.id === 'archadapt')
  assert.ok(arch?.caseStudy?.team && arch.caseStudy.team.length > 1)
  assert.equal(arch.repository, undefined)
  assert.ok(arch.repositoryNote)
  assert.equal(arch.demo, 'https://archadapt.site')
})

test('every outbound project link is https', () => {
  for (const p of projects) {
    for (const url of [p.repository, p.demo].filter(Boolean)) {
      assert.match(url, /^https:\/\//, `${p.id}: ${url}`)
    }
  }
})

test('work comes straight after the hero and the Cyber path keeps moving forward', () => {
  assert.deepEqual(SECTION_ORDER.slice(0, 2), ['hero', 'projects'])
  const depths = SECTION_ORDER.map((s) => sampleCyberPath(sectionAnchorT(s)).position.z)
  for (let i = 1; i < depths.length; i++) {
    assert.ok(depths[i] < depths[i - 1], `${SECTION_ORDER[i]} must sit deeper than ${SECTION_ORDER[i - 1]}`)
  }
})
