import { describe, expect, test } from 'vitest'
import { isOwnVisit } from './own'

function memory() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  }
}

describe("telling the owner's visits apart", () => {
  test('is off for an ordinary visitor', () => {
    expect(isOwnVisit('', memory())).toBe(false)
  })

  test('is remembered by the browser once switched on', () => {
    const store = memory()

    expect(isOwnVisit('?internal=1', store)).toBe(true)
    expect(isOwnVisit('', store)).toBe(true)
  })

  test('can be switched off again', () => {
    const store = memory()
    isOwnVisit('?internal=1', store)

    expect(isOwnVisit('?internal=0', store)).toBe(false)
    expect(isOwnVisit('', store)).toBe(false)
  })

  test('still marks this visit where storage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    const store = { getItem: blocked, setItem: blocked, removeItem: blocked }

    expect(isOwnVisit('?internal=1', store)).toBe(true)
    expect(isOwnVisit('', store)).toBe(false)
  })
})
