import { describe, expect, test } from 'vitest'
import { CONTACT_AT, CROSS_AT, HEAD_OFFSET, headDirection, meetingPoint, warriors } from './timeline'

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)

describe('warriors', () => {
  test('starts with the gadas on opposite sides of the meeting point', () => {
    const [left, right] = warriors(0, 0, 1440, 810)

    expect(left.head.x).toBeLessThan(720)
    expect(right.head.x).toBeGreaterThan(720)
    expect(left.head.y).toBeGreaterThan(right.head.y)
  })

  test('points each head towards the other side', () => {
    const [left, right] = warriors(0, 0, 1440, 810)

    expect(headDirection(left.roll).x).toBeGreaterThan(0)
    expect(headDirection(right.roll).x).toBeLessThan(0)
  })

  test.each([
    [1440, 810],
    [390, 844],
  ])('crosses the shafts below the heads at the meeting point (%i x %i)', (width, height) => {
    const meet = meetingPoint(width, height)

    const [left, right] = warriors(CONTACT_AT, 0, width, height)

    // Each head stands the same way up the shaft from the crossing: up and outwards.
    for (const { head, roll, unit } of [left, right]) {
      const direction = headDirection(roll)
      expect(direction.y).toBeLessThan(0)
      expect(head.x - direction.x * (HEAD_OFFSET - CROSS_AT) * unit).toBeCloseTo(meet.x)
      expect(head.y - direction.y * (HEAD_OFFSET - CROSS_AT) * unit).toBeCloseTo(meet.y)
    }
    expect(left.head.x).toBeGreaterThan(meet.x)
    expect(right.head.x).toBeLessThan(meet.x)
    // Interlocked, not stacked: the two heads do not run into each other.
    expect(distance(left.head, right.head)).toBeGreaterThan(2.1 * left.unit)
  })

  test('recoils and settles back into the cross', () => {
    const [locked] = warriors(CONTACT_AT, 0, 1440, 810)
    const [thrown] = warriors(CONTACT_AT + 0.025, 0, 1440, 810)
    const [settled] = warriors(0.95, 0, 1440, 810)

    expect(distance(thrown.head, locked.head)).toBeGreaterThan(10)
    expect(distance(settled.head, locked.head)).toBeCloseTo(0)
  })

  test('closes the gap as the scroll advances', () => {
    const gap = (p: number) => {
      const [left, right] = warriors(p, 0, 390, 844)
      return distance(left.head, right.head)
    }

    expect(gap(0.4)).toBeLessThan(gap(0))
    expect(gap(CONTACT_AT)).toBeLessThan(gap(0.4))
  })
})
