/* Lays the street out from street.js: places, ordinary shops, trees, lamps and the city behind. */
import { street } from '../content.js';
import * as T from '../vendor/three/three.module.min.js';
import { makeKit } from './kit.js';
import { M, color, paint, patch, rnd, reseed, glow, print, U } from './materials.js';
export const FACE = 8, SHOP = 10.5;
const frame = (side, z) => new T.Matrix4().makeRotationY(side > 0 ? -Math.PI / 2 : Math.PI / 2).setPosition(side * FACE, 0, z);

/* upper storeys with recessed windows; any place can call this for the floors above it */
export const upper = (k, { x = 0, w, y = 4.4, floors = 2, fh = 3.3, mat, trim = M.stone, depth = 11, lit = .4, bay = 2.2 }) => {
  const h = floors * fh + .5; k.box(mat, x, y, -.3 - depth / 2, w, h, depth);
  const n = Math.max(2, Math.round((w - .6) / bay)), s = w / n, ww = s * .56, wh = fh * .58;
  for (let i = 0; i <= n; i++) { const pw = i && i < n ? s - ww : (s - ww) / 2; k.box(mat, x - w / 2 + (i === 0 ? pw / 2 : i === n ? w - pw / 2 : i * s), y, -.15, pw, h, .3); }
  for (let f = 0; f <= floors; f++) { const y0 = f ? y + (f - 1) * fh + fh * .24 + wh : y, y1 = f < floors ? y + f * fh + fh * .24 : y + h; k.box(mat, x, y0, -.16, w - .02, y1 - y0, .28); }
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + .5) * s, y0 = y + f * fh + fh * .24, m = rnd() < lit ? M.paneLit : M.pane;
    if (m === M.paneLit) k.inst(PANE, m, cx, y0 + wh / 2, -.27, ww, wh, 1); else k.box(m, cx, y0, -.285, ww, wh, .03);
    k.box(M.ink, cx, y0, -.24, .05, wh, .05); k.box(M.ink, cx, y0 + wh * .62, -.24, ww, .05, .05); for (const e of [-1, 1]) k.box(M.ink, cx + e * (ww / 2 - .03), y0, -.23, .06, wh, .07); k.box(M.ink, cx, y0 + wh - .06, -.23, ww, .06, .07);
    k.box(trim, cx, y0 - .12, .0, ww + .24, .12, .22); k.box(trim, cx, y0 + wh, .0, ww + .24, .16, .1);
  }
  k.box(trim, x, y + h, -.1, w + .05, .16, .75); k.box(trim, x, y + h + .16, -.02, w + .15, .22, .95); k.box(mat, x, y + h + .38, -.4, w, .5, .3);
  k.box(M.roof, x, y + h, -.6 - depth / 2, w, .1, depth - .6); k.roof(x, w, -.55, -.3 - depth, y + h + .1); k.box(mat, x, y + h, -.2 - depth, w, .5, .2); k.box(trim, x, y + h + .5, -.2 - depth, w, .07, .28);
  if (rnd() > .4) { const ax = x + rnd(w * .3, -w * .3), a = k.at(ax - .8, 0, -depth * .5 - .7), b = k.at(ax + .8, 0, -depth * .5 + .7); k.box(M.steel, ax, y + h + .1, -depth * .5, 1.6, 1.2, 1.4); k.top(a, b, y + h + .1); }
};
const PANE = new T.PlaneGeometry(1, 1);

const NAMES = ['Books', 'Records', 'Bakery', 'Flowers', 'Bikes', 'Tailor', 'Ceramics', 'Framing', 'Hardware', 'Plants'];
const TONES = ['#2d4a4a', '#7a3b2e', '#2b3240', '#5a5a3c', '#3d2f2a', '#46606e', '#8a5f33'];
let shopNo = 0, insides;
const inside = () => insides ??= [0, 1, 2, 3].map(v => { const m = print(paint(512, 384, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c98f4f'); g.addColorStop(.5, '#8a5c33'); g.addColorStop(1, '#3a271a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.filter = 'blur(2px)';
  for (let r = 0; r < 4; r++) { c.fillStyle = '#4a3220'; c.fillRect(20, 84 + r * 66, w - 40, 7); for (let x = 26; x < w - 40;) { const bw = rnd(v ? 26 : 10, 6), bh = rnd(48, 18); c.fillStyle = `hsl(${[rnd(360), 95 + rnd(40), 24 + rnd(20), 200 + rnd(40)][v]} ${rnd(45, 18)}% ${rnd(62, 28)}%)`; c.fillRect(x, 84 + r * 66 - bh, bw, bh); x += bw + rnd(12, 1); } } }), .12, .85); m.userData.env = .3; return m; });
