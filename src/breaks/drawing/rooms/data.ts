import { C, ease, lerp, mod, seeded, span } from '../space';
import { looks, stand, stride } from '../people';
import type { Room } from '../room';

/*
 * Data. A wall of records. A picker brings back one tray at a time, never the whole wall.
 * Two tanks on the left hold the same level: the records and their spare copy.
 */
const H = 15, D = 13, TRIP = 6.4, ROWS = 7, PER = 5;

export function data(): Room {
  let asked = -99;
  let page = 0;
  const rnd = seeded(7);
  const boxes = Array.from({ length: 1400 }, () => ({ w: 0.62 + rnd() * 0.3, h: 0.5 + rnd() * 0.48, tone: rnd() }));

  return {
    test(v) { asked = v.t; page++; return 4.4; },
    draw(v) {
      const W = v.w / v.s;
      const wide = W > 24;
      v.shell(W, H, D);

      // The wall of shelves.
      const sx0 = wide ? 12.4 : 4.9, sx1 = W - 0.9, sz = D - 1.6;
      const bay = PER * 0.95;
      const bays = Math.floor((sx1 - sx0) / bay);
      const start = sx1 - bays * bay;
      const rowH = (H - 2.4) / ROWS;
      const shelfY = (r: number) => 1.2 + r * rowH;

      // Which tray the picker is after. A press starts a fresh trip at once.
      const q = v.t - asked;
      const pressed = q >= 0 && q < TRIP;
      const n = pressed ? 1000 + page : Math.floor(v.t / TRIP);
      const a = pressed ? q : mod(v.t, TRIP);
      const slot = (i: number): [number, number] => [mod(i * 7 + 3, bays), 1 + mod(i * 5 + 2, ROWS - 1)];
      const [bx, by] = slot(n);

      v.poly([[start, shelfY(0), sz], [sx1, shelfY(0), sz], [sx1, shelfY(ROWS), sz], [start, shelfY(ROWS), sz]], { fill: '#120c08' });
      v.plane(start, shelfY(0), sz, (g, px) => {
        const paths: Record<string, Path2D> = { [C.white]: new Path2D(), [C.stone]: new Path2D(), [C.yellow]: new Path2D() };
        const gone = a > 1.7 && a < TRIP - 0.35;
        for (let r = 0; r < ROWS; r++) for (let b = 0; b < bays; b++) {
          if (gone && b === bx && r === by) continue;
          let x = b * bay + 0.14;
          const wanted = b === bx && r === by && a > 0.25;
          for (let i = 0; i < PER; i++) {
            const k = boxes[(r * bays + b) * PER + i];
            const w = k.w * 0.94, h = k.h * (rowH - 0.45) * 1.02;
            const tone = wanted ? C.yellow : k.tone > 0.94 ? C.yellow : k.tone > 0.66 ? C.stone : C.white;
            paths[tone].rect(x, -r * rowH - h, w, h);
            x += w + 0.07;
          }
        }
        g.lineWidth = px * 0.9; g.strokeStyle = C.ink;
        for (const [tone, path] of Object.entries(paths)) { g.fillStyle = tone; g.fill(path); g.stroke(path); }
        g.lineWidth = px * 1.3;
        g.beginPath();
        for (let r = 0; r <= ROWS; r++) { g.moveTo(0, -r * rowH); g.lineTo(bays * bay, -r * rowH); }
        for (let b = 0; b <= bays; b++) { g.moveTo(b * bay, 0); g.lineTo(b * bay, -ROWS * rowH); }
        g.stroke();
      });

      // People reading at the back.
      for (let i = 0; i < (wide ? 5 : 2); i++) {
        const dir = i % 2 ? 1 : -1;
        const x = mod(i * 6.7 + v.t * dir * 0.85, W + 4) - 2;
        stand(v, x, 0, 9.4 - (i % 2) * 1.4, looks[(i * 7 + 3) % looks.length], { phase: stride(x * dir), dir: dir as 1 | -1 });
      }

      // Two tanks, one level.
      const level = 0.66 + Math.sin(v.t * 0.35) * 0.07;
      const tr = wide ? 2.2 : 1.35, th = wide ? 8.8 : 7.6;
      const t1 = wide ? 3.2 : 1.9, t2 = wide ? 8.3 : 1.9, z1 = wide ? 5.2 : 3, z2 = wide ? 5.2 : 7.6;
      const pipeY = th + 1.5;
      if (!wide) v.tank(t2, 0, z2, tr, th, level);
      v.tank(t1, 0, z1, tr, th, level);
      if (wide) v.tank(t2, 0, z2, tr, th, level);
      v.line([[t1, th - 0.4, z1 + tr], [t1, pipeY, z1 + tr], [t2, pipeY, z2 + tr], [t2, th - 0.4, z2 + tr]], C.ink, 4.2);
      v.line([[t1, th - 0.4, z1 + tr], [t1, pipeY, z1 + tr], [t2, pipeY, z2 + tr], [t2, th - 0.4, z2 + tr]], C.yellow, 2);

      // The picker: a mast on rails with a tray that rides up it.
      const mz = sz - 1.9;
      const home = wide ? sx0 + (sx1 - sx0) * 0.34 : sx0 + 1.6;
      const [px0, py0] = [home, 1.1];
      const tx = start + bx * bay + bay / 2, ty = shelfY(by);
      const go = ease(span(a, 0.3, 1.7)), ret = ease(span(a, 2.5, 4));
      const x = lerp(lerp(px0, tx, go), px0, ret);
      const y = lerp(lerp(py0, ty, go), py0, ret);
      const loaded = a > 1.75 && a < 4.5;
      v.segments([[[start - 1, 0.12, mz], [sx1 + 0.4, 0.12, mz]], [[start - 1, H - 0.7, mz], [sx1 + 0.4, H - 0.7, mz]]], C.ink, 1.6);
      v.box(x - bay / 2 - 0.5, 0.12, mz, 0.42, H - 0.82, 0.42, C.yellow, C.yellowDeep);
      v.box(x + bay / 2 + 0.08, 0.12, mz, 0.42, H - 0.82, 0.42, C.yellow, C.yellowDeep);
      v.box(x - bay / 2 - 0.1, y - 0.34, mz - 0.1, bay + 0.2, 0.3, 1.5, C.ink, C.ink, '#e9c46a');
      if (loaded) v.plane(x - bay / 2, y - 0.04, mz + 0.2, (g, px) => {
        let bxx = 0.14;
        g.lineWidth = px * 0.9; g.strokeStyle = C.ink; g.fillStyle = C.yellow;
        for (let i = 0; i < PER; i++) {
          const k = boxes[(by * bays + bx) * PER + i];
          const w = k.w * 0.94, h = k.h * (rowH - 0.45) * 1.02;
          g.beginPath(); g.rect(bxx, -h, w, h); g.fill(); g.stroke();
          bxx += w + 0.07;
        }
      });

      // The desk where the page lands, and who is waiting for it.
      const dx = home - bay / 2 - 0.6;
      const dz = 3.4;
      const given = span(a, 4.3, 4.9);
      const who = wide ? 4 : 2;
      for (let i = who; i >= 1; i--) stand(v, dx + bay + 1.8 + i * (wide ? 1.35 : 1.1), 0, dz + 0.5 + (i % 2) * 0.9, looks[(i * 6 + 4) % looks.length], { dir: -1 });
      v.box(dx, 0, dz, bay + 1.2, 1.15, 1.7, C.white, C.stone, C.lit);
      if (given > 0 && a < TRIP - 0.1) v.plane(dx + 0.55, 1.15, dz + 0.4, (g, px) => {
        g.globalAlpha = given * (1 - span(a, TRIP - 0.6, TRIP - 0.1));
        g.fillStyle = C.yellow; g.strokeStyle = C.ink; g.lineWidth = px;
        for (let i = 0; i < PER; i++) { const k = boxes[(by * bays + bx) * PER + i]; const h = 0.35 + k.h * 0.5; g.beginPath(); g.rect(i * 0.78, -h, 0.68, h); g.fill(); g.stroke(); }
      });
      stand(v, dx + bay + 1.9, 0, dz + 0.4, looks[8], { dir: -1, reach: given > 0 ? 0.9 : 0.2 });
    },
  };
}
