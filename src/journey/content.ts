export interface Panel {
  id: 'scale' | 'value'
  eyebrow: string
  title: string
  accent: string
  left: { heading: string; body: string }
  right: { heading: string; body: string }
  note?: { tag: string; title: string; detail: string }
  labels: { before: string; after: string }
  /** What each picture shows, for screen readers. */
  alt: { before: string; after: string }
}

export const PANELS: readonly Panel[] = [
  {
    id: 'scale',
    eyebrow: '01 / Scale',
    title: 'Up your',
    accent: 'traffic ceiling',
    left: {
      heading: 'Demos break at a hundred.',
      body: 'A prototype is built for one happy visitor. I add queues, caching and indexes so it holds for lakhs.',
    },
    right: {
      heading: 'Launch day, not crash day.',
      body: 'The limit is found in a load test, long before your users can find it for you.',
    },
    note: { tag: 'Included', title: 'Load test before launch', detail: 'Measured, fixed, measured again' },
    labels: { before: 'Before · AI draft', after: 'After · production' },
    alt: {
      before: 'A demo app failing with a 503 error under 112 visitors.',
      after: 'The same app healthy, serving 1,00,000 users with fast responses.',
    },
  },
  {
    id: 'value',
    eyebrow: '02 / Value',
    title: 'Up your',
    accent: 'perceived value',
    left: {
      heading: 'Same idea. Real product.',
      body: 'Visitors judge in seconds. A generic AI layout reads as a weekend project; a considered one reads as a company.',
    },
    right: {
      heading: 'Charge what it’s worth.',
      body: 'When a product looks and behaves as if it was engineered, people trust it, and pay for it.',
    },
    labels: { before: 'Perceived value ◆◇◇◇◇', after: '◆◆◆◆◆ Premium' },
    alt: {
      before: 'A generic AI-generated landing page with placeholder text and a runtime error.',
      after: 'A finished booking page with a real listing, price and reserve button.',
    },
  },
]

export const FOOTNOTE = 'Illustrative examples, not client data.'
