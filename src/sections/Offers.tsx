import { ArrowUpRight, Check } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { draftStore, offerDraft } from '../data/draft'
import { OFFERS } from '../data/services'

export function Offers() {
  return (
    <section id="offers" aria-labelledby="offers-heading" className="section-pad">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionHeading id="offers-heading" eyebrow="Offers" title="Three ways to start." />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {OFFERS.map((offer) => (
            <li key={offer.name} data-reveal className="glass flex flex-col p-6">
              <h3 className="font-display text-xl font-bold text-parchment">{offer.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{offer.body}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-parchment/90">
                {offer.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-saffron" />
                    {item}
                  </li>
                ))}
              </ul>
              <a href="#contact" onClick={() => draftStore.set(offerDraft(offer.name))} data-track={`Ask about ${offer.name}`} className="btn-ghost mt-6 justify-center">
                Ask about this <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
