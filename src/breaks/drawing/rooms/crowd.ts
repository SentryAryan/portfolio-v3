import { C, TAU, clamp, lerp, mod, seeded, type Space } from '../space';
import { looks, stand, stride, type Look, type Pose } from '../people';
import { armchair, bench, chair, cup, laptop, pendant, potted, roundTable, table } from '../furniture';
import { drawTree, plant } from '../tree';
import type { Room } from '../room';

/*
 * The hall. Eight rooms that light up one after another as the number of users rises.
 * A few people in each, with space around them; point at someone and they wave.
 */
const D = 6;
const SLAB = 0.42;

interface Stage {
  v: Space; W: number; H: number; t: number; on: number;
  put(z: number, draw: () => void): void;
  /** Returns how far this person has arrived, 0 to 1. */
  who(look: number | Look, x: number, z: number, pose?: Pose, tall?: number): number;
}
type Scene = (s: Stage) => void;

const books = (() => { const rnd = seeded(7); return Array.from({ length: 160 }, () => ({ w: 0.1 + rnd() * 0.1, h: 0.36 + rnd() * 0.16, c: [C.white, C.stone, C.yellow, '#2f373b', C.white, '#74827d'][Math.floor(rnd() * 6)], gap: rnd() < 0.12 })); })();
const saplings = [plant(2.3, 3.6, 3.05, 8), plant(10.6, 4, 2.95, 29), plant(6.6, 4.8, 2.85, 5, true)];

