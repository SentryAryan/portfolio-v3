import { describe, expect, it } from 'vitest'
import { CHECKS, SEAT, lean, mailBody, missingLine, verdictLine, wobble } from './checks'

const none = CHECKS.map(() => false)
const all = CHECKS.map(() => true)

describe('the launch check list', () => {
  it('has one pile seat for each line', () => {
    expect(CHECKS).toHaveLength(8)
    expect([...SEAT].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })

  it('counts what is missing', () => {
    expect(missingLine(8)).toBe('8 piles missing.')
    expect(missingLine(1)).toBe('1 pile missing.')
    expect(missingLine(0)).toBe('Nothing missing.')
  })

  it('judges by how much is missing', () => {
    expect(verdictLine(8)).toBe('It stands because nobody has leaned on it yet.')
    expect(verdictLine(5)).toBe('It will not like a busy day.')
    expect(verdictLine(2)).toBe('Nearly there. The gaps are where I would look first.')
    expect(verdictLine(0)).toBe('I would still like to push it and see.')
  })

  it('leans an unsupported building and stands a fully piled one straight', () => {
    expect(lean(none).degrees).toBeLessThan(-3)
    expect(lean(none).sink).toBe(9)
    expect(lean(all)).toEqual({ degrees: 0, sink: 0 })
  })

  it('says how it gives when pushed', () => {
    expect(wobble(0)).toBe('It rocks. There is nothing under it.')
    expect(wobble(1)).toBe('It holds. Push as hard as you like.')
  })

  it('writes the unticked lines into the email', () => {
    expect(mailBody(none)).toContain(`- ${CHECKS[0]}`)
    expect(mailBody(all)).toContain('Every check passes.')
  })
})
