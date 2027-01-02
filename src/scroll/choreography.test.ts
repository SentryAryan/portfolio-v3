import { describe, expect, test } from 'vitest'
import { KEYFRAMES, resolveStops, samplePose, type Pose, type Stop } from './choreography'

const pose = (x: number): Pose => ({ ...KEYFRAMES[0].pose, screenX: x })
const stops: Stop[] = [
  { at: 0, pose: pose(0) },
  { at: 100, pose: pose(1) },
  { at: 300, pose: pose(2) },
]

describe('samplePose', () => {
  test('clamps to the first pose above the first stop', () => {
    expect(samplePose(stops, -50).screenX).toBe(0)
  })

  test('clamps to the last pose past the last stop', () => {
    expect(samplePose(stops, 999).screenX).toBe(2)
  })

  test('interpolates between surrounding stops with easing', () => {
    expect(samplePose(stops, 50).screenX).toBeCloseTo(0.5)
    expect(samplePose(stops, 200).screenX).toBeCloseTo(1.5)
  })

  test('falls back to the hero pose when nothing is measured yet', () => {
    expect(samplePose([], 500)).toEqual(KEYFRAMES[0].pose)
  })
})

describe('resolveStops', () => {
  const sections = {
    hero: { top: 0, height: 800 },
    about: { top: 800, height: 800 },
    projects: { top: 1600, height: 2000 },
    stack: { top: 3600, height: 800 },
    contact: { top: 4400, height: 600 },
  }

  test('produces stops in ascending scroll order', () => {
    const at = resolveStops(sections, 800, 4200).map((stop) => stop.at)
    expect(at).toEqual([...at].sort((a, b) => a - b))
  })

  test('never places a stop beyond the maximum scroll, so contact is reachable', () => {
    const result = resolveStops(sections, 800, 4200)
    expect(result.at(-1)?.at).toBe(4200)
  })

  test('keeps stops ordered when a section is shorter than the viewport', () => {
    const short = { ...sections, projects: { top: 1600, height: 400 } }
    const at = resolveStops(short, 800, 4200).map((stop) => stop.at)
    expect(at).toEqual([...at].sort((a, b) => a - b))
  })

  test('skips keyframes whose section is missing', () => {
    expect(resolveStops({ hero: sections.hero }, 800, 4200)).toHaveLength(1)
  })
})

describe('KEYFRAMES', () => {
  test('takes the Gada out of frame for the whole of Experience, whose words span the width', () => {
    const frames = KEYFRAMES.filter((frame) => frame.section === 'experience')

    expect(frames.map((frame) => [frame.edge, frame.pose.presence, frame.pose.screenX])).toEqual([['top', 0, 0.75], ['end', 0, 0.75]])
  })

  test('alternates the Gada between right and left, section by section', () => {
    const sides = ['hero', 'about', 'projects', 'stack', 'contact'].map((section) =>
      Math.sign(KEYFRAMES.find((frame) => frame.section === section)!.pose.screenX),
    )
    expect(sides).toEqual([1, -1, 1, -1, 1])
  })

  test('gives each section its own rim temperature', () => {
    const warmth = KEYFRAMES.filter((frame) => frame.edge === 'top').map((frame) => frame.pose.warmth)
    expect(new Set(warmth).size).toBe(warmth.length)
  })
})
