/**
 * PostHog, loaded after the page is up so it never competes with the loading
 * screen. Events raised before it arrives are held, and nothing here can fail
 * the page: without a token it does nothing.
 */
import type { PostHog } from 'posthog-js'
import { isOwnVisit } from './own'

type Properties = Record<string, string | number | boolean>

/** The project also receives other apps, so every event says which site it came from. */
const SITE = 'portfolio'

let client: PostHog | null = null
let queue: [string, Properties][] | null = []

export function track(event: string, properties: Properties = {}): void {
  // Sent by beacon once the page is going, or the event is lost with it.
  if (client) client.capture(event, properties, document.visibilityState === 'hidden' ? { transport: 'sendBeacon' } : undefined)
  else queue?.push([event, properties])
}

export async function initAnalytics(): Promise<void> {
  const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN
  if (!token) {
    queue = null
    if (import.meta.env.DEV) {
      reportError(
        new Error(
          'VITE_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_PROJECT_TOKEN is configured',
        ),
      )
    }
    return
  }
  const own = isOwnVisit(window.location.search)
  try {
    const { default: posthog } = await import('posthog-js')
    posthog.init(token, {
      api_host: import.meta.env.VITE_POSTHOG_HOST,
      defaults: '2026-08-30',
      capture_performance: { web_vitals: true },
      capture_exceptions: true,
      // Set before the first pageview goes out, so that one carries it too.
      // Registered values persist in the browser, so an unmarked one has to drop the mark.
      loaded: (ready) => {
        ready.register({ site: SITE })
        if (own) ready.register({ internal: true })
        else ready.unregister('internal')
      },
    })
    client = posthog
    for (const [event, properties] of queue ?? []) posthog.capture(event, properties)
  } catch {
    // Blocked or offline: the page carries on without analytics.
  } finally {
    queue = null
  }
}
