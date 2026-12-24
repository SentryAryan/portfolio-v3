import { describe, expect, test } from 'vitest'
import { random } from '../storm/fracture'
import { scatter, spaced } from './web'

describe('scatter', () => {
  test('leaves no large part of the screen empty', () => {
    const points = scatter(1440, 810, 110, random(17))

    // Every cell of a coarse 6 x 4 grid holds at least one point.
    const filled = new Set(points.map(({ x, y }) => `${Math.floor(x / 240)},${Math.floor(y / 202.5)}`))

    expect(points).toHaveLength(110)
    expect(filled.size).toBe(24)
  })
})

describe('spaced', () => {
  test('picks a few points that stay well apart', () => {
    const points = scatter(1440, 810, 110, random(17))

    const picked = spaced(points, 12, 140, random(5))

    expect(picked.length).toBeGreaterThan(8)
    expect(picked.length).toBeLessThanOrEqual(12)
    for (const a of picked) {
      for (const b of picked) {
        if (a !== b) expect(Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y)).toBeGreaterThanOrEqual(140)
      }
    }
  })
})
