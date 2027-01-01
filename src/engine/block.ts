/* Lays the street out from street.ts: places, ordinary shops, trees, lamps and the city behind. */
import { street } from '../content';
import * as T from 'three';
import type { Kit, Place, Plot, Side, Spot, Spots, Store, StreetPlan, Triple } from '../types';
import type { Extra } from './materials';
import { makeKit } from './kit';
import { M, color, paint, patch, rnd, reseed, glow, print, U } from './materials';
export const FACE = 8;
export const SHOP = 10.5;
const frame = (side: number, z: number) =>
  new T.Matrix4().makeRotationY(side > 0 ? -Math.PI / 2 : Math.PI / 2).setPosition(side * FACE, 0, z);

/* upper storeys with recessed windows; any place can call this for the floors above it */
export interface UpperOptions {
  x?: number;
  w: number;
  y?: number;
  floors?: number;
  /** height of one floor */
  fh?: number;
  mat: T.Material;
  trim?: T.Material;
  depth?: number;
  /** share of windows with a light on */
  lit?: number;
  /** how wide each window bay is */
  bay?: number;
}
export const upper = (
  k: Kit,
  { x = 0, w, y = 4.4, floors = 2, fh = 3.3, mat, trim = M.stone, depth = 11, lit = 0.4, bay = 2.2 }: UpperOptions,
) => {
  const h = floors * fh + 0.5;
  k.box(mat, x, y, -0.3 - depth / 2, w, h, depth);
  const n = Math.max(2, Math.round((w - 0.6) / bay));
  const s = w / n;
  const ww = s * 0.56;
  const wh = fh * 0.58;
  for (let i = 0; i <= n; i++) {
    const pw = i && i < n ? s - ww : (s - ww) / 2;
    k.box(mat, x - w / 2 + (i === 0 ? pw / 2 : i === n ? w - pw / 2 : i * s), y, -0.15, pw, h, 0.3);
  }
  for (let f = 0; f <= floors; f++) {
    const y0 = f ? y + (f - 1) * fh + fh * 0.24 + wh : y;
    const y1 = f < floors ? y + f * fh + fh * 0.24 : y + h;
    k.box(mat, x, y0, -0.16, w - 0.02, y1 - y0, 0.28);
  }
  for (let f = 0; f < floors; f++) {
    for (let i = 0; i < n; i++) {
      const cx = x - w / 2 + (i + 0.5) * s;
      const y0 = y + f * fh + fh * 0.24;
      const m = rnd() < lit ? M.paneLit : M.pane;
      if (m === M.paneLit) {
        k.inst(PANE, m, cx, y0 + wh / 2, -0.27, ww, wh, 1);
      } else {
        k.box(m, cx, y0, -0.285, ww, wh, 0.03);
      }
      k.box(M.ink, cx, y0, -0.24, 0.05, wh, 0.05);
      k.box(M.ink, cx, y0 + wh * 0.62, -0.24, ww, 0.05, 0.05);
      for (const e of [-1, 1]) {
        k.box(M.ink, cx + e * (ww / 2 - 0.03), y0, -0.23, 0.06, wh, 0.07);
      }
      k.box(M.ink, cx, y0 + wh - 0.06, -0.23, ww, 0.06, 0.07);
      k.box(trim, cx, y0 - 0.12, 0.0, ww + 0.24, 0.12, 0.22);
      k.box(trim, cx, y0 + wh, 0.0, ww + 0.24, 0.16, 0.1);
    }
  }
  k.box(trim, x, y + h, -0.1, w + 0.05, 0.16, 0.75);
  k.box(trim, x, y + h + 0.16, -0.02, w + 0.15, 0.22, 0.95);
  k.box(mat, x, y + h + 0.38, -0.4, w, 0.5, 0.3);
  k.box(M.roof, x, y + h, -0.6 - depth / 2, w, 0.1, depth - 0.6);
  k.roof(x, w, -0.55, -0.3 - depth, y + h + 0.1);
  k.box(mat, x, y + h, -0.2 - depth, w, 0.5, 0.2);
  k.box(trim, x, y + h + 0.5, -0.2 - depth, w, 0.07, 0.28);
  if (rnd() > 0.4) {
    const ax = x + rnd(w * 0.3, -w * 0.3);
    const a = k.at(ax - 0.8, 0, -depth * 0.5 - 0.7);
    const b = k.at(ax + 0.8, 0, -depth * 0.5 + 0.7);
    k.box(M.steel, ax, y + h + 0.1, -depth * 0.5, 1.6, 1.2, 1.4);
    k.top(a, b, y + h + 0.1);
  }
};
const PANE = new T.PlaneGeometry(1, 1);

