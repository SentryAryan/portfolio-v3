/**
 * Puts the manuscript card where scroll and the visitor's hand have it. It
 * tips and steps back as it turns, so an edge-on card never looms.
 */
import { edgeOn, type Flip } from './flip'
import { cardAngle, clamp, easeOut, PHASE, progress } from './timeline'

/** How far it leans and steps back at edge-on. */
const LEAN = 15
const STEP_BACK = 300
/** From this angle the card has landed. */
const LANDED = 539.5

export interface CardElements {
  card: HTMLElement
  slab: HTMLElement
}

export function placeCard({ card, slab }: CardElements, u: number, flip: Flip, now: number): void {
  const entered = easeOut(progress(u, PHASE.card))
  card.style.opacity = String(entered)
  card.style.visibility = entered > 0 ? 'visible' : 'hidden'
  card.style.transform = `translate(${-22 * (1 - entered)}vw, ${34 * (1 - entered)}vh)`

  const scrolled = cardAngle(u)
  const landed = scrolled >= LANDED
  // The visitor's turn is theirs for as long as the card is up; it is forgotten once the card has gone.
  if (entered === 0 && flip.target() !== 0) flip.reset()
  const angle = scrolled + flip.turn(now)
  const edge = edgeOn(angle)
  slab.style.transform = `translateZ(${-STEP_BACK * edge}px) rotateX(2deg) rotateY(${angle}deg) rotateX(${LEAN * edge}deg)`

  const facing = Math.cos((angle * Math.PI) / 180)
  card.style.setProperty('--card-face', String(Math.abs(facing)))
  card.style.setProperty('--card-versus', String(angle > 380 ? clamp(1 - Math.abs(angle - 450) / 24) : 0))

  // It can be turned, by button or by hand, for as long as it is on screen.
  const present = entered > 0.6
  if (card.classList.contains('is-in') !== present) {
    card.classList.toggle('is-in', present)
    const button = card.querySelector('button')
    if (button) button.tabIndex = present ? 0 : -1
  }
  card.classList.toggle('is-landed', landed)
  // Which side the turn under way will show, for the button's wording.
  card.dataset.demo = String(Math.cos(((scrolled + flip.target()) * Math.PI) / 180) > 0)
  // Only the face turned towards the viewer is read out.
  const demoFacing = facing > 0
  if (slab.dataset.facing !== String(demoFacing)) {
    slab.dataset.facing = String(demoFacing)
    slab.querySelector('.storm-face-demo')?.setAttribute('aria-hidden', String(!demoFacing))
    slab.querySelector('.storm-face-production')?.setAttribute('aria-hidden', String(demoFacing))
  }
}