export const storefront = (k, w, o = {}) => {
  const i = shopNo++, tone = color(o.tone || TONES[i % TONES.length], .55), H = 4.4, name = o.name || NAMES[i % NAMES.length];
  k.box(M.concrete, 0, 0, -6.2, w, H, 9.8); k.solid(0, -5.6, w, 11); k.panel(inside()[i % 4], 0, .5, -1.25, w - .4, 2.9);
  k.box(tone, 0, 3.35, -.6, w, 1.05, 1.3); k.box(tone, 0, 0, -.12, w, .55, .3); for (const e of [-1, 1]) k.box(tone, e * (w / 2 - .2), 0, -.6, .4, 3.4, 1.3);
  const d = (i % 2 ? 1 : -1) * w * .24; k.box(tone, d - .65, .5, -.1, .14, 2.9, .24); k.box(tone, d + .65, .5, -.1, .14, 2.9, .24); k.box(tone, d, 0, -.1, 1.2, 2.7, .1); k.box(M.pane, d, .75, -.03, .84, 1.7, .03); k.box(M.brass, d + .45, 1.05, .02, .04, .35, .06);
  k.glass(0, .55, -.08, w - .8, 2.8); for (let x = -w / 2 + 1.7; x < w / 2 - .8; x += 1.7) if (Math.abs(x - d) > .8) k.box(tone, x, .5, -.08, .07, 2.9, .12); k.box(tone, 0, 2.7, -.08, w - .6, .07, .12);
  k.box(M.oak, 0, .45, -.7, w - .8, .08, .9);
  k.panel(k.sign([{ t: name, size: .42 }], 3.4, .62, { bg: '#' + tone.color.getHexString(), night: .35 }), 0, 3.6, .07, 3.4, .62);
  if (i % 3 !== 1) { const a = color(['#8d3f33', '#c9b58c', '#35564f'][i % 3 ? 1 : i % 2 ? 0 : 2], .9); k.box(a, 0, 2.98, .62, w - .7, .05, 1.35, { rx: .32 }); k.box(a, 0, 2.55, 1.26, w - .7, .24, .03); }
  k.light(0, 2.6, .5, '#ffc98d', 7, { range: 8 });
};
const filler = (S, side, z, w) => {
  const k = makeKit(S, frame(side, z)); storefront(k, w);
  upper(k, { w, floors: 1 + (rnd(3) | 0), fh: rnd(3.6, 3.1), mat: [M.brick, M.brickTan, M.brickDark, M.brickWhite, M.siding, M.plasterSage][(shopNo * 5 + (side > 0 ? 2 : 0)) % 6], trim: rnd() > .5 ? M.stone : M.cream });
};

/* a quiet house between places: stoop, door, two tall windows */
let homeNo = 0;
const home = (S, side, z, w) => {
  const k = makeKit(S, frame(side, z)), i = homeNo++, mat = [M.brickTan, M.brick, M.siding, M.brickWhite, M.brickDark][i % 5], trim = i % 2 ? M.cream : M.stone, paintwork = color(['#2f4a3f', '#7d3a2c', '#2c3a4d'][i % 3], .5), s = i % 2 ? 1 : -1, d = s * w * .28;
  k.box(mat, 0, 0, -5.65, w, 4.4, 11.3); k.solid(0, -5.65, w, 11.3); k.box(trim, 0, 0, .03, w, .45, .1); k.box(trim, 0, 4.2, .04, w, .2, .16);
  k.box(M.stone, d, 0, .5, 1.9, .16, 1); k.box(M.stone, d, .16, .3, 1.7, .16, .6); k.solid(d, .45, 1.9, 1);
  k.box(trim, d, .32, .03, 1.5, 2.95, .14); k.box(paintwork, d, .32, .07, 1.1, 2.2, .12); k.box(M.paneLit, d, 2.6, .07, 1.1, .45, .1); for (const y of [.55, 1.5]) for (const e of [-.26, .26]) k.box(paintwork, d + e, y, .11, .38, .75, .07); k.box(M.brass, d - s * .42, 1.35, .15, .05, .14, .06);
  for (const x of [-s * w * .08, -s * w * .34]) { k.box(trim, x, .95, .02, 1.62, 2.5, .1); k.box(i % 3 ? M.paneLit : M.pane, x, 1.1, .03, 1.36, 2.2, .1); k.box(M.ink, x, 1.1, .06, .05, 2.2, .08); k.box(M.ink, x, 2.3, .06, 1.36, .05, .08); k.box(trim, x, .86, .08, 1.8, .1, .26); }
  k.box(M.iron, d + s * 1.0, 2.35, .1, .14, .3, .16); k.box(glow('#ffd9a6', .1, 4), d + s * 1.0, 2.4, .19, .08, .2, .03); k.light(d + s, 2.4, .7, '#ffc98d', 8, { range: 8 });
  upper(k, { w, floors: 1 + (i + 1) % 2, fh: 3.3, mat, trim });
};

