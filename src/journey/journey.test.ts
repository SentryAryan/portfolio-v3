import { describe, expect, test } from 'vitest'
import { arrives, bodyPose, journeyPose, JOURNEY_UNITS, STEP } from './timeline'

const at = (u: number) => journeyPose(u, 1440, 760)

describe('journeyPose', () => {
  test('flies out to the second panel and comes home to the first', () => {
    expect(at(STEP.arrive[1]).pan).toBe(0)
    expect(at(STEP.out[1]).pan).toBe(1)
    expect(at(STEP.back[1]).pan).toBe(0)
    expect(at(STEP.out[1]).hero.x).toBeGreaterThan(at(STEP.arrive[1]).hero.x)
    expect(at(STEP.back[1]).hero.x).toBeLessThan(at(STEP.out[1]).hero.x)
  })

  test('has the mountain only for the way home', () => {
    expect(at(STEP.out[1]).lifted).toBe(0)
    expect(at(STEP.back[0]).lifted).toBe(1)
  })

  test('keeps the mountain out of sight until he reaches it', () => {
    expect(at(1).mountain.y).toBeGreaterThan(760)
    expect(at(1).mountain.x).toBeGreaterThan(1440)
  })

  test('leaves the screen before the section ends', () => {
    expect(at(JOURNEY_UNITS).hero.y).toBeLessThan(-300)
  })

  test('faces the way he flies', () => {
    const middle = ([a, b]: readonly [number, number]) => (a + b) / 2

    expect(at(middle(STEP.out)).yaw).toBeGreaterThan(0.6)
    expect(at(middle(STEP.back)).yaw).toBeLessThan(-0.6)
  })
})

describe('the opening, light first', () => {
  const panel = (u: number, i: 0 | 1 = 0) => at(u).reveals[i]

  test('starts with nothing but the light entering from the left', () => {
    expect(panel(0)).toEqual({ title: 0, left: 0, card: 0, right: 0 })
    expect(at(0).head).toBeLessThanOrEqual(0)
    expect(at(STEP.ride[1]).head).toBeGreaterThan(1440 * 0.4)
  })

  test('carries the Gada along the line and then into his hand', () => {
    const early = at(0.3)

    expect(early.gada.x).toBeCloseTo(early.head)
    expect(early.caught).toBe(0)
    expect(at(STEP.catch[1]).caught).toBe(1)
  })

  test('brings the content in one piece at a time', () => {
    const order = [STEP.title1, STEP.left1, STEP.card1, STEP.wipe1, STEP.right1].map(([from]) => from)

    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(panel(STEP.left1[0]).title).toBeGreaterThan(0)
    expect(panel(STEP.wipe1[0])).toEqual({ title: 1, left: 1, card: 1, right: 0 })
    expect(panel(STEP.right1[1]).right).toBe(1)
  })

  test('reveals the second panel only on the way out, and keeps it', () => {
    expect(panel(STEP.out[0], 1)).toEqual({ title: 0, left: 0, card: 0, right: 0 })
    expect(panel(STEP.back[1], 1)).toEqual({ title: 1, left: 1, card: 1, right: 1 })
  })
})

describe('bodyPose', () => {
  const samples = Array.from({ length: JOURNEY_UNITS * 100 + 1 }, (_, i) => bodyPose(i / 100))

  test('takes him through all ten poses', () => {
    expect(new Set(samples.map(Math.round)).size).toBe(10)
  })

  test('never jumps from one pose past another', () => {
    const steps = samples.slice(1).map((pose, i) => Math.abs(pose - samples[i]))

    expect(Math.max(...steps)).toBeLessThan(0.15)
  })

  test('has him holding the mountain high once it is lifted', () => {
    expect(bodyPose(STEP.lift[1] + 0.05)).toBe(7)
  })
})

describe('arrives', () => {
  const at = STEP.arrive[0]

  test('is true only as he drops in on the way down', () => {
    expect(arrives(at - 0.05, at)).toBe(true)
    expect(arrives(at, at + 0.05)).toBe(false)
    expect(arrives(at + 0.05, at - 0.05)).toBe(false)
  })

  test('stays quiet when the page jumps straight past', () => {
    expect(arrives(-1, 4)).toBe(false)
  })
})
