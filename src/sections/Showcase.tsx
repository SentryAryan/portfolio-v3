import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ArrowRight, Maximize2 } from 'lucide-react'
import { snapshot } from '../components/nav/aperture'
import { SHOWCASE } from '../data/showcase'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Figures } from '../showcase/Figures'
import { ProjectDialog } from '../showcase/ProjectDialog'
import { ThemedScreen } from '../showcase/ThemedScreen'
import { useGallery } from '../showcase/useGallery'
import '../showcase/showcase.css'

/** Shipped work, in a row that drifts past for ever and can be dragged either way. */
export function Showcase() {
  const reducedMotion = useReducedMotion()
  const track = useRef<HTMLUListElement>(null)
  const [opened, setOpened] = useState<number | null>(null)
  useGallery(track, reducedMotion, opened !== null)
  // A second copy lets the row wrap round without a seam. Without motion there is nothing to wrap.
  const cards = reducedMotion ? SHOWCASE : [...SHOWCASE, ...SHOWCASE]
  // A card opens behind the aperture, like a jump from the navbar. The dialog has to be up before the blades part.
  const open = (index: number) =>
    reducedMotion ? setOpened(index) : void snapshot(() => flushSync(() => setOpened(index)))

  return (
    <section
      id="showcase"
      aria-labelledby="showcase-heading"
      className={reducedMotion ? 'showcase showcase-static' : 'showcase'}
    >
      <Figures />
      <div className="showcase-stage">
        <header>
          <p>[ Selected work ]</p>
          <h2 id="showcase-heading" className="font-display">
            Shipped to <span>production</span>
          </h2>
        </header>
        <div className="showcase-window">
          <ul ref={track} className="showcase-track" role="list">
            {cards.map((work, position) => {
              const index = position % SHOWCASE.length
              const copy = position >= SHOWCASE.length
              return (
                <li key={position} aria-hidden={copy || undefined}>
                  <button type="button" aria-haspopup="dialog" data-track={`Open ${work.name}`} tabIndex={copy ? -1 : undefined} onClick={() => open(index)}>
                    <ThemedScreen image={work.image} />
                    {/* The house stands on the street by itself; only the words sit on a card. */}
                    <span className="showcase-words">
                      <span className="showcase-kind">
                        {work.kind} · {work.name}
                        <Maximize2 size={13} aria-hidden="true" />
                      </span>
                      <span className="showcase-summary">{work.summary}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <a href="#projects" className="btn-ghost showcase-more">
          See how they are built <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
      <ProjectDialog projects={SHOWCASE} index={opened} onChange={setOpened} />
    </section>
  )
}
