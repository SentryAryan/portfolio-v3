import { describe, expect, test } from 'vitest'
import { FILTERS, PROJECTS, filterProjects } from './projects'
import { maskPhone } from './phone'

describe('filterProjects', () => {
  test('All keeps every project', () => {
    expect(filterProjects(PROJECTS, 'All')).toHaveLength(5)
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
