import { describe, expect, test, vi } from 'vitest'
import { draftStore, mailHref, offerDraft } from './draft'

describe('the message a button carries to Contact', () => {
  test('fills the subject and body of the email', () => {
    const href = mailHref('a@b.co', offerDraft('Launch audit'))

    expect(href).toContain('mailto:a@b.co?subject=Launch%20audit&body=')
    expect(decodeURIComponent(href)).toContain('I would like to ask about the Launch audit.')
  })

  test('leaves the email plain when no button brought one', () => {
    expect(mailHref('a@b.co', null)).toBe('mailto:a@b.co')
  })

  test('tells Contact when it changes', () => {
    const heard = vi.fn()
    const stop = draftStore.subscribe(heard)
    draftStore.set(offerDraft('Launch audit'))
    draftStore.set(null)
    stop()
    draftStore.set(null)

    expect(heard).toHaveBeenCalledTimes(2)
    expect(draftStore.get()).toBeNull()
  })

  test('ignores a stored value that is not a message', async () => {
    vi.stubGlobal('sessionStorage', { getItem: () => '{"x":1}', setItem: () => {}, removeItem: () => {} })
    vi.resetModules()
    const { draftStore: fresh } = await import('./draft')

    expect(fresh.get()).toBeNull()
    vi.unstubAllGlobals()
  })

  test('is still waiting after the page is loaded again', async () => {
    const kept = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => kept.set(key, value),
      removeItem: (key: string) => kept.delete(key),
    })
    vi.resetModules()
    const before = await import('./draft')
    before.draftStore.set(before.offerDraft('Launch audit'))
    vi.resetModules()
    const after = await import('./draft')

    expect(after.draftStore.get()?.subject).toBe('Launch audit')
    vi.unstubAllGlobals()
  })
})
