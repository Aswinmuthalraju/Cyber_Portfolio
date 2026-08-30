import type { Project } from '@/data/projects'
import { projects } from '@/data/projects'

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
    <span
      title="Link coming soon"
      className="text-sm tracking-wide"
      style={{ color: 'var(--text-meta)' }}
    >
      Link coming soon
    </span>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const accent = `var(${project.hue})`

  return (
    <article className="border-t border-white/10 py-14 first:border-t-0 first:pt-0">
      <p
        className="font-display text-xs tracking-[0.3em] uppercase"
        style={{ color: accent }}
      >
        {project.index} — {project.title}
      </p>

      <h3
        className="mt-2 font-display text-3xl font-bold uppercase tracking-tight md:text-4xl"
        style={{ color: 'var(--text-heading)' }}
      >
        {project.title}
      </h3>

      <p
        className="mt-4 max-w-2xl text-lg leading-relaxed"
        style={{ color: 'var(--text-body)' }}
      >
        {project.oneLiner}
      </p>

      <div className="mt-6 flex max-w-2xl flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:gap-8">
        <div>
          <span
            className="font-display text-xs tracking-[0.25em] uppercase"
            style={{ color: 'var(--text-meta)' }}
          >
            Role
          </span>
          <p className="mt-1" style={{ color: 'var(--text-body)' }}>
            {project.role}
          </p>
        </div>
        <div>
          <span
            className="font-display text-xs tracking-[0.25em] uppercase"
            style={{ color: 'var(--text-meta)' }}
          >
            Stack
          </span>
          <p className="mt-1" style={{ color: 'var(--text-body)' }}>
            {project.stack.join(', ')}
          </p>
        </div>
        {project.status && (
          <div>
            <span
              className="font-display text-xs tracking-[0.25em] uppercase"
              style={{ color: 'var(--text-meta)' }}
            >
              Status
            </span>
            <p className="mt-1" style={{ color: 'var(--text-body)' }}>
              {project.status}
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 max-w-2xl space-y-6">
        <div>
          <h4
            className="font-display text-xs tracking-[0.25em] uppercase"
            style={{ color: 'var(--text-meta)' }}
          >
            The Problem
          </h4>
          <p className="mt-2 text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
            {project.problem}
          </p>
        </div>

        <div>
          <h4
            className="font-display text-xs tracking-[0.25em] uppercase"
            style={{ color: 'var(--text-meta)' }}
          >
            The Solution
          </h4>
          <p className="mt-2 text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
            {project.solution}
          </p>
        </div>
      </div>

      {project.result && (
        <div
          className="mt-8 max-w-2xl border-l-2 py-2 pl-4 text-sm leading-relaxed"
          style={{ borderColor: accent, color: 'var(--text-body)' }}
        >
          {project.result}
        </div>
      )}

      <div className="mt-6">
        <ProjectLink link={project.link} />
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section
      id="projects"
      data-section="projects"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-16"
    >
      <div className="pointer-events-auto max-w-3xl">
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase"
          style={{ color: 'var(--text-meta)' }}
        >
          04 — PROJECTS
        </p>

        <h2
          className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)', color: 'var(--text-heading)' }}
        >
          Projects
        </h2>

        <div className="mt-4">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  )
}
