import { describe, expect, test } from 'vitest'
import { random } from './fracture'
import { buildEmitters, writing, type Dot } from './writer'

const dots: Dot[] = Array.from({ length: 140 }, (_, i) => ({ x: (i * 37) % 700, y: 300, at: (i % 90) / 100, phase: 0 }))

describe('the lights that write the headline', () => {
  const emitters = buildEmitters(dots, 14, 300, 70, random(1))

  test('take every square between them, left to right', () => {
    expect(emitters.flatMap((emitter) => emitter.dots)).toHaveLength(dots.length)
    for (let i = 1; i < emitters.length; i++) {
      const previous = Math.max(...emitters[i - 1].dots.map((dot) => dot.x))
      expect(Math.min(...emitters[i].dots.map((dot) => dot.x))).toBeGreaterThanOrEqual(previous)
    }
  })

  test('sit above and below the line in turn', () => {
    expect(emitters[0].home.y).toBeLessThan(300)
    expect(emitters[1].home.y).toBeGreaterThan(300)
  })

  test('aim at the two squares written last, and move on as scroll does', () => {
    expect(writing(emitters[0], -1)).toEqual([])

    const early = writing(emitters[0], 0.3)
    const later = writing(emitters[0], 0.8)

    expect(early).toHaveLength(2)
    expect(early[0].at).toBeGreaterThanOrEqual(early[1].at)
    expect(early[0].at).toBeLessThanOrEqual(0.3)
    expect(later[0].at).toBeGreaterThan(early[0].at)
  })
})
