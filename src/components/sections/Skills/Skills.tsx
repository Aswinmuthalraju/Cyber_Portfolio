import { useMemo, useState } from 'react'
import { skillGroups } from '@/data/skills'
import SectionHeader from '@/components/ui/SectionHeader'

const GROUP_ACCENTS = ['var(--accent-cyan)', 'var(--accent-blue)', 'var(--accent-green)']
const TOTAL_SKILLS = skillGroups.reduce((n, g) => n + g.skills.length, 0)

export default function Skills() {
  const [filter, setFilter] = useState<string>('all')
  const visible = useMemo(
    () => (filter === 'all' ? skillGroups : skillGroups.filter((g) => g.id === filter)),
    [filter],
  )

  return (
    <section
      id="skills"
      data-section="skills"
      tabIndex={-1}
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-10"
    >
      {/* Text left, Cyber's stage right (framing: 'right'). */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 wide:grid-cols-12">
        <div className="pointer-events-auto wide:col-span-8">
          <SectionHeader index="04" label="Skills" title="Skills" />

          {/* Category filter pills with live counts from the data layer. */}
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter skills by category">
            <button
              type="button"
              onClick={() => setFilter('all')}
              aria-pressed={filter === 'all'}
              className="rounded-full border px-4 py-1.5 font-display text-[11px] tracking-[0.15em] uppercase transition-colors duration-300"
              style={{
                borderColor: filter === 'all' ? 'rgb(63 216 255 / 45%)' : 'rgb(255 255 255 / 12%)',
                background: filter === 'all' ? 'rgb(63 216 255 / 10%)' : 'rgb(255 255 255 / 3%)',
                color: filter === 'all' ? 'var(--accent-cyan)' : 'var(--text-meta)',
              }}
            >
              All Categories ({TOTAL_SKILLS})
            </button>
            {skillGroups.map((group) => {
              const active = filter === group.id
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setFilter(group.id)}
                  aria-pressed={active}
                  className="rounded-full border px-4 py-1.5 font-display text-[11px] tracking-[0.15em] uppercase transition-colors duration-300"
                  style={{
                    borderColor: active ? 'rgb(63 216 255 / 45%)' : 'rgb(255 255 255 / 12%)',
                    background: active ? 'rgb(63 216 255 / 10%)' : 'rgb(255 255 255 / 3%)',
                    color: active ? 'var(--accent-cyan)' : 'var(--text-meta)',
                  }}
                >
                  {group.name} ({group.skills.length})
                </button>
              )
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((group) => {
              const accent = GROUP_ACCENTS[skillGroups.indexOf(group) % GROUP_ACCENTS.length]
              return (
                <div key={group.id} className="glass-panel glass-panel-hover p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-2 font-display text-xs tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
                      <span className="h-2 w-2 rounded-full" style={{ background: accent, boxShadow: `0 0 8px 0 ${accent}` }} aria-hidden="true" />
                      {group.name}
                    </h3>
                    <span
                      className="rounded-full px-2 py-0.5 font-display text-[10px]"
                      style={{ background: 'rgb(255 255 255 / 7%)', color: 'var(--text-meta)' }}
                    >
                      {group.skills.length}
                    </span>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {group.skills.map((skill) => (
                      <li key={skill.id}>
                        <span
                          title={skill.context}
                          className="inline-block cursor-default rounded-full border border-white/15 px-3 py-1 text-xs transition-colors duration-300 hover:border-accent-cyan hover:text-accent-cyan"
                          style={{ color: 'var(--text-body)' }}
                        >
                          {skill.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
