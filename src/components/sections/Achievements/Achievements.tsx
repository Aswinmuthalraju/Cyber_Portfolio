import type { Achievement, AchievementCategory } from '@/data/achievements'
import { achievements } from '@/data/achievements'
import SectionHeader from '@/components/ui/SectionHeader'

const CATEGORY_ACCENT: Record<AchievementCategory, string> = {
  Hackathon: 'var(--accent-cyan)',
  Certification: 'var(--accent-green)',
  Workshop: 'var(--accent-blue)',
  Milestone: 'var(--accent-blue)',
}

/** Minimal stroke icons per category. */
function CategoryIcon({ category, color }: { category: AchievementCategory; color: string }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (category) {
    case 'Hackathon': // trophy
      return (
        <svg {...common}>
          <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
          <path d="M7 6H4a2 2 0 0 0 2 4M17 6h3a2 2 0 0 1-2 4" />
        </svg>
      )
    case 'Certification': // ribbon check
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="6" />
          <path d="M9 14l-1.5 7L12 18l4.5 3L15 14M9.5 9l2 2 3.5-3.5" />
        </svg>
      )
    case 'Workshop': // spark
      return (
        <svg {...common}>
          <path d="M13 2L4 14h6l-1 8 9-12h-6z" />
        </svg>
      )
    case 'Milestone': // flag
      return (
        <svg {...common}>
          <path d="M5 21V4M5 4h12l-2.5 4L17 12H5" />
        </svg>
      )
  }
}

function AchievementCard({ achievement }: { achievement: Achievement }) {
  const accent = CATEGORY_ACCENT[achievement.category]
  const isLarge = achievement.size === 'large'

  return (
    <div className={`glass-panel flex flex-col p-6 ${isLarge ? 'sm:col-span-2 sm:p-8' : ''}`}>
      <div>
        <span className="inline-flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg border"
            style={{
              borderColor: `color-mix(in srgb, ${accent} 40%, transparent)`,
              background: 'rgb(255 255 255 / 4%)',
            }}
          >
            <CategoryIcon category={achievement.category} color={accent} />
          </span>
          <span className="text-sm" style={{ color: accent }}>
            {achievement.category}
          </span>
        </span>
      </div>

      <h3
        className={`mt-4 font-display font-bold ${isLarge ? 'text-2xl md:text-3xl' : 'text-lg'}`}
        style={{ color: 'var(--text-heading)' }}
      >
        {achievement.title}
      </h3>

      <p className={`mt-2 leading-relaxed ${isLarge ? 'text-base' : 'text-sm'}`} style={{ color: 'var(--text-body)' }}>
        {achievement.description}
      </p>

      {achievement.date && (
        <p
          className="mt-auto pt-4 text-sm"
          style={{ color: 'var(--text-meta)' }}
        >
          {achievement.date}
        </p>
      )}
    </div>
  )
}

export default function Achievements() {
  return (
    <section
      id="achievements"
      tabIndex={-1}
      className="site-section"
    >
      <div className="section-layout">
        <div className="section-copy">
          <SectionHeader title="Achievements" />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
