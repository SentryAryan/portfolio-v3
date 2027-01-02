import { C, TAU, ease, lerp, mod, span } from '../space';
import { looks, stand, stranger, stride } from '../people';
import type { Room } from '../room';

/*
 * Secrets. A thick wall with one slot in it. A request goes in, the key turns, an answer comes out.
 * Ask for the key itself and the shutter drops.
 */
const H = 14, D = 12, LOOP = 7.6;

function key(g: CanvasRenderingContext2D, px: number, turn: number, back: boolean) {
  // Drawn hanging, bow at the top. `turn` squeezes it as it rotates.
  g.save();
  g.scale(Math.cos(turn) * 0.94 + 0.06, 1);
  const shape = new Path2D();
  shape.arc(0, 0, 1.15, 0, TAU);
  shape.moveTo(0.5, 0); shape.arc(0, 0, 0.5, 0, TAU, true);
  const shaft = new Path2D('M-.27 1.05V4.5H.27V4.15H1.05V3.5H.27V3.05H.8V2.45H.27V1.05Z');
  g.lineJoin = 'round';
  g.fillStyle = back ? C.yellowDeep : C.yellow; g.strokeStyle = C.ink; g.lineWidth = px * 2.6;
  g.stroke(shaft); g.stroke(shape);
  g.fill(shaft); g.fill(shape, 'evenodd');
  g.restore();
}

