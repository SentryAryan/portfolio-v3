import { describe, expect, test } from 'vitest'
import { netCharge, riderPath } from './net'

describe('netCharge', () => {
  test('starts as a faint, thin web with no glow', () => {
    const quiet = netCharge(0)

    // Almost no web at all before the pressure starts.
    expect(quiet.line).toBeLessThan(0.03)
    expect(quiet.reach).toBeLessThan(0.6)
    expect(quiet.glow).toBe(0)
  })

  test('grows brighter, thicker and denser all the way to the blow', () => {
    const steps = [0, 0.25, 0.5, 0.75, 1].map(netCharge)

    for (const key of ['line', 'width', 'reach', 'dot', 'glow'] as const) {
      const values = steps.map((step) => step[key])
      expect(values).toEqual([...values].sort((a, b) => a - b))
      expect(values[4]).toBeGreaterThan(values[0])
    }
  })

  test('is several times brighter when charged', () => {
    expect(netCharge(1).line / netCharge(0).line).toBeGreaterThan(5)
  })
})

describe('symbols flowing to the inbox', () => {
  const pane = { x: 250, y: 300, w: 940, h: 420 }

  test('set out from outside the inbox and end on its edge', () => {
    for (let i = 0; i < 10; i++) {
      const { from, to } = riderPath(i, 10, 1440, 760, pane)
      const inside = from.x > pane.x && from.x < pane.x + pane.w && from.y > pane.y && from.y < pane.y + pane.h
      const onEdge =
        Math.min(Math.abs(to.x - pane.x), Math.abs(to.x - pane.x - pane.w), Math.abs(to.y - pane.y), Math.abs(to.y - pane.y - pane.h)) < 0.5

      expect(inside).toBe(false)
      expect(onEdge).toBe(true)
    }
  })
})
