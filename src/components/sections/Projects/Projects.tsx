import type { Project } from '@/data/projects'
import { caseStudies, otherProjects } from '@/data/projects'
import SectionHeader from '@/components/ui/SectionHeader'
import Button from '@/components/ui/Button'
import { profile } from '@/data/profile'
import CaseStudy from './CaseStudy'

function ProjectLink({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}: ${title}`}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm tracking-wide text-accent-cyan transition-colors hover:text-white"
    >
      {label} <span aria-hidden="true">↗</span>
    </a>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const accent = `var(${project.hue})`
  const highlight = project.recognition

  return (
    <article
      id={project.id}
      tabIndex={-1}
      className="glass-panel glass-panel-hover flex flex-col overflow-hidden"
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
            style={{
              borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`,
              color: `color-mix(in srgb, ${accent} 60%, white)`,
            }}
          >
            {project.category}
          </span>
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
            {project.description}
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
            className="inline-flex min-h-11 cursor-pointer items-center list-none font-display text-[11px] tracking-[0.2em] uppercase transition-colors hover:text-accent-cyan"
            style={{ color: 'var(--text-meta)' }}
          >
            <span className="group-open/details:hidden">＋ Problem &amp; solution</span>
            <span className="hidden group-open/details:inline">－ Problem &amp; solution</span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
            {project.detail}
          </p>
        </details>

        <div className="mt-auto flex flex-wrap gap-x-4 pt-1">
          {project.demo && <ProjectLink href={project.demo} label="Live demo" title={project.title} />}
          {project.repository && <ProjectLink href={project.repository} label="Source code" title={project.title} />}
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section
      id="projects"
      data-section="projects"
      tabIndex={-1}
      aria-labelledby="projects-heading"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-10"
    >
      {/* Text occupies the left 8 columns; the right stays open for Cyber (framing: 'right'). */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 wide:grid-cols-12">
        <div className="pointer-events-auto wide:col-span-8">
          <SectionHeader
            index="02"
            label="Selected work"
            title={<span id="projects-heading">Selected work</span>}
            secondary="Two systems in depth: the problem, how they work, my part and what came of it."
            accent="var(--accent-blue)"
          />

          <div id="work" className="mt-10 flex flex-col gap-8">
            {caseStudies.map((project) => (
              <CaseStudy key={project.id} project={project} />
            ))}
          </div>

          <h3 className="mt-14 font-display text-xl font-bold tracking-tight md:text-2xl" style={{ color: 'var(--text-heading)' }}>
            More projects
          </h3>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {otherProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <Button href={profile.github + '?tab=repositories'} variant="secondary" target="_blank" rel="noopener noreferrer" className="mt-6">
            All repositories on GitHub
          </Button>
        </div>
      </div>
    </section>
  )
}
