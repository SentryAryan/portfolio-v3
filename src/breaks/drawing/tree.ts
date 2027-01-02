import { C, TAU, seeded, type Space } from './space';

export interface Tree { x: number; z: number; h: number; r: number; tall: boolean; twigs: Path2D; leaves: [number, number][] }

export function plant(x: number, z: number, h: number, seed: number, tall = false): Tree {
  // Unit tree: 1 tall, y down, trunk foot at 0,0.
  const rnd = seeded(seed);
  const twigs = new Path2D();
  const leaves: [number, number][] = [];
  const cy = tall ? -0.6 : -0.66, rx = tall ? 0.15 : 0.32, ry = tall ? 0.4 : 0.32;
  const inside = (px: number, py: number) => ((px / rx) ** 2 + ((py - cy) / ry) ** 2) < 0.86;
  twigs.moveTo(0, 0); twigs.lineTo(0, tall ? -0.93 : -0.52);
  if (tall) {
    for (let i = 0; i < 11; i++) {
      const y = -0.26 - i * 0.06, reach = rx * Math.sqrt(Math.max(0, 1 - ((y - 0.05 - cy) / ry) ** 2)) * 0.8;
      for (const s of [-1, 1]) { twigs.moveTo(0, y); twigs.lineTo(s * reach, y - reach * 0.95); }
    }
  } else {
    const grow = (px: number, py: number, a: number, len: number, depth: number) => {
      const qx = px + Math.cos(a) * len, qy = py + Math.sin(a) * len;
      if (!inside(qx, qy)) return;
      twigs.moveTo(px, py); twigs.lineTo(qx, qy);
      if (depth === 0) { if (rnd() < 0.12) leaves.push([qx, qy]); return; }
      const n = depth > 3 ? 3 : 2;
      for (let i = 0; i < n; i++) grow(qx, qy, a + (i - (n - 1) / 2) * (0.62 + rnd() * 0.25) + (rnd() - 0.5) * 0.2, len * (0.74 + rnd() * 0.12), depth - 1);
    };
    for (const a of [-2.35, -1.57, -0.8]) grow(0, -0.52, a + (rnd() - 0.5) * 0.2, 0.115, 4);
    for (const a of [-2.6, -0.55]) grow(0, -0.44, a, 0.09, 3);
  }
  return { x, z, h, r: rx, tall, twigs, leaves };
}

/** Draw a tree standing at height y, h metres tall. */
export function drawTree(v: Space, tree: Tree, h = tree.h, y = 0) {
  const c = v.ctx;
  const sway = Math.sin(v.t * 0.7 + tree.x) * 0.006;
  const [X, Y] = v.p(tree.x, y, tree.z);
  const m = v.k(tree.z) * v.s * h;
  c.save(); c.globalAlpha = 0.1; c.fillStyle = C.ink; c.beginPath(); c.ellipse(X, Y, m * tree.r * 0.8, m * 0.018, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.translate(X, Y); c.transform(1, 0, sway, 1, 0, 0); c.scale(m, m);
  c.beginPath();
  if (tree.tall) c.ellipse(0, -0.6, 0.15, 0.4, 0, 0, TAU); else c.arc(0, -0.66, 0.32, 0, TAU);
  c.fillStyle = 'rgba(233,221,200,.14)'; c.fill();
  c.strokeStyle = C.ink; c.lineWidth = 1.1 / m; c.stroke();
  c.lineWidth = 0.85 / m; c.lineCap = 'round'; c.stroke(tree.twigs);
  c.lineWidth = 2.2 / m; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.46); c.stroke();
  c.fillStyle = C.yellow; c.lineWidth = 0.7 / m;
  for (const [lx, ly] of tree.leaves) { c.beginPath(); c.arc(lx, ly, 0.0135, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
