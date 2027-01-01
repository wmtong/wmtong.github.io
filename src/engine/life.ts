/* People and parked cars. Everyone is made of the same dozen instanced parts, so a crowd costs almost nothing. */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Person, Player, Store } from '../types';
import { patch, rnd } from './materials';

/* someone on the street; walkers also have a pace, a direction and a lane */
interface Body extends Person {
  walk?: number;
  dir?: number;
  lane?: number;
  long?: boolean;
  wait?: boolean;
  arms?: number;
}
interface Living extends Body {
  /** where they are in their step, and how much they are walking */
  ph: number;
  amt?: number;
  h: number;
  c: Record<string, string>;
}
type Part = 'torso' | 'hips' | 'head' | 'eyes' | 'hair' | 'long' | 'thigh' | 'shin' | 'upper' | 'fore';
const lathe = (p: number[][], n = 18, sx = 1, sz = 1) => {
  const g = new T.LatheGeometry(
    p.map((q) => new T.Vector2(q[0], q[1])),
    n,
  );
  g.scale(sx, 1, sz);
  return g;
};
const tint = (g: T.BufferGeometry, v: number) => {
  g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(v), 3));
  return g;
};
const limb = (a: number, b: number, l: number, n = 12) =>
  lathe(
    [
      [0, 0.02],
      [b * 0.8, 0.012],
      [b, -0.02],
      [(a + b) / 2, -l * 0.5],
      [a, -l + 0.02],
      [a * 0.8, -l - 0.015],
      [0, -l - 0.02],
    ].reverse(),
    n,
  );
