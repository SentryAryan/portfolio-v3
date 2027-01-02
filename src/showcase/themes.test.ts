import { describe, expect, test } from 'vitest'
import { PROJECTS } from '../data/projects'
import { SHOWCASE } from '../data/showcase'
import { themeId, THEMES } from './themes'

describe('a project’s own colour and roof', () => {
  test('exists for everything in the gallery and among the cards', () => {
    const all = [...SHOWCASE.map((work) => themeId(work.image)), ...PROJECTS.map((project) => themeId(project.view?.image))]

    expect(all.filter((id) => !(id in THEMES))).toEqual([])
  })

  test('is read from the screen it shows, the card without one being the one still in development', () => {
    expect([themeId('/work/qox.webp'), themeId(undefined)]).toEqual(['qox', 'clearenergy'])
  })

  test('keeps the colours of the source portfolio', () => {
    expect([THEMES.loomstay, THEMES.agentrail, THEMES.clearenergy]).toEqual(['#e25171', '#37d996', '#5aa7d8'])
  })
})
