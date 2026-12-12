import { useEffect, useRef } from 'react'
import { isPending, type CaseStudyProject, type CaseStudyResult, type PendingFact, type PipelineStep } from '@/data/projects'

/** Dev builds show unconfirmed facts as TODO markers; production leaves them out entirely. */
const SHOW_TODOS = import.meta.env.DEV

const KIND_META: Record<PipelineStep['kind'], { label: string; color: string }> = {
  ai: { label: 'Model', color: 'var(--accent-blue)' },
  deterministic: { label: 'Rules', color: 'var(--accent-green)' },
  io: { label: 'I/O', color: 'var(--accent-cyan)' },
}

function Todo({ fact }: { fact: PendingFact }) {
  if (!SHOW_TODOS) return null
  return (
    <p
      className="rounded-lg border border-dashed px-3 py-2 text-xs leading-relaxed"
      style={{ borderColor: 'rgb(255 196 0 / 55%)', color: '#ffd666' }}
    >
      TODO (dev only): {fact.todo}
    </p>
  )
}

function Label({ children }: { children: string }) {
  return (
    <h4 className="font-display text-[11px] tracking-[0.22em] uppercase" style={{ color: 'var(--text-meta)' }}>
      {children}
    </h4>
  )
}

function ExternalLink({ href, children, label }: { href: string; children: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="cs-link inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-4 font-display text-[11px] tracking-[0.15em] uppercase transition-colors hover:border-white/40 hover:text-white"
      style={{ color: 'var(--text-heading)' }}
    >
      {children} <span aria-hidden="true">↗</span>
    </a>
  )
}

