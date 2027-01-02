/*
 * Scale figures: the small people architects add so you can judge a building's size.
 * Drawn from the side, one unit tall, with y pointing up.
 */
import { C, TAU, lerp, seeded, type Space } from './space';

export interface Look {
  top: string;
  legs: string;
  skin: string;
  hair: string;
  cut: 'trousers' | 'coat' | 'skirt';
  head: 'plain' | 'bun' | 'cap' | 'long' | 'scarf';
  bag: 'none' | 'pack' | 'tote';
  phone: boolean;
  size: number;
}

const SLATE = '#6b5646', MOSS = '#8c7a5b', MIST = '#bcab9a', PALE = '#ddcfba';
const rnd = seeded(41);
const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)];
export const looks: Look[] = Array.from({ length: 22 }, (_, i) => {
  const top = i % 11 === 3 ? C.yellow : [C.white, SLATE, MIST, C.white, PALE, MOSS][i % 6];
  return {
    top,
    legs: top === SLATE ? pick([MIST, PALE, C.white]) : top === MOSS ? pick([SLATE, C.white]) : pick([SLATE, SLATE, MOSS]),
    skin: ['#f1cba8', '#8d5836', '#d99f72', '#63402a', '#b87a4e'][(i * 3) % 5],
    hair: pick(['#140e0a', '#140e0a', '#3b2a20', '#3b2a20', '#8f8578']),
    cut: pick(['trousers', 'trousers', 'coat', 'skirt'] as Look['cut'][]),
    head: pick(['plain', 'plain', 'bun', 'cap', 'long', 'scarf'] as Look['head'][]),
    bag: pick(['none', 'none', 'pack', 'tote'] as Look['bag'][]),
    phone: rnd() < 0.3,
    size: 0.94 + rnd() * 0.1,
  };
});
export const stranger: Look = { top: C.flag, legs: SLATE, skin: '#d99f72', hair: '#140e0a', cut: 'trousers', head: 'cap', bag: 'none', phone: false, size: 1.02 };
export const aryan: Look = { top: C.yellow, legs: SLATE, skin: '#b87a4e', hair: C.ink, cut: 'trousers', head: 'plain', bag: 'none', phone: false, size: 1.03 };

export type Pose = { phase?: number; dir?: 1 | -1; reach?: number; alpha?: number; sit?: boolean; wave?: number };

/** What `person` needs from a canvas. `src/drawing/svg.ts` offers the same, so figures can be printed into the page. */
export type Pen = Pick<CanvasRenderingContext2D, 'save' | 'restore' | 'translate' | 'scale' | 'rotate' | 'beginPath' | 'moveTo' | 'lineTo' | 'quadraticCurveTo' | 'closePath' | 'arc' | 'roundRect' | 'fill' | 'stroke' | 'fillStyle' | 'strokeStyle' | 'lineWidth' | 'lineCap' | 'lineJoin' | 'globalAlpha'>;

