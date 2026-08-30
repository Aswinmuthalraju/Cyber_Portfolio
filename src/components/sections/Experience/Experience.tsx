import type { TimelineNodeKind } from '@/data/timeline'
import { timeline } from '@/data/timeline'

const NODE_COLOR: Record<TimelineNodeKind, string> = {
  start: 'var(--accent-blue)',
  milestone: 'var(--accent-blue)',
  achievement: 'var(--accent-cyan)',
  projected: 'rgb(237 235 255 / 30%)',
}

export default function Experience() {
  return (
    <section
      id="experience"
      data-section="experience"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-16"
    >
      <div className="pointer-events-auto max-w-2xl">
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase"
          style={{ color: 'var(--text-meta)' }}
        >
          05 — EXPERIENCE / EDUCATION
        </p>

        <h2
          className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)', color: 'var(--text-heading)' }}
        >
          Experience &amp; Education
        </h2>

        <ol className="relative mt-14">
          <div
            className="absolute top-2 bottom-2 left-[5px] w-px"
            style={{ background: 'rgb(237 235 255 / 15%)' }}
            aria-hidden="true"
          />

          {timeline.map((node) => (
            <li key={node.id} className="relative py-6 pl-10 first:pt-0 last:pb-0">
              <span
                className="absolute top-[10px] left-0 h-[11px] w-[11px] rounded-full"
                style={{
                  background: node.kind === 'projected' ? 'transparent' : NODE_COLOR[node.kind],
                  border: node.kind === 'projected' ? `1px dashed ${NODE_COLOR[node.kind]}` : 'none',
                }}
                aria-hidden="true"
              />

              <p
                className="font-display text-xs tracking-[0.25em] uppercase"
                style={{ color: 'var(--text-meta)' }}
              >
                {node.date}
              </p>

              <h3
                className="mt-1 font-display text-lg font-normal"
                style={{ color: 'var(--text-heading)' }}
              >
                {node.label}
              </h3>

              {node.description && (
                <p className="mt-2 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                  {node.description}
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
