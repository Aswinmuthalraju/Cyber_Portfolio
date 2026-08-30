import { profile } from '@/data/profile'
import { socialLinks } from '@/data/links'
import SectionHeader from '@/components/ui/SectionHeader'
import OpenToWork from '@/components/ui/OpenToWork'
import Button from '@/components/ui/Button'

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
        <SectionHeader
          index="07"
          label="Contact"
          align="center"
          titleScale="large"
          title={
            <>
              Thanks for exploring.
              <br />
              <span style={{ color: 'var(--accent-cyan)' }}>Let&apos;s build something.</span>
            </>
          }
        />

        <OpenToWork className="mt-8" />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Button href={`mailto:${profile.email}`}>{profile.email}</Button>
          {github && (
            <Button href={github.href} variant="secondary" target="_blank" rel="noopener noreferrer">
              GitHub
            </Button>
          )}
        </div>

        <address className="mt-8 flex flex-col items-center gap-2 not-italic">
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