export function secrets(): Room {
  let asked = -99;
  return {
    test(v) { asked = v.t; return 2.8; },
    draw(v) {
      const c = v.ctx;
      const W = v.w / v.s;
      const wide = W > 24;
      const wall = wide ? 2.6 : 1.7;
      const wx = W * (wide ? 0.44 : 0.43);
      v.shell(W, H, D);

      const q = v.t - asked;
      const testing = q >= 0 && q < 6.4;
      const a = testing ? 0 : mod(v.t - (asked > 0 ? asked + 6.4 : 0), LOOP);

      // The vault's round door, on the far wall.
      const vx = lerp(wx + wall, W, 0.5), vr = wide ? 4.7 : 3;
      v.plane(vx, H * 0.52, D, (g, px) => {
        g.lineWidth = px * 1.2; g.strokeStyle = C.ink;
        g.fillStyle = C.white; g.beginPath(); g.arc(0, 0, vr + 0.75, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = C.stone; g.beginPath(); g.arc(0, 0, vr, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#3d2d1f'; g.beginPath(); g.arc(0, 0, vr * 0.8, 0, TAU); g.fill(); g.stroke();
        for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU; g.fillStyle = C.lit; g.beginPath(); g.arc(Math.cos(t) * (vr + 0.38), Math.sin(t) * (vr + 0.38), 0.15, 0, TAU); g.fill(); g.stroke(); }
        g.beginPath();
        for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU; g.moveTo(Math.cos(t) * vr * 0.8, Math.sin(t) * vr * 0.8); g.lineTo(Math.cos(t) * vr, Math.sin(t) * vr); }
        g.stroke();
      });

      // The queue for the slot. Friends on the left of the wall, nobody on the right.
      for (let i = 0; i < (wide ? 4 : 2); i++) {
        const dir = i % 2 ? 1 : -1;
        const range = wx + 2;
        const x = mod(i * 5.3 + v.t * dir * 0.95, range) - 1.6;
        stand(v, x, 0, 6.4 + (i % 3) * 1.3, looks[(i * 5 + 1) % looks.length], { phase: stride(x * dir), dir: dir as 1 | -1 });
      }

      const slotY = 1.75, slotZ = 2.6;
      // Card on its way: out along the counter, through the wall, to the lock and back.
      const lockX = vx, px0 = wx - 1.5;
      const going = testing ? span(q, 1.1, 1.7) * 0.12 - span(q, 1.95, 2.4) * 0.12 : ease(span(a, 0.8, 2.2));
      const back = testing ? 0 : ease(span(a, 4.1, 5.5));
      const cardX = lerp(lerp(px0, lockX - 1.7, going), px0, back);
      const busy = testing ? 0 : span(a, 2.3, 2.7) * (1 - span(a, 3.7, 4.1));
      const answered = !testing && a > 3.4;

      // The key, on its stand, inside.
      const turn = testing ? 0 : ease(span(a, 2.4, 3.1)) * Math.PI - ease(span(a, 3.3, 4)) * Math.PI;
      const kz = 5.4;
      v.box(vx - 1.6, 0, kz - 1.3, 3.2, 1.1, 2.6, C.white, C.stone, C.lit);
      v.box(vx - 0.75, 1.1, kz - 0.6, 1.5, 1.5, 1.2, busy ? C.yellow : C.white, busy ? C.yellowDeep : C.stone, C.lit);
      const ks = wide ? 1.4 : 1.02;
      for (const [dz, isBack] of [[0.35, true], [0, false]] as const) v.plane(vx, 2.3 + 4.5 * ks, kz + dz, (g, px) => { g.scale(ks, ks); key(g, px / ks, turn, isBack); });
      v.box(vx - 0.75, 1.1, kz - 0.62, 1.5, 1.25, 0.02, busy ? C.yellow : C.white);
      v.plane(vx, 1.75, kz - 0.62, (g) => { g.fillStyle = C.ink; g.beginPath(); g.arc(0, -0.12, 0.17, 0, TAU); g.fill(); g.fillRect(-0.07, -0.08, 0.14, 0.42); });

      // Conveyor inside the vault.
      v.box(wx + wall, 1.2, slotZ, lockX - 0.9 - wx - wall, 0.2, 0.9, C.white, C.stone, C.lit);
      for (const f of [0.3, 0.75]) v.line([[lerp(wx + wall, lockX - 0.9, f), 0, slotZ + 0.1], [lerp(wx + wall, lockX - 0.9, f), 1.2, slotZ + 0.1]], C.ink, 1.1);

      const card = () => v.plane(cardX, slotY - 0.33, slotZ + 0.3, (g, px) => {
        g.fillStyle = testing ? C.flag : answered ? C.yellow : C.white; g.strokeStyle = C.ink; g.lineWidth = px * 1.1;
        g.beginPath(); g.rect(-0.5, -0.72, 1, 0.72); g.fill(); g.stroke();
        g.lineWidth = px; g.strokeStyle = testing ? C.white : C.ink; g.beginPath(); g.moveTo(-0.3, -0.47); g.lineTo(0.3, -0.47); g.moveTo(-0.3, -0.24); g.lineTo(0.1, -0.24); g.stroke();
      });
      const visible = testing ? q > 0.9 && q < 5.6 : a > 0.35 && a < 6.6;
      if (visible && cardX > wx) card();

      // The wall itself: cut solid, with a slot through it.
      const lo = slotY - 0.55, hi = slotY + 0.75;
      v.poly([[wx, 0, 0], [wx, H, 0], [wx, H, D], [wx, 0, D]], { fill: C.side, stroke: C.ink, lw: 1 });
      if (v.p(wx + wall, 0, 0)[0] < v.vx) v.poly([[wx + wall, 0, 0], [wx + wall, H, 0], [wx + wall, H, D], [wx + wall, 0, D]], { fill: C.side, stroke: C.ink, lw: 1 });
      const [ax, ay] = v.p(wx, H, 0), [bx, by] = v.p(wx + wall, 0, 0);
      c.fillStyle = C.yellow; c.fillRect(ax, ay, bx - ax, by - ay);
      c.strokeStyle = C.ink; c.lineWidth = 2; c.strokeRect(ax, ay - 4, bx - ax, by - ay + 8);
      const [sx, sy] = v.p(wx, hi, 0), [ex, ey] = v.p(wx + wall, lo, 0);
      c.fillStyle = C.lit; c.fillRect(sx - 1, sy, ex - sx + 2, ey - sy);
      c.beginPath(); c.moveTo(sx - 1, sy); c.lineTo(ex + 1, sy); c.moveTo(sx - 1, ey); c.lineTo(ex + 1, ey); c.lineWidth = 2; c.stroke();
      if (visible && cardX > wx - 0.6 && cardX < wx + wall + 0.6) card();

      // Shutter.
      const shut = testing ? ease(span(q, 1.55, 1.85)) * (1 - ease(span(q, 5.4, 6))) : 0;
      if (shut > 0) {
        c.fillStyle = C.flag; const sh = (ey - sy) * shut;
        c.fillRect(sx, sy, ex - sx, sh); c.strokeRect(sx, sy, ex - sx, sh);
        c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(sx, sy + (sh * i) / 4); c.lineTo(ex, sy + (sh * i) / 4); } c.stroke();
      }

      // Counter and whoever is at it.
      v.box(wx - 2.4, 0, slotZ - 0.5, 2.4, 1.2, 1.4, C.white, C.stone, C.lit);
      if (visible && cardX <= wx) card();
      if (!testing) {
        const x = wx - 3.1;
        stand(v, x, 0, slotZ - 0.4, looks[(Math.floor(v.t / LOOP) * 3 + 2) % looks.length], { dir: 1, reach: a < 1 || (a > 5.2 && a < 6.6) ? 0.9 : 0.15 });
      } else {
        const x = lerp(lerp(-1.5, wx - 3.1, ease(span(q, 0, 0.95))), -1.5, ease(span(q, 4.4, 6.3)));
        const moving = q < 0.95 || q > 4.4;
        stand(v, x, 0, slotZ - 0.4, stranger, { dir: q > 4.4 ? -1 : 1, phase: moving ? stride(Math.abs(x)) : undefined, reach: q > 0.9 && q < 3.4 ? 0.95 : 0 });
      }
    },
  };
}
