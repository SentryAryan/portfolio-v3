import { ArrowUpRight, BriefcaseBusiness, Code, Mail, Phone, type LucideIcon } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { LINKS, PROFILE } from '../data/site'

interface Channel {
  label: string
  value: string
  href: string | null
  icon: LucideIcon
}

const CHANNELS: Channel[] = [
  { label: 'GitHub', value: 'SentryAryan', href: LINKS.github, icon: Code },
  { label: 'Email', value: LINKS.email, href: `mailto:${LINKS.email}`, icon: Mail },
  { label: 'Phone', value: LINKS.phone, href: `tel:${LINKS.phone}`, icon: Phone },
  {
    label: 'LinkedIn',
    value: LINKS.linkedin ? 'View profile' : 'Coming soon',
    href: LINKS.linkedin,
    icon: BriefcaseBusiness,
  },
]

const YEAR = new Date().getFullYear()

function ChannelCard({ label, value, href, icon: Icon }: Channel) {
  const content = (
    <>
      <Icon className="shrink-0 text-saffron" size={22} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs uppercase tracking-wider text-muted">{label}</span>
        <span className="block truncate text-parchment">{value}</span>
      </span>
      {href && <ArrowUpRight className="shrink-0 text-muted" size={18} aria-hidden="true" />}
    </>
  )
  const className = 'glass flex items-center gap-4 p-5'

  if (!href) return <div className={`${className} opacity-60`}>{content}</div>

  return (
    <a href={href} className={className} {...(href.startsWith('https') && { target: '_blank', rel: 'noreferrer' })}>
      {content}
    </a>
  )
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="flex min-h-svh flex-col pt-28">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6">
        <div className="lg:max-w-2xl">
          <SectionHeading id="contact-heading" eyebrow="Contact" title="Let's build something that lasts." />
          <p data-reveal className="mt-6 text-lg text-muted">
            Have a prototype that needs to survive real users? Tell me about it.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {CHANNELS.map((channel) => (
              <div key={channel.label} data-reveal className="grid min-w-0">
                <ChannelCard {...channel} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <footer className="mt-20 border-t border-gold/15 py-8">
        <p className="mx-auto max-w-6xl px-6 text-sm text-muted">
          © {YEAR} {PROFILE.name}. Built with React Three Fiber.
        </p>
      </footer>
    </section>
  )
}
