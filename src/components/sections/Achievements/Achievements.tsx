import { achievements } from '@/data/achievements'

export default function Achievements() {
  const large = achievements.filter((a) => a.size === 'large')
  const rest = achievements.filter((a) => a.size !== 'large')

  return (
    <section
      id="achievements"
      data-section="achievements"
      className="relative flex min-h-screen w-full flex-col justify-start px-6 pt-40 pb-16 pointer-events-none md:justify-center md:py-24 md:px-16"
    >
      <div className="pointer-events-auto max-w-3xl">
        <p
          className="mb-4 font-display text-xs tracking-[0.35em] uppercase"
          style={{ color: 'var(--text-meta)' }}
        >
          06 — ACHIEVEMENTS
        </p>

        <h2
          className="font-display font-bold uppercase leading-[0.95] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(2.25rem, 5.5vw, 4.5rem)', color: 'var(--text-heading)' }}
        >
          Achievements
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5">
          {large.map((achievement) => (
            <div
              key={achievement.id}
              className="rounded-lg border border-white/10 p-8"
              style={{ background: 'rgb(255 255 255 / 3%)' }}
            >
              {achievement.date && (
                <p
                  className="font-display text-xs tracking-[0.25em] uppercase"
                  style={{ color: 'var(--text-meta)' }}
                >
                  {achievement.date}
                </p>
              )}
              <h3
                className="mt-2 font-display text-2xl font-bold md:text-3xl"
                style={{ color: 'var(--text-heading)' }}
              >
                {achievement.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--text-body)' }}>
                {achievement.description}
              </p>
            </div>
          ))}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {rest.map((achievement) => (
              <div
                key={achievement.id}
                className="rounded-lg border border-white/10 p-6"
                style={{ background: 'rgb(255 255 255 / 3%)' }}
              >
                {achievement.date && (
                  <p
                    className="font-display text-xs tracking-[0.25em] uppercase"
                    style={{ color: 'var(--text-meta)' }}
                  >
                    {achievement.date}
                  </p>
                )}
                <h3
                  className="mt-2 font-display text-lg font-bold"
                  style={{ color: 'var(--text-heading)' }}
                >
                  {achievement.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-body)' }}>
                  {achievement.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
