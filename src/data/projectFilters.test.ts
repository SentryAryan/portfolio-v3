import { describe, expect, test } from 'vitest'
import { FILTERS, PROJECTS, filterProjects } from './projects'
import { maskPhone } from './phone'

describe('filterProjects', () => {
  test('All keeps every project', () => {
    expect(filterProjects(PROJECTS, 'All')).toHaveLength(PROJECTS.length)
  })

  test('gives every project with a screen a picture that exists in public/work', () => {
    const files = Object.keys(import.meta.glob('../../public/work/*.webp')).map((path) => path.split('/public')[1])

    for (const { view } of PROJECTS) if (view) expect(files).toContain(view.image)
  })

  test('opens a screen for every project but the one still being built', () => {
    expect(PROJECTS.filter((project) => !project.view).map((project) => project.name)).toEqual(['Clear Energy'])
  })

  test('every chip matches at least one project', () => {
    for (const filter of FILTERS) expect(filterProjects(PROJECTS, filter).length).toBeGreaterThan(0)
  })
})

describe('maskPhone', () => {
  test('keeps only the first and last two digits', () => {
    expect(maskPhone('8707392404')).toBe('87••••••04')
  })

  test('hides very short values completely', () => {
    expect(maskPhone('123')).toBe('•••')
  })
})
