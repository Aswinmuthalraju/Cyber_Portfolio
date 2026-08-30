import { profile } from '@/data/profile'
import { timeline } from '@/data/timeline'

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
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase"
          style={{ color: 'var(--text-meta)' }}
        >
          02 — ABOUT
        </p>

        <h2
          className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)', color: 'var(--text-heading)' }}
        >
          About
        </h2>

        <div className="mt-8 space-y-5">
          {profile.about.paragraphs.map((paragraph, i) => (
            <p key={i} className="text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
              {paragraph}
            </p>
          ))}
        </div>

        <dl className="mt-14 flex flex-col gap-8 sm:flex-row sm:gap-12">
          <div>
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

          <div>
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

          <div>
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
