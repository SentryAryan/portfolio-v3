import { Activity, Gauge, ShieldCheck } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'

const STRENGTHS = [
  {
    icon: ShieldCheck,
    title: 'Resilience',
    body: 'Failures are expected, so they are handled: retries, timeouts and graceful fallbacks instead of blank screens.',
  },
  {
    icon: Activity,
    title: 'Reliability',
    body: 'Typed boundaries, honest data models and checks that catch a mistake before a user does.',
  },
  {
    icon: Gauge,
    title: 'Speed under load',
    body: 'Sensible queries, caching and queues, so the thousandth request feels like the first.',
  },
]

export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="section-pad flex min-h-svh items-center">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="lg:ml-auto lg:max-w-xl">
          <SectionHeading id="about-heading" eyebrow="Philosophy" title="Strength is what holds under weight." />
          <p data-reveal className="mt-6 text-lg leading-relaxed text-muted">
            A demo only has to work once. A product has to work for everyone, all at once, on a bad network, at the
            worst moment. I take apps that were built fast, often with AI, and give them the backbone to carry real
            traffic.
          </p>
          <ul className="mt-10 space-y-4">
            {STRENGTHS.map(({ icon: Icon, title, body }) => (
              <li key={title} data-reveal className="glass flex gap-4 p-5">
                <Icon className="mt-1 shrink-0 text-saffron" size={22} aria-hidden="true" />
                <div>
                  <h3 className="font-semibold text-parchment">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