/** Draw one person with their feet at (x, y), H px tall. Without a phase they stand still. */
export function person(c: Pen, x: number, y: number, H: number, look: Look, { phase, dir = 1, reach = 0, alpha = 1, sit = false, wave = 0 }: Pose = {}) {
  H *= look.size;
  if (H < 2 || alpha <= 0) return;
  const edge = Math.min(0.95 / H, 0.026);
  const walking = phase !== undefined;
  const f = phase ?? 0;
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.scale(dir * H, -H);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  const limb = (points: [number, number][], width: number, color: string) => {
    const trace = () => { c.beginPath(); points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); };
    c.strokeStyle = C.ink; c.lineWidth = width + edge * 2; trace();
    c.strokeStyle = color; c.lineWidth = width; trace();
  };
  const shape = (fill: string) => { c.fillStyle = fill; c.fill(); c.strokeStyle = C.ink; c.lineWidth = edge; c.stroke(); };

  // Legs.
  const L = 0.238;
  const leg = (q: number, still: number) => {
    const a = sit ? 1.46 + still * 0.8 : walking ? 0.42 * Math.sin(q) : still;
    const bend = sit ? 1.42 : walking ? 0.06 + 0.85 * Math.max(0, Math.cos(q)) ** 1.5 : 0;
    const kx = Math.sin(a) * L, ky = -Math.cos(a) * L;
    return { kx, ky, ax: kx + Math.sin(a - bend) * L, ay: ky - Math.cos(a - bend) * L, tilt: walking ? Math.max(0, Math.cos(q)) * 0.03 : 0 };
  };
  const legs = [leg(f + Math.PI, -0.06), leg(f, 0.06)];
  const hip = -Math.min(legs[0].ay, legs[1].ay) + 0.022;
  const drop = hip - 0.498; // how far the body dips, at full stride or on a chair
  const bare = look.cut === 'skirt';
  for (const l of legs) {
    limb([[l.ax - 0.008, hip + l.ay], [l.ax + 0.046, hip + l.ay - l.tilt]], 0.03, C.ink);
    limb([[0, hip], [l.kx, hip + l.ky], [l.ax, hip + l.ay + 0.018]], bare ? 0.04 : 0.066, bare ? look.skin : look.legs);
  }

  const sh = 0.785 + drop;
  const arm = (q: number, up: number, high = 0) => {
    const a = walking ? -0.36 * Math.sin(q) : 0.05;
    const upper = lerp(a + up * 1.1, 2.35, high), fore = lerp(a + up * 1.1 + 0.28 + up * 0.5, 3 + Math.sin(high * 9) * 0.25, high);
    const ex = Math.sin(upper) * 0.15, ey = sh - Math.cos(upper) * 0.15;
    return { ex, ey, hx: ex + Math.sin(fore) * 0.14, hy: ey - Math.cos(fore) * 0.14 };
  };
  const sleeve = (a: ReturnType<typeof arm>) => {
    limb([[a.ex, a.ey], [a.hx, a.hy]], 0.03, look.skin);
    limb([[0, sh - 0.015], [a.ex, a.ey], [lerp(a.ex, a.hx, 0.62), lerp(a.ey, a.hy, 0.62)]], 0.046, look.top);
  };
  sleeve(arm(f, sit ? 0.45 : 0));

  if (look.head === 'long') { c.beginPath(); c.roundRect(-0.068, 0.78 + drop, 0.074, 0.15, 0.03); shape(look.hair); }
  if (look.bag === 'pack' && !sit) { c.beginPath(); c.roundRect(-0.152, 0.56 + drop, 0.1, 0.2, 0.036); shape(look.top === SLATE ? MIST : SLATE); }

  // Body. A coat falls to the knee, a skirt flares from the waist.
  const long = !sit && look.cut !== 'trousers';
  const hem = long ? (bare ? 0.315 : 0.35) : 0.452;
  const flare = long ? (bare ? 0.118 : 0.09) : 0.066;
  c.beginPath();
  c.moveTo(-flare, hem + drop);
  c.quadraticCurveTo(-0.056, 0.6 + drop, -0.074, 0.768 + drop);
  c.quadraticCurveTo(-0.066, 0.836 + drop, 0, 0.836 + drop);
  c.quadraticCurveTo(0.068, 0.836 + drop, 0.073, 0.758 + drop);
  c.quadraticCurveTo(0.058, 0.6 + drop, flare, hem + drop);
  c.closePath();
  shape(look.top);
  if (sit && bare) limb([[0.01, hip], [legs[1].kx * 0.94, hip + legs[1].ky]], 0.07, look.top);

  // Head: a face, and hair of their own.
  const hy = 0.92 + drop;
  limb([[0.002, hy - 0.09], [0.006, hy - 0.04]], 0.03, look.skin);
  c.beginPath(); c.arc(0.01, hy, 0.056, 0, TAU);
  shape(look.skin);
  if (look.head === 'scarf') {
    c.beginPath(); c.arc(-0.004, hy + 0.004, 0.066, 0.75, 5.1); c.quadraticCurveTo(0.03, hy - 0.02, 0.044, hy + 0.05); c.closePath();
    shape(look.top === C.white ? MIST : C.white);
  } else {
    c.beginPath(); c.arc(0.004, hy + 0.008, 0.06, 0.38, 3.75); c.quadraticCurveTo(-0.012, hy + 0.004, 0.02, hy + 0.028); c.closePath();
    shape(look.head === 'cap' ? (look.top === C.flag ? C.ink : SLATE) : look.hair);
  }
  if (look.head === 'bun') { c.beginPath(); c.arc(-0.056, hy + 0.042, 0.027, 0, TAU); shape(look.hair); }
  if (look.head === 'cap') limb([[0.05, hy + 0.03], [0.092, hy + 0.024]], 0.008, C.ink);

  const near = arm(f + Math.PI, Math.max(reach, look.phone ? 0.55 : 0, sit ? 0.6 : 0), wave);
  if (look.bag === 'tote' && !sit && wave < 0.1) { c.beginPath(); c.roundRect(near.hx - 0.05, near.hy - 0.14, 0.1, 0.13, 0.012); shape(look.top === C.white ? C.yellow : C.white); }
  if (look.phone && !reach && wave < 0.1) { c.save(); c.translate(near.hx + 0.012, near.hy); c.rotate(0.35); c.beginPath(); c.roundRect(-0.004, -0.012, 0.034, 0.066, 0.008); shape(C.ink); c.restore(); }
  sleeve(near);
  c.restore();
}

/** Metres walked to radians of stride. */
export const stride = (metres: number) => metres * 4.1;

/** A person in the room at (x, y, z) metres, with a soft patch of shade underfoot. */
export function stand(v: Space, x: number, y: number, z: number, look: Look, pose: Pose = {}, tall = 1.75) {
  const [X, Y] = v.p(x, y, z);
  const H = tall * v.s * v.k(z);
  if (X < -H || X > v.w + H) return;
  const c = v.ctx;
  c.save();
  c.globalAlpha = 0.11 * (pose.alpha ?? 1);
  c.fillStyle = C.ink;
  c.beginPath(); c.ellipse(X, Y, H * 0.17, Math.max(1, H * 0.022), 0, 0, TAU); c.fill();
  c.restore();
  person(c, X, Y, H, look, pose);
}
