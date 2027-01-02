/*
 * Marks in the ground, as in the source portfolio: loose near the street, packed
 * further down, rock at the bottom. Repeatable, so every visit sees the same earth.
 */
import { seeded } from './drawing/space'

const INK = '#c9a24a'
const n = (value: number) => value.toFixed(1)

const tile = (width: number, height: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><g fill='none' stroke='${INK}' stroke-opacity='.45' stroke-linecap='round' stroke-linejoin='round'>${body}</g></svg>`,
  )}")`

const rnd = seeded(2024)
const marks = (count: number, mark: () => string) => Array.from({ length: count }, mark).join('')

const soil = tile(
  760,
  620,
  `<path stroke-width='1.1' d='${marks(64, () => {
    const x = rnd() * 740 + 5, y = rnd() * 600 + 10, l = 5 + rnd() * 8
    return `M${n(x)} ${n(y)}l${n(l)} ${n(-l * 0.5)}`
  })}'/>`,
)
const gravel = tile(
  690,
  560,
  `<path stroke-width='1.1' d='${marks(46, () => {
    const x = rnd() * 660 + 10, y = rnd() * 530 + 14, r = 2.5 + rnd() * 4.5
    return `M${n(x)} ${n(y)}l${n(r)} ${n(-r * 1.3)} ${n(r * 0.9)} ${n(r * 1.5)}Z`
  })}'/>`,
)
const rock = tile(
  820,
  640,
  `<path stroke-width='1.1' d='${marks(30, () => {
    const x = rnd() * 740 + 20, y = rnd() * 600 + 24, l = 14 + rnd() * 34
    return `M${n(x)} ${n(y)}l${n(l)} ${n(-l * 0.32)} ${n(l * 0.36)} ${n(l * 0.42)}`
  })}'/>`,
)
const turf = tile(
  900,
  18,
  `<path stroke-width='1.2' d='${(() => {
    let x = 0, path = ''
    while (x < 896) {
      path += `M${n(x)} 15l12 -13`
      x += 6 + rnd() * 12
    }
    return path
  })()}'/>`,
)

export const EARTH = { '--soil': soil, '--gravel': gravel, '--rock': rock, '--turf': turf }
