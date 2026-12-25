import { describe, expect, test } from 'vitest'
import { DEFAULT_SETTINGS, parseSettings } from './settings'

describe('parseSettings', () => {
  test('returns defaults for a new visitor, with sound off', () => {
    expect(parseSettings(null, '')).toEqual(DEFAULT_SETTINGS)
    expect(DEFAULT_SETTINGS.soundOn).toBe(false)
  })

  test('restores a stored choice', () => {
    expect(parseSettings('{"theme":"ember"}', '')).toMatchObject({ theme: 'ember' })
  })

  test('starts every visit with sound off, since browsers will not autoplay it', () => {
    expect(parseSettings('{"soundOn":true}', '').soundOn).toBe(false)
  })

  test('lets the URL override storage so an option can be linked', () => {
    const result = parseSettings('{"theme":"ember"}', '?theme=sacred&light=solar&model=procedural&audio=tanpura')
    expect(result).toMatchObject({ theme: 'sacred', light: 'solar', model: 'procedural', audio: 'tanpura' })
  })

  test('shows a linked direction in its own lighting, not one picked earlier', () => {
    expect(parseSettings('{"light":"solar"}', '?theme=sacred').light).toBeNull()
    expect(parseSettings('{"light":"solar"}', '?theme=sacred&light=forge').light).toBe('forge')
  })

  test('ignores unknown values and corrupt storage', () => {
    expect(parseSettings('not json', '?theme=neon')).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings('{"light":42,"soundOn":"yes"}', '')).toEqual(DEFAULT_SETTINGS)
  })
})
