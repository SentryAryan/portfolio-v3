import { SectionHeading } from '../components/SectionHeading'
import { STACK } from '../data/stack'

export function TechStack() {
  return (
    <section id="stack" aria-labelledby="stack-heading" className="section-pad flex min-h-svh items-center">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="lg:ml-auto lg:max-w-2xl">
          <SectionHeading id="stack-heading" eyebrow="Tech stack" title="The tools I wield." />
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {STACK.map((group) => (
              <div key={group.title} data-reveal className="glass p-6">
                <h3 className="border-b border-gold/25 pb-3 text-sm font-semibold uppercase tracking-wider text-gold">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-3 text-parchment">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span className="size-1.5 rotate-45 bg-saffron" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
