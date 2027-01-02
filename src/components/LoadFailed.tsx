import { useEffect } from 'react'

/** Shown when a page's code does not arrive, in place of a blank screen. */
export function LoadFailed() {
  useEffect(() => document.getElementById('boot')?.remove(), [])

  return (
    <main className="px-6 py-32 text-center">
      <h1 className="font-display text-3xl font-bold text-parchment">This page did not load.</h1>
      <button type="button" className="btn-primary mt-8" onClick={() => window.location.reload()}>
        Try again
      </button>
    </main>
  )
}
