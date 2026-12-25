import { describe, expect, test } from 'vitest'
import { createFlip, edgeOn, flipLabel } from './flip'

describe('flip', () => {
  test('a press turns the card half way over in 1.35 s, and a second press brings it back', () => {
    const flip = createFlip()

    flip.toggle(0)
    const midway = flip.turn(675)
    const over = flip.turn(1350)
    flip.toggle(1350)

    expect(midway).toBeCloseTo(-90)
    expect(over).toBe(-180)
    expect(flip.turn(2700)).toBe(0)
  })

  test('follows the hand while it is held', () => {
    const flip = createFlip()

    flip.grab(0)
    flip.drag(100, 400)

    expect(flip.turn(10)).toBe(45)
  })

  test('falls back to the same side after a short slow drag', () => {
    const flip = createFlip()
    flip.grab(0)
    flip.drag(100, 400)

    flip.release(0, 100)

    expect(flip.turn(2000)).toBe(0)
    expect(flip.flipped()).toBe(false)
  })

  test('carries on to the other side when flung', () => {
    const flip = createFlip()
    flip.grab(0)
    flip.drag(100, 400)

    flip.release(0.6, 100)

    expect(flip.turn(2000)).toBe(180)
    expect(flip.flipped()).toBe(true)
  })

  test('returns to its first side when reset', () => {
    const flip = createFlip()
    flip.toggle(0)

    flip.reset()

    expect(flip.turn(3000)).toBe(0)
    expect(flip.flipped()).toBe(false)
  })

  test('forgets a whole turn too, not only a half one', () => {
    const flip = createFlip()
    flip.grab(0)
    flip.drag(200, 100)
    flip.release(0, 0)

    flip.reset()

    expect(flip.turn(3000)).toBe(0)
  })

  test('names the side that a press would show', () => {
    expect([flipLabel(false), flipLabel(true)]).toEqual(['See the AI slop build', 'See the Production build'])
  })

  test('is edge-on at a quarter turn and face-on at a half turn', () => {
    expect([edgeOn(450), edgeOn(540)].map((v) => Math.round(v))).toEqual([1, 0])
  })
})
