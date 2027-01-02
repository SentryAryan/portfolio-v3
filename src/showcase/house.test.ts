import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { Basement } from './Basement'
import { depth } from './marquee'
import { Roof } from './Roof'
import { THEMES } from './themes'

const roof = (id: string) => renderToStaticMarkup(createElement(Roof, { id }))

describe('the depth of a house in the drifting row', () => {
  test('shows no side wall in the middle of the screen', () => {
    expect(depth(500, 1000)).toBe(0)
  })

  test('runs from -1 at the left edge to 1 at the right, and no further', () => {
    expect([depth(0, 1000), depth(1000, 1000), depth(-4000, 1000), depth(9000, 1000)]).toEqual([-1, 1, -1, 1])
  })

  test('is flat before the screen has a width', () => {
    expect(depth(10, 0)).toBe(0)
  })
})

describe('the roofs that move', () => {
  test.each([
    ['viper', 'waves'],
    ['qox', 'crates'],
    ['agentrail', 'lamp'],
    ['eava', 'bars'],
    ['legendsofhearts', 'flag'],
    ['clearenergy', 'hook'],
    ['setuk', 'flag'],
    ['elections', 'ballot'],
    ['inferpods', 'pod'],
    ['voiceindia', 'bars'],
    ['voiceindiaai', 'waves'],
    ['drewroberts', 'pick'],
    ['loomstay', 'smoke'],
    ['securetrade', 'seal'],
    ['upscoverflow', 'book'],
    ['datarume', 'blink'],
    ['chainhound', 'sweep'],
    ['propsearch', 'rise'],
    ['cartlyst', 'flap'],
    ['aschat', 'dot'],
    ['clawkind', 'claw'],
  ])('%s has its %s', (id, part) => {
    expect(roof(id)).toMatch(new RegExp(`class="[^"]*\\b${part}\\b`))
  })
})

test('every project with a theme has a roof that moves', () => {
  const moving = /class="[^"]*\b(waves|crates|lamp|bars|flag|hook|ballot|pod|pick|smoke|seal|book|blink|sweep|rise|flap|dot|claw)\b/
  expect(Object.keys(THEMES).filter((id) => !moving.test(roof(id)))).toEqual([])
})

describe('the people in the basements', () => {
  test('are the same figures the source draws', () => {
    expect(renderToStaticMarkup(createElement(Basement, { id: 'loomstay' }))).toContain('href="#fig-a"')
  })
})

test('the castle roof stops at the edge of its own house', () => {
  const walls = roof('legendsofhearts').match(/d="(M-6 100V52[^"]*)"/)?.[1] ?? ''
  let x = -6
  let furthest = x
  for (const [, command, value] of walls.matchAll(/([Hh])(-?\d+)/g)) {
    x = command === 'H' ? Number(value) : x + Number(value)
    furthest = Math.max(furthest, x)
  }
  expect(furthest).toBe(406)
})
