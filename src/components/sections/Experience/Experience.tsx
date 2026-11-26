import { timeline } from '@/data/timeline'
import SectionHeader from '@/components/ui/SectionHeader'

export default function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="site-section">
      <div className="section-layout">
        <div className="section-copy section-copy--right">
          <SectionHeader title="Experience & education" />
          <ol className="experience-list">
            {timeline.map((event) => (
              <li key={event.id} className="experience-entry" data-kind={event.kind}>
                <p className="experience-date">{event.date}</p>
                <div>
                  <h3>{event.kind === 'projected' ? `Expected ${event.label.toLowerCase()}` : event.label}</h3>
                  {event.description && <p>{event.description}</p>}
                  {event.id === 'ossome-hacks-win' && <a href="#enforx">See ENFORX in selected work</a>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
