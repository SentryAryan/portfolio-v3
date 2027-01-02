/*
 * Prints a figure as SVG, using the same code that draws it on canvas,
 * so the people in the flat drawings are the people in the moving ones.
 */
import { person, type Look, type Pen, type Pose } from './people';

export function figure(look: Look, pose: Pose = {}, w = 20, h = 34, tall = 32) {
  let m = [1, 0, 0, 1, 0, 0];
  let d = '';
  const saved: number[][] = [];
  const by = (n: number[]) => { const [a, b, c, e, x, y] = m; m = [a * n[0] + c * n[1], b * n[0] + e * n[1], a * n[2] + c * n[3], b * n[2] + e * n[3], a * n[4] + c * n[5] + x, b * n[4] + e * n[5] + y]; };
  const at = (x: number, y: number) => `${(m[0] * x + m[2] * y + m[4]).toFixed(2)} ${(m[1] * x + m[3] * y + m[5]).toFixed(2)}`;
  const out: string[] = [];
  const pen = {
    fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'round', lineJoin: 'round', globalAlpha: 1,
    save: () => { saved.push(m); }, restore: () => { m = saved.pop()!; },
    translate: (x: number, y: number) => by([1, 0, 0, 1, x, y]), scale: (x: number, y: number) => by([x, 0, 0, y, 0, 0]),
    rotate: (a: number) => by([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]),
    beginPath: () => { d = ''; }, moveTo: (x: number, y: number) => { d += `M${at(x, y)}`; }, lineTo: (x: number, y: number) => { d += `L${at(x, y)}`; },
    quadraticCurveTo: (a: number, b: number, x: number, y: number) => { d += `Q${at(a, b)} ${at(x, y)}`; }, closePath: () => { d += 'Z'; },
    arc: (x: number, y: number, r: number, a: number, b: number) => { for (let i = 0; i <= 12; i++) { const q = a + ((b - a) * i) / 12; d += `${i ? 'L' : 'M'}${at(x + Math.cos(q) * r, y + Math.sin(q) * r)}`; } },
    roundRect: (x: number, y: number, rw: number, rh: number) => { d += `M${at(x, y)}L${at(x + rw, y)}L${at(x + rw, y + rh)}L${at(x, y + rh)}Z`; },
    fill: () => { out.push(`<path d="${d}" fill="${pen.fillStyle}" stroke="none"/>`); },
    stroke: () => { out.push(`<path d="${d}" fill="none" stroke="${pen.strokeStyle}" stroke-width="${(pen.lineWidth * Math.hypot(m[0], m[1])).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`); },
  };
  person(pen as unknown as Pen, w / 2, h - 0.6, tall, look, pose);
  return out.join('');
}
