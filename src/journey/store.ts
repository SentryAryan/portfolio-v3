/** Written by the journey section, read by the Gada rig and the actor every frame. */
export interface JourneyState {
  active: boolean
  u: number
  /** Size of the 2D stage, which the 3D actor lays itself out from. */
  stage: { width: number; height: number }
}

let current: JourneyState = { active: false, u: 0, stage: { width: 1, height: 1 } }

export const journeyStore = {
  get: (): JourneyState => current,
  set(state: JourneyState): void {
    current = state
    // Lifts the 3D layer above the cards while Hanuman Ji is on stage.
    document.documentElement.classList.toggle('journey-on', state.active)
  },
}
