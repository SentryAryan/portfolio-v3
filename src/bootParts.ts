export type Part = 'gada' | 'journey'

/**
 * The models the loading screen waits for. The flight's are most of the download
 * and out of sight until the visitor scrolls, so a phone fetches them afterwards.
 */
export function partsToAwait(phone: boolean): Part[] {
  return phone ? ['gada'] : ['gada', 'journey']
}