/* trees: one shared leaf cluster, thousands of instances, one draw call */
const treeSpots = [];
export const tree = (x, z, h = 6.5) => treeSpots.push([x, z, h]);
const plantTrees = S => {
  const k = makeKit(S, new T.Matrix4());
  const tx = paint(256, 256, (c, w) => { for (let i = 0; i < 46; i++) { const a = rnd(6.3), r = Math.sqrt(rnd()) * 96; c.save(); c.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); c.rotate(rnd(6.3)); c.fillStyle = `hsl(${rnd(100, 78)} ${rnd(46, 30)}% ${rnd(44, 25)}%)`; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(15, -4, 0, 24); c.quadraticCurveTo(-15, -4, 0, -24); c.fill(); c.restore(); } });
  const sway = s => { s.vertexShader = 'uniform float time;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{float q=instanceMatrix[3].x*2.+instanceMatrix[3].z;transformed.x+=sin(time*1.1+q)*.05;transformed.y+=sin(time*1.7+q*1.3)*.035;}'); }; sway.key = 'leaf';
  const m = patch(new T.MeshStandardMaterial({ map: tx, alphaTest: .45, side: T.DoubleSide, roughness: .85 }), { extra: sway }), P = 230, o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, treeSpots.length * P), d = new T.Object3D(), col = new T.Color(); let n = 0;
  for (const [x, z, h] of treeSpots) {
    k.cyl(M.walnut, x, 0, z, .13, h * .62, { top: .6, n: 9, solid: true }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + rnd(.5); k.cyl(M.walnut, x + Math.cos(a) * .45, h * .42, z + Math.sin(a) * .45, .05, h * .36, { top: .4, n: 6, rz: -Math.cos(a) * .55, rx: Math.sin(a) * .55 }); }
    k.box(M.iron, x, 0, z, 1.3, .02, 1.3);
    for (let i = 0; i < P; i++) { const u = rnd(1, -1), a = rnd(6.3), r = Math.pow(rnd(1, .25), .4), q = Math.sqrt(1 - u * u); d.position.set(x + Math.cos(a) * q * r * h * .3, h * .74 + u * r * h * .27, z + Math.sin(a) * q * r * h * .3); d.rotation.set(rnd(3), rnd(6), rnd(3)); d.scale.setScalar(rnd(1.25, .7) * h / 6.5); d.updateMatrix(); o.setMatrixAt(n, d.matrix); o.setColorAt(n++, col.setScalar(.62 + .5 * (u * .5 + .5) + rnd(.15))); }
  }
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; S.world.add(o);
};

