import { describe, expect, test } from 'vitest'
import { createCooldown, isAudioType, shippedFiles, velocityToMix } from './math'

describe('createCooldown', () => {
  test('blocks the same target until the window passes, not other targets', () => {
    const ready = createCooldown(100)
    const a = {}
    const b = {}
    expect(ready(a, 0)).toBe(true)
    expect(ready(a, 50)).toBe(false)
    expect(ready(b, 50)).toBe(true)
    expect(ready(a, 150)).toBe(true)
  })
})

describe('shippedFiles', () => {
  const wanted = ['/audio/drone-loop.ogg', '/audio/drone-loop.mp3']

  test('asks for nothing when only the notes are in the folder', () => {
    expect(shippedFiles(wanted, ['README.txt'])).toEqual([])
  })

  test('keeps the wanted order for the files that are there', () => {
    expect(shippedFiles(wanted, ['drone-loop.mp3', 'click.mp3'])).toEqual(['/audio/drone-loop.mp3'])
    expect(shippedFiles(wanted, ['drone-loop.mp3', 'drone-loop.ogg'])).toEqual(wanted)
  })
})

describe('velocityToMix', () => {
  test('is calm at rest and clamped for violent scrolling', () => {
    expect(velocityToMix(0)).toEqual({ cutoff: 800, swell: 1 })
    expect(velocityToMix(10_000)).toEqual(velocityToMix(60))
    expect(velocityToMix(-10_000).swell).toBeLessThanOrEqual(1.25)
  })
})

describe('isAudioType', () => {
  test('rejects the HTML page a dev server returns for a missing file', () => {
    expect(isAudioType('text/html')).toBe(false)
    expect(isAudioType('audio/mpeg')).toBe(true)
    expect(isAudioType('application/ogg')).toBe(true)
  })
})
