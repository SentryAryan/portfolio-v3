import { ChevronDown } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { FAQ } from '../data/services'

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="section-pad">
      <div className="mx-auto w-full max-w-3xl px-6">
        <SectionHeading id="faq-heading" eyebrow="Questions" title="Before you write." />
        <div className="mt-10 space-y-3">
          {FAQ.map((item) => (
            <details key={item.q} data-reveal className="glass group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-parchment">
                {item.q}
                <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-gold transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
