import { describe, expect, test } from 'vitest'
import { describePress } from './actions'
import { across, enter, leave, NEW_VISIT } from './sections'

describe('a visit through the sections', () => {
  test('counts a section as viewed only the first time', () => {
    const hero = enter(NEW_VISIT, 'hero', 0.5, 0)
    const journey = enter(hero.visit, 'journey', 0.2, 4000)
    const back = enter(journey.visit, 'hero', 0.5, 9000)

    expect(hero.events).toEqual([['section_viewed', { section: 'hero', position: 1 }]])
    expect(back.events.map(([name]) => name)).toEqual(['section_left'])
  })

  test('reports the time and the furthest depth of a stay', () => {
    const start = enter(NEW_VISIT, 'storm', 0.1, 1000)
    const deeper = enter(start.visit, 'storm', 0.8, 3000)
    const shallower = enter(deeper.visit, 'storm', 0.3, 4000)

    const [, properties] = leave(shallower.visit, 7500, false).events[0]

    expect(properties).toEqual({ section: 'storm', position: 4, seconds: 6.5, depth: 80, exit: false })
  })

  test('ignores a section only scrolled past, but not the one the visitor left from', () => {
    const passing = enter(NEW_VISIT, 'about', 0.2, 0)

    expect(leave(passing.visit, 300, false).events).toEqual([])
    expect(leave(passing.visit, 300, true).events).toHaveLength(1)
  })
})

describe('the section on screen', () => {
  // The journey starts one screen before the hero ends, and is painted over it.
  const boxes = [
    { section: 'hero', top: -1247, height: 1761 },
    { section: 'journey', top: -220, height: 5355 },
  ]

  test('is the later one where two sections overlap', () => {
    expect(across(boxes, 734)?.section).toBe('journey')
  })

  test('says how much of it has been reached', () => {
    expect(across([{ section: 'about', top: 0, height: 1468 }], 734)).toEqual({ section: 'about', depth: 0.5 })
  })

  test('is none when nothing crosses the middle', () => {
    expect(across([{ section: 'about', top: 500, height: 100 }], 734)).toBeNull()
  })
})

describe('describing a press', () => {
  test('never carries an email address or phone number', () => {
    const mail = describePress({ href: 'mailto:someone@example.com', text: 'Email someone@example.com' })
    const phone = describePress({ href: 'tel:1234567890', text: 'Phone 1234567890' })

    expect([mail, phone]).toEqual([
      { label: 'email', destination: 'email' },
      { label: 'phone', destination: 'phone' },
    ])
  })

  test('prefers the name the element gives itself, and keeps only the host of a link', () => {
    expect(describePress({ track: 'Open Loom Stay', text: 'Mobile + web Loom Stay' }).label).toBe('Open Loom Stay')
    expect(describePress({ href: 'https://github.com/someone', text: 'GitHub' }).destination).toBe('github.com')
  })
})
