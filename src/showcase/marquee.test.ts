import { describe, expect, test } from 'vitest'
import { DRIFT, fling, glide, RESUME_AFTER, START, wrap, type Marquee } from './marquee'

const run = (state: Marquee, seconds: number, held = false, paused = false): Marquee => {
  let next = state
  for (let i = 0; i < seconds * 60; i++) next = glide(next, 1 / 60, 1000, held, paused)
  return next
}

describe('the endless gallery row', () => {
  test('wraps both ways round one copy of the row', () => {
    expect([wrap(1010, 1000), wrap(-10, 1000), wrap(5, 0)]).toEqual([10, 990, 0])
  })

  test('drifts on its own and comes round again', () => {
    const later = run(START, 20)

    expect(later.speed).toBeCloseTo(DRIFT, 5)
    expect(later.x).toBeCloseTo((DRIFT * 20) % 1000, 0)
  })

  test('stays still under a hand', () => {
    expect(run({ ...START, x: 300, speed: 0 }, 5, true).x).toBe(300)
  })

  test('waits after being let go, then picks up again', () => {
    const released: Marquee = { x: 300, speed: 0, idle: 0 }

    const waiting = run(released, RESUME_AFTER - 0.2)
    const moving = run(released, RESUME_AFTER + 2)

    expect(waiting.x).toBe(300)
    expect(moving.x).toBeGreaterThan(300)
  })

  test('lets a flung row coast to rest before the wait begins', () => {
    const flung = run({ x: 0, speed: -900, idle: 0 }, 0.5)

    expect(flung.speed).toBeLessThan(0)
    expect(flung.idle).toBe(0)
  })

  test('limits how hard the row can be flung', () => {
    expect([fling(400000), fling(-400000), fling(120)]).toEqual([2200, -2200, 120])
  })

  test('holds while paused, however long', () => {
    expect(run({ ...START, x: 120 }, 10, false, true).x).toBe(120)
  })
})
