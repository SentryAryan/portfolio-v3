/* Things to sit on, lean on and read by. All sizes are in metres. */
import { C, TAU, type P3, type Space } from './space';

const INK = 1.1;

export function table(v: Space, x: number, z: number, w: number, h = 0.74, d = 0.9, top: string = C.white) {
  const legs: [P3, P3][] = [];
  for (const lx of [x + 0.12, x + w - 0.12]) for (const lz of [z + 0.08, z + d - 0.08]) legs.push([[lx, 0, lz], [lx, h, lz]]);
  v.segments(legs, C.ink, 1.4);
  v.box(x, h, z, w, 0.07, d, top, C.stone, top);
}

export function roundTable(v: Space, x: number, z: number, r = 0.55, h = 0.76, top: string = C.white) {
  v.line([[x, 0, z + r], [x, h, z + r]], C.ink, 2.2);
  v.line([[x - r * 0.5, 0.02, z + r], [x + r * 0.5, 0.02, z + r]], C.ink, 2);
  v.plane(x, h, z + r, (c, px) => {
    c.beginPath(); c.ellipse(0, 0, r, Math.max(0.05, r * 0.16), 0, 0, TAU);
    c.fillStyle = top; c.fill(); c.strokeStyle = C.ink; c.lineWidth = px * INK; c.stroke();
  });
}

/** A chair seen from the side; the sitter's hips go at x. */
export function chair(v: Space, x: number, z: number, dir: 1 | -1, color: string = C.white) {
  v.plane(x, 0, z, (c, px) => {
    c.scale(dir, 1);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = C.ink; c.lineWidth = px * 1.4;
    c.beginPath(); c.moveTo(-0.2, -0.42); c.lineTo(-0.27, 0); c.moveTo(0.2, -0.42); c.lineTo(0.26, 0); c.stroke();
    c.beginPath(); c.roundRect(-0.27, -0.92, 0.075, 0.52, 0.03); c.roundRect(-0.27, -0.46, 0.52, 0.075, 0.03);
    c.fillStyle = color; c.fill(); c.lineWidth = px * INK; c.stroke();
  });
}

export function armchair(v: Space, x: number, z: number, dir: 1 | -1, color: string = C.yellow) {
  v.plane(x, 0, z, (c, px) => {
    c.scale(dir, 1);
    c.strokeStyle = C.ink; c.lineWidth = px * INK; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-0.36, -0.12); c.lineTo(-0.4, 0); c.moveTo(0.38, -0.12); c.lineTo(0.42, 0); c.stroke();
    c.beginPath(); c.roundRect(-0.52, -1.08, 0.28, 0.98, 0.12); c.fillStyle = color; c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-0.46, -0.46, 0.98, 0.36, 0.1); c.fill(); c.stroke();
  });
}

export function bench(v: Space, x: number, z: number, w: number) {
  v.segments([[[x + 0.2, 0, z], [x + 0.2, 0.42, z]], [[x + w - 0.2, 0, z], [x + w - 0.2, 0.42, z]], [[x + 0.2, 0, z + 0.45], [x + 0.2, 0.42, z + 0.45]], [[x + w - 0.2, 0, z + 0.45], [x + w - 0.2, 0.42, z + 0.45]]], C.ink, 1.4);
  v.box(x, 0.4, z, w, 0.08, 0.45, C.white, C.stone, C.white);
}

/** A lamp on a cord. `on` is how bright it is, 0 to 1. */
export function pendant(v: Space, x: number, z: number, from: number, to: number, on: number, r = 0.42) {
  v.plane(x, to, z, (c, px) => {
    if (on > 0.02) {
      const g = c.createLinearGradient(0, 0, 0, to);
      g.addColorStop(0, `rgba(255,107,0,${0.3 * on})`); g.addColorStop(1, 'rgba(255,107,0,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.lineTo(r + to * 0.42, to); c.lineTo(-r - to * 0.42, to); c.closePath(); c.fill();
    }
    c.strokeStyle = C.ink; c.lineWidth = px;
    c.beginPath(); c.moveTo(0, to - from); c.lineTo(0, -r * 0.72); c.stroke();
    c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * 0.9, -r * 0.8, 0, -r * 0.8); c.quadraticCurveTo(r * 0.9, -r * 0.8, r, 0); c.closePath();
    c.fillStyle = on > 0.4 ? C.yellow : C.white; c.fill(); c.lineWidth = px * INK; c.stroke();
  });
}

/** A plant in a pot, h metres tall. */
export function potted(v: Space, x: number, z: number, h: number) {
  v.plane(x, 0, z, (c, px) => {
    const sway = Math.sin(v.t * 0.6 + x) * 0.02;
    c.strokeStyle = C.ink; c.lineWidth = px * INK; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [a, l] of [[-0.95, 0.72], [0.95, 0.7], [-0.55, 0.9], [0.55, 0.88], [-0.2, 1], [0.2, 0.97]] as const) {
      const q = a + sway, len = (h - 0.4) * l, tx = Math.sin(q) * len, ty = -0.4 - Math.cos(q) * len, nx = Math.cos(q) * len * 0.15, ny = Math.sin(q) * len * 0.15;
      c.beginPath(); c.moveTo(0, -0.4); c.quadraticCurveTo(tx * 0.55 - nx, -0.4 + (ty + 0.4) * 0.55 - ny, tx, ty); c.quadraticCurveTo(tx * 0.55 + nx, -0.4 + (ty + 0.4) * 0.55 + ny, 0, -0.4);
      c.fillStyle = '#3a2a1c'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, -0.4); c.lineTo(tx * 0.86, -0.4 + (ty + 0.4) * 0.86); c.lineWidth = px * 0.7; c.stroke(); c.lineWidth = px * INK;
    }
    c.beginPath(); c.moveTo(-0.27, -0.46); c.lineTo(0.27, -0.46); c.lineTo(0.2, 0); c.lineTo(-0.2, 0); c.closePath(); c.fillStyle = C.white; c.fill(); c.stroke();
  });
}

/** An open laptop facing the sitter, who looks toward `dir`. */
export function laptop(v: Space, x: number, y: number, z: number, dir: 1 | -1) {
  v.plane(x, y, z, (c, px) => {
    c.scale(dir, 1); c.strokeStyle = C.ink; c.lineCap = 'round'; c.lineWidth = px * 2.2;
    c.beginPath(); c.moveTo(-0.17, -0.03); c.lineTo(0.13, -0.03); c.lineTo(0.22, -0.3); c.stroke();
  });
}

export function cup(v: Space, x: number, y: number, z: number, color: string = C.yellow) {
  v.plane(x, y, z, (c, px) => { c.beginPath(); c.rect(-0.05, -0.13, 0.1, 0.12); c.fillStyle = color; c.fill(); c.strokeStyle = C.ink; c.lineWidth = px * 0.9; c.stroke(); });
}
