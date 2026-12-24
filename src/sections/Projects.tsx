import { useId, useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { FILTERS, PROJECTS, filterProjects, type Filter, type Project } from '../data/projects'
import { LINKS } from '../data/site'

function ArchitectureDrawer({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const panel = useId()
  const rows = [
    ['Stack', project.stack.join(', ')],
    ['Data & cache', project.architecture.data],
    ['Auth', project.architecture.auth],
    ['Bottleneck solved', project.architecture.problem],
  ].filter((row): row is [string, string] => Boolean(row[1]))

  return (
    <div className="mt-6 border-t border-parchment/10 pt-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-sm font-medium text-gold hover:text-saffron"
      >
        Architecture
        <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <dl id={panel} hidden={!open} className="mt-4 space-y-3 text-sm">
        {rows.map(([term, detail]) => (
          <div key={term} className="grid gap-1 sm:grid-cols-[8.5rem_1fr]">
            <dt className="text-xs uppercase tracking-wider text-muted">{term}</dt>
            <dd className="text-parchment/90">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const number = PROJECTS.indexOf(project) + 1

  return (
    <article data-sfx className="glass group p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-sm text-gold">{String(number).padStart(2, '0')}</p>
          <h3 className="mt-1 font-display text-2xl font-bold text-parchment transition-colors group-hover:text-saffron">
            {project.name}
          </h3>
        </div>
        {project.url && (
          <a href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} (new tab)`} className="text-muted hover:text-saffron">
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
      <p className="mt-3 leading-relaxed text-muted">{project.summary}</p>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${project.name} categories`}>
        {project.tags.map((tag) => (
          <li key={tag} className="chip">
            {tag}
          </li>
        ))}
      </ul>
      <ArchitectureDrawer project={project} />
    </article>
  )
}

export function Projects() {
  const [filter, setFilter] = useState<Filter>('All')
  const visible = filterProjects(PROJECTS, filter)

  return (
    <section id="projects" aria-labelledby="projects-heading" className="section-pad">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="lg:max-w-xl">
          <SectionHeading id="projects-heading" eyebrow="Selected work" title="Platforms carried to completion." />
          <div data-reveal role="group" aria-label="Filter projects" className="mt-10 flex flex-wrap gap-2">
            {FILTERS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === filter}
                onClick={() => setFilter(option)}
                className="chip chip-button text-sm"
              >
                {option}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {visible.length} projects shown
          </p>
          <div className="mt-8 space-y-8">
            {visible.map((project) => (
              <ProjectCard key={project.name} project={project} />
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
