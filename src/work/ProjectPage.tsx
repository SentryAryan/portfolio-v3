import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { initAnalytics } from '../analytics/analytics'
import { draftStore, offerDraft } from '../data/draft'
import { PROFILE } from '../data/site'
import { WORK, type Work } from '../data/work'
import { useSettings } from '../settings/store'
import { nextPage } from './pages'

/** The loading screen is for the 3D scene, which these pages do not have. */
function usePage(title: string): void {
  const { theme } = useSettings()
  useEffect(() => {
    document.getElementById('boot')?.remove()
    void initAnalytics()
  }, [])
  useEffect(() => {
    document.title = `${title} · ${PROFILE.name}`
    document.documentElement.dataset.theme = theme
  }, [title, theme])
}

function Facts({ work }: { work: Work }) {
  const facts = [
    ['Data', work.data],
    ['Sign-in and access', work.auth],
    ['Bottleneck solved', work.solved],
    ['Where it started', work.startingPoint],
    ['What I changed', work.whatIChanged],
    ['What holds now', work.whatHoldsNow],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <dl className="mt-10 space-y-4">
      {facts.map(([term, detail]) => (
        <div key={term} className="glass p-5">
          <dt className="text-xs uppercase tracking-wider text-ember">{term}</dt>
          <dd className="mt-2 leading-relaxed text-parchment/90">{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ProjectPage({ id }: { id: string }) {
  const work = WORK.find((each) => each.id === id)
  usePage(work?.title ?? 'Project not found')
  const next = work && nextPage(work.id)

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <header className="flex items-center justify-between gap-4">
        <a href="/" className="font-display text-base font-bold tracking-widest text-parchment">
          {PROFILE.name.split(' ')[0].toUpperCase()}
          <span className="text-saffron">.</span>
        </a>
        <a href="/#projects" className="btn-ghost">
          <ArrowLeft size={16} aria-hidden="true" /> All work
        </a>
      </header>

      {work && next ? (
        <main className="py-14">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-ember">
            {[work.kind, work.status].filter(Boolean).join(' · ')}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold text-parchment sm:text-5xl">{work.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{work.summary}</p>
          {(work.liveUrl || work.repoUrl) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {work.liveUrl && (
                <a href={work.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
                  Open the live app <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              {work.repoUrl && (
                <a href={work.repoUrl} target="_blank" rel="noreferrer" className="btn-ghost">
                  Read the code
                </a>
              )}
            </div>
          )}
          {work.cover && (
            <img src={work.cover} alt={`${work.title} on screen`} width={880} height={550} className="mt-10 w-full rounded-2xl border border-gold/20" />
          )}
          <Facts work={work} />
          <ul aria-label="Built with" className="mt-8 flex flex-wrap gap-2">
            {work.stack.map((item) => (
              <li key={item} className="chip">
                {item}
              </li>
            ))}
          </ul>

          <nav aria-label="More work" className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-parchment/10 pt-8">
            <a href={`/work/${next.id}`} className="group">
              <span className="block text-xs uppercase tracking-wider text-muted">Next project</span>
              <span className="flex items-center gap-2 font-display text-xl text-gold group-hover:text-saffron">
                {next.title} <ArrowRight size={18} aria-hidden="true" />
              </span>
            </a>
            <a href="/#contact" onClick={() => draftStore.set(offerDraft('Launch audit'))} data-track="Book a launch audit" className="btn-primary">
              Book a launch audit
            </a>
          </nav>
        </main>
      ) : (
        <main className="py-24 text-center">
          <h1 className="font-display text-3xl font-bold text-parchment">That project is not here.</h1>
          <a href="/" className="btn-primary mt-8">
            Go to the home page
          </a>
        </main>
      )}
    </div>
  )
}
