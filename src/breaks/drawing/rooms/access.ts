import { C, ease, lerp, mod, span, type P3 } from '../space';
import { looks, stand, stranger, stride } from '../people';
import type { Room } from '../room';

/*
 * Access. Stairs come down from the app's front door into a hall of doors.
 * Each visitor opens only their own. A stranger tries one and it stays shut.
 */
const H = 12.6, D = 13;

export function access(): Room {
  let asked = -99;
  return {
    test(v) { asked = v.t; return 3.4; },
    draw(v) {
      const c = v.ctx;
      const W = v.w / v.s;
      const mid = W / 2;
      const wide = W > 24;
      const SLAB = Math.max(1.5, v.h / v.s - H); // solid ground between the street and the hall
      const full = H + SLAB;
      const topX = mid - (wide ? 2.6 : 2.2);
      const run = Math.min(W - 2.4 - topX, full * 0.86);
      const footX = topX + run;
      // The shaft is just wide enough for the stairs to clear the slab.
      const sx0 = topX - (wide ? 2.4 : 1.4), sx1 = Math.min(W - 1.5, topX + (run * SLAB) / full + (wide ? 2.6 : 1.8));

      // The cut: a room with a shaft up to the street.
      const cut: P3[] = [[0, 0, 0], [0, H, 0], [sx0, H, 0], [sx0, H + SLAB, 0], [sx1, H + SLAB, 0], [sx1, H, 0], [W, H, 0], [W, 0, 0]];
      c.save();
      c.beginPath();
      cut.forEach((q, i) => { const [x, y] = v.p(...q); c[i ? 'lineTo' : 'moveTo'](x, y); });
      c.closePath();
      c.clip();
      v.shell(W, H, D, 2.6);

      // The shaft's own walls.
      const SD = 6.5;
      v.poly([[sx0, H, SD], [sx1, H, SD], [sx1, H + SLAB, SD], [sx0, H + SLAB, SD]], { fill: C.lit, stroke: C.ink, lw: 1 });
      v.poly([[sx0, H, 0], [sx0, H + SLAB, 0], [sx0, H + SLAB, SD], [sx0, H, SD]], { fill: C.side, stroke: C.ink, lw: 1 });
      v.poly([[sx1, H, 0], [sx1, H + SLAB, 0], [sx1, H + SLAB, SD], [sx1, H, SD]], { fill: C.side, stroke: C.ink, lw: 1 });

      // Doors along the far wall.
      const pitch = wide ? 3.7 : 3.1, dw = wide ? 2.1 : 1.7, dh = 4;
      const n = Math.floor((W - 1.6) / pitch);
      const x0 = (W - n * pitch) / 2 + pitch / 2;
      const doorX = (i: number) => x0 + i * pitch;
      const target = Math.min(1, n - 1); // the door the stranger tries

      // Visitors: down the stairs, across the floor, through their own door.
      const steps = wide ? 26 : 20;
      const N = wide ? 7 : 4, P = N * 3.3;
      type Walker = { x: number; y: number; z: number; phase?: number; dir: 1 | -1; look: number; alpha: number; open: number; door: number };
      const walkers: Walker[] = [];
      for (let i = 0; i < N; i++) {
        const a = mod(v.t + (i * P) / N, P);
        const lap = Math.floor((v.t + (i * P) / N) / P);
        let door = mod(i * 5 + lap * 3 + 2, n);
        if (door === target) door = (door + 1) % n;
        const dx = doorX(door);
        const down = 9.4, across = down + Math.abs(dx - footX) / 1.9 + 1.2;
        const z0 = 2.4 + (i % 3) * 0.7;
        if (a < down) {
          const u = a / down;
          const step = Math.floor(u * steps) / steps;
          const soft = lerp(step, u, 0.6);
          walkers.push({ x: topX + run * u, y: full * (1 - soft), z: z0, phase: stride(u * run * 1.15), dir: 1, look: i + lap, alpha: 1, open: 0, door });
        } else if (a < across) {
          const u = (a - down) / (across - down);
          walkers.push({ x: lerp(footX, dx, u), y: 0, z: lerp(z0, D - 1.3, ease(u)), phase: stride(Math.abs(dx - footX) * u + u * 3), dir: dx < footX ? -1 : 1, look: i + lap, alpha: 1, open: span(u, 0.8, 1), door });
        } else {
          const u = span(a, across, across + 1.1);
          walkers.push({ x: dx, y: 0, z: lerp(D - 1.3, D, u), phase: stride(u * 1.4), dir: 1, look: i + lap, alpha: 1 - span(u, 0.7, 1), open: 1 - span(a, across + 1.2, across + 1.9), door });
        }
      }

      const q = v.t - asked;
      const testing = q >= 0 && q < 7.4;
      const refused = testing && q > 2.5 && q < 5;
      for (let i = 0; i < n; i++) {
        const x = doorX(i);
        const open = Math.max(0, ...walkers.filter((w) => w.door === i).map((w) => w.open));
        v.poly([[x - dw / 2, 0, D], [x + dw / 2, 0, D], [x + dw / 2, dh, D], [x - dw / 2, dh, D]], { fill: C.yellow, stroke: C.ink, lw: 1.1 });
        const a = open * 1.25;
        const jolt = refused && i === target ? Math.sin(q * 38) * 0.05 * (1 - span(q, 2.5, 3.6)) : 0;
        v.poly([[x - dw / 2 + jolt, 0, D], [x - dw / 2 + dw * Math.cos(a) + jolt, 0, D - dw * Math.sin(a) * 0.8], [x - dw / 2 + dw * Math.cos(a) + jolt, dh, D - dw * Math.sin(a) * 0.8], [x - dw / 2 + jolt, dh, D]], { fill: C.white, stroke: C.ink, lw: 1.1 });
        // Each door has its own owner's mark above it.
        v.plane(x, dh + 1.1, D, (g, px) => {
          g.fillStyle = refused && i === target ? C.flag : i % 4 === 1 ? C.yellow : C.white;
          g.strokeStyle = C.ink; g.lineWidth = px * 1.1;
          g.beginPath();
          const r = 0.42;
          if (i % 4 === 0) g.arc(0, 0, r, 0, 7);
          else if (i % 4 === 1) g.rect(-r, -r, 2 * r, 2 * r);
          else if (i % 4 === 2) { g.moveTo(0, -r * 1.15); g.lineTo(r * 1.15, r * 0.85); g.lineTo(-r * 1.15, r * 0.85); g.closePath(); }
          else { g.arc(0, r * 0.5, r * 1.1, Math.PI, 0); g.closePath(); }
          g.fill(); g.stroke();
        });
      }

      const figures: { z: number; draw: () => void }[] = walkers
        .filter((w) => w.y === 0)
        .map((w) => ({ z: w.z, draw: () => stand(v, w.x, 0, w.z, looks[w.look % looks.length], { phase: w.phase, dir: w.dir, alpha: w.alpha }) }));

      // People crossing the hall on their way somewhere else.
      const passers = wide ? 7 : 3;
      for (let i = 0; i < passers; i++) {
        const dir = i % 2 ? 1 : -1;
        const x = mod(i * 7.3 + v.t * dir * (0.9 + (i % 3) * 0.18), W + 4) - 2;
        const z = [8.8, 6.6, 9.8, 7.4, 5.8, 10.6, 8.2][i];
        figures.push({ z, draw: () => stand(v, x, 0, z, looks[(i * 3 + 5) % looks.length], { phase: stride(x * dir), dir: dir as 1 | -1 }) });
      }

      // The stranger.
      if (testing) {
        const tx = doorX(target) + 0.5;
        const from = -1.5;
        const inX = lerp(from, tx, ease(span(q, 0, 2.2)));
        const out = ease(span(q, 4.9, 7.3));
        const x = lerp(inX, from, out);
        const z = lerp(lerp(5, D - 1.2, ease(span(q, 0.2, 2.2))), 5.5, out);
        const moving = q < 2.2 || q > 4.9;
        figures.push({ z, draw: () => stand(v, x, 0, z, stranger, { phase: moving ? stride(Math.abs(x) * 1.3) : undefined, dir: q > 4.9 ? -1 : q < 2.2 ? 1 : -1, reach: q > 2.2 && q < 4.6 ? 0.9 + Math.sin(q * 9) * 0.12 : 0 }) });
      }
      figures.sort((a, b) => b.z - a.z).forEach((f) => f.draw());

      // Stairs, back rail first.
      const za = 1.6, zb = 5;
      const at = (i: number): [number, number] => [topX + (run * i) / steps, full * (1 - i / steps)];
      const rail = (z: number, lw: number) => v.line([[topX, full + 1.1, z], [footX, 1.1, z], [footX, 0, z]], C.ink, lw);
      rail(zb, 0.9);
      for (let i = 0; i < steps; i++) {
        const [x, y] = at(i), [nx, ny] = at(i + 1);
        v.poly([[nx, y, za], [nx, ny, za], [nx, ny, zb], [nx, y, zb]], { fill: C.lit, stroke: C.ink, lw: 0.8 });
        if (v.p(x, y, za)[1] > v.vy) v.poly([[x, y, za], [nx, y, za], [nx, y, zb], [x, y, zb]], { fill: C.white, stroke: C.ink, lw: 0.8 });
      }
      walkers.filter((w) => w.y > 0).sort((a, b) => b.z - a.z).forEach((w) => stand(v, w.x, w.y, w.z, looks[w.look % looks.length], { phase: w.phase, dir: 1 }));
      const teeth: P3[] = [[topX, full, za]];
      for (let i = 0; i < steps; i++) { const [, y] = at(i), [nx, ny] = at(i + 1); teeth.push([nx, y, za], [nx, ny, za]); }
      teeth.push([footX - 1.1, 0, za], [topX, full - 1.7, za]);
      v.poly(teeth, { fill: C.white, stroke: C.ink, lw: 1.3 });
      rail(za, 1.2);
      c.restore();

      // The heavy cut line goes on last.
      v.poly(cut, { stroke: C.ink, lw: 2 });
    },
  };
}