const scenes: Scene[] = [
  // The first user, and a table for whoever comes next.
  ({ v, W, H, on, put, who }) => {
    const x = W * 0.36;
    put(5.2, () => potted(v, 1.2, 5.2, 2.5));
    put(5.6, () => v.plane(W * 0.66, 2.9, D, (c, px) => { c.fillStyle = C.white; c.strokeStyle = C.ink; c.lineWidth = px * 1.1; c.beginPath(); c.rect(0, 0, 2.5, 1.55); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 1.3); c.lineTo(0.8, 0.6); c.lineTo(1.35, 1.1); c.lineTo(1.8, 0.75); c.lineTo(2.5, 1.3); c.stroke(); c.beginPath(); c.arc(1.9, 0.42, 0.17, 0, TAU); c.fillStyle = C.yellow; c.fill(); c.stroke(); }));
    put(2.5, () => pendant(v, x, 2.5, H, 2.35, on));
    put(2.6, () => chair(v, x - 1.02, 2.6, 1));
    put(2.55, () => chair(v, x + 1.02, 2.6, -1));
    put(2.3, () => { roundTable(v, x, 1.9, 0.62); cup(v, x + 0.2, 0.78, 2.4); });
    who(3, x - 1, 2.6, { sit: true, dir: 1 });
    who(10, x + 1, 2.6, { sit: true, dir: -1 });
    put(3.9, () => bench(v, W * 0.62, 3.9, 3.1));
    who(8, W * 0.62 + 0.8, 3.86, { sit: true, dir: 1 });
    who(4, W * 0.62 + 2.3, 3.86, { sit: true, dir: -1 });
    who(12, W - 1.7, 1.5, { dir: -1 });
  },
  // Two pairs at work.
  ({ v, W, H, on, put, who, t }) => {
    [W * 0.27, W * 0.67].forEach((x, i) => {
      const z = 2.7;
      put(z, () => pendant(v, x, z, H, 2.45, on, 0.5));
      put(z + 0.3, () => { chair(v, x - 1.28, z, 1); chair(v, x + 1.28, z, -1); });
      put(z - 0.45, () => { table(v, x - 0.85, z - 0.4, 1.7); laptop(v, x - 0.44, 0.82, z, 1); laptop(v, x + 0.44, 0.82, z, -1); });
      who(i ? 6 : 2, x - 1.26, z, { sit: true, dir: 1, reach: 0.62 + Math.sin(t * 5 + i) * 0.02 });
      who(i ? 13 : 9, x + 1.26, z, { sit: true, dir: -1, reach: 0.62 + Math.sin(t * 5 + 2 + i) * 0.02 });
    });
    put(5.3, () => potted(v, W * 0.47, 5.2, 2.1));
    who(16, W - 1.3, 3.9, { dir: -1 });
  },
  // A shop with a short, patient queue.
  ({ v, W, on, put, who }) => {
    const x = W * 0.56, w = 4.4, z = 3.6;
    put(z + 1.3, () => {
      v.plane(x + 0.1, 2.35, z + 1.9, (c, px) => {
        for (let i = 0; i < 2; i++) { c.strokeStyle = C.ink; c.lineWidth = px * 1.1; c.beginPath(); c.moveTo(0, i * 0.72); c.lineTo(w - 0.4, i * 0.72); c.stroke(); for (let k = 0; k < 8; k++) { c.beginPath(); c.rect(0.15 + k * 0.5, i * 0.72 - 0.3 - (k % 3) * 0.06, 0.28, 0.3 + (k % 3) * 0.06); c.fillStyle = [C.white, C.yellow, C.stone][(k + i) % 3]; c.fill(); c.stroke(); } }
      });
    });
    who(5, x + 1.5, z + 0.9, { dir: -1, reach: 0.35 });
    put(z, () => {
      v.box(x, 0, z, w, 1.02, 0.7, C.white, C.stone, C.lit);
      v.plane(x, 1.02, z, (c, px) => { c.strokeStyle = C.faint; c.lineWidth = px; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo((w * i) / 6, 0.08); c.lineTo((w * i) / 6, 1.02); } c.stroke(); });
      cup(v, x + 3.2, 1.03, z + 0.2); cup(v, x + 3.45, 1.03, z + 0.2, C.white);
      v.segments([[[x, 1, z], [x, 2.75, z]], [[x + w, 1, z], [x + w, 2.75, z]]], C.ink, 1.6);
      // The awning.
      const n = 9;
      for (let i = 0; i < n; i++) v.poly([[x - 0.25 + ((w + 0.5) * i) / n, 2.5, z - 0.75], [x - 0.25 + ((w + 0.5) * (i + 1)) / n, 2.5, z - 0.75], [x + (w * (i + 1)) / n, 3.15, z], [x + (w * i) / n, 3.15, z]], { fill: i % 2 ? C.white : on > 0.4 ? C.yellow : C.white, stroke: C.ink, lw: 0.9 });
    });
    who(7, x - 0.7, 3.2, { dir: 1, reach: 0.5 });
    who(17, x - 2.1, 3, { dir: 1 });
    who(1, x - 3.6, 3.1, { dir: 1 });
    who(18, x - 4.15, 2.9, { dir: 1 }, 1.12);
    put(2, () => potted(v, W - 0.9, 2, 1.5));
  },
  // A talk.
  ({ v, W, on, put, who, t }) => {
    const x = W * 0.6;
    put(5.5, () => v.plane(x, 3.35, D - 0.2, (c, px) => {
      c.beginPath(); c.rect(0, 0, 3.7, 2.1); c.fillStyle = on > 0.4 ? C.yellow : C.white; c.fill(); c.strokeStyle = C.ink; c.lineWidth = px * 1.3; c.stroke();
      c.fillStyle = C.white; c.lineWidth = px;
      c.beginPath(); c.roundRect(1.45, 0.3, 0.8, 1.5, 0.12); c.fill(); c.stroke();
      c.fillStyle = C.ink; for (const k of [0, 1, 2]) c.fillRect(1.6, 0.62 + k * 0.28, [0.5, 0.36, 0.44][k], 0.07);
    }));
    who(21, x - 0.35, 4.4, { dir: -1, reach: 0.7 + Math.sin(t * 1.3) * 0.25 });
    [0, 1, 2, 3].forEach((i) => {
      const sx = x - 1.9 - i * 1.32, z = 2.9 - (i % 2) * 0.5;
      put(z + 0.05, () => chair(v, sx, z, 1, i === 2 ? C.stone : C.white));
      who([0, 15, 20, 19][i], sx, z, { sit: true, dir: 1 });
    });
    put(2.4, () => potted(v, W - 1.1, 2.4, 1.9));
  },
  // A garden.
  ({ v, W, put, who, t }) => {
    for (const tree of saplings) { const at = { ...tree, x: (tree.x / 12.8) * W }; put(at.z, () => { v.box(at.x - 0.55, 0, at.z - 0.35, 1.1, 0.42, 0.7, C.white, C.stone, C.lit); drawTree(v, at, at.h, 0.42); }); }
    put(2.7, () => bench(v, W * 0.34, 2.7, 2.7));
    who(10, W * 0.34 + 0.65, 2.66, { sit: true, dir: 1 });
    who(6, W * 0.34 + 2, 2.66, { sit: true, dir: -1 });
    const span = W * 0.62, m = mod(t * 0.7 + 3, span * 2), going = m < span, dir = going ? 1 : -1, x = W * 0.16 + (going ? m : span * 2 - m);
    const walker = who(13, x, 1.3, { phase: stride(m), dir, reach: 0.3 });
    if (walker > 0.01) put(1.2, () => v.plane(x + dir * 1.25, 0, 1.3, (c, px) => { // the dog comes with its owner
      c.globalAlpha *= walker;
      c.scale(dir, 1); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = C.ink;
      c.lineWidth = px * 0.8; c.beginPath(); c.moveTo(0.16, -0.42); c.quadraticCurveTo(-0.5, -0.4, -0.94, -0.82); c.stroke();
      const q = t * 7;
      c.lineWidth = Math.max(0.05, px); c.beginPath(); for (const [lx, o] of [[-0.24, 0], [-0.16, 3], [0.14, 3], [0.2, 0]]) { c.moveTo(lx, -0.26); c.lineTo(lx + Math.sin(q + o) * 0.08, 0); } c.stroke();
      c.beginPath(); c.moveTo(-0.28, -0.4); c.lineTo(-0.42, -0.56 - Math.sin(t * 9) * 0.05); c.stroke();
      c.beginPath(); c.roundRect(-0.3, -0.46, 0.56, 0.22, 0.1); c.roundRect(0.16, -0.62, 0.28, 0.2, 0.08); c.fillStyle = C.white; c.fill(); c.lineWidth = px * 1.1; c.stroke();
      c.beginPath(); c.roundRect(0.17, -0.63, 0.09, 0.2, 0.04); c.fillStyle = C.ink; c.fill();
    }));
  },
  // A library.
  ({ v, W, put, who, on }) => {
    const x = W * 0.36, w = W * 0.54;
    put(5.6, () => v.plane(x, 3.3, D - 0.3, (c, px) => {
      c.fillStyle = C.white; c.strokeStyle = C.ink; c.lineWidth = px * 1.2; c.beginPath(); c.rect(0, 0, w, 3.3); c.fill(); c.stroke();
      c.lineWidth = px * 0.8;
      let n = 0;
      for (let r = 0; r < 5; r++) {
        const y = 0.64 + r * 0.655;
        for (let k = 0.1; k < w - 0.24;) { const b = books[n++ % books.length]; if (b.gap) { k += 0.32; continue; } c.beginPath(); c.rect(k, y - b.h, b.w, b.h); c.fillStyle = b.c; c.fill(); c.stroke(); k += b.w; }
        c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      }
    }));
    who(2, x + w * 0.9, 4.9, { dir: -1, reach: 1.15 });
    put(3, () => armchair(v, W * 0.17, 3, 1));
    who(14 + 1, W * 0.17, 3, { sit: true, dir: 1 });
    put(3.3, () => { v.line([[W * 0.17 + 1.35, 0, 3.3], [W * 0.17 + 1.35, 1.75, 3.3]], C.ink, 1.6); pendant(v, W * 0.17 + 1.35, 3.3, 1.8, 1.7, on, 0.34); });
    put(2.4, () => table(v, W * 0.5, 2.4, 2, 0.74, 0.9));
    put(2.8, () => { chair(v, W * 0.5 - 0.42, 2.8, 1); chair(v, W * 0.5 + 2.42, 2.8, -1); });
    who(10, W * 0.5 - 0.4, 2.8, { sit: true, dir: 1, reach: 0.6 });
    who(17, W * 0.5 + 2.4, 2.8, { sit: true, dir: -1, reach: 0.6 });
  },
  // A café.
  ({ v, W, H, put, who, on }) => {
    [W * 0.24, W * 0.58].forEach((x, i) => {
      const z = 3 - i * 0.7;
      put(z, () => pendant(v, x, z, H, 2.5, on, 0.36));
      put(z + 0.1, () => { chair(v, x - 0.98, z, 1, i ? C.white : C.yellow); chair(v, x + 0.98, z, -1, i ? C.yellow : C.white); });
      put(z - 0.3, () => { roundTable(v, x, z - 0.55, 0.55); cup(v, x - 0.2, 0.78, z, C.white); cup(v, x + 0.22, 0.78, z); });
      who(i ? 19 : 5, x - 0.96, z, { sit: true, dir: 1 });
      who(i ? 0 : 20, x + 0.96, z, { sit: true, dir: -1 });
    });
    put(4.9, () => { v.box(W * 0.74, 0, 4.6, 2.6, 1.05, 0.7, C.white, C.stone, C.lit); });
    who(16, W * 0.74 + 1.3, 5.5, { dir: -1, reach: 0.3 });
    put(5.4, () => potted(v, W * 0.42, 5.3, 2.4));
  },
  // Table tennis.
  ({ v, W, put, who, t }) => {
    const x = W * 0.4, z = 2.8, half = 1.45;
    const q = mod(t * 0.9, 2), there = q < 1, u = there ? q : q - 1;
    put(5, () => potted(v, 1.2, 5, 2.1));
    const left = who(1, x - half - 0.75, z, { dir: 1, reach: 0.62 + 0.5 * Math.max(0, 1 - Math.abs(mod(q + 1, 2) - 1) * 7) });
    const right = who(5, x + half + 0.75, z, { dir: -1, reach: 0.62 + 0.5 * Math.max(0, 1 - Math.abs(q - 1) * 7) });
    put(z - 0.6, () => {
      table(v, x - half, z - 0.6, half * 2, 0.74, 1.4, '#3a2a1c');
      v.poly([[x, 0.8, z - 0.6], [x, 0.98, z - 0.6], [x, 0.98, z + 0.8], [x, 0.8, z + 0.8]], { fill: C.white, stroke: C.ink, lw: 1 });
      // Over the net, one bounce, and back, once there are two to play.
      if (Math.min(left, right) < 0.9) return;
      const bx = x + (there ? -1 : 1) * lerp(half + 0.35, -half - 0.35, u), by = u < 0.68 ? 0.88 + Math.sin((u / 0.68) * Math.PI * 0.86 + 0.44) * 0.62 : 0.86 + Math.sin(((u - 0.68) / 0.32) * 2.4) * 0.36;
      v.plane(bx, by, z, (c, px) => { c.beginPath(); c.arc(0, 0, 0.075, 0, TAU); c.fillStyle = C.yellow; c.fill(); c.strokeStyle = C.ink; c.lineWidth = px; c.stroke(); });
    });
    put(3.4, () => bench(v, W - 3.5, 3.4, 2.5));
    who(8, W - 2.85, 3.26, { sit: true, dir: -1 });
    who(18, W - 1.7, 3.26, { sit: true, dir: -1 }, 1.45);
  },
];

