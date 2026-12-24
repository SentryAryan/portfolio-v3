/**
 * Optional assets live in /public and may be absent. A dev server or SPA host
 * answers a missing path with index.html and status 200, so check the type too.
 */
const cache = new Map<string, Promise<boolean>>()

export function assetExists(url: string): Promise<boolean> {
  const known = cache.get(url)
  if (known) return known
  const result = fetch(url, { method: 'HEAD' })
    .then((response) => response.ok && !(response.headers.get('content-type') ?? '').includes('text/html'))
    .catch(() => false)
  cache.set(url, result)
  return result
}
