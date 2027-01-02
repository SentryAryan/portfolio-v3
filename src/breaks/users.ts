/** The scale under the tower: six decades from the first user to the millionth. */
export const SCALE_END = 600

export function usersAt(position: number): number {
  const count = 10 ** (position / 100)
  if (count < 100) return Math.round(count)
  const unit = 10 ** (Math.floor(Math.log10(count)) - 1)
  return Math.round(count / unit) * unit
}

/** What one figure in the hall stands for, when `figures` are drawn. */
export function shareText(total: number, figures: number): string {
  const share = usersAt(Math.log10(Math.max(1, total / figures)) * 100)
  return share < 2 ? 'Each person is one user.' : `Each person stands for about ${share.toLocaleString('en-US')} users.`
}
