import { useState } from 'react'
import { profile } from '@/data/profile'
import SectionHeader from '@/components/ui/SectionHeader'
import OpenToWork from '@/components/ui/OpenToWork'
import Button from '@/components/ui/Button'

function MethodIcon({ kind, color }: { kind: 'email' | 'phone' | 'github'; color: string }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (kind) {
    case 'email':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      )
    case 'phone':
      return (
        <svg {...common}>
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <path d="M11 18h2" />
        </svg>
      )
    case 'github':
      return (
        <svg {...common}>
          <path d="M14 4h6v6M20 4L11 13M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
      )
  }
}

interface ContactMethod {
  kind: 'email' | 'phone' | 'github'
  label: string
  value: string
  href: string
  accent: string
}

const METHODS: ContactMethod[] = [
  { kind: 'email', label: 'Email', value: profile.email, href: `mailto:${profile.email}`, accent: 'var(--accent-cyan)' },
  { kind: 'phone', label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}`, accent: 'var(--accent-green)' },
  { kind: 'github', label: 'GitHub', value: 'Aswinmuthalraju', href: profile.github, accent: 'var(--accent-blue)' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [error, setError] = useState<string | null>(null)

  // No backend wiring exists for this form — submitting composes a prefilled email in the
  // visitor's own mail app instead, which is honest and actually delivers.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmedName = form.name.trim()
    const trimmedMessage = form.message.trim()
    const trimmedSubject = form.subject.trim()
    const trimmedEmail = form.email.trim()

    if (!trimmedName) {
      setError('Please provide your name.')
      return
    }
    if (!trimmedMessage) {
      setError('Please write a message before sending.')
      return
    }

    const subject = encodeURIComponent(trimmedSubject || `Portfolio contact from ${trimmedName}`)
    const body = encodeURIComponent(
      `${trimmedMessage}\n\n— ${trimmedName}${trimmedEmail ? ` (${trimmedEmail})` : ''}`,
    )

    // Mailto URLs over ~2000 chars get silently truncated by some mail handlers
    if (subject.length + body.length > 1800) {
      setError('Message is very long for an email app launch. Please shorten slightly or use the email link to send it directly.')
      return
    }

    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  const field =
    'w-full rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2.5 text-base transition-colors duration-300 placeholder:text-[color:var(--text-meta)] focus:border-[color:var(--accent-cyan)]'

  return (
    <section
      id="contact"
      data-section="contact"
      tabIndex={-1}
      className="relative flex min-h-screen w-full flex-col justify-end px-6 pt-56 pb-16 pointer-events-none md:px-10 md:pb-20"
    >
      {/* Cyber bows front-and-center ABOVE this content (framing: center + lookYAdjust) — the
          section bottom-aligns its two panels to stay out of his stage. */}
      <div className="pointer-events-auto mx-auto w-full max-w-7xl">
        <SectionHeader
          index="07"
          label="Contact"
          title={
            <>
              Thanks for exploring.{' '}
              <span style={{ color: 'var(--accent-cyan)' }}>Let&apos;s build something.</span>
            </>
          }
        />

        <div className="mt-10 grid grid-cols-1 gap-5 wide:mt-12 wide:grid-cols-12">
          {/* Methods panel */}
          <div className="glass-panel flex flex-col gap-5 p-6 sm:p-8 wide:col-span-5">
            <OpenToWork className="self-start" />
            <p className="text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
              I build interfaces that feel as considered as the systems behind them.
            </p>

            <ul className="flex flex-col gap-3">
              {METHODS.map((method) => {
                const inner = (
                  <>
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                      style={{
                        borderColor: `color-mix(in srgb, ${method.accent} 40%, transparent)`,
                        background: 'rgb(255 255 255 / 4%)',
                      }}
                    >
                      <MethodIcon kind={method.kind} color={method.accent} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-[10px] tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
                        {method.label}
                      </span>
                      <span className="block text-sm [overflow-wrap:anywhere]" style={{ color: 'var(--text-body)' }}>
                        {method.value}
                      </span>
                    </span>
                  </>
                )
                const rowClass =
                  'flex w-full items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition-colors duration-300'
                return (
                  <li key={method.label}>
                    <a
                      href={method.href}
                      target={method.kind === 'github' ? '_blank' : undefined}
                      rel={method.kind === 'github' ? 'noopener noreferrer' : undefined}
                      className={`${rowClass} hover:border-[color:var(--accent-cyan)]/40 hover:bg-white/[0.06]`}
                    >
                      {inner}
                    </a>
                  </li>
                )
              })}
            </ul>

            <p className="mt-auto text-sm" style={{ color: 'var(--text-meta)' }}>
              {profile.location}
            </p>
          </div>

          {/* Form panel */}
          <form onSubmit={handleSubmit} className="glass-panel flex flex-col gap-4 p-6 sm:p-8 wide:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-[10px] tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
                  Name
                </span>
                <input
                  className={field}
                  style={{ color: 'var(--text-heading)' }}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  autoComplete="name"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-[10px] tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
                  Your email
                </span>
                <input
                  className={field}
                  style={{ color: 'var(--text-heading)' }}
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-display text-[10px] tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
                Subject
              </span>
              <input
                className={field}
                style={{ color: 'var(--text-heading)' }}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </label>
            <label className="flex grow flex-col gap-1.5">
              <span className="font-display text-[10px] tracking-[0.25em] uppercase" style={{ color: 'var(--text-meta)' }}>
                Message
              </span>
              <textarea
                className={`${field} min-h-28 grow resize-y`}
                style={{ color: 'var(--text-heading)' }}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </label>
            {error && (
              <p className="text-xs font-medium text-rose-400" role="alert">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit">Open email draft</Button>
              <span className="text-xs" style={{ color: 'var(--text-meta)' }}>
                Opens your mail client with the message prefilled.
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
