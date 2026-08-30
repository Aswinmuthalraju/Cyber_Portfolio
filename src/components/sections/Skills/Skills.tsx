import { skillGroups } from '@/data/skills'

export default function Skills() {
  return (
    <section
      id="skills"
      data-section="skills"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-16"
    >
      <div className="pointer-events-auto max-w-3xl">
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase"
          style={{ color: 'var(--text-meta)' }}
        >
          03 — SKILLS
        </p>

        <h2
          className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)', color: 'var(--text-heading)' }}
        >
          Skills
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-lg border border-white/10 p-5"
              style={{ background: 'rgb(255 255 255 / 2%)' }}
            >
              <h3
                className="font-display text-xs tracking-[0.25em] uppercase"
                style={{ color: 'var(--text-meta)' }}
              >
                {group.name}
              </h3>

              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li key={skill.id}>
                    <span
                      title={skill.context}
                      className="inline-block cursor-default rounded-full border border-white/15 px-3 py-1 text-xs transition-colors duration-300 hover:border-accent-cyan hover:text-accent-cyan"
                      style={{ color: 'var(--text-body)' }}
                    >
                      {skill.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
