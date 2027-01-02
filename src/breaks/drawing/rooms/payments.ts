import { C, TAU, ease, lerp, mod, span, type Space } from '../space';
import { looks, stand, stride } from '../people';
import type { Room } from '../room';

/*
 * Payments. Each coin rides a lift, rolls down the rail, passes one gate and lands in the jar.
 * The same coin sent again is caught at the gate and dropped back to its owner.
 */
const H = 14, D = 12, EVERY = 2.6, FULL = 18, Z = 4.2;

export function payments(): Room {
  let asked = -99;
  const coin = (v: Space, x: number, y: number, r: number, rot: number, flat = 0, again = false) => {
    const ry = lerp(1, 0.24, flat);
    const thick = 0.34;
    const draw = (z: number, dy: number, front: boolean) => v.plane(x, y + dy, z, (g, px) => {
      g.beginPath(); g.ellipse(0, 0, r, r * ry, 0, 0, TAU);
      g.fillStyle = again ? (front ? C.white : C.stone) : front ? C.yellow : C.yellowDeep; g.fill();
      g.strokeStyle = again ? C.flag : C.ink; g.lineWidth = px * (again ? 1.8 : 1.2); g.stroke();
      if (!front) return;
      g.beginPath(); g.ellipse(0, 0, r * 0.7, r * 0.7 * ry, 0, 0, TAU); g.lineWidth = px * 0.9; g.stroke();
      if (flat < 0.5) { g.beginPath(); g.moveTo(-Math.cos(rot) * r * 0.36, -Math.sin(rot) * r * 0.36); g.lineTo(Math.cos(rot) * r * 0.36, Math.sin(rot) * r * 0.36); g.lineWidth = px * 1.8; g.stroke(); }
    });
    draw(Z + thick, flat ? -0.22 * flat : 0, false);
    draw(Z, 0, true);
  };

  return {
    test(v) { asked = v.t; return 4; },
    draw(v) {
      const W = v.w / v.s;
      const wide = W > 24;
      const r = wide ? 0.78 : 0.56;
      v.shell(W, H, D);

      const fx = (f: number) => f * W;
      const lift = fx(wide ? 0.3 : 0.27), top = H - 2.4;
      const gate = fx(0.56), jar = fx(0.86), jr = wide ? 2.7 : 1.75, jh = wide ? 7.4 : 6.6;
      const railEnd = jar - jr * 0.35;
      const railY = (x: number) => lerp(top - r, jh + 1.7, (x - lift) / (railEnd - lift)) ;
      const trayX = fx(wide ? 0.405 : 0.42);

      // People waiting to pay, back row first.
      const queue = wide ? 5 : 3;
      const q = v.t - asked;
      for (let i = queue - 1; i >= 1; i--) {
        const x = lift - 2.3 - i * (wide ? 1.75 : 1.05);
        stand(v, x, 0, Z - 0.4 + (i % 2) * 1.6, looks[(i * 4 + 1) % looks.length], { dir: 1 });
      }
      for (let i = 0; i < (wide ? 4 : 2); i++) {
        const dir = i % 2 ? 1 : -1;
        const x = mod(i * 9.1 + v.t * dir * 1.05, W + 4) - 2;
        stand(v, x, 0, 8 + (i % 3), looks[(i * 5 + 2) % looks.length], { phase: stride(x * dir), dir: dir as 1 | -1 });
      }

      // The jar, back half, then its coins.
      v.tank(jar, 0.5, Z - jr + 0.2, jr, jh, 0, C.stone);
      const landed = Math.floor((v.t - 5.9) / EVERY);
      const drain = mod(v.t - 5.9, EVERY) ;
      const level = mod(landed, FULL) + 1;
      const emptying = level === 1 && drain < 0.9 ? drain / 0.9 : -1;
      const seat = (i: number): [number, number] => {
        const col = i % 3, row = Math.floor(i / 3);
        return [jar + (col - 1) * r * 1.62 + (row % 2 ? 0.1 : -0.1), 0.95 + row * 0.62];
      };
      const show = emptying >= 0 ? FULL : level;
      for (let i = 0; i < show; i++) {
        const [x, y] = seat(i);
        const yy = emptying >= 0 ? y - emptying * emptying * 7 : y;
        if (yy > 0.4) coin(v, x, yy, r, 0, 1);
      }

      // The lift that carries a coin up to the rail.
      v.box(lift - r - 0.25, 0, Z - 0.2, 2 * r + 0.5, top + r + 0.35, 1.1, C.white, C.stone, C.lit);

      // The rail and its posts.
      for (const f of [0.18, 0.42, 0.66, 0.9]) {
        const x = lerp(lift + r, railEnd, f);
        if (Math.abs(x - gate) < 1.4) continue;
        v.line([[x, 0, Z + 0.2], [x, railY(x) - r - 0.25, Z + 0.2]], C.ink, 1.1);
      }
      v.poly([[lift + r + 0.25, railY(lift + r + 0.25) - r, Z - 0.1], [railEnd, railY(railEnd) - r, Z - 0.1], [railEnd, railY(railEnd) - r, Z + 0.7], [lift + r + 0.25, railY(lift + r + 0.25) - r, Z + 0.7]], { fill: C.lit, stroke: C.ink });
      v.poly([[lift + r + 0.25, railY(lift + r + 0.25) - r, Z - 0.1], [railEnd, railY(railEnd) - r, Z - 0.1], [railEnd, railY(railEnd) - r - 0.3, Z - 0.1], [lift + r + 0.25, railY(lift + r + 0.25) - r - 0.3, Z - 0.1]], { fill: C.ink });

      // The way back: a pipe from the gate to a tray by the queue.
      const gy = railY(gate) - r - 0.3;
      const back = (u: number): [number, number] => {
        const a = [gate, gy], b = [gate, 1.4], d = [trayX + 2.2, 1.7], e = [trayX, 1.35];
        const m = 1 - u;
        return [m ** 3 * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * d[0] + u ** 3 * e[0], m ** 3 * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * d[1] + u ** 3 * e[1]];
      };
      const pipe = Array.from({ length: 25 }, (_, i) => back(i / 24));
      const wall = (off: number) => pipe.map(([x, y], i) => {
        const [nx, ny] = pipe[Math.min(24, i + 1)], [qx, qy] = pipe[Math.max(0, i - 1)];
        const len = Math.hypot(nx - qx, ny - qy) || 1;
        return [x - ((ny - qy) / len) * off, y + ((nx - qx) / len) * off, Z] as [number, number, number];
      });
      const pw = r + 0.16;
      v.poly([...wall(pw), ...wall(-pw).reverse()], { fill: C.white });

      // Coins on the move.
      const dist = railEnd - lift;
      const path = (a: number, again: boolean): { x: number; y: number; rot: number; flat: number } | null => {
        const tLift = 1.1, tRail = 4.9, tDrop = 5.9;
        if (a < 0) return null;
        if (a < tLift) return { x: lift, y: lerp(1.6, top - r + 0, ease(a / tLift)), rot: 0, flat: 0 };
        const speed = dist / (tRail - tLift);
        const tGate = tLift + (gate - lift) / speed;
        if (again && a > tGate) {
          const u = span(a, tGate + 0.45, tGate + 1.75);
          if (u >= 1) return a < tGate + 3.2 ? { x: trayX, y: 1.35, rot: 0, flat: 0 } : null;
          const [x, y] = u > 0 ? back(u * u) : [gate, railY(gate)];
          return { x, y, rot: -u * 9, flat: 0 };
        }
        if (a < tRail) { const x = lift + (a - tLift) * speed; return { x, y: railY(x), rot: (x - lift) / r, flat: 0 }; }
        if (a < tDrop) {
          const u = (a - tRail) / (tDrop - tRail);
          const [sx, sy] = seat(mod(landed, FULL) + 1 >= FULL ? 0 : level);
          return { x: lerp(railEnd, sx, Math.min(1, u * 1.6)), y: lerp(railY(railEnd), sy, u * u), rot: dist / r, flat: ease(u * 1.4) };
        }
        return null;
      };
      const list: { a: number; again: boolean }[] = [];
      for (let i = 0; i < 4; i++) {
        const born = (Math.floor(v.t / EVERY) - i) * EVERY;
        list.push({ a: v.t - born, again: false });
      }
      // Now and then someone double taps without being asked to.
      const autoBorn = Math.floor((v.t - 4) / (EVERY * 7)) * EVERY * 7 + 4;
      if (q > 9 || q < 0) list.push({ a: v.t - autoBorn - EVERY * 0.45, again: true });
      if (q < 9) list.push({ a: q - 0.15, again: true });
      let caught = 0;
      const tGate = 1.1 + ((gate - lift) / dist) * 3.8;
      const moving = list.map((k) => ({ ...k, at: path(k.a, k.again) })).filter((k) => k.at);
      for (const k of moving) if (k.again && k.a > tGate - 0.05 && k.a < tGate + 1.3) caught = 1;
      const inPipe = (k: (typeof moving)[number]) => k.again && k.a > tGate + 0.45;
      moving.filter(inPipe).forEach((k) => coin(v, k.at!.x, k.at!.y, r, k.at!.rot, 0, true));
      v.line(wall(pw), C.ink, 1.1); v.line(wall(-pw), C.ink, 1.1);
      moving.filter((k) => !inPipe(k)).forEach((k) => coin(v, k.at!.x, k.at!.y, r, k.at!.rot, k.at!.flat, k.again));

      // Lift front rails, so the coin rides inside.
      v.line([[lift - r - 0.25, 0, Z - 0.2], [lift - r - 0.25, top + r + 0.35, Z - 0.2]], C.ink, 1.6);
      v.line([[lift + r + 0.25, 0, Z - 0.2], [lift + r + 0.25, railY(lift + r) - r - 0.3, Z - 0.2]], C.ink, 1.6);

      // The gate: one coin, once.
      const gh = r * 2 + 1.3, gw = r * 1.5, gb = railY(gate) - r - 0.3;
      const col = caught ? C.flag : C.yellow;
      v.box(gate - gw, gb + gh - 0.7, Z - 0.7, gw * 2, 0.8, 2, col, caught ? '#b3162f' : C.yellowDeep, caught ? '#ff6b7f' : '#ff9500');
      v.box(gate - gw, gb - 0.2, Z - 0.7, 0.32, gh - 0.5, 0.5, col, caught ? '#b3162f' : C.yellowDeep);
      v.box(gate + gw - 0.32, gb - 0.2, Z - 0.7, 0.32, gh - 0.5, 0.5, col, caught ? '#b3162f' : C.yellowDeep);

      // Jar glass in front of its coins.
      v.glass(jar, 0.5, Z - jr + 0.2, jr, jh);

      // The tray and the person paying.
      v.box(trayX - 1.1, 0, Z - 0.5, 2.2, 0.75, 1.6, C.white, C.stone, C.lit);
      const tap = q > 0 && q < 0.9 ? Math.abs(Math.sin(q * 7.2)) * 0.5 + 0.7 : 0.75;
      v.box(lift - r - 1.25, 0, Z - 0.5, 0.7, 1.25, 0.7, C.yellow, C.yellowDeep, '#ff9500');
      stand(v, lift - r - 1.95, 0, Z - 0.5, looks[3], { dir: 1, reach: tap });
    },
  };
}