const NAMES = ['Books', 'Records', 'Bakery', 'Flowers', 'Bikes', 'Tailor', 'Ceramics', 'Framing', 'Hardware', 'Plants'];
const TONES = ['#2d4a4a', '#7a3b2e', '#2b3240', '#5a5a3c', '#3d2f2a', '#46606e', '#8a5f33'];
let shopNo = 0;
let insides: T.Material[] | undefined;
const inside = () =>
  (insides ??= [0, 1, 2, 3].map((v) => {
    const m = print(
      paint(512, 384, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#c98f4f');
        g.addColorStop(0.5, '#8a5c33');
        g.addColorStop(1, '#3a271a');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.filter = 'blur(2px)';
        for (let r = 0; r < 4; r++) {
          c.fillStyle = '#4a3220';
          c.fillRect(20, 84 + r * 66, w - 40, 7);
          for (let x = 26; x < w - 40;) {
            const bw = rnd(v ? 26 : 10, 6);
            const bh = rnd(48, 18);
            c.fillStyle = `hsl(${[rnd(360), 95 + rnd(40), 24 + rnd(20), 200 + rnd(40)][v]} ${rnd(45, 18)}% ${rnd(62, 28)}%)`;
            c.fillRect(x, 84 + r * 66 - bh, bw, bh);
            x += bw + rnd(12, 1);
          }
        }
      }),
      0.12,
      0.85,
    );
    m.userData.env = 0.3;
    return m;
  }));
export const storefront = (k: Kit, w: number, o: { tone?: string; name?: string } = {}) => {
  const i = shopNo++;
  const tone = color(o.tone || TONES[i % TONES.length], 0.55);
  const H = 4.4;
  const name = o.name || NAMES[i % NAMES.length];
  k.box(M.concrete, 0, 0, -6.2, w, H, 9.8);
  k.solid(0, -5.6, w, 11);
  k.panel(inside()[i % 4], 0, 0.5, -1.25, w - 0.4, 2.9);
  k.box(tone, 0, 3.35, -0.6, w, 1.05, 1.3);
  k.box(tone, 0, 0, -0.12, w, 0.55, 0.3);
  for (const e of [-1, 1]) {
    k.box(tone, e * (w / 2 - 0.2), 0, -0.6, 0.4, 3.4, 1.3);
  }
  const d = (i % 2 ? 1 : -1) * w * 0.24;
  k.box(tone, d - 0.65, 0.5, -0.1, 0.14, 2.9, 0.24);
  k.box(tone, d + 0.65, 0.5, -0.1, 0.14, 2.9, 0.24);
  k.box(tone, d, 0, -0.1, 1.2, 2.7, 0.1);
  k.box(M.pane, d, 0.75, -0.03, 0.84, 1.7, 0.03);
  k.box(M.brass, d + 0.45, 1.05, 0.02, 0.04, 0.35, 0.06);
  k.glass(0, 0.55, -0.08, w - 0.8, 2.8);
  for (let x = -w / 2 + 1.7; x < w / 2 - 0.8; x += 1.7) {
    if (Math.abs(x - d) > 0.8) {
      k.box(tone, x, 0.5, -0.08, 0.07, 2.9, 0.12);
    }
  }
  k.box(tone, 0, 2.7, -0.08, w - 0.6, 0.07, 0.12);
  k.box(M.oak, 0, 0.45, -0.7, w - 0.8, 0.08, 0.9);
  k.panel(
    k.sign([{ t: name, size: 0.42 }], 3.4, 0.62, { bg: '#' + tone.color.getHexString(), night: 0.35 }),
    0,
    3.6,
    0.07,
    3.4,
    0.62,
  );
  if (i % 3 !== 1) {
    const a = color(['#8d3f33', '#c9b58c', '#35564f'][i % 3 ? 1 : i % 2 ? 0 : 2], 0.9);
    k.box(a, 0, 2.98, 0.62, w - 0.7, 0.05, 1.35, { rx: 0.32 });
    k.box(a, 0, 2.55, 1.26, w - 0.7, 0.24, 0.03);
  }
  k.light(0, 2.6, 0.5, '#ffc98d', 7, { range: 8 });
};
const filler = (S: Store, side: Side, z: number, w: number) => {
  const k = makeKit(S, frame(side, z));
  storefront(k, w);
  upper(k, {
    w,
    floors: 1 + (rnd(3) | 0),
    fh: rnd(3.6, 3.1),
    mat: [M.brick, M.brickTan, M.brickDark, M.brickWhite, M.siding, M.plasterSage][
      (shopNo * 5 + (side > 0 ? 2 : 0)) % 6
    ],
    trim: rnd() > 0.5 ? M.stone : M.cream,
  });
};

