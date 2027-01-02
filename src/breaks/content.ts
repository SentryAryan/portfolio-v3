/** The four rooms: what breaks, how it is fixed, and the button that tries to break it. */
export interface Layer {
  name: string
  room: 'access' | 'payments' | 'data' | 'secrets'
  test: { label: string; result: string }
  headline: string
  detail: string
  fix: { headline: string; detail: string }
  /** What the drawing shows, for screen readers. */
  view: string
}

export const TITLE = 'What breaks after the demo'

export const INTRO = 'Your screen stays as you made it. The fixes happen underneath, with no redesign and no rewrite by default. Press the buttons and try to break it.'

export const SCALE = { title: 'From the first user to the millionth', hint: 'Drag the scale to fill the building.' }

export const LAYERS: readonly Layer[] = [
  {
    name: 'Access',
    room: 'access',
    test: { label: 'Try someone else’s door', result: 'It stays shut. Those bookings belong to another account.' },
    headline: 'A stranger signs up and reads your bookings.',
    detail: 'The screen hides other people’s rows. The API still hands them out.',
    fix: { headline: 'Each account sees only its own rows.', detail: 'Access rules live in the database, with a test that tries to cross them.' },
    view: 'Stairs lead down from the app into a hall. Each visitor opens only their own door.',
  },
  {
    name: 'Payments',
    room: 'payments',
    test: { label: 'Pay twice', result: 'The second payment is caught at the gate and sent back. Charged once.' },
    headline: 'One tap, and your customer pays twice.',
    detail: 'A slow network retries the checkout, and the payment webhook runs again.',
    fix: { headline: 'A retry is recognised and ignored.', detail: 'Webhooks are signature checked and safe to repeat, so money moves once.' },
    view: 'A coin rolls along a rail, through one gate and into a jar. A copy of it is dropped back to its owner.',
  },
  {
    name: 'Data',
    room: 'data',
    test: { label: 'Ask for the next page', result: 'One tray came back. The rest of the wall was never touched.' },
    headline: 'Launch day arrives and the list never loads.',
    detail: 'Every visit reads the whole table and opens a new database connection.',
    fix: { headline: 'The page arrives a screenful at a time.', detail: 'Indexes, pagination, pooled connections and a cache on the busy reads.' },
    view: 'A wall of records. A picker fetches one tray at a time. Beside it stand two tanks with the same level.',
  },
  {
    name: 'Secrets',
    room: 'secrets',
    test: { label: 'Ask for the key', result: 'Refused. You can use the key, but you can’t have it.' },
    headline: 'Someone opens the page source and takes your key.',
    detail: 'Quickly generated code can call paid services straight from the browser.',
    fix: { headline: 'The key never leaves the server.', detail: 'Calls go through your backend with rate limits, and the old key is replaced.' },
    view: 'A thick wall with one slot. A request goes in and an answer comes out. A large key stays behind the wall.',
  },
]
