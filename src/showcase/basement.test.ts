import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { Basement } from './Basement'
import { THEMES } from './themes'

const drawn = (id: string) => renderToStaticMarkup(createElement(Basement, { id }))

describe('the room under each project', () => {
  test('is drawn for every project that has a colour', () => {
    const empty = Object.keys(THEMES).filter((id) => !/<(path|rect|circle)/.test(drawn(id)))

    expect(empty).toEqual([])
  })

  test('is its own drawing for each of them', () => {
    const drawings = Object.keys(THEMES).map(drawn)

    expect(new Set(drawings).size).toBe(drawings.length)
  })
})
