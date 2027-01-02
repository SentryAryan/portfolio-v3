import { draftStore, offerDraft } from '../data/draft'

/** The ask that closes the page, just before the ways to get in touch. */
export function ShowApp() {
  return (
    <section id="ask" aria-labelledby="ask-heading" className="px-6 pt-32">
      <div className="mx-auto grid max-w-6xl items-end gap-x-16 gap-y-6 lg:grid-cols-[7fr_5fr]">
        <h2 id="ask-heading" data-reveal className="max-w-[6em] font-display text-[clamp(2.75rem,6.6vw,7.5rem)] font-bold leading-[0.95]">
          Show me your app.
        </h2>
        <div data-reveal>
          <p className="max-w-md text-xl leading-snug">Send a link and what worries you about it. I will tell you where I would look first.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
            <a className="btn-primary" href="#contact" onClick={() => draftStore.set(offerDraft('Launch audit'))} data-track="Book a launch audit">
              Book a launch audit
            </a>
            <a className="py-2 font-semibold underline underline-offset-4" href="#contact" onClick={() => draftStore.set(null)} data-track="Write to me">
              Write to me
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
