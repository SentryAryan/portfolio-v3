/** How an engagement runs, what can be bought and the questions asked first. */
export const PROCESS = [
  { name: 'Audit', body: 'I read the code and try to break it: accounts, payments, data, secrets, deploys.', get: 'A ranked list of what blocks launch and what can wait.' },
  { name: 'Close the blockers', body: 'Access rules, secret handling, payment safety and input checks come first.', get: 'Each fix in your repository, with a test that proves it.' },
  { name: 'Make it hold', body: 'Indexes, caching, queues and rate limits, plus error tracking and backups.', get: 'Alerts that reach you before your users do.' },
  { name: 'Hand it over', body: 'Staging, automatic deploys, rollback and a short written runbook.', get: 'A walkthrough, and an app your next developer can read.' },
] as const

export const OFFERS = [
  { name: 'Launch audit', body: 'Find out what would break, in writing, before your users do.', includes: ['Accounts and data', 'Payments and secrets', 'Deploys'] },
  { name: 'Hardening sprint', body: 'I fix the blockers and get the app ready to take traffic and money.', includes: ['Access rules', 'Secret handling', 'Payment safety'] },
  { name: 'After launch', body: 'Someone to watch errors, ship fixes and plan the next bottleneck.', includes: ['Error watching', 'Fixes shipped', 'Next bottleneck planned'] },
] as const

export const FAQ = [
  { q: 'Will you rewrite my app?', a: 'Not by default. You validated this version, so I fix what is unsafe or fragile and leave what works. If a part has to be rebuilt, you hear why first.' },
  { q: 'I built it with Lovable, Bolt, Replit or Cursor. Is that fine?', a: 'Yes, as long as I can get the code and the database. I work mainly in TypeScript, Next.js, React Native, Node.js and Postgres.' },
  { q: 'What do you need from me?', a: 'Access to the repository, a safe copy of your data, and a short walk through what your users do.' },
  { q: 'Who owns the code?', a: 'You do. All work lands in your repository and your accounts.' },
  { q: 'How long does it take?', a: 'It depends on what the audit finds. You get a ranked list of blockers and an estimate before any fixing starts.' },
] as const
