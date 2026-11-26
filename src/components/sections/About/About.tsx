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
      data-section="about"
      tabIndex={-1}
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-10"
    >
      {/* Cyber's stage is the LEFT side here (framing: 'left') — narrative sits in the right
          8 columns, alternating with Hero's left-side text. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 wide:grid-cols-12">
        <div className="pointer-events-auto wide:col-span-8 wide:col-start-5">
          <SectionHeader index="02" label="About" title="About" secondary={profile.secondaryIdentity} />

          <div className="glass-panel mt-8 space-y-5 p-6 sm:p-8">
            {profile.about.paragraphs.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
                {paragraph}
              </p>
            ))}
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {FACTS.map((fact) => (
              <div key={fact.label} className="glass-panel glass-panel-hover p-5">
                <dt className="font-display text-xs tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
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
