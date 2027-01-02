import { ArrowUpRight } from 'lucide-react'
import { draftStore, projectDraft } from '../data/draft'

/** The empty plot at the end of the street: the visitor's own app, drawn before it is built. */
export function Plot() {
  return (
    <a data-sfx href="#contact" onClick={() => draftStore.set(projectDraft)} data-track="Your app plot" className="plot group">
      <svg viewBox="0 0 400 362" aria-hidden="true">
        <path className="plot-dashed" d="M8 100H392V360M8 100V360" />
        <path d="M200 210v52M174 236h52" />
      </svg>
      <svg viewBox="0 0 400 140" aria-hidden="true">
        <path className="plot-dashed plot-dig" d="M8 0V132H392V0" />
      </svg>
      <span className="glass mt-3 flex flex-1 flex-col p-4">
        <span className="font-display text-xl font-bold text-parchment transition-colors group-hover:text-saffron">Your app</span>
        <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">This plot is free.</span>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-saffron">
          Start a project <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </span>
    </a>
  )
}