const cloth = (r: number) => patch(new T.MeshStandardMaterial({ roughness: r, vertexColors: true }));
const SKIN = ['#e0ac84', '#c98d63', '#8d5a3b', '#f0c6a4', '#6b432c', '#d9a37c'];
const SH = ['#b5483a', '#2f5fa8', '#e4dccb', '#3f7a59', '#d8a03a', '#3a3f4a', '#8b5d8f', '#5b8a94'];
const PT = ['#2c3646', '#3f3a35', '#58616b', '#7d6c55', '#23262b'];
const HR = ['#1c1613', '#3a2417', '#7a5530', '#16181c', '#5b3a22'];
export const makeLife = (S: Store, end: number, walkers = 0) => {
  const hip = 0.9;
  const th = 0.43;
  const sn = 0.44;
  const ua = 0.28;
  const fa = 0.25;
  const shoe = new T.BoxGeometry(0.095, 0.075, 0.25, 2, 1, 2);
  shoe.translate(0, -sn + 0.0, 0.045);
  const G: Record<Part, T.BufferGeometry> = {
    torso: tint(
      lathe(
        [
          [0, 0.5],
          [0.05, 0.52],
          [0.12, 0.5],
          [0.175, 0.45],
          [0.19, 0.38],
          [0.172, 0.24],
          [0.158, 0.1],
          [0.165, 0],
          [0, -0.01],
        ].reverse(),
        22,
        1.06,
        0.62,
      ),
      1,
    ),
    hips: tint(
      lathe(
        [
          [0, 0.05],
          [0.158, 0.04],
          [0.168, -0.03],
          [0.15, -0.12],
          [0.06, -0.16],
          [0, -0.16],
        ].reverse(),
        20,
        1.05,
        0.68,
      ),
      1,
    ),
    head: tint(
      mergeGeometries(
        [
          new T.SphereGeometry(0.112, 22, 18).scale(0.88, 1.12, 0.98).translate(0, 0.13, 0),
          new T.CylinderGeometry(0.05, 0.058, 0.12, 14).translate(0, 0, -0.005),
          new T.SphereGeometry(0.018, 8, 6).scale(0.8, 1.1, 1).translate(0, 0.115, 0.108),
          new T.SphereGeometry(0.024, 8, 6).scale(0.45, 1, 0.8).translate(0.099, 0.125, 0),
          new T.SphereGeometry(0.024, 8, 6).scale(0.45, 1, 0.8).translate(-0.099, 0.125, 0),
        ].map((g) => g.toNonIndexed()),
      ),
      1,
    ),
    eyes: tint(
      mergeGeometries(
        [-1, 1]
          .flatMap((s) => [
            new T.SphereGeometry(0.0125, 8, 6).scale(1, 1.15, 0.6).translate(s * 0.037, 0.145, 0.101),
            new T.BoxGeometry(0.036, 0.007, 0.01).translate(s * 0.038, 0.174, 0.102),
          ])
          .map((g) => g.toNonIndexed()),
      ),
      1,
    ),
    /* swept hair: a shell that sits high at the front and low at the back, side pieces, and a fringe */
    hair: tint(
      mergeGeometries(
        [
          (() => {
            const g = new T.SphereGeometry(0.124, 30, 20);
            const p = g.attributes.position;
            for (let i = 0; i < p.count; i++) {
              let x = p.getX(i) * 0.93;
              let y = p.getY(i) * 1.13;
              let z = p.getZ(i) * 1.02;
              const f = Math.max(0, z / 0.124);
              const line = f > 0.05 ? 0.052 + 0.02 * f : -0.05 + f * 0.6;
              const side = Math.abs(x) > 0.085 && z < 0.05 ? -0.02 : 0;
              if (y < line + side) {
                y = line + side;
                x *= 0.9;
                z *= 0.88;
              }
              const l = Math.sin(x * 95 + z * 40) * 0.0035;
              p.setXYZ(i, x + l, y + (y > 0.05 ? 0.012 + l : 0), z - 0.008);
            }
            g.computeVertexNormals();
            return g;
          })(),
          new T.SphereGeometry(0.05, 14, 10).scale(1.5, 0.52, 0.8).rotateZ(-0.18).translate(-0.022, 0.098, 0.078),
          new T.SphereGeometry(0.042, 14, 10).scale(1.2, 0.5, 0.8).rotateZ(0.35).translate(0.052, 0.092, 0.072),
        ].map((g) => g.toNonIndexed().translate(0, 0.13, 0)),
      ),
      1,
    ),
    long: tint(
      lathe(
        [
          [0, 0.06],
          [0.075, 0.05],
          [0.112, 0],
          [0.11, -0.12],
          [0.085, -0.24],
          [0, -0.25],
        ].reverse(),
        18,
        1,
        0.62,
      ).translate(0, 0.15, -0.055),
      1,
    ),
    thigh: tint(limb(0.062, 0.083, th), 1),
    shin: mergeGeometries([tint(limb(0.045, 0.061, sn - 0.03).toNonIndexed(), 1), tint(shoe.toNonIndexed(), 0.16)]),
    upper: tint(limb(0.043, 0.054, ua), 1),
    fore: tint(
      mergeGeometries([
        limb(0.03, 0.041, fa).toNonIndexed(),
        new T.SphereGeometry(0.043, 10, 8)
          .scale(0.7, 1.25, 0.95)
          .translate(0, -fa - 0.045, 0.005)
          .toNonIndexed(),
      ]),
      1,
    ),
  };
  const walking: Body[] = [];
  const end0 = end - 1;
  for (let i = 0; i < walkers; i++) {
    const s = i % 2 ? 1 : -1;
    walking.push({
      walk: rnd(1.35, 0.95),
      dir: i % 4 < 2 ? 1 : -1,
      x: s * 5.92,
      y: 0,
      z: rnd(end + 4, 2),
      lane: s * 5.92,
      yaw: 0,
      long: i % 3 === 0,
    });
  }
  const P: Living[] = [...S.people, ...walking].map((p: Body, i) =>
    Object.assign(p, {
      ph: rnd(6),
      c: {
        skin: p.skin || SKIN[i % 6],
        shirt: p.shirt || SH[(i * 5 + 2) % 8],
        pants: p.pants || PT[(i * 3) % 5],
        hair: p.hair || HR[(i * 2) % 5],
      },
      h: p.tall || rnd(1.05, 0.95),
    }),
  );
  const use: Record<Part, string> = {
    torso: 'shirt',
    hips: 'pants',
    head: 'skin',
    eyes: '#15110f',
    hair: 'hair',
    long: 'hair',
    thigh: 'pants',
    shin: 'pants',
    upper: 'shirt',
    fore: 'skin',
  };
  const twice = new Set<Part>(['thigh', 'shin', 'upper', 'fore']);
  const parts = {} as Record<Part, T.InstancedMesh>;
  const col = new T.Color();
  const mats: Record<string, T.Material> = { cloth: cloth(0.88), skin: cloth(0.58), hair: cloth(0.5) };
  for (const k of Object.keys(G) as Part[]) {
    const n = P.length * (twice.has(k) ? 2 : 1);
    const m = new T.InstancedMesh(G[k], mats[use[k]] || mats.cloth, n);
    m.frustumCulled = false;
    m.receiveShadow = true;
    P.forEach((p, i) => {
      col.set(p.c[use[k]] || use[k]);
      if (twice.has(k)) {
        m.setColorAt(i * 2, col);
        m.setColorAt(i * 2 + 1, col);
      } else {
        m.setColorAt(i, col);
      }
    });
    parts[k] = m;
    S.world.add(m);
  }
  const spot = document.createElement('canvas');
  spot.width = spot.height = 64;
  {
    const x = spot.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,.62)');
    g.addColorStop(0.5, 'rgba(0,0,0,.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  }
  const blob = new T.InstancedMesh(
    new T.PlaneGeometry(1.05, 1.05).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(spot), transparent: true, depthWrite: false }),
    P.length,
  );
  blob.frustumCulled = false;
  S.world.add(blob);
  const base = new T.Matrix4();
  const a = new T.Matrix4();
  const b = new T.Matrix4();
  const c = new T.Matrix4();
  const e = new T.Euler();
  const q = new T.Quaternion();
  const one = new T.Vector3(1, 1, 1);
  const v = new T.Vector3();
  const zero = new T.Matrix4().makeScale(0, 0, 0);
  const at = (o: T.Matrix4, from: T.Matrix4, x: number, y: number, z: number, rx = 0, rz = 0, ry = 0) =>
    o.multiplyMatrices(from, a.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one));
  const pose = (p: Living, i: number, t: number) => {
    const w = p.walk && !p.wait ? 1 : 0;
    p.amt = (p.amt ?? w) + (w - (p.amt ?? w)) * 0.12;
    const s = Math.sin(p.ph) * p.amt;
    const k = Math.cos(p.ph) * p.amt;
    const br = Math.sin(t * 1.5 + i) * 0.006;
    const y0 = p.sit ? -0.41 : Math.abs(k) * 0.022 - 0.012 * p.amt;
    base.compose(v.set(p.x, p.y + y0, p.z), q.setFromEuler(e.set(0, p.yaw, 0)), one.setScalar(p.h));
    one.setScalar(1);
    blob.setMatrixAt(i, at(b, zero.clone().identity(), p.x, (p.y || 0) + 0.035, p.z));
    const lean = p.sit ? (p.lean ?? 0.1) : 0.03 * p.amt;
    at(b, base, 0, hip, 0, 0, 0, s * 0.06);
    parts.hips.setMatrixAt(i, b);
    at(b, base, 0, hip + 0.03, 0, lean + br, 0, -s * 0.1);
    parts.torso.setMatrixAt(i, b);
    const look = p.sit ? (p.look ?? 0.28) : 0.04;
    const hd = at(new T.Matrix4(), b, 0, 0.53, 0.005, look + br * 2, 0, Math.sin(t * 0.35 + i * 2) * 0.22);
    parts.head.setMatrixAt(i, hd);
    parts.eyes.setMatrixAt(i, hd);
    parts.hair.setMatrixAt(i, hd);
    parts.long.setMatrixAt(i, p.long ? hd : zero);
    for (const d of [0, 1]) {
      const g = d ? 1 : -1;
      const r = p.sit ? -1.45 : -s * g * 0.5;
      const kn = p.sit ? 1.42 : Math.max(0, k * g) * 0.85 + 0.06;
      at(c, base, g * 0.085, hip - 0.06, 0, r, p.sit ? g * 0.06 : 0);
      parts.thigh.setMatrixAt(i * 2 + d, c);
      at(c, c.clone(), 0, -th, 0, kn);
      parts.shin.setMatrixAt(i * 2 + d, c);
      const ar = p.sit ? (p.arms ?? -0.62) : s * g * 0.42;
      const el = p.sit ? -1.15 : -0.22 - Math.max(0, s * g) * 0.35;
      at(c, b, g * 0.2, 0.42, 0, ar, g * (p.sit ? 0.16 : 0.09));
      parts.upper.setMatrixAt(i * 2 + d, c);
      at(c, c.clone(), 0, -ua, 0, el, p.sit ? -g * 0.45 : 0);
      parts.fore.setMatrixAt(i * 2 + d, c);
    }
  };
  let first = true;
  const step = (dt: number, t: number, pl: Player) => {
    P.forEach((p, i) => {
      const far = Math.hypot(p.x - pl.x, p.z - pl.z);
      if (p.walk && p.dir && p.lane !== undefined) {
        const nx = p.x;
        const nz = p.z + p.dir * 0.9;
        p.wait = Math.hypot(nx - pl.x, nz - pl.z) < 1.05;
        if (!p.wait && !pl.calm) {
          p.z += p.dir * p.walk * dt;
          p.ph += dt * p.walk * 4.4;
        }
        if (p.z < end0 || p.z > 5) {
          p.dir *= -1;
          p.z = Math.max(end0, Math.min(5, p.z));
        }
        const goal = p.dir > 0 ? 0 : Math.PI;
        p.yaw += Math.atan2(Math.sin(goal - p.yaw), Math.cos(goal - p.yaw)) * Math.min(1, dt * 4);
        p.x += (p.lane + p.dir * 0.2 - p.x) * Math.min(1, dt);
      }
      if (first || far < 55) {
        pose(p, i, pl.calm ? 0 : t);
      }
    });
    for (const k of Object.keys(parts) as Part[]) {
      parts[k].instanceMatrix.needsUpdate = true;
    }
    blob.instanceMatrix.needsUpdate = true;
    first = false;
  };

  /* parked cars: one body shape, three trims */
  const side = (pts: number[][]) => {
    const s = new T.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) {
      /* two numbers are a straight line, four are a curve */
      if (p.length === 2) {
        s.lineTo(p[0], p[1]);
      } else {
        s.quadraticCurveTo(p[0], p[1], p[2], p[3]);
      }
    }
    return s;
  };
  const ext = (s: T.Shape, w: number, bv: number) => {
    const g = new T.ExtrudeGeometry(s, {
      depth: w - bv * 2,
      bevelEnabled: true,
      bevelThickness: bv,
      bevelSize: bv * 0.8,
      bevelSegments: 4,
      curveSegments: 10,
    });
    g.translate(0, 0, -(w - bv * 2) / 2);
    return g.rotateY(-Math.PI / 2);
  };
  const body = ext(
    side([
      [-2.1, 0.34],
      [-2.16, 0.62, -2.08, 0.78],
      [-1.95, 0.9, -1.2, 0.94],
      [1.0, 0.93],
      [1.7, 0.88, 2.02, 0.72],
      [2.16, 0.6, 2.12, 0.34],
    ]),
    1.78,
    0.1,
  );
  const cab = ext(
    side([
      [-1.75, 0.9],
      [-1.35, 1.36, -0.9, 1.4],
      [0.1, 1.42, 0.3, 1.36],
      [0.62, 1.2, 1.12, 0.9],
    ]),
    1.5,
    0.12,
  );
  const roof = ext(
    side([
      [-1.2, 1.36],
      [-1.0, 1.43, -0.7, 1.44],
      [0.02, 1.45, 0.22, 1.38],
    ]),
    1.36,
    0.05,
  );
  const put = (g: T.BufferGeometry, m: T.Material, L: T.Matrix4[], colors?: string[]) => {
    const o = new T.InstancedMesh(g, m, L.length);
    L.forEach((q, i) => {
      o.setMatrixAt(i, q);
      if (colors) {
        o.setColorAt(i, col.set(colors[i % colors.length]));
      }
    });
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    S.world.add(o);
  };
  const std = (o: T.MeshStandardMaterialParameters, e: number) => {
    const m = patch(new T.MeshStandardMaterial(o));
    m.userData.env = e;
    return m;
  };
  const cars = S.cars.map(([x, z, f]) => new T.Matrix4().makeRotationY(f > 0 ? 0 : Math.PI).setPosition(x, 0, z));
  const paint = ['#a33327', '#e8e6df', '#29425f', '#2c2f33', '#7d8f86', '#c98f2f'];
  put(body, std({ roughness: 0.26, metalness: 0.35 }, 1.25), cars, paint);
  put(roof, std({ roughness: 0.26, metalness: 0.35 }, 1.25), cars, paint);
  put(cab, std({ color: '#10161a', roughness: 0.06, metalness: 0.1 }, 1.5), cars);
  const wh = [];
  const hub = [];
  const bx = (w: number, h: number, d: number, x: number, y: number, z: number) =>
    new T.BoxGeometry(w, h, d).translate(x, y, z);
  const lampF = mergeGeometries([bx(0.42, 0.12, 0.06, -0.6, 0.7, 2.19), bx(0.42, 0.12, 0.06, 0.6, 0.7, 2.19)]);
  const lampR = mergeGeometries([bx(0.4, 0.12, 0.06, -0.62, 0.74, -2.2), bx(0.4, 0.12, 0.06, 0.62, 0.74, -2.2)]);
  const dark = mergeGeometries([
    bx(1.6, 0.18, 0.1, 0, 0.42, 2.19),
    bx(1.6, 0.18, 0.1, 0, 0.42, -2.21),
    bx(0.7, 0.09, 0.05, 0, 0.68, 2.2),
    bx(0.2, 0.11, 0.09, -0.95, 0.96, 0.75),
    bx(0.2, 0.11, 0.09, 0.95, 0.96, 0.75),
    bx(1.6, 0.16, 3.9, 0, 0.3, 0),
  ]);
  for (const m of cars) {
    for (const x of [-0.8, 0.8]) {
      for (const z of [-1.32, 1.34]) {
        const w = m.clone().multiply(new T.Matrix4().makeRotationZ(Math.PI / 2).setPosition(x, 0.33, z));
        wh.push(w);
        hub.push(m.clone().multiply(new T.Matrix4().makeRotationZ(Math.PI / 2).setPosition(x * 1.03, 0.33, z)));
      }
    }
  }
  put(new T.CylinderGeometry(0.33, 0.33, 0.22, 28), std({ color: '#15171a', roughness: 0.85 }, 1), wh);
  put(
    new T.CylinderGeometry(0.205, 0.205, 0.2, 20),
    std({ color: '#b9bfc1', roughness: 0.3, metalness: 0.85 }, 1.1),
    hub,
  );
  put(lampF, std({ color: '#e9ebe6', roughness: 0.15 }, 1.2), cars);
  put(lampR, std({ color: '#8c1d18', roughness: 0.2 }, 1.2), cars);
  put(dark, std({ color: '#1b1e21', roughness: 0.7 }, 1), cars);
  for (const [x, z] of S.cars) {
    S.solids.push({ x0: x - 0.95, x1: x + 0.95, z0: z - 2.2, z1: z + 2.2, on: true });
  }
  return { step, crowd: P };
};
