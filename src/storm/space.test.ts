import { describe, expect, test } from 'vitest'
import { project, rotation, turn } from './space'

const eye = { x: 500, y: 300 }

describe('project', () => {
  test('leaves a point on the pane where it is', () => {
    expect(project({ x: 100, y: 50, z: 0 }, eye, 900)).toEqual({ x: 100, y: 50, scale: 1 })
  })

  test('grows and spreads what comes towards the viewer', () => {
    const near = project({ x: 700, y: 300, z: -450 }, eye, 900)

    expect(near.scale).toBe(2)
    expect(near.x).toBe(900)
  })

  test('stops short of the eye, so sizes stay finite', () => {
    expect(project({ x: 600, y: 300, z: -5000 }, eye, 900).scale).toBeCloseTo(1 / 0.035)
  })
})

describe('rotation', () => {
  test('keeps lengths, and a quarter turn about y sends x into depth', () => {
    const turned = turn(rotation(0, Math.PI / 2, 0), 10, 0, 0)

    expect(turned.x).toBeCloseTo(0)
    expect(turned.z).toBeCloseTo(-10)
    expect(Math.hypot(...Object.values(turn(rotation(1, 2, 3), 3, 4, 12)))).toBeCloseTo(13)
  })
})
