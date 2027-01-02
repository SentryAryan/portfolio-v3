/* "What would break first?": eight things to tick, each one a pile under the app. */
export const CHECKS = [
  'I have tried to read another user’s data and could not',
  'No secret keys are shipped to the browser',
  'A payment webhook that fires twice charges once',
  'AI calls and other costly actions are rate limited',
  'I hear about errors before users tell me',
  'I have restored a database backup at least once',
  'I can roll back a bad deploy in minutes',
  'Testing happens somewhere other than production',
] as const

/** Which pile each line drives. Outside ones go in first, so a few ticks already steady the building. */
export const SEAT = [0, 7, 3, 5, 1, 6, 2, 4] as const

export const missingLine = (missing: number): string =>
  missing === 0 ? 'Nothing missing.' : missing === 1 ? '1 pile missing.' : `${missing} piles missing.`

export function verdictLine(missing: number): string {
  if (missing === 0) return 'I would still like to push it and see.'
  if (missing === CHECKS.length) return 'It stands because nobody has leaned on it yet.'
  return missing > 4 ? 'It will not like a busy day.' : 'Nearly there. The gaps are where I would look first.'
}

/** How far the building tips and settles: towards the side with fewer piles, less as more go in. */
export function lean(ticked: readonly boolean[]): { degrees: number; sink: number } {
  const places = ticked.flatMap((on, line) => (on ? [SEAT[line] - 3.5] : []))
  const short = (ticked.length - places.length) / ticked.length
  if (!short) return { degrees: 0, sink: 0 }
  const balance = places.length ? places.reduce((sum, x) => sum + x, 0) / places.length : 1.6
  return { degrees: -balance * 1.05 * short - short * 1.6, sink: short * 9 }
}

/** What the building does when pushed, given the share of piles that are in. */
export function wobble(share: number): string {
  if (share === 1) return 'It holds. Push as hard as you like.'
  if (share > 0.5) return 'It gives a little, then comes back.'
  return share > 0 ? 'It still rocks. Keep going.' : 'It rocks. There is nothing under it.'
}

export function mailBody(ticked: readonly boolean[]): string {
  const unsure = CHECKS.filter((_, line) => !ticked[line]).map((text) => `- ${text}`)
  return unsure.length
    ? `My app: (add a link)\n\nI am not sure these are true:\n${unsure.join('\n')}`
    : 'My app: (add a link)\n\nEvery check passes. I would still like a second pair of eyes.'
}
