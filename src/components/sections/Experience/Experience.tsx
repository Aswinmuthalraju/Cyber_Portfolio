import type { TimelineNode, TimelineNodeKind } from '@/data/timeline'
import { timeline } from '@/data/timeline'
import SectionHeader from '@/components/ui/SectionHeader'

const NODE_COLOR: Record<TimelineNodeKind, string> = {
  start: 'var(--accent-blue)',
  milestone: 'var(--accent-blue)',
  achievement: 'var(--accent-cyan)',
  projected: 'rgb(237 235 255 / 45%)',
}

const KIND_LABEL: Record<TimelineNodeKind, string> = {
  start: 'Education',
  milestone: 'Milestone',
  achievement: 'Achievement',
  projected: 'Projected',
}

/** Minimal stroke icons per entry kind — education/start, milestone, achievement, projected. */
function KindIcon({ kind, color }: { kind: TimelineNodeKind; color: string }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (kind) {
    case 'start':
      return (
        <svg {...common}>
          <path d="M8 5v14l11-7z" />
        </svg>
      )
    case 'milestone':
      return (
        <svg {...common}>
          <path d="M12 3l8 9-8 9-8-9z" />
        </svg>
      )
    case 'achievement':
      return (
        <svg {...common}>
          <path d="M12 3l2.7 5.6 6.1 0.9-4.4 4.2 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.2 6.1-0.9z" />
        </svg>
      )
    case 'projected':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
  }
}

function TimelineCard({ node }: { node: TimelineNode }) {
  const color = NODE_COLOR[node.kind]
  return (
    <div className="glass-panel glass-panel-hover p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg border"
            style={{ borderColor: `color-mix(in srgb, ${color} 40%, transparent)`, background: 'rgb(255 255 255 / 4%)' }}
          >
            <KindIcon kind={node.kind} color={color} />
          </span>
          <span className="font-display text-[10px] tracking-[0.25em] uppercase" style={{ color }}>
            {KIND_LABEL[node.kind]}
          </span>
        </span>
        <span className="font-display text-xs tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
          {node.date}
        </span>
      </div>

      <h3 className="mt-3 font-display text-lg font-normal" style={{ color: 'var(--text-heading)' }}>
        {node.label}
      </h3>

      {node.description && (
        <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
          {node.description}
        </p>
      )}
    </div>
  )
}

export default function Experience() {
  return (
    <section
      id="experience"
      data-section="experience"
      tabIndex={-1}
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-10"
    >
      {/* Cyber's stage is the LEFT side for this section (framing: 'left') — the whole timeline
          block therefore lives in the right 8 columns, with its own internal centered rail. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 wide:grid-cols-12">
        <div className="pointer-events-auto wide:col-span-8 wide:col-start-5">
          <SectionHeader
            index="05"
            label="Experience / Education"
            title={<>Experience &amp; Education</>}
            accent="var(--accent-blue)"
          />

          <ol className="relative mt-12">
            {/* The rail: left-aligned on mobile, centered with a glow gradient on md+. */}
            <div
              className="absolute top-2 bottom-2 left-[13px] w-px -translate-x-1/2 md:left-1/2"
              style={{
                background:
                  'linear-gradient(to bottom, transparent, var(--accent-blue) 12%, var(--accent-cyan) 55%, rgb(237 235 255 / 20%) 90%, transparent)',
                boxShadow: '0 0 12px 0 rgb(124 92 255 / 35%)',
              }}
              aria-hidden="true"
            />

            {timeline.map((node, i) => {
              const color = NODE_COLOR[node.kind]
              const leftSide = i % 2 === 0
              return (
                <li key={node.id} className="relative py-4 md:grid md:grid-cols-2 md:gap-10">
                  {/* Pulsing node pinned to the rail. */}
                  <span
                    className="absolute top-[30px] left-[13px] flex h-[13px] w-[13px] -translate-x-1/2 md:left-1/2"
                    aria-hidden="true"
                  >
                    <span
                      className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-50"
                      style={{ background: node.kind === 'projected' ? 'transparent' : color }}
                    />
                    <span
                      className="relative inline-flex h-full w-full rounded-full"
                      style={{
                        background: node.kind === 'projected' ? 'var(--void)' : color,
                        border: node.kind === 'projected' ? `1px dashed ${color}` : 'none',
                        boxShadow: node.kind === 'projected' ? 'none' : `0 0 12px 0 ${color}`,
                      }}
                    />
                  </span>

                  {/* Card alternates sides of the rail on md+, single indented column on mobile. */}
                  <div className={`pl-10 md:pl-0 ${leftSide ? 'md:pr-2' : 'md:col-start-2 md:pl-2'}`}>
                    <TimelineCard node={node} />
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
