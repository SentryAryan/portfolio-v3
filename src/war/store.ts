/** Written by the hero, read by the Gada rig every frame. */
export interface WarState {
  active: boolean
  p: number
  /**
   * Size of the 2D stage. A phone's toolbar can make it shorter than the 3D
   * canvas, and both have to lay the battle out from the same numbers.
   */
  stage?: { width: number; height: number }
}

let current: WarState = { active: false, p: 0 }

export const warStore = {
  get: (): WarState => current,
  set(state: WarState): void {
    current = state
    // Holds the next section back until the light has covered the swap.
    document.documentElement.classList.toggle('war-on', state.active)
  },
}
