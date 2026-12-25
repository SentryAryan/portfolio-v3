export type NoteKind = 'ERROR' | 'DATABASE' | 'ALERT' | 'USER' | 'DEPLOY'

export interface Note {
  kind: NoteKind
  age: string
  title: string
  detail: string
}

const note = (kind: NoteKind, age: string, title: string, detail: string): Note => ({ kind, age, title, detail })

/** A demo meeting real traffic. Illustrative, not from a real system. */
export const NOTES: readonly Note[] = [
  note('USER', '12M AGO', 'Signup is broken', '“It just keeps spinning.”'),
  note('ALERT', '9M AGO', 'p95 latency 8.4 s', 'Checkout API · above threshold'),
  note('ERROR', '7M AGO', '500 on /api/orders', 'Unhandled promise rejection'),
  note('DATABASE', '5M AGO', 'Connection pool exhausted', '100 of 100 in use'),
  note('USER', '4M AGO', 'Charged twice', '“Please refund one of them.”'),
  note('DEPLOY', '3M AGO', 'Build failed', 'Works on my machine'),
  note('ALERT', '2M AGO', 'Rate limit exceeded', 'AI provider returned 429'),
  note('DATABASE', '1M AGO', 'Query timeout', 'Full table scan on users'),
  note('ERROR', 'NOW', 'Cannot read properties', 'of undefined (reading “id”)'),
  note('ALERT', 'NOW', 'Memory at 98%', 'Instance restarting'),
  note('USER', 'NOW', 'Where is my order?', '14 new messages'),
  note('ERROR', 'NOW', '502 Bad Gateway', 'Upstream timed out'),
  note('DEPLOY', 'NOW', 'Rollback started', 'Release reverted'),
  note('DATABASE', 'NOW', 'Deadlock detected', 'Transaction aborted'),
  note('ALERT', 'NOW', 'Bill spike', 'Usage 6× the daily average'),
  note('ERROR', 'NOW', 'CORS request blocked', 'Origin not allowed'),
  note('USER', 'NOW', 'Cannot log in', '“Invalid session” again'),
  note('DATABASE', 'NOW', 'Duplicate key', 'Retry created a second row'),
  note('DEPLOY', 'NOW', 'Missing env variable', 'Production only'),
  note('ALERT', 'NOW', 'Error rate 12%', 'Up from 0.1%'),
  note('ERROR', 'NOW', 'Webhook failed', '3 retries, giving up'),
  note('USER', 'NOW', 'App is down?', '32 people asking'),
  note('ALERT', 'NOW', 'Cold start 6 s', 'First request dropped'),
  note('DATABASE', 'NOW', 'Disk 95% full', 'Logs never rotated'),
]

export const STORM_COPY = {
  problem: 'Drowning in ',
  problemAccent: 'AI slop bugs?',
  answer: 'Built for Scale.',
  /** The end of the answer that takes the accent colours. */
  answerAccent: 'Scale.',
  sub: 'From AI-built demo to lakhs of users.',
  header: 'ERRORS · ALERTS · USER COMPLAINTS',
} as const

export const CARD_FACES = {
  demo: {
    title: 'The AI Slop Build',
    points: ['Happy path only', 'One server, no queue', 'Slow, unindexed queries', 'Retries charge twice', 'Users report the errors'],
  },
  production: {
    title: 'The Production Build',
    points: ['Failure paths handled', 'Queues and caching', 'Indexed, constrained data', 'Idempotent payments', 'Logs and alerts first'],
  },
} as const