export const buildStreet = async (S, plan, step) => {
  reseed(21); treeSpots.length = 0; shopNo = homeNo = 0; const spots = {}, width = q => q.shops || q.homes ? (q.shops || q.homes) * SHOP : q.width, START = -3;
  const len = s => plan[s].reduce((a, q) => a + width(q), 0), L = Math.max(len('left'), len('right')), end = START - L;
  const keep = { left: [], right: [] }; const jobs = [];
  for (const s of ['left', 'right']) {
    const side = s === 'left' ? -1 : 1; let z = START; const list = [...plan[s]], miss = L - len(s);
    for (const q of list) { if (q.homes) for (let i = 0; i < q.homes; i++) { const c = z - SHOP / 2; jobs.push(() => home(S, side, c, SHOP)); z -= SHOP; } else if (q.shops) for (let i = 0; i < q.shops; i++) { const c = z - SHOP / 2; jobs.push(() => filler(S, side, c, SHOP)); z -= SHOP; } else { const c = z - q.width / 2; keep[s].push([c, q.width]); jobs.push(() => { spots[q.id] = place(S, q, frame(side, c)); }); z -= q.width; } }
    if (miss > 4) { const n = Math.max(1, Math.round(miss / SHOP)); for (let i = 0; i < n; i++) { const c = z - miss / n / 2; jobs.push(() => home(S, side, c, miss / n)); z -= miss / n; } }
  }
  /* the street's name on a corner post */
  jobs.push(() => { const k = makeKit(S, new T.Matrix4()), x = -4.62, z = -8.9; k.cyl(M.iron, x, 0, z, .045, 2.95, { n: 12 }); k.cyl(M.iron, x, 0, z, .1, .18, { n: 12 }); k.cyl(M.iron, x, 2.88, z, .065, .1, { n: 12 }); k.solid(x, z, .2, .2);
    k.box(M.steel, x, 2.93, z, 1.72, .46, .035); for (const s of [1, -1]) k.mesh(new T.PlaneGeometry(1.66, .4), k.sign([{ t: street.name, size: .25, font: 'sans', weight: 700 }], 1.66, .4, { bg: '#0f5c40', fg: '#fbfaf2', px: 500, night: .3 }), x, 3.16, z + s * .0215, { cast: false }).rotateY(s > 0 ? 0 : Math.PI); });
  jobs.push(() => { spots[plan.start.id] = place(S, plan.start, new T.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, 9)); });
  jobs.push(() => { spots[plan.end.id] = place(S, plan.end, new T.Matrix4().setPosition(0, 0, end - 13)); });
  for (let i = 0; i < jobs.length; i++) { jobs[i](); step?.(i / jobs.length); await new Promise(r => setTimeout(r)); }

  /* a car never parks across the front of a place */
  for (const [s, d] of plan.cars || []) if (START - d > end + 3 && !keep[s < 0 ? 'left' : 'right'].some(([c, w]) => Math.abs(c - START + d) < Math.min(4.6, w * .4))) S.cars.push([s * 3.02, START - d, s]);
  const k = makeKit(S, new T.Matrix4());
  /* hedges close off the backs of the buildings at both ends */
  for (const e of [-1, 1]) for (const z of [START - .6, end + .6]) { k.solid(e * 24.6, z, 12, 1.4); for (let i = 0; i < 26; i++) k.ball(M.leaf, e * (18.9 + i * .45), rnd(1.5, .5), z + rnd(.3, -.3), rnd(.85, .55)); }
  /* kerbs, trees, lamps */
  for (const e of [-1, 1]) k.box(M.stone, e * 4.08, 0, (6 + end) / 2, .2, .07, 6 - end);
  let q = 0; for (let z = START - 1.5; z > end; z -= 7.6, q++) for (const s of ['left', 'right']) {
    const side = s === 'left' ? -1 : 1, clear = keep[s].some(([c, w]) => Math.abs(c - z) < w / 2 - .8);
    if ((q + (side > 0)) % 2) { if (keep[s].some(([c, w]) => Math.abs(c - z) < Math.min(3, w * .3))) continue; const lx = side * 4.75; k.solid(lx, z, .24, .24); if (!k.model('streetLamp', lx, 0, z, { ry: side > 0 ? 0 : Math.PI })) k.cyl(M.iron, lx, 0, z, .07, 4.3, { n: 12 }); k.ball(glow('#ffd9a3', .05, 5), lx, 3.95, z, .1); k.light(lx, 3.7, z, '#ffc588', 22, { range: 13, halo: 2.4 }); }
    else if (!clear) tree(side * 5.3, z + rnd(.6, -.6), rnd(7.4, 5.8));
  }
  /* the blocks behind, then downtown */
  const back = (x, z, w, d, h, m) => k.box(m, x, 0, z, w, h, d);
  for (let z = 0; z > end - 6; z -= 15) for (const e of [-1, 1]) { back(e * 36, z, 12, 13, rnd(17, 9), [M.brickTan, M.brick, M.brickWhite, M.siding][rnd(4) | 0]); for (let y = 2.2; y < 9; y += 3.2) for (let i = -2; i < 3; i++) k.box(rnd() > .72 ? glow('#e8b06a', 0, .75) : M.pane, e * 29.98, y, z + i * 2.4, .1, 1.5, 1.2); }
  for (let i = 0; i < 26; i++) { const e = i % 5 ? -1 : 1, z = -rnd(230, -20); back(e * rnd(240, 90), z, rnd(26, 16), rnd(26, 16), rnd(e < 0 ? 120 : 45, 24), M.tower); }
  plantTrees(S);
  return { spots, end };
};
export const place = (S, q, m) => {
  const k = makeKit(S, m); q.build(k); const v = q.visit || { from: [0, 6.2], look: [0, 1.9, 0] }, p = k.at(v.from[0], 0, v.from[1]), l = k.at(...v.look), c = k.at(0, 0, 0);
  return { id: q.id, name: q.name, line: q.line, p, l, c, r: q.radius || q.width / 2 + 2 };
};
