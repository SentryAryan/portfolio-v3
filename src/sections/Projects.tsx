import { ArrowUpRight } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { PROJECTS, type Project } from '../data/projects'
import { LINKS } from '../data/site'

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article data-reveal className="glass group p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-sm text-gold">{String(index + 1).padStart(2, '0')}</p>
          <h3 className="mt-1 font-display text-2xl font-bold text-parchment transition-colors group-hover:text-saffron">
            {project.name}
          </h3>
        </div>
        {project.url && (
          <a href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.name}`} className="text-muted hover:text-saffron">
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
      <p className="mt-3 leading-relaxed text-muted">{project.summary}</p>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${project.name} technologies`}>
        {project.stack.map((tech) => (
          <li key={tech} className="chip">
            {tech}
          </li>
        ))}
      </ul>
    </article>
  )
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="py-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="lg:max-w-xl">
          <SectionHeading id="projects-heading" eyebrow="Selected work" title="Platforms carried to completion." />
          <div className="mt-12 space-y-8">
            {PROJECTS.map((project, index) => (
              <ProjectCard key={project.name} project={project} index={index} />
            ))}
          </div>
          <a data-reveal href={LINKS.portfolio} target="_blank" rel="noreferrer" className="btn-ghost mt-10">
            More on my current portfolio <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
