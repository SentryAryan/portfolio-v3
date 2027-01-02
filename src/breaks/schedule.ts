/*
 * Shares the frame between the drawings on screen, so that several never redraw at once
 * and the page stays free to scroll.
 */
export interface Turn {
  /** When it was last drawn, in ms. */
  drawn: number
  /** What a redraw weighs, roughly in ms; it grows with the size of the drawing. */
  cost: number
}

/** Twenty-five times a second is enough for people walking. */
const INTERVAL = 40
/** Repainting a large picture mid-scroll is what makes the page stutter, so then it mostly holds still. */
const SCROLLING = 200
/** Main-thread time one frame may spend on drawing. */
const BUDGET = 9

/** Which drawings to redraw now: the longest waiting first. */
export function turn<T extends Turn>(seen: T[], now: number, scrolling = false): T[] {
  const interval = scrolling ? SCROLLING : INTERVAL
  const due = seen.filter((m) => now - m.drawn >= interval).sort((a, b) => a.drawn - b.drawn)
  let spent = 0
  const chosen: T[] = []
  for (const m of due) {
    if (chosen.length && spent + m.cost > BUDGET) break
    chosen.push(m)
    spent += m.cost
  }
  return chosen
}