/* a quiet house between places: stoop, door, two tall windows */
let homeNo = 0;
const home = (S: Store, side: Side, z: number, w: number) => {
  const k = makeKit(S, frame(side, z));
  const i = homeNo++;
  const mat = [M.brickTan, M.brick, M.siding, M.brickWhite, M.brickDark][i % 5];
  const trim = i % 2 ? M.cream : M.stone;
  const paintwork = color(['#2f4a3f', '#7d3a2c', '#2c3a4d'][i % 3], 0.5);
  const s = i % 2 ? 1 : -1;
  const d = s * w * 0.28;
  k.box(mat, 0, 0, -5.65, w, 4.4, 11.3);
  k.solid(0, -5.65, w, 11.3);
  k.box(trim, 0, 0, 0.03, w, 0.45, 0.1);
  k.box(trim, 0, 4.2, 0.04, w, 0.2, 0.16);
  k.box(M.stone, d, 0, 0.5, 1.9, 0.16, 1);
  k.box(M.stone, d, 0.16, 0.3, 1.7, 0.16, 0.6);
  k.solid(d, 0.45, 1.9, 1);
  k.box(trim, d, 0.32, 0.03, 1.5, 2.95, 0.14);
  k.box(paintwork, d, 0.32, 0.07, 1.1, 2.2, 0.12);
  k.box(M.paneLit, d, 2.6, 0.07, 1.1, 0.45, 0.1);
  for (const y of [0.55, 1.5]) {
    for (const e of [-0.26, 0.26]) {
      k.box(paintwork, d + e, y, 0.11, 0.38, 0.75, 0.07);
    }
  }
  k.box(M.brass, d - s * 0.42, 1.35, 0.15, 0.05, 0.14, 0.06);
  for (const x of [-s * w * 0.08, -s * w * 0.34]) {
    k.box(trim, x, 0.95, 0.02, 1.62, 2.5, 0.1);
    k.box(i % 3 ? M.paneLit : M.pane, x, 1.1, 0.03, 1.36, 2.2, 0.1);
    k.box(M.ink, x, 1.1, 0.06, 0.05, 2.2, 0.08);
    k.box(M.ink, x, 2.3, 0.06, 1.36, 0.05, 0.08);
    k.box(trim, x, 0.86, 0.08, 1.8, 0.1, 0.26);
  }
  k.box(M.iron, d + s * 1.0, 2.35, 0.1, 0.14, 0.3, 0.16);
  k.box(glow('#ffd9a6', 0.1, 4), d + s * 1.0, 2.4, 0.19, 0.08, 0.2, 0.03);
  k.light(d + s, 2.4, 0.7, '#ffc98d', 8, { range: 8 });
  upper(k, { w, floors: 1 + ((i + 1) % 2), fh: 3.3, mat, trim });
};

