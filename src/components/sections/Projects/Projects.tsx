import { profile } from '@/data/profile'
import { projects, type Project } from '@/data/projects'
import SectionHeader from '@/components/ui/SectionHeader'
import Button from '@/components/ui/Button'

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="project-links">
      {project.demo && (
        <a href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} live demo`}>
          Live demo <span aria-hidden="true">↗</span>
        </a>
      )}
      <a href={project.repository} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} source code`}>
        Source code <span aria-hidden="true">↗</span>
      </a>
    </div>
  )
}

function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <article id={project.id} tabIndex={-1} className={featured ? 'glass-panel project-feature' : 'project-row'}>
      {featured && (
        <div className="project-drawing" aria-hidden="true">
          <div className="floor-plan"><i /><i /><i /><i /><i /></div>
        </div>
      )}
      <div className="project-copy">
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {project.recognition && <p className="project-recognition">{project.recognition}</p>}
        <details>
          <summary>How it works</summary>
          <p>{project.detail}</p>
          <ul aria-label="Technologies">
            {project.stack.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </details>
        <ProjectLinks project={project} />
      </div>
    </article>
  )
}

export default function Projects() {
  const [featured, ...selected] = projects

  return (
    <section id="projects" tabIndex={-1} className="site-section">
      <div className="section-layout">
        <div className="section-copy">
          <SectionHeader title="Selected work" />
          <div className="project-list">
            <ProjectCard project={featured} featured />
            {selected.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
          <Button href={`${profile.github}?tab=repositories`} variant="secondary" target="_blank" rel="noopener noreferrer">
            More projects on GitHub <span aria-hidden="true">↗</span>
          </Button>
        </div>
      </div>
    </section>
  )
}
