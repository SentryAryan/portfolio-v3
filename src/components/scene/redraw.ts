/*
 * Lets code outside the scene ask for a frame without importing the 3D engine,
 * which would pull all of it into the first download.
 */
let request = (): void => {}

/** The scene hands over its own redraw once it exists. */
export function onRedraw(redraw: () => void): void {
  request = redraw
}

export const redraw = (): void => request()