function Pipeline({ steps, accent }: { steps: PipelineStep[]; accent: string }) {
  return (
    <ol className="cs-pipeline relative" style={{ '--cs-accent': accent } as React.CSSProperties}>
      {steps.map((step, i) => {
        const kind = KIND_META[step.kind]
        return (
          <li
            key={step.label}
            className="cs-step relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3 pb-4 last:pb-0"
            style={{ '--i': i } as React.CSSProperties}
          >
            <span className="relative flex justify-center pt-1" aria-hidden="true">
              <span
                className="cs-node relative z-10 h-3 w-3 rounded-full"
                style={{ background: kind.color, boxShadow: `0 0 14px 1px ${kind.color}` }}
              />
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-sm font-semibold" style={{ color: 'var(--text-heading)' }}>
                  {step.label}
                </span>
                <span className="font-display text-[10px] tracking-[0.18em] uppercase" style={{ color: kind.color }}>
                  {kind.label}
                </span>
              </p>
              <p className="mt-0.5 text-[13px] leading-snug" style={{ color: 'var(--text-meta)' }}>
                {step.detail}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default function CaseStudy({ project }: { project: CaseStudyProject }) {
  const { caseStudy: cs } = project
  const accent = `var(${project.hue})`
  const ref = useRef<HTMLElement>(null)

  // Progressive reveal: content is fully visible by default (no JS, reduced motion, old
  // browsers). Only when an IntersectionObserver exists do we mark it pending, then flip it in.
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.reveal = 'pending'
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.reveal = 'in'
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const results = cs.results.filter((r): r is CaseStudyResult => !isPending(r))
  const pendingResults = cs.results.filter(isPending)

  return (
    <article
      ref={ref}
      id={project.id}
      tabIndex={-1}
      aria-labelledby={`${project.id}-title`}
      className="case-study glass-panel relative overflow-hidden"
      style={{ '--cs-accent': accent } as React.CSSProperties}
    >
      <div className="cs-glow pointer-events-none absolute inset-x-0 top-0 h-px" aria-hidden="true" />

      <header className="relative p-6 pb-0 md:p-8 md:pb-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-[11px] tracking-[0.2em] uppercase" style={{ color: accent }}>
            Case study {project.index}
          </p>
          {project.recognition && (
            <p
              className="rounded-full border px-3 py-1 font-display text-[11px] tracking-[0.12em] uppercase"
              style={{ borderColor: 'rgb(255 214 102 / 45%)', color: '#ffe08a', background: 'rgb(255 214 102 / 8%)' }}
            >
              {project.recognition}
            </p>
          )}
        </div>
        <h3
          id={`${project.id}-title`}
          className="mt-3 font-display font-bold tracking-[-0.02em]"
          style={{ fontSize: 'clamp(1.9rem, 4vw, 2.75rem)', lineHeight: 1.02, color: 'var(--text-heading)' }}
        >
          {project.title}
        </h3>
        <p className="mt-2 text-base md:text-lg" style={{ color: 'var(--text-body)' }}>
          {project.tagline}
        </p>
        <p className="mt-2 text-xs" style={{ color: 'var(--text-meta)' }}>
          {cs.context}
        </p>
      </header>

      {/* Results first: the numbers are what a skimming reader keeps. */}
      {results.length > 0 && (
        <dl className="relative mx-6 mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 md:mx-8 sm:grid-cols-3">
          {results.map((r) => (
            <div key={r.label} className="bg-white/[0.03] px-4 py-3">
              <dd className="font-display text-2xl font-bold md:text-3xl" style={{ color: 'var(--text-heading)' }}>
                {r.value}
              </dd>
              <dt className="mt-1 text-xs leading-snug" style={{ color: 'var(--text-meta)' }}>
                {r.label}
              </dt>
            </div>
          ))}
        </dl>
      )}
      {pendingResults.length > 0 && SHOW_TODOS && (
        <div className="mx-6 mt-3 flex flex-col gap-2 md:mx-8">
          {pendingResults.map((r) => (
            <Todo key={r.todo} fact={r} />
          ))}
        </div>
      )}

      <div className="relative grid gap-8 p-6 md:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="cs-reveal flex flex-col gap-2" aria-label="Problem">
            <Label>Problem</Label>
            <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-body)' }}>
              {cs.problem}
            </p>
          </section>

          <section className="cs-reveal flex flex-col gap-3" aria-label="Design">
            <Label>Design</Label>
            <ul className="flex flex-col gap-2.5">
              {cs.design.map((item) => (
                <li key={item} className="grid grid-cols-[0.75rem_minmax(0,1fr)] gap-3 text-[15px] leading-relaxed" style={{ color: 'var(--text-body)' }}>
                  <span className="mt-[0.6em] h-1.5 w-1.5 rounded-full" style={{ background: accent }} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="cs-reveal flex flex-col gap-2" aria-label="My role">
            <Label>{cs.team ? 'My role and team' : 'My role'}</Label>
            {isPending(cs.role) ? (
              <Todo fact={cs.role} />
            ) : (
              <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-body)' }}>
                {cs.role}
              </p>
            )}
            {cs.team && (
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-meta)' }}>
                Built as a team of {cs.team.length}: {cs.team.join(', ')}.
              </p>
            )}
          </section>
        </div>

        <aside className="cs-reveal flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5" aria-label="How it works">
          <Label>How it works</Label>
          <Pipeline steps={cs.pipeline} accent={accent} />
        </aside>
      </div>

      <footer className="relative flex flex-col gap-4 border-t border-white/10 px-6 py-5 md:flex-row md:items-center md:justify-between md:px-8">
        <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
          {project.stack.map((tech) => (
            <li key={tech} className="rounded-full border border-white/12 px-2.5 py-1 text-[11px]" style={{ color: 'var(--text-meta)' }}>
              {tech}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          {project.demo && (
            <ExternalLink href={project.demo} label={`Live site: ${project.title}`}>
              Live site
            </ExternalLink>
          )}
          {project.repository && (
            <ExternalLink href={project.repository} label={`Source code: ${project.title}`}>
              Source
            </ExternalLink>
          )}
          {!project.repository && project.repositoryNote && (
            <span className="text-xs" style={{ color: 'var(--text-meta)' }}>
              {project.repositoryNote}
            </span>
          )}
        </div>
      </footer>
    </article>
  )
}
