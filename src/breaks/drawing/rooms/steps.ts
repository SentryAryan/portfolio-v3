import { C, TAU, clamp, ease, easeOut, lerp, mod, seeded, span, type P3, type Space } from '../space';
import { aryan, looks, stand, stride } from '../people';
import { bench, laptop, pendant, table } from '../furniture';
import type { Room } from '../room';

/*
 * From demo to launch: one street, the same building four times.
 * Four canvases sit edge to edge. Aryan walks along the pavement to whichever step you point at,
 * and the pointer does that step's work: looks underground, shuts the openings, pushes, opens up.
 */
export const WIDE = 12.4, DEEP = 6, TALL = 9.1;   // metres in one drawing: across, below the pavement, above it
const PX = WIDE / 2, PW = 3.7, PH = 7.3, PZ = 0.9, PD = 1.5;
const LEFT = 1.7, RIGHT = WIDE - 1.7, FOOT = -4.9;  // the foundation

export interface Street {
  active: number;          // the step being pointed at, or the last one
  over: boolean;           // is anyone pointing at it now
  stacked: boolean;        // on a phone the drawings are stacked, so nobody walks between them
  still(): boolean;
  /** Where Aryan is, in metres along all four drawings. */
  at: number; from: number; to: number; gone: number; beat: number;
}
export const newStreet = (still: () => boolean): Street => ({ active: 0, over: false, stacked: false, still, at: 1.15, from: 1.15, to: 1.15, gone: 0, beat: -1 });
const POST = [1.15, 1.15, 1.15, 2.7]; // where Aryan stands at each step

/** Each drawing calls this; only the first call in a frame moves Aryan. */
function walk(s: Street, t: number) {
  const goal = s.active * WIDE + POST[s.active];
  if (goal !== s.to) { s.from = s.at; s.to = goal; s.gone = 0; }
  const dt = s.beat < 0 ? 0 : clamp(t - s.beat, 0, 0.1);
  s.beat = t;
  if (s.still()) { s.at = s.to; return; }
  const far = Math.abs(s.to - s.from);
  if (!far || s.at === s.to) return;
  s.gone = Math.min(1, s.gone + dt / (0.55 + far * 0.062));
  s.at = s.gone >= 1 ? s.to : lerp(s.from, s.to, s.gone < 0.5 ? 2 * s.gone * s.gone : 1 - (2 - 2 * s.gone) ** 2 / 2);
}

