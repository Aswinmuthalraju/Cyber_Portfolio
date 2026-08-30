import { profile } from '@/data/profile'
import { socialLinks } from '@/data/links'

const github = socialLinks.find((s) => s.label === 'GitHub')
const linkedin = socialLinks.find((s) => s.label === 'LinkedIn')
const isPlaceholder = (value: string) => value.startsWith('[PLACEHOLDER')

export default function Contact() {
  return (
    <section
      id="contact"
      data-section="contact"
      className="relative flex min-h-screen w-full flex-col items-center justify-end px-6 pt-24 pb-24 pointer-events-none text-center md:justify-center md:pb-24 md:px-16"
    >
      <div className="pointer-events-auto flex flex-col items-center">
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase"
          style={{ color: 'var(--text-meta)' }}
        >
          07 — CONTACT
        </p>

        <h2
          className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(2.25rem, 6vw, 5rem)', color: 'var(--text-heading)' }}
        >
          Thanks for exploring.
          <br />
          <span style={{ color: 'var(--accent-cyan)' }}>Let&apos;s build something.</span>
        </h2>

        <address className="mt-12 flex flex-col items-center gap-4 not-italic">
          <a
            href={`mailto:${profile.email}`}
            className="text-base transition-colors hover:text-accent-cyan"
            style={{ color: 'var(--text-body)' }}
          >
            {profile.email}
          </a>

          {github && (
            <a
              href={github.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base transition-colors hover:text-accent-cyan"
              style={{ color: 'var(--text-body)' }}
            >
              GitHub
            </a>
          )}

          {linkedin && (
            <span
              title={isPlaceholder(linkedin.href) ? 'Link coming soon' : undefined}
              className="text-base"
              style={{ color: 'var(--text-meta)' }}
            >
              LinkedIn
            </span>
          )}

          <span className="text-sm" style={{ color: 'var(--text-meta)' }}>
            {profile.location}
          </span>
        </address>
      </div>
    </section>
  )
}
