import { useRef, useState } from 'react'
import { ArrowRight, Maximize2 } from 'lucide-react'
import { SHOWCASE } from '../data/showcase'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ProjectDialog } from '../showcase/ProjectDialog'
import { useGallery } from '../showcase/useGallery'
import '../showcase/showcase.css'

/** Shipped work, in a row that scrolls sideways as the page scrolls down. */
export function Showcase() {
  const reducedMotion = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLUListElement>(null)
  useGallery({ section, track }, reducedMotion)
  const [opened, setOpened] = useState<number | null>(null)

  return (
    <section
      id="showcase"
      ref={section}
      aria-labelledby="showcase-heading"
      className={reducedMotion ? 'showcase showcase-static' : 'showcase'}
    >
      <div className="showcase-stage">
        <header>
          <p>[ Selected work ]</p>
          <h2 id="showcase-heading" className="font-display">
            Shipped to <span>production</span>
          </h2>
        </header>
        <ul ref={track} role="list">
          {SHOWCASE.map((work, index) => (
            <li key={work.name}>
              <button type="button" aria-haspopup="dialog" onClick={() => setOpened(index)}>
                <img src={work.image} alt="" width={880} height={550} loading="lazy" decoding="async" />
                <span className="showcase-kind">
                  {work.kind} · {work.name}
                  <Maximize2 size={13} aria-hidden="true" />
                </span>
                <span className="showcase-summary">{work.summary}</span>
              </button>
            </li>
          ))}
        </ul>
        <a href="#projects" className="btn-ghost showcase-more">
          See how they are built <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
      <ProjectDialog projects={SHOWCASE} index={opened} onChange={setOpened} />
    </section>
  )
}