/** The app, on the pavement. `doors` 0 to 1; `inside` draws whoever is on the way in. */
function phone(v: Space, doors: number, lean = 0, inside?: () => void) {
  const c = v.ctx;
  const [fx, fy] = v.p(PX + (Math.sign(lean) * PW) / 2, 0, PZ); // it tips over its near corner
  c.save();
  c.translate(fx, fy); c.rotate(lean); c.translate(-fx, -fy);
  const outline = (g: CanvasRenderingContext2D, m = 0) => { const r = 0.55 - m * 0.6; g.beginPath(); g.moveTo(m, PH); g.lineTo(m, m + r); g.quadraticCurveTo(m, m, m + r, m); g.lineTo(PW - m - r, m); g.quadraticCurveTo(PW - m, m, PW - m, m + r); g.lineTo(PW - m, PH); };
  for (let i = 0; i <= 12; i++) v.plane(PX - PW / 2, PH, lerp(PZ + PD, PZ + 0.01, i / 12), (g, px) => {
    outline(g);
    if (!i) { g.strokeStyle = C.ink; g.lineWidth = px * 2.4; g.stroke(); }
    g.fillStyle = C.yellow; g.fill();
  });
  v.plane(PX - PW / 2, PH, PZ, (g, px) => {
    const line = (w = 1.1) => { g.strokeStyle = C.ink; g.lineWidth = px * w; g.stroke(); };
    const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); line(); };
    outline(g); g.closePath(); g.fillStyle = C.lit; g.fill(); line(1.6);
    outline(g, 0.24); g.fillStyle = C.white; g.fill(); line();
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(PW / 2 - 0.32, 0.1, 0.64, 0.06, 0.03); g.fill();
    box(0.5, 0.58, 0.46, 0.46, 0.1, C.yellow);
    g.fillStyle = C.ink; g.beginPath(); g.roundRect(1.14, 0.66, 1.2, 0.11, 0.05); g.fill();
    g.fillStyle = C.stone; g.beginPath(); g.roundRect(1.14, 0.87, 0.8, 0.09, 0.04); g.fill();
    const w = PW - 1;
    g.save(); g.beginPath(); g.roundRect(0.5, 1.28, w, 1.6, 0.12); g.clip(); g.fillStyle = '#2a1f15'; g.fill();
    g.beginPath(); g.arc(2.45, 1.78, 0.2, 0, TAU); g.fillStyle = C.yellow; g.fill(); line(0.9);
    g.beginPath(); g.moveTo(0.4, 2.65); g.lineTo(1.3, 1.9); g.lineTo(1.95, 2.42); g.lineTo(2.55, 2.05); g.lineTo(3.4, 2.7); g.lineTo(3.4, 3); g.lineTo(0.4, 3); g.closePath(); g.fillStyle = C.white; g.fill(); line(0.9);
    g.restore(); g.beginPath(); g.roundRect(0.5, 1.28, w, 1.6, 0.12); line();
    [C.ink, C.yellow].forEach((dot, i) => {
      const y = 3.12 + i * 0.74;
      box(0.5, y, w, 0.58, 0.1, C.lit);
      g.beginPath(); g.arc(0.82, y + 0.29, 0.15, 0, TAU); g.fillStyle = dot; g.fill(); line(0.9);
      g.fillStyle = C.ink; g.beginPath(); g.roundRect(1.14, y + 0.15, 1 + i * 0.3, 0.09, 0.04); g.fill();
      g.fillStyle = C.stone; g.beginPath(); g.roundRect(1.14, y + 0.33, 0.75, 0.08, 0.04); g.fill();
    });
  });
  // The door.
  const dw = 1.12, dh = 2.25;
  c.save();
  const [x0, y0] = v.p(PX - dw, dh, PZ), [x1, y1] = v.p(PX + dw, 0, PZ);
  c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0 + 1); c.clip();
  c.fillStyle = C.lit; c.fillRect(x0, y0, x1 - x0, y1 - y0 + 1);
  v.poly([[PX - dw, 0, PZ], [PX + dw, 0, PZ], [PX + dw, 0, PZ + 1.2], [PX - dw, 0, PZ + 1.2]], { fill: C.floor });
  inside?.();
  for (const d of [-1, 1]) {
    const a = doors * 1.25, hx = PX + d * dw, ex = hx - d * dw * Math.cos(a), ez = PZ + dw * Math.sin(a) * 0.9;
    v.poly([[hx, 0, PZ], [ex, 0, ez], [ex, dh, ez], [hx, dh, PZ]], { fill: C.yellow, stroke: C.ink, lw: 1.2 });
    const [kx, ky] = v.p(lerp(hx, ex, 0.86), 1.05, lerp(PZ, ez, 0.86));
    c.fillStyle = C.ink; c.beginPath(); c.arc(kx, ky, Math.max(1.4, v.s * 0.06), 0, TAU); c.fill();
  }
  c.restore();
  v.poly([[PX - dw, 0, PZ], [PX + dw, 0, PZ], [PX + dw, dh, PZ], [PX - dw, dh, PZ]], { stroke: C.ink, lw: 1.3 });
  c.restore();
}

/** A room cut into the foundation, with its own floor and walls. */
function cell(v: Space, x: number, y: number, w: number, h: number, draw: (things: (z: number, d: () => void) => void) => void, D = 2.6) {
  const c = v.ctx, ox = v.ox, oy = v.oy, vy = v.vy;
  v.ox += x * v.s; v.oy -= y * v.s; v.vy = v.oy - h * v.s * 0.8;
  const [L, B] = v.p(0, 0, 0), [R, T] = v.p(w, h, 0);
  c.save(); c.beginPath(); c.rect(L, T, R - L, B - T); c.clip();
  v.shell(w, h, D, 1.6);
  const items: { z: number; d: () => void }[] = [];
  draw((z, d) => items.push({ z, d }));
  items.sort((a, b) => b.z - a.z).forEach((k) => k.d());
  c.restore();
  c.strokeStyle = C.ink; c.lineWidth = 1.3; c.strokeRect(L, T, R - L, B - T);
  v.ox = ox; v.oy = oy; v.vy = vy;
}
const slab = (v: Space, x0: number, y0: number, x1: number, y1: number, fill: string = C.yellow, stroke: string | undefined = C.ink) => v.poly([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], { fill, stroke, lw: 1.8 });

