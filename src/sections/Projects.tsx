import { useId, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpRight, ChevronDown, Maximize2 } from 'lucide-react'
import { snapshot } from '../components/nav/aperture'
import { SectionHeading } from '../components/SectionHeading'
import { FILTERS, PROJECTS, filterProjects, type Filter, type Project } from '../data/projects'
import { LINKS } from '../data/site'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ThemedScreen } from '../showcase/ThemedScreen'
import { pageFor } from '../work/pages'
import { ProjectDialog } from '../showcase/ProjectDialog'
import { Plot } from '../showcase/Plot'
import '../showcase/showcase.css'

/** The projects that have a screen to open, in the order the dialog steps through them. */
const VIEWS = PROJECTS.flatMap((project) => (project.view ? [project.view] : []))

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
    <div className="mt-4 border-t border-parchment/10 pt-3">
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
          <div key={term} className="grid gap-1">
            <dt className="text-xs uppercase tracking-wider text-muted">{term}</dt>
            <dd className="text-parchment/90">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const number = PROJECTS.indexOf(project) + 1
  const { view } = project
  const page = pageFor(project)
  const face = (
    <>
      <ThemedScreen image={view?.image} />
    </>
  )

  return (
    // The house stands by itself; only the words below it sit on a card.
    <article data-sfx className="project-house group flex flex-col">
      {view ? (
        <button type="button" aria-haspopup="dialog" aria-label={`Open ${project.name}`} onClick={onOpen} className="block w-full cursor-pointer text-left">
          {face}
        </button>
      ) : (
        face
      )}
      {/* The words open the project too; its own links and buttons keep their jobs. */}
      <div
        className={view ? 'glass mt-3 flex flex-1 cursor-pointer flex-col p-4' : 'glass mt-3 flex flex-1 flex-col p-4'}
        onClick={view ? (event) => !(event.target as Element).closest('a, button, dl') && onOpen() : undefined}
      >
      <span className="flex items-center justify-between gap-2 font-display text-sm text-gold">
        {String(number).padStart(2, '0')}
        {view && <Maximize2 size={14} aria-hidden="true" />}
      </span>
      <h3 className="mt-1 font-display text-xl font-bold text-parchment transition-colors group-hover:text-saffron">{project.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{project.summary}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${project.name} categories`}>
        {project.tags.map((tag) => (
          <li key={tag} className="chip">
            {tag}
          </li>
        ))}
      </ul>
      {page && (
        <a href={`/work/${page.id}`} aria-label={`${project.name} project page`} data-track={`Project page ${project.name}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-saffron hover:text-ember">
          Project page <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      )}
      <ArchitectureDrawer project={project} />
      </div>
    </article>
  )
}

export function Projects() {
  const [filter, setFilter] = useState<Filter>('All')
  const visible = filterProjects(PROJECTS, filter)
  const reducedMotion = useReducedMotion()
  const [opened, setOpened] = useState<number | null>(null)
  // The same snapshot as the gallery: the dialog has to be up before the blades part.
  const open = (index: number) =>
    reducedMotion ? setOpened(index) : void snapshot(() => flushSync(() => setOpened(index)))

  return (
    <section id="projects" aria-labelledby="projects-heading" className="section-pad">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="lg:max-w-3xl">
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
          <div className="project-street mt-8 grid gap-x-9 gap-y-10 sm:grid-cols-2">
            {visible.map((project) => (
              <ProjectCard key={project.name} project={project} onOpen={() => project.view && open(VIEWS.indexOf(project.view))} />
            ))}
            <Plot />
          </div>
          <a data-reveal href={LINKS.otherTaste} data-track="Switch portfolio" className="btn-ghost mt-10">
            Switch taste: see this portfolio another way <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
      <ProjectDialog projects={VIEWS} index={opened} onChange={setOpened} />
    </section>
  )
}
