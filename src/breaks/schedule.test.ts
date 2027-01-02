import { describe, expect, it } from 'vitest'
import { turn } from './schedule'

const drawing = (drawn: number, cost: number) => ({ drawn, cost })

describe('turn', () => {
  it('leaves a drawing alone until its interval has passed', () => {
    expect(turn([drawing(990, 5)], 1000)).toEqual([])
    expect(turn([drawing(960, 5)], 1000)).toHaveLength(1)
  })

  it('takes the longest waiting first and stops once the frame is spent', () => {
    const recent = drawing(900, 4)
    const oldest = drawing(100, 4)
    const older = drawing(500, 4)
    expect(turn([recent, oldest, older], 1000)).toEqual([oldest, older])
  })

  it('redraws far less often while the page is scrolling', () => {
    expect(turn([drawing(900, 4)], 1000, true)).toEqual([])
    expect(turn([drawing(700, 4)], 1000, true)).toHaveLength(1)
  })

  it('always draws one, however heavy', () => {
    const heavy = drawing(0, 80)
    expect(turn([heavy, drawing(100, 80)], 1000)).toEqual([heavy])
  })
})