/* The four things found under a demo. The same four are closed in the next step. */
const MID = PX, HALF = (FOOT - 0.35) / 2;
const CELLS = [[LEFT, HALF, MID, 0], [MID, HALF, RIGHT, 0], [LEFT, FOOT, MID, HALF], [MID, FOOT, RIGHT, HALF]].map(([x0, y0, x1, y1]) => ({ x0: x0 + 0.3, y0: y0 + 0.3, x1: x1 - 0.3, y1: y1 - 0.32, x: (x0 + x1) / 2, y: (y0 + y1) / 2 }));
const flaws: ((c: CanvasRenderingContext2D, px: number, tone: string) => void)[] = [
  // Someone else's door, open.
  (c, px, tone) => { c.lineWidth = px * 1.7; c.strokeStyle = tone; c.beginPath(); c.rect(-0.5, -0.8, 1, 1.6); c.moveTo(-0.5, -0.8); c.lineTo(0.12, -0.55); c.lineTo(0.12, 1.02); c.lineTo(-0.5, 0.8); c.stroke(); c.beginPath(); c.arc(-0.02, 0.24, 0.05, 0, TAU); c.fillStyle = tone; c.fill(); },
  // One payment, taken twice.
  (c, px, tone) => { c.lineWidth = px * 1.7; c.strokeStyle = tone; c.fillStyle = C.lit; for (const x of [0.36, -0.36]) { c.beginPath(); c.arc(x, 0, 0.62, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(x, 0, 0.44, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x, -0.2); c.lineTo(x, 0.2); c.stroke(); } },
  // A store of data with a crack in it.
  (c, px, tone) => { c.lineWidth = px * 1.7; c.strokeStyle = tone; c.beginPath(); c.ellipse(0, -0.62, 0.62, 0.2, 0, 0, TAU); c.moveTo(-0.62, -0.62); c.lineTo(-0.62, 0.6); c.moveTo(0.62, -0.62); c.lineTo(0.62, 0.6); c.moveTo(0.62, 0.6); c.ellipse(0, 0.6, 0.62, 0.2, 0, 0, Math.PI); c.stroke(); c.beginPath(); c.moveTo(0.05, -0.42); c.lineTo(-0.14, -0.08); c.lineTo(0.16, 0.14); c.lineTo(-0.04, 0.52); c.stroke(); },
  // A key left lying about.
  (c, px, tone) => { c.lineWidth = px * 1.7; c.strokeStyle = tone; c.beginPath(); c.arc(-0.52, 0, 0.36, 0, TAU); c.moveTo(-0.38, 0); c.arc(-0.52, 0, 0.14, 0, TAU); c.moveTo(-0.16, 0); c.lineTo(0.88, 0); c.lineTo(0.88, 0.34); c.moveTo(0.56, 0); c.lineTo(0.56, 0.26); c.stroke(); },
];
const crumbs = (() => { const r = seeded(77); return Array.from({ length: 34 }, () => [LEFT + r() * (RIGHT - LEFT), FOOT + r() * -FOOT, 0.12 + r() * 0.2] as const); })();

/** Moves toward a value at a steady feel, whatever the frame rate. */
const toward = (a: number, b: number, dt: number, rate: number) => (dt < 0 ? b : lerp(a, b, 1 - Math.exp(-dt * rate)));

function setup(v: Space) {
  v.s = v.w / WIDE; v.ox = 0; v.oy = v.h - DEEP * v.s;
  v.vx = v.cx; v.vy = v.oy - v.s * 1.6; v.eye = 1000;
}

export function step(i: number, s: Street): Room {
  let last = -1;
  const clock = (v: Space) => { const dt = s.still() ? -1 : last < 0 ? 0 : clamp(v.t - last, 0, 0.1); last = v.t; return dt; };
  const mine = () => s.active === i && s.over;
  /** The pointer in metres, when it is over this drawing. */
  const hand = (v: Space): [number, number] | null => (v.mx >= 0 && v.mx <= v.w && v.my >= 0 && v.my <= v.h ? [v.mx / v.s, (v.oy - v.my) / v.s] : null);

  const me = (v: Space, reach = 0) => {
    walk(s, v.t);
    const x = s.stacked ? POST[i] : s.at - i * WIDE;
    if (x < -1 || x > WIDE + 1) return;
    const moving = !s.stacked && s.at !== s.to;
    stand(v, x, 0, 0.3, aryan, { phase: moving ? stride(s.at) : undefined, dir: moving && s.to < s.from ? -1 : 1, reach: moving ? 0 : reach });
  };
  const wave = (() => { const w: number[] = []; return (v: Space, n: number, x: number, dt: number) => { const [X, Y] = v.p(x, 1.5, 0.4); return (w[n] = toward(w[n] ?? 0, Math.hypot(v.mx - X, v.my - Y) < v.s * 1.1 ? 1 : 0, dt, 9)); }; })();
  const pavement = (v: Space) => v.line([[-1, 0, 0], [WIDE + 1, 0, 0]], C.ink, 2);

  /* 1. Audit. The lens is yours. */
  if (i === 0) {
    const found = [0, 0, 0, 0], seen = [true, false, false, false];
    const lens = { x: CELLS[0].x, y: CELLS[0].y, r: 1.3 };
    let auto = 0, was = false;
    const under = (v: Space, tone: (k: number) => string) => CELLS.forEach((q, k) => v.plane(q.x, q.y, 0, (c, px) => { c.lineCap = 'round'; c.lineJoin = 'round'; flaws[k](c, px, tone(k)); }));
    const scene = (v: Space, xray: boolean) => {
      const c = v.ctx;
      if (xray) slab(v, -2, -9, WIDE + 2, 0, C.white, undefined);
      v.segments(crumbs.map(([x, y, l]) => [[x, y, 0], [x + l, y + l * 0.5, 0]] as [P3, P3]), xray ? C.stone : C.faint, 1);
      v.poly([[LEFT, 0, 0], [LEFT, FOOT, 0], [RIGHT, FOOT, 0], [RIGHT, 0, 0]], { stroke: C.ink, lw: 1.3, dash: [6, 6] }, false);
      if (xray) {
        // Cracks running down from the app.
        c.lineJoin = 'round';
        for (const [x, d] of [[PX - 1.2, -1], [PX + 1.1, 1], [PX, 1]] as const) v.line([[x, 0, 0], [x + d * 0.35, -0.7, 0], [x - d * 0.1, -1.3, 0], [x + d * 0.5, -2.1, 0], [x + d * 0.2, -2.8, 0]], C.flag, 1.4);
        under(v, () => C.flag);
      } else CELLS.forEach((q, k) => { if (found[k] > 0.01) v.plane(q.x, q.y, 0, (g, px) => { g.globalAlpha = found[k]; g.lineCap = 'round'; g.lineJoin = 'round'; flaws[k](g, px, C.flag); }); });
    };
    return {
      resize: setup,
      draw(v) {
        setup(v);
        const c = v.ctx, dt = clock(v), on = mine(), h = on ? hand(v) : null;
        if (on && !was) { if (seen.every(Boolean)) seen.fill(false); auto = 0; }
        was = on;
        // With no pointer over the drawing the lens makes its own round.
        if (on && !h && dt > 0) auto += dt;
        const stop = Math.min(3, Math.floor(auto / 0.95)), q = CELLS[[0, 1, 3, 2][stop]];
        const goal = h ?? (on ? [q.x, q.y] : [CELLS[0].x, CELLS[0].y]);
        lens.x = h && dt < 0 ? goal[0] : toward(lens.x, goal[0], dt, h ? 16 : on ? 7 : 3);
        lens.y = h && dt < 0 ? goal[1] : toward(lens.y, goal[1], dt, h ? 16 : on ? 7 : 3);
        lens.x = clamp(lens.x, 1.8, WIDE - 1.4); lens.y = clamp(lens.y, -3.95, TALL - 1.4);
        if (on && !h && dt < 0) seen.fill(true);
        CELLS.forEach((k, n) => { if (on && Math.hypot(k.x - lens.x, k.y - lens.y) < 1.25) seen[n] = true; found[n] = toward(found[n], seen[n] ? 1 : 0, dt, 6); });

        scene(v, false);
        pavement(v);
        phone(v, 0);
        // What was found, written up.
        const bx = RIGHT - 0.85;
        v.segments([[[bx + 0.2, 0, 0.8], [bx + 0.2, 0.9, 0.8]], [[bx + 1.5, 0, 0.8], [bx + 1.5, 0.9, 0.8]]], C.ink, 1.4);
        v.plane(bx, 3.1, 0.8, (g, px) => {
          g.beginPath(); g.rect(0, 0, 1.7, 2.35); g.fillStyle = C.white; g.fill(); g.strokeStyle = C.ink; g.lineWidth = px * 1.3; g.stroke();
          const n = found.reduce((a, b) => a + b, 0);
          for (let k = 0; k < 4; k++) {
            const a = clamp(n - k), y = 0.34 + k * 0.5;
            g.lineWidth = px; g.beginPath(); g.rect(0.2, y, 0.24, 0.24); g.stroke();
            if (a > 0.01) { g.globalAlpha = a; g.fillStyle = C.flag; g.fillRect(0.2, y, 0.24, 0.24); g.fillStyle = C.ink; g.fillRect(0.6, y + 0.07, 0.86 * ease(a) * [1, 0.7, 0.86, 0.55][k], 0.1); g.globalAlpha = 1; }
          }
        });
        me(v, 0.5);

        // The lens shows what is under the pavement, a little larger than life.
        const [X, Y] = v.p(lens.x, lens.y, 0), R = lens.r * v.s;
        const hx = Math.cos(2.3), hy = Math.sin(2.3);
        c.lineCap = 'round';
        c.strokeStyle = C.ink; c.lineWidth = v.s * 0.32; c.beginPath(); c.moveTo(X + hx * R * 1.1, Y + hy * R * 1.1); c.lineTo(X + hx * R * 1.95, Y + hy * R * 1.95); c.stroke();
        c.strokeStyle = C.yellow; c.lineWidth = v.s * 0.32 - 3; c.beginPath(); c.moveTo(X + hx * R * 1.3, Y + hy * R * 1.3); c.lineTo(X + hx * R * 1.92, Y + hy * R * 1.92); c.stroke();
        c.save();
        c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fillStyle = C.lit; c.fill(); c.clip();
        c.translate(X, Y); c.scale(1.22, 1.22); c.translate(-X, -Y);
        scene(v, true); pavement(v); phone(v, 0);
        c.restore();
        c.beginPath(); c.arc(X, Y, R, 0, TAU); c.strokeStyle = C.ink; c.lineWidth = 4; c.stroke();
        c.beginPath(); c.arc(X, Y, R * 0.8, 3.5, 4.3); c.strokeStyle = C.stone; c.lineWidth = 2; c.stroke();
      },
    };
  }

  /* 2. Close the blockers. Point at an opening and its shutter comes down. */
  if (i === 1) {
    const shut = [1, 0, 0, 0], goal = [true, false, false, false];
    let auto = 0, was = false, lean = 0;
    return {
      resize: setup,
      draw(v) {
        setup(v);
        const dt = clock(v), on = mine(), h = on ? hand(v) : null;
        if (on && !was) { if (goal.every(Boolean)) goal.fill(false); auto = 0; }
        was = on;
        if (on && !h && dt > 0) auto += dt;
        if (on && !h && dt < 0) goal.fill(true);
        CELLS.forEach((q, k) => {
          const near = h && (h[0] < MID) === (q.x < MID) && (h[1] > HALF) === (q.y > HALF);
          if (on && (near || (!h && auto > 0.35 + k * 0.6))) goal[k] = true;
          shut[k] = dt < 0 ? Number(goal[k]) : clamp(shut[k] + (goal[k] ? dt * 1.9 : -dt * 3.4));
        });
        const done = shut.reduce((a, b) => a + ease(b), 0) / 4;
        lean = toward(lean, -0.05 * (1 - done), dt, 5);

        slab(v, LEFT, FOOT, RIGHT, 0);
        CELLS.forEach((q, k) => {
          const w = q.x1 - q.x0, H = q.y1 - q.y0, d = easeOut(shut[k]);
          cell(v, q.x0, q.y0, w, H, () => {}, 1.4);
          const [X0, Y0] = v.p(q.x0, q.y1, 0), [X1, Y1] = v.p(q.x1, q.y0, 0), c = v.ctx;
          c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip();
          v.plane(q.x, q.y, 0.7, (g, px) => { g.scale(0.92, 0.92); g.lineCap = 'round'; g.lineJoin = 'round'; flaws[k](g, px, C.flag); });
          if (d > 0.002) {
            const y = Y0 + (Y1 - Y0) * d;
            c.fillStyle = C.yellow; c.fillRect(X0, Y0, X1 - X0, y - Y0);
            c.strokeStyle = C.yellowDeep; c.lineWidth = 1; c.beginPath();
            for (let r = y - v.s * 0.36; r > Y0; r -= v.s * 0.36) { c.moveTo(X0, r); c.lineTo(X1, r); }
            c.stroke();
            c.strokeStyle = C.ink; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X0, y - 1); c.lineTo(X1, y - 1); c.stroke();
          }
          c.restore();
          c.strokeStyle = C.ink; c.lineWidth = 1.3; c.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
          // The test that proves it.
          const tick = span(shut[k], 0.7, 1);
          if (tick > 0) v.plane(q.x, q.y, 0, (g, px) => {
            const r = 0.56 * (tick < 1 ? easeOut(tick) * 1.06 : 1);
            g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = C.white; g.fill(); g.strokeStyle = C.ink; g.lineWidth = px * 1.4; g.stroke();
            g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = px * 2.6; g.beginPath(); g.moveTo(-0.24 * tick, 0.02); g.lineTo(-0.06, 0.2 * tick); g.lineTo(0.27 * tick, -0.18 * tick); g.stroke();
          });
        });
        pavement(v);
        phone(v, 0, lean);
        me(v, 0.35);
      },
    };
  }

  /* 3. Make it hold. Push the building; it comes back. */
  if (i === 2) {
    let a = 0, va = 0, px0 = NaN, gust = 0, ring = 0, busy = 0, belt = 0;
    return {
      resize: setup,
      draw(v) {
        setup(v);
        const c = v.ctx, dt = clock(v), on = mine(), h = on ? hand(v) : null;
        busy = toward(busy, on ? 1 : 0, dt, 4);
        if (dt > 0) {
          belt += dt * (0.25 + busy * 1.1);
          // A pointer that crosses the phone shoves it; left alone, a gust does.
          if (h && !Number.isNaN(px0)) { const near = Math.exp(-(((h[0] - PX) / 2.4) ** 2)) * (h[1] > 0 ? 1 : 0.25); va += clamp((h[0] - px0) * 0.42, -0.5, 0.5) * near; }
          if (on && !h) { gust -= dt; if (gust <= 0) { gust = 2.1; va += 0.62; } } else gust = 0.3;
          const steps = 3; for (let k = 0; k < steps; k++) { va += (-a * 52 - va * 3.1) * (dt / steps); a += va * (dt / steps); }
          a = clamp(a, -0.11, 0.11);
          if (Math.abs(a) > 0.028 && ring <= 0) ring = 1;
          ring = Math.max(0, ring - dt / 1.5);
        }
        px0 = h ? h[0] : NaN;

        slab(v, LEFT - 0.5, FOOT, RIGHT + 0.5, 0);
        // Under the app: a queue, copies kept in step, and a watch.
        const L = LEFT - 0.15, W = RIGHT - LEFT + 0.3, top = 1.86, low = 2.0;
        cell(v, L, -0.38 - top, W, top, (put) => {
          put(1.4, () => {
            v.box(0.5, 0.5, 1, W - 1, 0.1, 0.9, C.white, C.stone, C.lit);
            v.segments(Array.from({ length: 5 }, (_, k) => { const x = 0.8 + (k * (W - 1.6)) / 4; return [[x, 0, 1], [x, 0.5, 1]] as [P3, P3]; }), C.ink, 1.3);
            for (let k = 0; k < 5; k++) { const u = mod(k / 5 + belt * 0.09, 1), x = 0.55 + u * (W - 1.7); v.box(x, 0.6, 1.2, 0.56, 0.5, 0.5, k % 2 ? C.white : C.yellow, k % 2 ? C.stone : C.yellowDeep, k % 2 ? C.lit : C.yellow); }
          });
        });
        const half = (W - 0.38) / 2;
        cell(v, L, FOOT + 0.36, half, low, (put) => {
          const level = 0.62 + Math.sin(belt * 0.8) * 0.07 - a * 1.4;
          put(1, () => { v.tank(1.05, 0, 0.7, 0.56, 1.4, level); v.tank(half - 1.05, 0, 0.7, 0.56, 1.4, level); });
        });
        cell(v, L + half + 0.38, FOOT + 0.36, half, low, (put) => {
          put(2, () => v.plane(0.75, 1.62, 2, (g, px) => {
            g.beginPath(); g.rect(0, 0, half - 1.5, 0.98); g.fillStyle = C.white; g.fill(); g.strokeStyle = C.ink; g.lineWidth = px * 1.2; g.stroke();
            // The trace on the wall shows every shove.
            g.save(); g.beginPath(); g.rect(0, 0, half - 1.5, 0.98); g.clip(); g.beginPath();
            for (let k = 0; k <= 40; k++) { const x = (k / 40) * (half - 1.5), y = 0.49 + Math.sin(k * 0.9 + belt * 5) * (0.02 + Math.abs(a) * 7 * Math.exp(-(((k - 26) / 9) ** 2))) ; k ? g.lineTo(x, y) : g.moveTo(x, y); }
            g.lineWidth = px * 1.6; g.stroke(); g.restore();
          }));
          put(1.1, () => { table(v, 1.5, 0.8, 1.2, 0.74, 0.6); laptop(v, 2.05, 0.82, 1, 1); });
          put(1, () => stand(v, 1.2, 0, 1, looks[6], { sit: true, reach: 0.6 }));
        });
        pavement(v);

        // The mast that tells him first.
        const mx = RIGHT - 0.35, my = 4.7;
        v.line([[mx, 0, 0.6], [mx, my, 0.6]], C.ink, 1.8);
        const [BX, BY] = v.p(mx, my, 0.6);
        if (ring > 0) for (const o of [0, 0.22]) { const u = clamp((1 - ring) * 1.35 - o); if (u > 0 && u < 1) { c.globalAlpha = 1 - u; c.strokeStyle = C.ink; c.lineWidth = 2; for (const d of [0, Math.PI]) { c.beginPath(); c.arc(BX, BY, v.s * (0.45 + u * 1.15), d - 0.75, d + 0.75); c.stroke(); } c.globalAlpha = 1; } }
        c.beginPath(); c.arc(BX, BY, v.s * (0.26 + 0.05 * ring), 0, TAU); c.fillStyle = C.yellow; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke();
        phone(v, 0, a);
        me(v, ring > 0.4 ? 0.95 : 0.2);
      },
    };
  }

  /* 4. Hand it over. The doors open and people come in. */
  let open = 0, given = 0, run = 0;
  const flags = [C.yellow, C.white, C.ink, C.white];
  let bunting = 0;
  return {
    resize: setup,
    draw(v) {
      setup(v);
      const dt = clock(v), on = mine();
      open = toward(open, on ? 1 : 0.14, dt, 5);
      given = toward(given, on ? 1 : 0, dt, 3.6);
      bunting = toward(bunting, on ? 1 : 0, dt, 4);
      if (dt > 0 && (on || mod(run, 1) > 0.02)) run += dt / 1.5;

      slab(v, LEFT - 0.5, FOOT, RIGHT + 0.5, 0);
      const L = LEFT - 0.15, W = RIGHT - LEFT + 0.3;
      cell(v, L, -0.38 - 1.86, W, 1.86, (put) => {
        put(1.4, () => bench(v, 0.6, 1.4, 2.6));
        put(1.3, () => { stand(v, 1.15, 0, 1.3, looks[8], { sit: true, dir: 1 }); stand(v, 2.6, 0, 1.3, looks[12], { sit: true, dir: -1 }); });
        put(1.2, () => { stand(v, 4.7, 0, 1.2, looks[9], { dir: 1 }); stand(v, 5.75, 0, 1.2, looks[10], { dir: -1, reach: 0.4 }); stand(v, 7.6, 0, 1.4, looks[18], { dir: -1 }); });
      });
      cell(v, L, FOOT + 0.36, W, 2, (put) => {
        for (const [k, x] of [2.3, 6.8].entries()) {
          put(1.5, () => pendant(v, x, 1.4, 2, 1.62, 1, 0.26));
          put(1.1, () => { table(v, x - 0.6, 0.9, 1.2, 0.74, 0.6); laptop(v, x, 0.82, 1.1, k ? -1 : 1); });
          put(1, () => { stand(v, x - 0.95, 0, 1, looks[k ? 0 : 5], { sit: true, dir: 1, reach: 0.6 }); stand(v, x + 0.95, 0, 1, looks[k ? 13 : 2], { sit: true, dir: -1, reach: 0.6 }); });
        }
      });
      pavement(v);

      // Bunting, let down from the top of the phone to a pole on each side.
      if (bunting > 0.01) for (const d of [-1, 1]) {
        const x0 = PX + d * (PW / 2 - 0.1), y0 = PH - 0.1, x1 = PX + d * 5.65, y1 = 4.5;
        v.line([[x1, 0, 0.9], [x1, y1 * bunting, 0.9]], C.ink, 1.6);
        const n = 9, sag = 0.9, pt = (u: number): P3 => [lerp(x0, x1, u * bunting), lerp(y0, lerp(y0, y1, bunting), u) - Math.sin(u * Math.PI) * sag * bunting + Math.sin(v.t * 2 + u * 7) * 0.05, 0.9];
        v.line(Array.from({ length: 19 }, (_, k) => pt(k / 18)), C.ink, 1.2);
        for (let k = 0; k < n; k++) { const p = pt((k + 0.28) / n), q = pt((k + 0.82) / n); v.poly([p, q, [(p[0] + q[0]) / 2 + Math.sin(v.t * 2.4 + k) * 0.06, (p[1] + q[1]) / 2 - 0.62, 0.9]], { fill: flags[k % 4], stroke: C.ink, lw: 1 }); }
      }

      // Visitors, one every second and a half, for as long as you point here.
      const guests: { x: number; z: number; u: number; look: number }[] = [];
      for (let k = 0; k < 4; k++) { const u = (mod(run, 1) + k) / 3.4, id = Math.floor(run) - k; if (id >= 0 && run > 0 && u < 1) guests.push({ x: lerp(WIDE + 0.8, PX, clamp(u / 0.86)), z: lerp(0.35, PZ - 0.05, span(u, 0.6, 0.86)), u, look: [0, 7, 5, 20, 9, 16][mod(id, 6)] }); }
      const inside = guests.filter((g) => g.u > 0.86), outside = guests.filter((g) => g.u <= 0.86);
      phone(v, open, 0, () => inside.forEach((g) => { const u = span(g.u, 0.86, 1); stand(v, PX, 0, lerp(PZ, PZ + 1, u), looks[g.look], { phase: stride(u * 1.4), dir: -1, alpha: 1 - u }); }));
      outside.forEach((g) => stand(v, g.x, 0, g.z, looks[g.look], { phase: stride(g.x), dir: -1, alpha: clamp((WIDE + 0.2 - g.x) / 1.2), wave: wave(v, 4 + (g.look % 4), g.x, dt) }));

      // The key changes hands.
      const here = s.stacked || (s.active === 3 && s.at === s.to);
      const owner = 1.35;
      stand(v, owner, 0, 0.35, looks[7], { dir: 1, reach: here ? 0.75 : 0.1 });
      walk(s, v.t);
      const x = s.stacked ? POST[3] : s.at - 3 * WIDE;
      if (x > -1 && x < WIDE + 1) {
        const moving = !s.stacked && s.at !== s.to;
        stand(v, x, 0, 0.3, aryan, { phase: moving ? stride(s.at) : undefined, dir: moving ? (s.to < s.from ? -1 : 1) : -1, reach: moving ? 0 : 0.85 - given * 0.4 });
      }
      if (here) {
        const u = ease(given), kx = lerp(x - 0.5, owner + 0.5, u), ky = 1.22 + Math.sin(u * Math.PI) * 0.5;
        v.plane(kx, ky, 0.25, (g, px) => {
          g.rotate(-0.5 - u * TAU); g.lineCap = 'round'; g.lineJoin = 'round';
          for (const [w, col] of [[px * 4.4, C.ink], [px * 2, C.yellow]] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(-0.2, 0, 0.15, 0, TAU); g.moveTo(-0.05, 0); g.lineTo(0.42, 0); g.lineTo(0.42, 0.14); g.moveTo(0.28, 0); g.lineTo(0.28, 0.11); g.stroke(); }
        });
      }
     
    },
  };
}
