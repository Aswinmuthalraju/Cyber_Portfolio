import { profile } from '@/data/profile'
import { timeline } from '@/data/timeline'
import SectionHeader from '@/components/ui/SectionHeader'

const ossomeHacksWin = timeline.find((n) => n.id === 'ossome-hacks-win')

const FACTS = [
  {
    label: 'Education',
    lines: [profile.education.dateRange, 'SRM IST, Chennai'],
  },
  {
    label: 'Hackathon',
    lines: ['1st Place, OSSOME HACKS 3.0', ossomeHacksWin?.date ?? ''],
  },
  {
    label: 'Location',
    lines: [profile.location],
  },
]

export default function About() {
  return (
    <section
      id="about"
      tabIndex={-1}
      className="site-section"
    >
      <div className="section-layout">
        <div className="section-copy section-copy--right">
          <SectionHeader title="About" secondary={profile.secondaryIdentity} />

          <div className="glass-panel mt-8 space-y-5 p-6 sm:p-8">
            {profile.about.paragraphs.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
                {paragraph}
              </p>
            ))}
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {FACTS.map((fact) => (
              <div key={fact.label} className="glass-panel p-5">
                <dt className="font-display text-sm" style={{ color: 'var(--accent-cyan)' }}>
                  {fact.label}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                  {fact.lines.map((line, i) => (
                    <span key={i} className="block">
                      {line}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
