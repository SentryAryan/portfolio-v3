/**
 * Which section the visitor is in, for how long and how far down it they got.
 * One `section_viewed` per section per visit shows how far people come; a
 * `section_left` after every stay shows what holds them and where they give up.
 */

/** Page order, which is also the order of the funnel. */
export const SECTIONS = ['hero', 'journey', 'showcase', 'storm', 'breaks', 'about', 'experience', 'projects', 'stack', 'process', 'check', 'offers', 'faq', 'ask', 'contact'] as const

/** A stay shorter than this is a scroll passing through. */
const PASSING_SECONDS = 1
/** A tab left open overnight must not count as a night's reading. */
const MAX_SECONDS = 600

export interface Visit {
  current: { section: string; since: number; depth: number } | null
  seen: readonly string[]
}

export type VisitEvent = [name: string, properties: Record<string, string | number | boolean>]

export const NEW_VISIT: Visit = { current: null, seen: [] }

const position = (section: string): number => SECTIONS.indexOf(section as (typeof SECTIONS)[number]) + 1

/** Where a section sits against the screen, as `getBoundingClientRect` gives it. */
export interface Box {
  section: string
  top: number
  height: number
}

/**
 * The section across the middle of the screen and how much of it has been
 * reached. Boxes come in page order: where two overlap, the later one is on top.
 */
export function across(boxes: readonly Box[], screen: number): { section: string; depth: number } | null {
  const found = boxes.findLast(({ top, height }) => top <= screen / 2 && top + height > screen / 2)
  if (!found) return null
  return { section: found.section, depth: Math.min(1, Math.max(0, (screen - found.top) / found.height)) }
}

/** Ends the stay in progress. `exit` marks one ended by leaving the page. */
export function leave(visit: Visit, now: number, exit: boolean): { visit: Visit; events: VisitEvent[] } {
  const { current } = visit
  if (!current) return { visit, events: [] }
  const seconds = Math.min(MAX_SECONDS, Math.round((now - current.since) / 100) / 10)
  const events: VisitEvent[] =
    seconds < PASSING_SECONDS && !exit
      ? []
      : [['section_left', { section: current.section, position: position(current.section), seconds, depth: Math.round(current.depth * 100), exit }]]
  return { visit: { ...visit, current: null }, events }
}

/** The visitor is now in `section`, having reached `depth` (0 to 1) of it. */
export function enter(visit: Visit, section: string, depth: number, now: number): { visit: Visit; events: VisitEvent[] } {
  if (visit.current?.section === section) {
    return { visit: { ...visit, current: { ...visit.current, depth: Math.max(visit.current.depth, depth) } }, events: [] }
  }
  const left = leave(visit, now, false)
  const first = !visit.seen.includes(section)
  return {
    visit: { current: { section, since: now, depth }, seen: first ? [...visit.seen, section] : visit.seen },
    events: first ? [...left.events, ['section_viewed', { section, position: position(section) }]] : left.events,
  }
}
