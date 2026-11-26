import { useState, type FormEvent } from 'react'
import { profile } from '@/data/profile'
import SectionHeader from '@/components/ui/SectionHeader'
import Button from '@/components/ui/Button'

export default function Contact() {
  const [feedback, setFeedback] = useState('')

  function composeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback('')
    const fields = new FormData(event.currentTarget)
    const get = (key: string) => String(fields.get(key) ?? '').trim()
    const name = get('name')
    const message = get('message')
    if (!name || !message) {
      setFeedback('Enter your name and a message to continue.')
      return
    }

    const subject = encodeURIComponent(get('subject') || `Portfolio inquiry from ${name}`)
    const email = get('email')
    const body = encodeURIComponent(`${message}\r\n\r\n${name}${email ? ` (${email})` : ''}`)
    const draft = `mailto:${profile.email}?subject=${subject}&body=${body}`
    if (draft.length > 1900) {
      setFeedback('Shorten your message or use the email address above to send it directly.')
      return
    }
    window.location.href = draft
  }

  return (
    <section id="contact" tabIndex={-1} className="site-section">
      <div className="section-layout">
        <div className="section-copy">
          <SectionHeader title="Let’s talk." secondary="Have a project or role in mind? Send me a note." />
          <div className="contact-links">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          </div>
          <form className="glass-panel contact-form" onSubmit={composeEmail}>
            <div className="contact-fields">
              <label>Name<input name="name" autoComplete="name" required /></label>
              <label>Your email <span>(optional)</span><input name="email" type="email" autoComplete="email" /></label>
            </div>
            <label>Subject <span>(optional)</span><input name="subject" /></label>
            <label>Message<textarea name="message" rows={4} required /></label>
            {feedback && <p className="contact-feedback" role="alert">{feedback}</p>}
            <div className="contact-submit">
              <Button type="submit">Open email draft <span aria-hidden="true">↗</span></Button>
              <p>Opens in your email app.</p>
            </div>
          </form>
          <footer className="contact-footer">
            <span>{profile.name}</span>
            <a href="#hero">Back to top <span aria-hidden="true">↑</span></a>
          </footer>
        </div>
      </div>
    </section>
  )
}
