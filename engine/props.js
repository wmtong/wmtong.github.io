/* Furniture and small things any place can use. All take (k, x, z) in local space. */
import * as T from '../vendor/three/three.module.min.js';
export const chair = (k, x, z, ry = 0, kind = 'chair') => k.model(kind, x, F, z, { ry });
export const stool = (k, x, z) => k.model('stool', x, F, z);
export const table = (k, x, z, r = .4) => { k.model('table', x, F, z, { sx: r / .4, sz: r / .4 }); k.solid(x, z, r * 1.3, r * 1.3); };
/* everything that stands on an indoor floor rests on this height */
const F = .021; export const TOP = F + .748;
export const mug = (k, x, y, z, m = k.M.cream) => { k.cyl(m, x, y + .001, z, .075, .012, { n: 20 }); k.cyl(m, x, y + .014, z, .042, .06, { n: 18 }); k.cyl(k.color('#4a2b18', .4), x, y + .0745, z, .036, .003, { n: 18 }); };
export const plant = (k, x, y, z, s = 1) => { k.cyl(k.M.pot, x, y + .001, z, .1 * s, .19 * s, { n: 20, top: 1.25 }); k.cyl(k.color('#3a2a1e', 1), x, y + .185 * s, z, .115 * s, .008 * s, { n: 20 }); for (let i = 0; i < 2; i++) k.model('plant', x, y + .185 * s, z, { scale: s * (.95 - i * .2), ry: x * 7 + z + i * 2.4 }); };
export const pendant = (k, x, y, z, top) => { const h = k.model('lamp', x, y + 1.36, z)?.y ?? 0; if (top > y + h) k.cyl(k.M.ink, x, y + h - .02, z, .008, top - y - h + .02, { n: 6 }); k.ball(k.glow('#ffd8a0', .9, 3.4), x, y + .13, z, .05); };
export const bench = (k, x, y, z, ry = 0, len = 1.6) => k.model('bench', x, y, z, { ry, sx: len / 1.16 });
export const books = (k, x, y, z, w, ry = 0) => { let a = 0; while (a < w - .03) { const t = k.rnd(.05, .022), h = k.rnd(.28, .18), c = ['#7a3a2c', '#2f4a52', '#c2a878', '#3f5440', '#d8d0be', '#54402f', '#8a6a3a'][k.rnd(7) | 0], q = a + t / 2; k.box(k.color(c, .8), x + q * Math.cos(ry), y, z - q * Math.sin(ry), t * .94, h, .17, { ry }); a += t; } };
/* a full chess set; returns the white king's pawn so it can move */
export const chessSet = (k, x, y, z, s = 1) => {
  const top = k.print(k.paint(256, 256, c => { c.fillStyle = '#6d5a45'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 64; i++) { c.fillStyle = (i % 8 + (i >> 3)) % 2 ? '#3d3027' : '#d9c9a8'; c.fillRect(12 + i % 8 * 29, 12 + (i >> 3) * 29, 29, 29); } }), 0, 0); k.mesh(new T.PlaneGeometry(.83 * s, .83 * s), top, x, y + .003, z, { rx: -Math.PI / 2, cast: false });
  const W = k.color('#e8dfc8', .45), B = k.color('#1d1a18', .4), q = .0938 * s, L = a => { const g = new T.LatheGeometry(a.map(p => new T.Vector2(p[0] * s, p[1] * s)), 16); return g; }, b = [[0, 0], [.034, 0], [.034, .012], [.022, .022], [.014, .04]];
  const G = { p: L([...b, [.011, .06], [.02, .066], [.019, .085], [.008, .095], [0, .096]]), r: L([...b, [.017, .085], [.026, .09], [.026, .115], [0, .112]]), n: L([...b, [.02, .07], [.03, .095], [.014, .125], [0, .128]]), b: L([...b, [.012, .08], [.023, .088], [.02, .12], [0, .142]]), q: L([...b, [.013, .1], [.026, .12], [.028, .145], [.006, .15], [0, .162]]), k: L([...b, [.014, .11], [.025, .125], [.026, .155], [.006, .16], [.006, .186], [0, .187]]) }; let pawn;
  for (let f = 0; f < 8; f++) for (const [r, m, t] of [[0, W, 'rnbqkbnr'[f]], [1, W, 'p'], [6, B, 'p'], [7, B, 'rnbqkbnr'[f]]]) { const px = x + (f - 3.5) * q, pz = z + (3.5 - r) * q; if (r === 1 && f === 4) pawn = k.mesh(G[t], m, px, y, pz); else k.inst(G[t], m, px, y, pz); }
  return { pawn, q };
};
export const fence = (k, x, z, w, h, ry = 0) => {
  fenceT ??= k.paint(128, 128, c => { c.strokeStyle = '#d5dcdc'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(128, 128); c.moveTo(128, 0); c.lineTo(0, 128); c.stroke(); }, { wrap: true });
  const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * 8, u.getY(i) * h * 8);
  const m = k.print(fenceT, 0, 0, { color: '#8a9494', transparent: true, alphaTest: .12, side: T.DoubleSide, depthWrite: false }); k.mesh(g, m, x, h / 2, z, { ry, cast: false });
  const n = Math.round(w / 2.4), c = Math.cos(ry), s = Math.sin(ry); for (let i = 0; i <= n; i++) { const q = -w / 2 + w * i / n; k.cyl(k.M.steel, x + c * q, 0, z - s * q, .035, h + .06, { n: 8 }); } k.box(k.M.steel, x, h, z, w, .05, .05, { ry }); Math.abs(s) > .5 ? k.solid(x, z, .1, w) : k.solid(x, z, w, .1);
};
let fenceT;
