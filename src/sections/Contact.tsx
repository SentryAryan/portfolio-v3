import { useState, useSyncExternalStore } from 'react'
import { ArrowUpRight, BriefcaseBusiness, Code, Handshake, Mail, Phone, type LucideIcon } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { draftStore, mailHref } from '../data/draft'
import { maskPhone } from '../data/phone'
import { LINKS, MODEL_CREDIT, PHONE_VISIBILITY, PROFILE } from '../data/site'
import { DraftNote } from './DraftNote'

interface Channel {
  label: string
  value: string
  href: string
  icon: LucideIcon
}

const CHANNELS: Channel[] = [
  { label: 'GitHub', value: 'SentryAryan', href: LINKS.github, icon: Code },
  { label: 'Email', value: LINKS.email, href: `mailto:${LINKS.email}`, icon: Mail },
  { label: 'LinkedIn', value: 'View profile', href: LINKS.linkedin, icon: BriefcaseBusiness },
  { label: 'Upwork', value: 'View profile', href: LINKS.upwork, icon: Handshake },
]

const YEAR = new Date().getFullYear()

const CARD = 'glass flex w-full min-w-0 items-center gap-4 p-5 text-left'

function CardBody({ label, value, icon: Icon }: Pick<Channel, 'label' | 'value' | 'icon'>) {
  return (
    <>
      <Icon className="shrink-0 text-saffron" size={22} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs uppercase tracking-wider text-muted">{label}</span>
        <span className="block text-parchment [overflow-wrap:anywhere]">
          {/* A long address breaks before the @ rather than being cut off. */}
          {value.split('@')[0]}
          {value.includes('@') && (
            <>
              <wbr />@{value.split('@')[1]}
            </>
          )}
        </span>
      </span>
    </>
  )
}

function ChannelCard({ href, ...body }: Channel) {
  return (
    <a href={href} className={href.startsWith('tel:') ? `${CARD} ph-no-capture` : CARD} {...(href.startsWith('https') && { target: '_blank', rel: 'noreferrer' })}>
      <CardBody {...body} />
      <ArrowUpRight className="shrink-0 text-muted" size={18} aria-hidden="true" />
    </a>
  )
}

function PhoneCard() {
  const [revealed, setRevealed] = useState(PHONE_VISIBILITY === 'public')

  if (revealed) return <ChannelCard label="Phone" value={LINKS.phone} href={`tel:${LINKS.phone}`} icon={Phone} />

  return (
    <button type="button" className={`${CARD} ph-no-capture`} data-track="Reveal phone" onClick={() => setRevealed(true)}>
      <CardBody label="Phone · click to reveal" value={maskPhone(LINKS.phone)} icon={Phone} />
    </button>
  )
}

export function Contact() {
  const draft = useSyncExternalStore(draftStore.subscribe, draftStore.get, draftStore.get)

  return (
    <section id="contact" aria-labelledby="contact-heading" className="flex min-h-svh flex-col pt-28">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6">
        <div className="lg:max-w-2xl">
          <SectionHeading id="contact-heading" eyebrow="Contact" title="Let's build something that lasts." />
          <p data-reveal className="mt-6 text-lg text-muted">
            Have a prototype that needs to survive real users? Tell me about it.
          </p>
          {draft && <DraftNote key={draft.body} draft={draft} />}
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {CHANNELS.map((channel) => (
              <div key={channel.label} data-reveal className="grid min-w-0">
                <ChannelCard {...channel} href={channel.label === 'Email' ? mailHref(LINKS.email, draft) : channel.href} />
              </div>
            ))}
            {PHONE_VISIBILITY !== 'hidden' && (
              <div data-reveal className="grid min-w-0">
                <PhoneCard />
              </div>
            )}
          </div>
        </div>
      </div>
      <footer className="mt-20 border-t border-gold/15 py-8">
        <p className="mx-auto max-w-6xl px-6 text-sm text-muted">
          © {YEAR} {PROFILE.name}. Built with React Three Fiber.
        </p>
        <p className="mx-auto mt-2 max-w-6xl px-6 text-xs text-muted">
          <a href={MODEL_CREDIT.href} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {MODEL_CREDIT.text}
          </a>
        </p>
      </footer>
    </section>
  )
}
