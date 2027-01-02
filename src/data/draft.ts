/*
 * The message a button carries down to Contact, so the visitor picks how to reach out
 * without typing it again. Kept outside React: the buttons and Contact sit far apart.
 * Held for the tab's session too, so a project page can send one to the home page.
 */
export interface Draft {
  subject: string
  body: string
}

const KEY = 'draft'

// Storage can be missing or refused; the message then lasts only as long as the page.
const restore = (): Draft | null => {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<Draft> | null
    return typeof stored?.subject === 'string' && typeof stored.body === 'string' ? (stored as Draft) : null
  } catch {
    return null
  }
}

const keep = (next: Draft | null): void => {
  try {
    if (next) sessionStorage.setItem(KEY, JSON.stringify(next))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Nothing to do: the message is still held in memory.
  }
}

let draft: Draft | null = restore()
const listeners = new Set<() => void>()

export const draftStore = {
  get: (): Draft | null => draft,
  set(next: Draft | null): void {
    draft = next
    keep(next)
    listeners.forEach((hear) => hear())
  },
  subscribe(hear: () => void): () => void {
    listeners.add(hear)
    return () => void listeners.delete(hear)
  },
}

export const offerDraft = (offer: string): Draft => ({
  subject: offer,
  body: `Hello,\n\nI would like to ask about the ${offer}.\n\nMy app: (add a link)`,
})

export const projectDraft: Draft = {
  subject: 'New project',
  body: 'Hello,\n\nI have an app I would like to talk about.\n\nMy app: (add a link)',
}

export const likeDraft = (name: string, service: string): Draft => ({
  subject: `A project like ${name}: ${service}`,
  body: `Hello,\n\nI would like to build something like ${name}.\n\nMy app: (add a link)`,
})

export const mailHref = (email: string, message: Draft | null): string =>
  message ? `mailto:${email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.body)}` : `mailto:${email}`
