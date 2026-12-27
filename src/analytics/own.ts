/**
 * The owner's own visits, so the dashboard can leave them out. Opening the site
 * once with `?internal=1` marks that browser; `?internal=0` unmarks it.
 */
const KEY = 'portfolio.internal'

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Reached through functions, because merely reading `localStorage` throws where it is blocked. */
const browser: Store = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: (key) => localStorage.removeItem(key),
}

export function isOwnVisit(search: string, store: Store = browser): boolean {
  const asked = new URLSearchParams(search).get('internal')
  try {
    if (asked === '1') store.setItem(KEY, '1')
    if (asked === '0') store.removeItem(KEY)
    return store.getItem(KEY) === '1'
  } catch {
    return asked === '1'
  }
}
