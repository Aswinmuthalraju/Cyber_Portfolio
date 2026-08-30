import { useMemo, useState } from 'react'
import type { Project, ProjectCategory } from '@/data/projects'
import { projects } from '@/data/projects'
import SectionHeader from '@/components/ui/SectionHeader'

/** Unique categories in data order — tab counts always derive live from the data layer. */
const CATEGORIES = [...new Set(projects.map((p) => p.category))]

function FilterTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-display text-[11px] tracking-[0.15em] uppercase transition-colors duration-300"
      style={{
        borderColor: active ? 'rgb(63 216 255 / 45%)' : 'rgb(255 255 255 / 12%)',
        background: active ? 'rgb(63 216 255 / 10%)' : 'rgb(255 255 255 / 3%)',
        color: active ? 'var(--accent-cyan)' : 'var(--text-meta)',
      }}
    >
      {label}
      <span
        className="rounded-full px-1.5 py-0.5 text-[10px]"
        style={{ background: 'rgb(255 255 255 / 8%)', color: active ? 'var(--accent-cyan)' : 'var(--text-meta)' }}
      >
        {count}
      </span>
    </button>
  )
}

function ProjectLink({ link }: { link: string }) {
  if (link.startsWith('http')) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm tracking-wide text-accent-cyan transition-colors hover:text-white"
      >
        View Project →
      </a>
    )
  }
  return (
    <span title="Link coming soon" className="text-sm tracking-wide" style={{ color: 'var(--text-meta)' }}>
      Link coming soon
    </span>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const accent = `var(${project.hue})`
  const highlight = project.result ?? project.status

  return (
    <article
      className={`glass-panel glass-panel-hover flex flex-col overflow-hidden ${
        project.featured ? 'sm:col-span-2 xl:col-span-3' : ''
      }`}
    >
      {/* Gradient banner header: category + featured badges over the project's own hue. */}
      <div
        className="relative flex items-start justify-between gap-2 p-5 pb-10"
        style={{
          background: `linear-gradient(125deg, color-mix(in srgb, ${accent} 26%, transparent), color-mix(in srgb, ${accent} 6%, transparent) 55%, transparent)`,
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full border px-2.5 py-1 font-display text-[10px] tracking-[0.2em] uppercase"
            style={{ borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`, color: accent }}
          >
            {project.category}
          </span>
          {project.featured && (
            <span
              className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-display text-[10px] tracking-[0.2em] uppercase"
              style={{ color: 'var(--text-heading)' }}
            >
              Featured
            </span>
          )}
        </div>
        <span
          className="font-display text-3xl font-bold opacity-30"
          style={{ color: accent }}
          aria-hidden="true"
        >
          {project.index}
        </span>
      </div>

      <div className="flex grow flex-col gap-4 p-5 pt-0 md:p-6 md:pt-0">
        <div>
          <h3 className="font-display text-xl font-bold uppercase tracking-tight md:text-2xl" style={{ color: 'var(--text-heading)' }}>
            {project.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed md:text-base" style={{ color: 'var(--text-body)' }}>
            {project.oneLiner}
          </p>
        </div>

        {highlight && (
          <p
            className="border-l-2 py-1 pl-3 text-xs leading-relaxed md:text-sm"
            style={{ borderColor: accent, color: 'var(--text-body)' }}
          >
            {highlight}
          </p>
        )}

        <ul className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-white/12 px-2.5 py-1 text-[11px]"
              style={{ color: 'var(--text-meta)' }}
            >
              {tech}
            </li>
          ))}
        </ul>

        {/* Full problem/solution/role kept behind a disclosure so the grid stays scannable
            without dropping any of the data layer's content. */}
        <details className="group/details">
          <summary
            className="cursor-pointer list-none font-display text-[11px] tracking-[0.2em] uppercase transition-colors hover:text-accent-cyan"
            style={{ color: 'var(--text-meta)' }}
          >
            <span className="group-open/details:hidden">＋ Problem &amp; solution</span>
            <span className="hidden group-open/details:inline">－ Problem &amp; solution</span>
          </summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
            <p>
              <span className="font-display text-xs tracking-[0.2em] uppercase" style={{ color: 'var(--text-meta)' }}>
                Problem —{' '}
              </span>
              {project.problem}
            </p>
            <p>
              <span className="font-display text-xs tracking-[0.2em] uppercase" style={{ color: 'var(--text-meta)' }}>
                Solution —{' '}
              </span>
              {project.solution}
            </p>
            <p>
              <span className="font-display text-xs tracking-[0.2em] uppercase" style={{ color: 'var(--text-meta)' }}>
                Role —{' '}
              </span>
              {project.role}
            </p>
          </div>
        </details>

        <div className="mt-auto pt-1">
          <ProjectLink link={project.link} />
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  const [filter, setFilter] = useState<ProjectCategory | 'all'>('all')
  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  )

  return (
    <section
      id="projects"
      data-section="projects"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-10"
    >
      {/* Text occupies the left 8 columns; the right stays open for Cyber (framing: 'right'). */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-12">
        <div className="pointer-events-auto lg:col-span-8">
          <SectionHeader index="04" label="Projects" title="Projects" accent="var(--accent-blue)" />

          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            <FilterTab label="All" count={projects.length} active={filter === 'all'} onClick={() => setFilter('all')} />
            {CATEGORIES.map((cat) => (
              <FilterTab
                key={cat}
                label={cat}
                count={projects.filter((p) => p.category === cat).length}
                active={filter === cat}
                onClick={() => setFilter(cat)}
              />
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
