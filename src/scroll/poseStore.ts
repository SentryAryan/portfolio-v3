import { KEYFRAMES, type Pose } from './choreography'

/**
 * Scroll writes the target pose, the render loop reads it. Deliberately outside
 * React state so scrolling never re-renders the tree.
 */
let target: Pose = KEYFRAMES[0].pose

export const poseStore = {
  get: (): Pose => target,
  set: (pose: Pose): void => {
    target = pose
  },
}
