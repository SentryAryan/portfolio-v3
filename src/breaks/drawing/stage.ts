/*
 * Runs every drawing on the page from one clock.
 *  - Only canvases on screen are drawn.
 *  - Scrolling and the pointer move the viewpoint, so rooms shift like rooms.
 *  - The Pause control and reduced motion both stop the clock; the drawing stays.
 */
import { clamp, easeOut, Space } from './space';
import type { Room } from './room';
import { turn } from '../schedule';

interface Mounted { canvas: HTMLCanvasElement; room: Room; v: Space; seen: boolean; born: number | null; anchor: 'room' | 'street'; drawn: number; cost: number }

const mounted: Mounted[] = [];
/** Attempts still playing out, due by the drawing's clock so that pausing holds their answers too. */
let waits: { m: Mounted; at: number; done: () => void }[] = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
let time = 6; // start mid-scene, so nobody meets an empty room
let last = 0;
let frame = 0;
const look = { x: 0, y: 0, tx: 0, ty: 0 };
const mouse = { x: NaN, y: NaN };

export const still = () => paused || calm.matches;

function size(m: Mounted) {
  const { canvas, v } = m;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  // Large drawings are held to 1.25 device pixels: past that the lines gain nothing and every frame costs more.
  const dpr = Math.min(window.devicePixelRatio || 1, w * h > 300_000 ? 1.25 : 2);
  v.w = w; v.h = h; v.dpr = dpr;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  m.cost = (canvas.width * canvas.height) / 100_000;
  // Thousands of thin outlines are far cheaper drawn by the processor than by the graphics chip.
  v.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  // Rooms are 32 m across, or 15.5 m on a phone, so people are the same size in all of them.
  if (m.anchor === 'room') v.s = w / (w > 560 ? 32 : 15.5);
  m.room.resize?.(v);
}

function draw(m: Mounted, now: number) {
  const { canvas, v, room } = m;
  if (!v.ctx) return;
  const r = canvas.getBoundingClientRect();
  const cx = innerWidth / 2 - r.left, cy = innerHeight / 2 - r.top;
  v.ox = 0; v.oy = v.h;
  v.mx = mouse.x - r.left; v.my = mouse.y - r.top;
  v.cx = cx + look.x * 40;
  if (m.anchor === 'street') {
    // Look from above the pavement; sink with the page until the eye passes the ground.
    v.vx = v.w * 0.4 + look.x * 46;
    v.vy = v.h * 0.71 + Math.max(0, -r.top + 64) * 0.5 + look.y * 22;
  } else {
    v.eye = Math.max(760, Math.min(1250, v.w * 1.25));
    v.vx = v.w / 2 + (cx - v.w / 2) * 0.55 + look.x * 40;
    v.vy = v.h / 2 + clamp((cy - v.h / 2) * 0.42, -v.h * 0.62, v.h * 0.62) + look.y * 22;
  }
  // The first time a room is seen it opens up from a flat drawing.
  v.open = still() ? 1 : m.born === null ? 0 : easeOut((now - m.born) / 1500);
  v.t = time;
  v.ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
  v.ctx.clearRect(0, 0, v.w, v.h);
  room.draw(v);
}

function tick(now: number) {
  frame = 0;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!still()) time += dt;
  look.x += (look.tx - look.x) * 0.07;
  look.y += (look.ty - look.y) * 0.07;
  const seen = mounted.filter((m) => m.seen);
  for (const m of turn(seen, now, now - scrolled < 150)) {
    draw(m, now);
    m.drawn = now;
  }
  const due = waits.filter((w) => time >= w.at);
  if (due.length) {
    waits = waits.filter((w) => time < w.at);
    for (const w of due) w.done();
  }
  // A stopped clock still needs another frame for any drawing that has not had its turn.
  if (still() ? seen.some((m) => m.drawn < asked) : seen.length) next();
}
/** When a redraw was last asked for. */
let asked = 0;
let scrolled = -Infinity;
function next() { if (!frame) frame = requestAnimationFrame(tick); }
/** Something changed, so every drawing on screen is owed one more frame. */
export function wake() { asked = performance.now(); next(); }

const watch = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const m = mounted.find((k) => k.canvas === e.target);
    if (!m) continue;
    m.seen = e.isIntersecting;
    if (m.born === null && e.isIntersecting && e.intersectionRatio >= 0.2) m.born = performance.now();
  }
  wake();
}, { threshold: [0, 0.2, 0.5] });

const resized = new ResizeObserver((entries) => {
  for (const e of entries) { const m = mounted.find((k) => k.canvas === e.target); if (m) { size(m); m.drawn = 0; } }
  wake();
});

export function mount(canvas: HTMLCanvasElement, room: Room, anchor: Mounted['anchor'] = 'room') {
  const m: Mounted = { canvas, room, v: new Space(), seen: false, born: null, anchor, drawn: 0, cost: 0 };
  if (anchor === 'street') m.born = -1e6; // the street is already open when you arrive
  mounted.push(m);
  size(m);
  watch.observe(canvas);
  resized.observe(canvas);
  return {
    /** Stops drawing this canvas, when its tab or the page is left. */
    destroy: () => {
      watch.unobserve(canvas);
      resized.unobserve(canvas);
      const at = mounted.indexOf(m);
      if (at >= 0) mounted.splice(at, 1);
      waits = waits.filter((w) => w.m !== m);
    },
    /** Try to break the room; resolves when its answer is on show. */
    test: () => new Promise<void>((done) => {
      if (!room.test) return done();
      m.v.t = time;
      const wait = room.test(m.v);
      if (still()) { time += wait; wake(); done(); } // jump straight to the telling moment
      else waits.push({ m, at: time + wait, done });
      wake();
    }),
  };
}

export function setPaused(value: boolean) { paused = value; last = performance.now(); wake(); }

addEventListener('scroll', () => { scrolled = performance.now(); wake(); }, { passive: true });
addEventListener('resize', wake);
calm.addEventListener('change', wake);
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (still()) return;
  look.tx = (e.clientX / innerWidth - 0.5) * 2;
  look.ty = (e.clientY / innerHeight - 0.5) * 2;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = NaN; });
