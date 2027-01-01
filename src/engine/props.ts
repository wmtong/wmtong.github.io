/* Furniture and small things any place can use. All take (k, x, z) in local space. */
import * as T from 'three';
import type { Kit } from '../types';
export const chair = (k: Kit, x: number, z: number, ry = 0, kind = 'chair') => k.model(kind, x, F, z, { ry });
export const stool = (k: Kit, x: number, z: number) => k.model('stool', x, F, z);
export const table = (k: Kit, x: number, z: number, r = 0.4) => {
  k.model('table', x, F, z, { sx: r / 0.4, sz: r / 0.4 });
  k.solid(x, z, r * 1.3, r * 1.3);
};
/* everything that stands on an indoor floor rests on this height */
const F = 0.021;
export const TOP = F + 0.748;
export const mug = (k: Kit, x: number, y: number, z: number, m: T.Material = k.M.cream) => {
  k.cyl(m, x, y + 0.001, z, 0.075, 0.012, { n: 20 });
  k.cyl(m, x, y + 0.014, z, 0.042, 0.06, { n: 18 });
  k.cyl(k.color('#4a2b18', 0.4), x, y + 0.0745, z, 0.036, 0.003, { n: 18 });
};
export const plant = (k: Kit, x: number, y: number, z: number, s = 1) => {
  k.cyl(k.M.pot, x, y + 0.001, z, 0.1 * s, 0.19 * s, { n: 20, top: 1.25 });
  k.cyl(k.color('#3a2a1e', 1), x, y + 0.185 * s, z, 0.115 * s, 0.008 * s, { n: 20 });
  for (let i = 0; i < 2; i++) {
    k.model('plant', x, y + 0.185 * s, z, { scale: s * (0.95 - i * 0.2), ry: x * 7 + z + i * 2.4 });
  }
};
export const pendant = (k: Kit, x: number, y: number, z: number, top: number) => {
  const h = k.model('lamp', x, y + 1.36, z)?.y ?? 0;
  if (top > y + h) {
    k.cyl(k.M.ink, x, y + h - 0.02, z, 0.008, top - y - h + 0.02, { n: 6 });
  }
  k.ball(k.glow('#ffd8a0', 0.9, 3.4), x, y + 0.13, z, 0.05);
};
export const bench = (k: Kit, x: number, y: number, z: number, ry = 0, len = 1.6) =>
  k.model('bench', x, y, z, { ry, sx: len / 1.16 });
export const books = (k: Kit, x: number, y: number, z: number, w: number, ry = 0) => {
  let a = 0;
  while (a < w - 0.03) {
    const t = k.rnd(0.05, 0.022);
    const h = k.rnd(0.28, 0.18);
    const c = ['#7a3a2c', '#2f4a52', '#c2a878', '#3f5440', '#d8d0be', '#54402f', '#8a6a3a'][k.rnd(7) | 0];
    const q = a + t / 2;
    k.box(k.color(c, 0.8), x + q * Math.cos(ry), y, z - q * Math.sin(ry), t * 0.94, h, 0.17, { ry });
    a += t;
  }
};
/* a full chess set; returns the white king's pawn so it can move */
export const chessSet = (k: Kit, x: number, y: number, z: number, s = 1) => {
  const top = k.print(
    k.paint(256, 256, (c) => {
      c.fillStyle = '#6d5a45';
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 64; i++) {
        c.fillStyle = ((i % 8) + (i >> 3)) % 2 ? '#3d3027' : '#d9c9a8';
        c.fillRect(12 + (i % 8) * 29, 12 + (i >> 3) * 29, 29, 29);
      }
    }),
    0,
    0,
  );
  k.mesh(new T.PlaneGeometry(0.83 * s, 0.83 * s), top, x, y + 0.003, z, { rx: -Math.PI / 2, cast: false });
  const W = k.color('#e8dfc8', 0.45);
  const B = k.color('#1d1a18', 0.4);
  const q = 0.0938 * s;
  const L = (a: number[][]) => {
    const g = new T.LatheGeometry(
      a.map((p) => new T.Vector2(p[0] * s, p[1] * s)),
      16,
    );
    return g;
  };
  const b = [
    [0, 0],
    [0.034, 0],
    [0.034, 0.012],
    [0.022, 0.022],
    [0.014, 0.04],
  ];
  const G: Record<string, T.LatheGeometry> = {
    p: L([...b, [0.011, 0.06], [0.02, 0.066], [0.019, 0.085], [0.008, 0.095], [0, 0.096]]),
    r: L([...b, [0.017, 0.085], [0.026, 0.09], [0.026, 0.115], [0, 0.112]]),
    n: L([...b, [0.02, 0.07], [0.03, 0.095], [0.014, 0.125], [0, 0.128]]),
    b: L([...b, [0.012, 0.08], [0.023, 0.088], [0.02, 0.12], [0, 0.142]]),
    q: L([...b, [0.013, 0.1], [0.026, 0.12], [0.028, 0.145], [0.006, 0.15], [0, 0.162]]),
    k: L([...b, [0.014, 0.11], [0.025, 0.125], [0.026, 0.155], [0.006, 0.16], [0.006, 0.186], [0, 0.187]]),
  };
  let pawn: T.Mesh | undefined;
  for (let f = 0; f < 8; f++) {
    const rows: [number, T.Material, string][] = [
      [0, W, 'rnbqkbnr'[f]],
      [1, W, 'p'],
      [6, B, 'p'],
      [7, B, 'rnbqkbnr'[f]],
    ];
    for (const [r, m, t] of rows) {
      const px = x + (f - 3.5) * q;
      const pz = z + (3.5 - r) * q;
      if (r === 1 && f === 4) {
        pawn = k.mesh(G[t], m, px, y, pz);
      } else {
        k.inst(G[t], m, px, y, pz);
      }
    }
  }
  return { pawn, q };
};
export const fence = (k: Kit, x: number, z: number, w: number, h: number, ry = 0) => {
  fenceT ??= k.paint(
    128,
    128,
    (c) => {
      c.strokeStyle = '#d5dcdc';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(128, 128);
      c.moveTo(128, 0);
      c.lineTo(0, 128);
      c.stroke();
    },
    { wrap: true },
  );
  const g = new T.PlaneGeometry(w, h);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) {
    u.setXY(i, u.getX(i) * w * 8, u.getY(i) * h * 8);
  }
  const m = k.print(fenceT, 0, 0, {
    color: '#8a9494',
    transparent: true,
    alphaTest: 0.12,
    side: T.DoubleSide,
    depthWrite: false,
  });
  k.mesh(g, m, x, h / 2, z, { ry, cast: false });
  const n = Math.round(w / 2.4);
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  for (let i = 0; i <= n; i++) {
    const q = -w / 2 + (w * i) / n;
    k.cyl(k.M.steel, x + c * q, 0, z - s * q, 0.035, h + 0.06, { n: 8 });
  }
  k.box(k.M.steel, x, h, z, w, 0.05, 0.05, { ry });
  if (Math.abs(s) > 0.5) {
    k.solid(x, z, 0.1, w);
  } else {
    k.solid(x, z, w, 0.1);
  }
};
let fenceT: T.Texture | undefined;
