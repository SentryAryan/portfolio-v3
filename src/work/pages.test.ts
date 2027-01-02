import { describe, expect, test } from 'vitest'
import { PROJECTS } from '../data/projects'
import { WORK } from '../data/work'
import { nextPage, pageFor, pageId } from './pages'

describe('project pages', () => {
  test('are found by address, with or without a closing slash', () => {
    expect(pageId('/work/loomstay')).toBe('loomstay')
    expect(pageId('/work/loomstay/')).toBe('loomstay')
  })

  test('leave every other address to the home page, images included', () => {
    expect([pageId('/'), pageId('/work/loomstay.webp'), pageId('/work/')]).toEqual([null, null, null])
  })

  test('exist for every card', () => {
    const without = PROJECTS.filter((project) => !pageFor(project)).map((project) => project.name)

    expect(without).toEqual([])
  })

  test('lead on to one another and back round', () => {
    expect(nextPage(WORK[0].id).id).toBe(WORK[1].id)
    expect(nextPage(WORK[WORK.length - 1].id).id).toBe(WORK[0].id)
  })
})