/** `layout` picks other rooms and columns; by default all eight stand two by two. */
export function crowd(users: () => number, layout = { rooms: [0, 1, 2, 3, 4, 5, 6, 7], cols: 2, narrow: 5 }): Room & { figures(): number } {
  const here: number[] = [], waves: number[] = [], light: number[] = [];
  let count = 0, wide = true, last = 0;

  // How many people are in when everyone is, for the rooms that fit.
  const rooms = layout.rooms.map((k) => scenes[k]);
  const sizes = rooms.map((scene) => {
    let n = 0;
    const nothing = {} as Space;
    scene({ v: nothing, W: 13, H: 4, t: 0, on: 1, put: () => {}, who: () => { n++; return 1; } });
    return n;
  });
  const shape = (v: Space) => ({ cols: wide ? layout.cols : 1, rows: wide ? rooms.length / layout.cols : layout.narrow, span: 13 * (wide ? layout.cols : 1), H: v.h / v.s });
  const all = () => sizes.slice(0, wide ? rooms.length : layout.narrow).reduce((a, b) => a + b, 0);
  /** One for one up to ten users; after that each decade brings a few more rooms to life. */
  const figures = () => { const n = users(); return n <= 10 ? n : Math.round(10 + ((all() - 10) * Math.log10(n / 10)) / 5); };

  return {
    figures,
    resize(v) { wide = v.w > v.h * 1.05; v.s = v.w / (13 * (wide ? layout.cols : 1)); },
    draw(v) {
      const c = v.ctx;
      const dt = clamp(v.t - last, 0, 0.1), now = last === 0 || v.t === last;
      last = v.t;
      const step = now ? 1 : 1 - Math.exp(-dt * 6);
      const { cols, rows, span, H } = shape(v);
      const eyeline = v.vy;
      const gone = figures();
      const cellW = (span - (cols - 1) * SLAB) / cols, cellH = (H - (rows - 1) * SLAB) / rows;
      count = 0;

      for (let i = 0; i < cols * rows; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        const x0 = col * (cellW + SLAB), y0 = H - (row + 1) * cellH - row * SLAB;
        v.ox = x0 * v.s; v.oy = v.h - y0 * v.s;
        const first = count;
        const on = (light[i] = lerp(light[i] ?? 0, gone > first ? 1 : 0, now ? 1 : 1 - Math.exp(-dt * 3.2)));
        const floor = v.oy, tall = cellH * v.s;
        v.vy = floor - tall * (0.62 + 0.3 * Math.tanh((floor - tall / 2 - eyeline) / (v.h * 0.5)));
        const [L, B] = v.p(0, 0, 0), [R, T] = v.p(cellW, cellH, 0);
        c.save();
        c.beginPath(); c.rect(L, T, R - L, B - T); c.clip();
        v.shell(cellW, cellH, D);
        const things: { z: number; draw: () => void }[] = [];
        rooms[i]({
          v, W: cellW, H: cellH, t: v.t, on,
          put: (z, draw) => things.push({ z, draw }),
          who: (look, x, z, pose = {}, tall = 1.75) => {
            const n = count++;
            const a = (here[n] = lerp(here[n] ?? 0, n < gone ? 1 : 0, step));
            if (a < 0.01) return 0;
            const [hx, hy] = v.p(x, tall * (pose.sit ? 0.55 : 0.8), z);
            const near = Math.hypot(v.mx - hx, v.my - hy) < v.s * 1.15; // false when there is no pointer
            const w = (waves[n] = lerp(waves[n] ?? 0, near ? 1 : 0, now ? 1 : 1 - Math.exp(-dt * 9)));
            things.push({ z, draw: () => stand(v, x, (1 - a) * 0.25, z, typeof look === 'number' ? looks[look] : look, { ...pose, alpha: a, wave: w > 0.02 ? w * (1 + Math.sin(v.t * 9) * 0.06) : 0 }, tall) });
            return a;
          },
        });
        things.sort((a, b) => b.z - a.z).forEach((k) => k.draw());
        // Rooms nobody has reached yet stay pale, like the parts of a plan not inked in.
        if (on < 0.99) { c.globalAlpha = (1 - on) * 0.74; c.fillStyle = C.paper; c.fillRect(L, T, R - L, B - T); }
        c.restore();
        c.strokeStyle = C.ink; c.lineWidth = 1.4; c.strokeRect(L, T, R - L, B - T);
      }
      v.ox = 0; v.oy = v.h;
    },
  };
}
