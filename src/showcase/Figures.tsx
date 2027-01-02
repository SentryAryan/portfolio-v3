import { looks } from '../breaks/drawing/people'
import { figure } from '../breaks/drawing/svg'

// Printed large and shrunk, so their outlines stay fine at a few pixels tall.
const FIGURES = [
  ['fig-a', figure(looks[0], { phase: 0.9 }, 49, 112, 107)],
  ['fig-b', figure(looks[7], {}, 49, 112, 107)],
  ['fig-c', figure(looks[3], { phase: 0.7 }, 49, 112, 107)],
]

/**
 * The people of the basements, defined once for the page. The markup is printed
 * by our own drawing code from constants, never from anything a visitor sends.
 */
export function Figures() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      {FIGURES.map(([id, art]) => (
        <symbol key={id} id={id} viewBox="0 0 49 112" dangerouslySetInnerHTML={{ __html: art }} />
      ))}
    </svg>
  )
}
