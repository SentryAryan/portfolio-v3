import { describe, expect, test } from 'vitest'
import { partsToAwait } from './bootParts'

describe('what the loading screen waits for', () => {
  test('is the Gada and the flight where the connection can bear it', () => {
    expect(partsToAwait(false)).toEqual(['gada', 'journey'])
  })

  test('is only the Gada on a phone, whose first screen shows nothing else', () => {
    expect(partsToAwait(true)).toEqual(['gada'])
  })
})
