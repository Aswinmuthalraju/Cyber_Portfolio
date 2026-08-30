import { profile } from '@/data/profile'
import { timeline } from '@/data/timeline'
import SectionHeader from '@/components/ui/SectionHeader'

const ossomeHacksWin = timeline.find((n) => n.id === 'ossome-hacks-win')

export default function About() {
  return (
    <section
      id="about"
      data-section="about"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-16"
    >
      {/* pointer-events-auto + a max-width matching this section's widest content keeps the
          text/links clickable while leaving the rest of the viewport (where Cyber roams) free
          to receive drag/click input on the canvas beneath. */}
      <div className="pointer-events-auto max-w-2xl">
        <SectionHeader index="02" label="About" title="About" secondary={profile.secondaryIdentity} />

        <div className="mt-8 space-y-5">
          {profile.about.paragraphs.map((paragraph, i) => (
            <p key={i} className="text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
              {paragraph}
            </p>
          ))}
        </div>

        <dl className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="glass-panel glass-panel-hover p-5">
            <dt
              className="font-display text-xs tracking-[0.25em] uppercase"
              style={{ color: 'var(--text-meta)' }}
            >
              Education
            </dt>
            <dd className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
              {profile.education.dateRange}
              <br />
              SRM IST, Chennai
            </dd>
          </div>

          <div className="glass-panel glass-panel-hover p-5">
            <dt
              className="font-display text-xs tracking-[0.25em] uppercase"
              style={{ color: 'var(--text-meta)' }}
            >
              Hackathon
            </dt>
            <dd className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
              1st Place, OSSOME HACKS 3.0
              <br />
              {ossomeHacksWin?.date}
            </dd>
          </div>

          <div className="glass-panel glass-panel-hover p-5">
            <dt
              className="font-display text-xs tracking-[0.25em] uppercase"
              style={{ color: 'var(--text-meta)' }}
            >
              Location
            </dt>
            <dd className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
              {profile.location}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