/* trees: one shared leaf cluster, thousands of instances, one draw call */
const treeSpots: Triple[] = [];
export const tree = (x: number, z: number, h = 6.5) => treeSpots.push([x, z, h]);
const plantTrees = (S: Store) => {
  const k = makeKit(S, new T.Matrix4());
  const tx = paint(256, 256, (c, w) => {
    for (let i = 0; i < 46; i++) {
      const a = rnd(6.3);
      const r = Math.sqrt(rnd()) * 96;
      c.save();
      c.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
      c.rotate(rnd(6.3));
      c.fillStyle = `hsl(${rnd(100, 78)} ${rnd(46, 30)}% ${rnd(44, 25)}%)`;
      c.beginPath();
      c.moveTo(0, -24);
      c.quadraticCurveTo(15, -4, 0, 24);
      c.quadraticCurveTo(-15, -4, 0, -24);
      c.fill();
      c.restore();
    }
  });
  const sway: Extra = (s) => {
    s.vertexShader =
      'uniform float time;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n{float q=instanceMatrix[3].x*2.+instanceMatrix[3].z;transformed.x+=sin(time*1.1+q)*.05;transformed.y+=sin(time*1.7+q*1.3)*.035;}',
      );
  };
  sway.key = 'leaf';
  const m = patch(new T.MeshStandardMaterial({ map: tx, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.85 }), {
    extra: sway,
  });
  const P = 230;
  const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, treeSpots.length * P);
  const d = new T.Object3D();
  const col = new T.Color();
  let n = 0;
  for (const [x, z, h] of treeSpots) {
    k.cyl(M.walnut, x, 0, z, 0.13, h * 0.62, { top: 0.6, n: 9, solid: true });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + rnd(0.5);
      k.cyl(M.walnut, x + Math.cos(a) * 0.45, h * 0.42, z + Math.sin(a) * 0.45, 0.05, h * 0.36, {
        top: 0.4,
        n: 6,
        rz: -Math.cos(a) * 0.55,
        rx: Math.sin(a) * 0.55,
      });
    }
    k.box(M.iron, x, 0, z, 1.3, 0.02, 1.3);
    for (let i = 0; i < P; i++) {
      const u = rnd(1, -1);
      const a = rnd(6.3);
      const r = Math.pow(rnd(1, 0.25), 0.4);
      const q = Math.sqrt(1 - u * u);
      d.position.set(x + Math.cos(a) * q * r * h * 0.3, h * 0.74 + u * r * h * 0.27, z + Math.sin(a) * q * r * h * 0.3);
      d.rotation.set(rnd(3), rnd(6), rnd(3));
      d.scale.setScalar((rnd(1.25, 0.7) * h) / 6.5);
      d.updateMatrix();
      o.setMatrixAt(n, d.matrix);
      o.setColorAt(n++, col.setScalar(0.62 + 0.5 * (u * 0.5 + 0.5) + rnd(0.15)));
    }
  }
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  S.world.add(o);
};

