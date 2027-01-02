import { useState } from 'react'
import { draftStore, type Draft } from '../data/draft'

/** Says what message is waiting, for the channels that cannot be filled in from here. */
export function DraftNote({ draft }: { draft: Draft }) {
  const [copied, setCopied] = useState('Copy message')

  // The clipboard is missing altogether in some in-app browsers, so catch that too.
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft.body)
      setCopied('Copied')
    } catch {
      setCopied('Could not copy')
    }
  }

  return (
    <div role="status" className="mt-8 rounded-2xl border border-saffron/50 p-5">
      <p className="text-parchment">
        Your message about <strong className="text-saffron">{draft.subject}</strong> is ready.
      </p>
      <p className="mt-1 text-sm text-muted">Email opens with it filled in. For LinkedIn or Upwork, copy it and paste it there.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-ghost" onClick={() => void copy()}>
          {copied}
        </button>
        <button type="button" className="px-2 text-sm text-muted underline underline-offset-4" onClick={() => draftStore.set(null)}>
          Clear it
        </button>
      </div>
    </div>
  )
}
