import { describe, expect, test } from 'vitest'
import { bodyPose, journeyPose, JOURNEY_UNITS, STEP } from './timeline'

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

describe('bodyPose', () => {
  const samples = Array.from({ length: 441 }, (_, i) => bodyPose(i / 100))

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
