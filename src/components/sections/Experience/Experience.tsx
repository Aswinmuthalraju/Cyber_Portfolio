import type { TimelineNodeKind } from '@/data/timeline'
import { timeline } from '@/data/timeline'
import SectionHeader from '@/components/ui/SectionHeader'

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
        <SectionHeader index="05" label="Experience / Education" title={<>Experience &amp; Education</>} />

        <ol className="relative mt-12">
          <div
            className="absolute top-4 bottom-4 left-[5px] w-px"
            style={{ background: 'rgb(237 235 255 / 15%)' }}
            aria-hidden="true"
          />

          {timeline.map((node) => (
            <li key={node.id} className="relative py-2.5 pl-10">
              <span
                className="absolute top-[26px] left-0 h-[11px] w-[11px] rounded-full"
                style={{
                  background: node.kind === 'projected' ? 'transparent' : NODE_COLOR[node.kind],
                  border: node.kind === 'projected' ? `1px dashed ${NODE_COLOR[node.kind]}` : 'none',
                  boxShadow: node.kind === 'projected' ? 'none' : `0 0 10px 0 ${NODE_COLOR[node.kind]}`,
                }}
                aria-hidden="true"
              />

              <div className="glass-panel glass-panel-hover p-5">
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
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
