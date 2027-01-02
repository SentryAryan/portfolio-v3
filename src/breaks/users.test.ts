import { describe, expect, test } from 'vitest'
import { shareText, usersAt } from './users'

describe('the scale under the tower', () => {
  test('runs from one user to a million', () => {
    expect([usersAt(0), usersAt(300), usersAt(600)]).toEqual([1, 1000, 1_000_000])
  })

  test('rounds large counts to two figures', () => {
    expect(usersAt(345)).toBe(2800)
  })

  test('says how many users each drawn person stands for', () => {
    expect([shareText(1, 40), shareText(1_000_000, 40)]).toEqual(['Each person is one user.', 'Each person stands for about 25,000 users.'])
  })
})
