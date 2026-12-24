import { describe, expect, test } from 'vitest'
import { clipToRect, fracture, polygonArea } from './fracture'
import { cardAngle, PHASE, strikePose, unreadCount } from './timeline'

const pane = { x: 100, y: 100, w: 800, h: 400 }
const impact = { x: 550, y: 300 }

describe('fracture', () => {
  test('keeps every shard inside the pane', () => {
    const { shards } = fracture(pane, impact, 13)

    const points = shards.flat()

    expect(points.every((p) => p.x >= 99.9 && p.x <= 900.1 && p.y >= 99.9 && p.y <= 500.1)).toBe(true)
  })

  test('covers nearly the whole pane with shards', () => {
    const { shards } = fracture(pane, impact, 13)

    const covered = shards.reduce((sum, shard) => sum + polygonArea(shard), 0)

    expect(covered / (pane.w * pane.h)).toBeGreaterThan(0.95)
    expect(covered / (pane.w * pane.h)).toBeLessThan(1.05)
  })

  test('returns nothing for a polygon outside the pane', () => {
    expect(clipToRect([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }], pane)).toEqual([])
  })
})

describe('timeline', () => {
  test('counts unread from 3 to 100', () => {
    expect([unreadCount(0), unreadCount(1)]).toEqual([3, 100])
  })

  test('turns the card from production to demo and back', () => {
    expect(cardAngle(0)).toBe(214)
    expect(cardAngle(PHASE.card[0] + 1.62)).toBe(388)
    expect(cardAngle(99)).toBe(540)
  })

  test('puts the gada head on the impact point as the glass first cracks', () => {
    const pose = strikePose(PHASE.crack[0], { x: 0.55, y: 0.6 })

    expect(pose.weight).toBe(1)
    expect(pose.headX).toBeCloseTo(0.55)
    expect(pose.headY).toBeCloseTo(0.6)
  })

  test('hands the gada back to the scroll pose after the burst', () => {
    expect(strikePose(0, impact).weight).toBe(0)
    expect(strikePose(2, impact).weight).toBe(0)
  })
})
