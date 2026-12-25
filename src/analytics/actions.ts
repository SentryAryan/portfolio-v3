/** What a press on the page was, without carrying any address or number along. */
export interface Pressed {
  /** `data-track` where the element names itself. */
  track?: string
  href?: string
  label?: string
  text?: string
}

const MAX_LABEL = 60

export function describePress({ track, href, label, text }: Pressed): { label: string; destination: string } {
  const scheme = href?.startsWith('mailto:') ? 'email' : href?.startsWith('tel:') ? 'phone' : ''
  const destination = scheme || (href?.startsWith('http') ? new URL(href).hostname : (href ?? ''))
  // A mail or phone link's words are the address itself, so only its kind is kept.
  const words = track || scheme || label || text || destination
  return { label: words.replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL), destination }
}
