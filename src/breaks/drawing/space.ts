/*
 * One-point perspective for a drawing that is cut like an architect's section.
 * World units are metres: x to the right, y up from the floor, z into the page.
 * The cut plane is z = 0, so everything at z = 0 lines up with the HTML around the canvas.
 */
/* The page's own colours: gold line work on obsidian, saffron where the source drew yellow. */
export const C = {
  ink: '#c9a24a',
  paper: '#0a0705',
  lit: '#1a120c',
  floor: '#261b12',
  side: '#1f160f',
  ceiling: '#150f0a',
  stone: '#5a4632',
  faint: '#3d2d1f',
  yellow: '#ff6b00',
  yellowDeep: '#c25100',
  flag: '#ff2d4a',
  white: '#e9ddc8',
} as const;

export type P3 = [x: number, y: number, z: number];
type Style = { fill?: string; stroke?: string; lw?: number; dash?: number[] };

export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
/** Progress of `t` through the span from a to b, 0 to 1. */
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Repeatable random numbers, so the drawing is the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Space {
  ctx!: CanvasRenderingContext2D;
  w = 0; h = 0;          // canvas size in CSS px
  s = 1;                 // px per metre at the cut
  ox = 0; oy = 0;        // px position of world (0, 0, 0)
  vx = 0; vy = 0;        // vanishing point in px
  eye = 1100;            // px from the eye to the cut
  open = 1;              // 0 flat, 1 full depth
  t = 0;                 // seconds of drawing time
  mx = NaN; my = NaN;    // the pointer, in px from the canvas corner; NaN when there is none
  cx = 0;                // middle of the window, in px from the canvas edge
  dpr = 1;

  k(z: number) { return this.eye / (this.eye + z * this.s * this.open); }
  p(x: number, y: number, z: number): [number, number] {
    const k = this.k(z);
    return [this.vx + (this.ox + x * this.s - this.vx) * k, this.vy + (this.oy - y * this.s - this.vy) * k];
  }

  paint({ fill, stroke, lw = 1.1, dash }: Style) {
    const c = this.ctx;
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) {
      c.strokeStyle = stroke; c.lineWidth = lw;
      if (dash) c.setLineDash(dash);
      c.stroke();
      if (dash) c.setLineDash([]);
    }
  }
  poly(points: P3[], style: Style, closed = true) {
    const c = this.ctx;
    c.beginPath();
    points.forEach((q, i) => { const [x, y] = this.p(...q); c[i ? 'lineTo' : 'moveTo'](x, y); });
    if (closed) c.closePath();
    this.paint(style);
  }
  line(points: P3[], stroke: string = C.ink, lw = 1.1, dash?: number[]) { this.poly(points, { stroke, lw, dash }, false); }

  /** Many separate segments in one stroke, for grids. */
  segments(list: [P3, P3][], stroke: string, lw = 1) {
    const c = this.ctx;
    c.beginPath();
    for (const [a, b] of list) { c.moveTo(...this.p(...a)); c.lineTo(...this.p(...b)); }
    this.paint({ stroke, lw });
  }

  /** Draw flat things standing at depth z. Inside, 1 unit is 1 metre and y points down. */
  plane(x: number, y: number, z: number, draw: (c: CanvasRenderingContext2D, px: number) => void) {
    const [X, Y] = this.p(x, y, z);
    const m = this.k(z) * this.s;
    const c = this.ctx;
    c.save();
    c.translate(X, Y);
    c.scale(m, m);
    draw(c, 1 / m);
    c.restore();
  }

  /** A box with its near face at z. Only the faces you could see are drawn. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, face: string, sideFace: string = face, topFace: string = sideFace, stroke: string = C.ink, lw = 1.1) {
    const [x0, y1] = this.p(x, y + h, z);
    const [x1, y0] = this.p(x + w, y, z);
    if (x0 > this.vx) this.poly([[x, y, z], [x, y + h, z], [x, y + h, z + d], [x, y, z + d]], { fill: sideFace, stroke, lw });
    if (x1 < this.vx) this.poly([[x + w, y, z], [x + w, y + h, z], [x + w, y + h, z + d], [x + w, y, z + d]], { fill: sideFace, stroke, lw });
    if (y1 > this.vy) this.poly([[x, y + h, z], [x + w, y + h, z], [x + w, y + h, z + d], [x, y + h, z + d]], { fill: topFace, stroke, lw });
    if (y0 < this.vy) this.poly([[x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d]], { fill: sideFace, stroke, lw });
    this.poly([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], { fill: face, stroke, lw });
  }

  /** A standing cylinder, filled to `level`. */
  tank(x: number, y: number, z: number, r: number, h: number, level: number, fluid: string = C.stone) {
    const c = this.ctx;
    const zc = z + r;
    const rx = r * this.s * this.k(zc);
    const ell = (yy: number) => {
      const [X, Y] = this.p(x, yy, zc);
      const ry = Math.abs(this.p(x, yy, z)[1] - this.p(x, yy, z + 2 * r)[1]) / 2;
      return { X, Y, ry: Math.max(ry, 0.5), above: Y > this.vy };
    };
    const a = ell(y), b = ell(y + h), f = ell(y + h * level);
    const body = (top: typeof a, bottom: typeof a) => {
      c.beginPath();
      c.ellipse(top.X, top.Y, rx, top.ry, 0, Math.PI, 0, top.above ? false : true);
      c.ellipse(bottom.X, bottom.Y, rx, bottom.ry, 0, 0, Math.PI, bottom.above ? false : true);
      c.closePath();
    };
    body(b, a); this.paint({ fill: C.lit, stroke: C.ink });
    body(f, a); this.paint({ fill: fluid });
    c.beginPath(); c.ellipse(f.X, f.Y, rx, f.ry, 0, 0, TAU); this.paint({ fill: f.above ? '#4a3a2a' : fluid, stroke: C.ink, lw: 0.9 });
    body(b, a); this.paint({ stroke: C.ink });
    c.beginPath(); c.ellipse(b.X, b.Y, rx, b.ry, 0, 0, TAU); this.paint({ stroke: C.ink });
  }

  /** Only the glass of a tank, to draw over what it holds. */
  glass(x: number, y: number, z: number, r: number, h: number) {
    const c = this.ctx;
    const rx = r * this.s * this.k(z + r);
    const ends = [y, y + h].map((yy) => { const [X, Y] = this.p(x, yy, z + r); return { X, Y, ry: Math.max(0.5, Math.abs(this.p(x, yy, z)[1] - this.p(x, yy, z + 2 * r)[1]) / 2) }; });
    c.beginPath();
    c.ellipse(ends[0].X, ends[0].Y, rx, ends[0].ry, 0, 0, Math.PI);
    c.lineTo(ends[1].X - rx, ends[1].Y);
    c.moveTo(ends[1].X + rx, ends[1].Y); c.lineTo(ends[0].X + rx, ends[0].Y);
    this.paint({ stroke: C.ink, lw: 1.3 });
    c.beginPath(); c.ellipse(ends[1].X, ends[1].Y, rx, ends[1].ry, 0, 0, TAU); this.paint({ stroke: C.ink, lw: 1.3 });
  }

  /** The inside of a room: floor, walls, ceiling, and the faint lines that show its depth. */
  shell(W: number, H: number, D: number, step = 2.5) {
    this.poly([[0, 0, D], [W, 0, D], [W, H, D], [0, H, D]], { fill: C.lit });
    this.poly([[0, H, 0], [W, H, 0], [W, H, D], [0, H, D]], { fill: C.ceiling });
    this.poly([[0, 0, 0], [0, H, 0], [0, H, D], [0, 0, D]], { fill: C.side });
    this.poly([[W, 0, 0], [W, H, 0], [W, H, D], [W, 0, D]], { fill: C.side });
    this.poly([[0, 0, 0], [W, 0, 0], [W, 0, D], [0, 0, D]], { fill: C.floor });
    const grid: [P3, P3][] = [];
    const n = Math.max(2, Math.round(W / step));
    for (let i = 1; i < n; i++) grid.push([[(W * i) / n, 0, 0], [(W * i) / n, 0, D]]);
    for (let z = D / 5; z < D - 0.1; z += D / 5) grid.push([[0, 0, z], [W, 0, z]]);
    this.segments(grid, C.faint, 0.7);
    this.poly([[0, 0, D], [W, 0, D], [W, H, D], [0, H, D]], { stroke: C.ink, lw: 1 });
    this.segments([[[0, 0, 0], [0, 0, D]], [[W, 0, 0], [W, 0, D]], [[0, H, 0], [0, H, D]], [[W, H, 0], [W, H, D]]], C.ink, 1);
  }
}