export const buildStreet = async (S: Store, plan: StreetPlan, step?: (done: number) => void) => {
  reseed(21);
  treeSpots.length = 0;
  shopNo = homeNo = 0;
  const spots: Spots = {};
  const width = (q: Plot) => ('homes' in q ? q.homes * SHOP : 'shops' in q ? q.shops * SHOP : q.width);
  const START = -3;
  const len = (s: 'left' | 'right') => plan[s].reduce((a, q) => a + width(q), 0);
  const L = Math.max(len('left'), len('right'));
  const end = START - L;
  const keep: Record<'left' | 'right', [number, number][]> = { left: [], right: [] };
  const jobs: (() => void)[] = [];
  for (const s of ['left', 'right'] as const) {
    const side = s === 'left' ? -1 : 1;
    let z = START;
    const list = [...plan[s]];
    const miss = L - len(s);
    for (const q of list) {
      if ('homes' in q) {
        for (let i = 0; i < q.homes; i++) {
          const c = z - SHOP / 2;
          jobs.push(() => home(S, side, c, SHOP));
          z -= SHOP;
        }
      } else if ('shops' in q) {
        for (let i = 0; i < q.shops; i++) {
          const c = z - SHOP / 2;
          jobs.push(() => filler(S, side, c, SHOP));
          z -= SHOP;
        }
      } else {
        const c = z - q.width / 2;
        keep[s].push([c, q.width]);
        jobs.push(() => {
          spots[q.id] = place(S, q, frame(side, c));
        });
        z -= q.width;
      }
    }
    if (miss > 4) {
      const n = Math.max(1, Math.round(miss / SHOP));
      for (let i = 0; i < n; i++) {
        const c = z - miss / n / 2;
        jobs.push(() => home(S, side, c, miss / n));
        z -= miss / n;
      }
    }
  }
  /* the street's name on a corner post */
  jobs.push(() => {
    const k = makeKit(S, new T.Matrix4());
    const x = -4.62;
    const z = -8.9;
    k.cyl(M.iron, x, 0, z, 0.045, 2.95, { n: 12 });
    k.cyl(M.iron, x, 0, z, 0.1, 0.18, { n: 12 });
    k.cyl(M.iron, x, 2.88, z, 0.065, 0.1, { n: 12 });
    k.solid(x, z, 0.2, 0.2);
    k.box(M.steel, x, 2.93, z, 1.72, 0.46, 0.035);
    for (const s of [1, -1]) {
      k.mesh(
        new T.PlaneGeometry(1.66, 0.4),
        k.sign([{ t: street.name, size: 0.25, font: 'sans', weight: 700 }], 1.66, 0.4, {
          bg: '#0f5c40',
          fg: '#fbfaf2',
          px: 500,
          night: 0.3,
        }),
        x,
        3.16,
        z + s * 0.0215,
        { cast: false },
      ).rotateY(s > 0 ? 0 : Math.PI);
    }
  });
  jobs.push(() => {
    spots[plan.start.id] = place(S, plan.start, new T.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, 9));
  });
  jobs.push(() => {
    spots[plan.end.id] = place(S, plan.end, new T.Matrix4().setPosition(0, 0, end - 13));
  });
  for (let i = 0; i < jobs.length; i++) {
    jobs[i]();
    step?.(i / jobs.length);
    await new Promise((r) => setTimeout(r));
  }

  /* a car never parks across the front of a place */
  for (const [s, d] of plan.cars || []) {
    if (
      START - d > end + 3 &&
      !keep[s < 0 ? 'left' : 'right'].some(([c, w]) => Math.abs(c - START + d) < Math.min(4.6, w * 0.4))
    ) {
      S.cars.push([s * 3.02, START - d, s]);
    }
  }
  const k = makeKit(S, new T.Matrix4());
  /* hedges close off the backs of the buildings at both ends */
  for (const e of [-1, 1]) {
    for (const z of [START - 0.6, end + 0.6]) {
      k.solid(e * 24.6, z, 12, 1.4);
      for (let i = 0; i < 26; i++) {
        k.ball(M.leaf, e * (18.9 + i * 0.45), rnd(1.5, 0.5), z + rnd(0.3, -0.3), rnd(0.85, 0.55));
      }
    }
  }
  /* kerbs, trees, lamps */
  for (const e of [-1, 1]) {
    k.box(M.stone, e * 4.08, 0, (6 + end) / 2, 0.2, 0.07, 6 - end);
  }
  let q = 0;
  for (let z = START - 1.5; z > end; z -= 7.6, q++) {
    for (const s of ['left', 'right'] as const) {
      const side = s === 'left' ? -1 : 1;
      const clear = keep[s].some(([c, w]) => Math.abs(c - z) < w / 2 - 0.8);
      if ((q + (side > 0 ? 1 : 0)) % 2) {
        if (keep[s].some(([c, w]) => Math.abs(c - z) < Math.min(3, w * 0.3))) {
          continue;
        }
        const lx = side * 4.75;
        k.solid(lx, z, 0.24, 0.24);
        if (!k.model('streetLamp', lx, 0, z, { ry: side > 0 ? 0 : Math.PI })) {
          k.cyl(M.iron, lx, 0, z, 0.07, 4.3, { n: 12 });
        }
        k.ball(glow('#ffd9a3', 0.05, 5), lx, 3.95, z, 0.1);
        k.light(lx, 3.7, z, '#ffc588', 22, { range: 13, halo: 2.4 });
      } else if (!clear) {
        tree(side * 5.3, z + rnd(0.6, -0.6), rnd(7.4, 5.8));
      }
    }
  }
  /* the blocks behind, then downtown */
  const back = (x: number, z: number, w: number, d: number, h: number, m: T.Material) => k.box(m, x, 0, z, w, h, d);
  for (let z = 0; z > end - 6; z -= 15) {
    for (const e of [-1, 1]) {
      back(e * 36, z, 12, 13, rnd(17, 9), [M.brickTan, M.brick, M.brickWhite, M.siding][rnd(4) | 0]);
      for (let y = 2.2; y < 9; y += 3.2) {
        for (let i = -2; i < 3; i++) {
          k.box(rnd() > 0.72 ? glow('#e8b06a', 0, 0.75) : M.pane, e * 29.98, y, z + i * 2.4, 0.1, 1.5, 1.2);
        }
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const e = i % 5 ? -1 : 1;
    const z = -rnd(230, -20);
    back(e * rnd(240, 90), z, rnd(26, 16), rnd(26, 16), rnd(e < 0 ? 120 : 45, 24), M.tower);
  }
  plantTrees(S);
  return { spots, end };
};
export const place = (S: Store, q: Place, m: T.Matrix4): Spot => {
  const k = makeKit(S, m);
  q.build(k);
  const v: NonNullable<Place['visit']> = q.visit || { from: [0, 6.2], look: [0, 1.9, 0] };
  const p = k.at(v.from[0], 0, v.from[1]);
  const l = k.at(...v.look);
  const c = k.at(0, 0, 0);
  return { id: q.id, name: q.name, line: q.line, p, l, c, r: q.radius || q.width / 2 + 2 };
};
