import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { draftStore, likeDraft } from '../data/draft'
import type { Shipped } from '../data/showcase'
import { scroller } from '../scroll/scroller'

interface ProjectDialogProps {
  projects: readonly Shipped[]
  /** Which one is open, or null when closed. */
  index: number | null
  onChange: (index: number | null) => void
}

const two = (value: number): string => String(value).padStart(2, '0')

/** One project, opened large: the screen on the left, the service it stands for on the right. */
export function ProjectDialog({ projects, index, onChange }: ProjectDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [detailed, setDetailed] = useState(false)
  const open = index !== null

  useEffect(() => {
    const element = dialog.current
    if (!element || !open) return
    element.showModal()
    scroller.hold(true)
    return () => {
      element.close()
      scroller.hold(false)
    }
  }, [open])

  const work = index === null ? null : projects[index]
  const step = (by: number) => index !== null && onChange((index + by + projects.length) % projects.length)

  return (
    <dialog
      ref={dialog}
      className="project"
      aria-labelledby="project-title"
      data-lenis-prevent
      // Escape closes the element itself; the state has to follow.
      onClose={() => onChange(null)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') step(-1)
        if (event.key === 'ArrowRight') step(1)
      }}
      onClick={(event) => event.target === event.currentTarget && onChange(null)}
    >
      {work && index !== null && (
        <div className="project-panel">
          <p className="project-count">
            <strong>{two(index + 1)}</strong> / {two(projects.length)}
          </p>
          <button type="button" className="project-round project-close" aria-label="Close" onClick={() => onChange(null)}>
            <X size={20} aria-hidden="true" />
          </button>

          <div className="project-screen">
            <button type="button" className="project-round" aria-label="Previous project" onClick={() => step(-1)}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <img src={work.image} alt={`${work.name}: ${work.summary}`} width={880} height={550} />
            <button type="button" className="project-round" aria-label="Next project" onClick={() => step(1)}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="project-info">
            <h3 id="project-title" className="font-display">
              {work.name}
              <span>{work.service}</span>
            </h3>
            <p>{work.summary}</p>
            <dl>
              <dt>Platforms</dt>
              <dd>{work.platforms}</dd>
              <dt>Built with</dt>
              <dd>{work.stack}</dd>
              <dt>Timeline</dt>
              <dd>
                {work.timeline} <small>estimate</small>
              </dd>
            </dl>
            <button type="button" className="project-brief" aria-expanded={detailed} onClick={() => setDetailed((value) => !value)}>
              {detailed ? <Minus size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
              {detailed ? 'Hide what was built' : 'Show what was built'}
            </button>
            {detailed && (
              <ul>
                {work.built.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <p className="project-links">
              {work.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                  <ArrowUpRight size={13} aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </p>
            <a
              className="btn-primary project-cta"
              href="#contact"
              data-track="Build something like this"
              // Closed first: the page is held still while the dialog is up.
              onClick={() => {
                draftStore.set(likeDraft(work.name, work.service))
                flushSync(() => onChange(null))
              }}
            >
              Build something like this
            </a>
          </div>
        </div>
      )}
    </dialog>
  )
}
