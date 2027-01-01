/* The building kit handed to every place.
   Local space: you stand on the pavement facing the place. x runs left to right, y is up,
   z = 0 is the shopfront line, negative z goes inside, positive z comes out to the street.
   Heights are measured from the bottom of each piece, so y = 0 stands on the ground. */
import * as T from 'three';
import { models } from './models';
import type {
  Bins,
  BoxOptions,
  CylOptions,
  Light,
  LightOptions,
  Label,
  Ctx,
  MeshOptions,
  ModelOptions,
  PersonOptions,
  Point,
  Seat,
  SignLine,
  SignOptions,
  Solid,
  Store,
  TickFn,
  Turn,
} from '../types';
import { M, color, glow, print, paint, addRoom, rnd, reseed, U } from './materials';

const unit = new T.BoxGeometry(1, 1, 1).setAttribute(
  'bv',
  new T.Float32BufferAttribute(new Float32Array(24).fill(1), 1),
);
const ball = new T.SphereGeometry(1, 20, 14);
const bead = new T.SphereGeometry(1, 10, 7);
const cyls = new Map<string, T.CylinderGeometry>();
const cyl = (k: number, n: number): T.CylinderGeometry => {
  const id = k + '|' + n;
  if (!cyls.has(id)) {
    cyls.set(id, new T.CylinderGeometry(k, 1, 1, n));
  }
  return cyls.get(id)!;
};
export const FONT = {
  serif: '"Young Serif",Georgia,serif',
  sans: 'Figtree,"Segoe UI",sans-serif',
  han: '"Noto Serif TC","Songti TC","Noto Serif CJK TC",serif',
};
const haloT = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.9)');
  g.addColorStop(0.14, 'rgba(255,255,255,.34)');
  g.addColorStop(0.45, 'rgba(255,255,255,.07)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});

export const store = (world: T.Group): Store => ({
  world,
  bins: new Map() as Bins,
  solids: [],
  lights: [],
  actions: [],
  ticks: [],
  halos: [],
  rooms: [],
  people: [],
  cars: [],
  roofs: [],
  tops: [],
});
const NOCAST = new Set<T.Material>();
export const makeKit = (S: Store, matrix: T.Matrix4) => {
  const inv = new T.Object3D();
  const v = new T.Vector3();
  const tmp = new T.Matrix4();
  const group = new T.Group();
  const back = matrix.clone().invert();
  group.applyMatrix4(matrix);
  S.world.add(group);
  const put = (
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    o: Turn = {},
  ) => {
    let k = S.bins.get(mat);
    if (!k) {
      S.bins.set(mat, (k = new Map()));
    }
    if (!k.has(geo)) {
      k.set(geo, []);
    }
    inv.position.set(x, y, z);
    inv.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ');
    inv.scale.set(a, b, c);
    inv.updateMatrix();
    k.get(geo)!.push(tmp.multiplyMatrices(matrix, inv.matrix).clone());
  };
  const at = (x: number, y: number, z: number) => new T.Vector3(x, y, z).applyMatrix4(matrix);
  const kit = {
    M,
    color,
    glow,
    print,
    paint,
    rnd,
    reseed,
    T,
    group,
    at,
    rain: U.rain,
    time: U.time,
    box(m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, o: BoxOptions = {}) {
      put(unit, m, x, y + h / 2, z, w, h, d, o);
      if (o.solid) {
        kit.solid(x, z, w, d);
      }
    },
    cyl(m: T.Material, x: number, y: number, z: number, r: number, h: number, o: CylOptions = {}) {
      put(cyl(o.top ?? 1, o.n ?? 20), m, x, y + h / 2, z, r, h, r, o);
      if (o.solid) {
        kit.solid(x, z, r * 1.7, r * 1.7);
      }
    },
    ball(m: T.Material, x: number, y: number, z: number, r: number, o: Turn & { sy?: number } = {}) {
      put(r < 0.13 ? bead : ball, m, x, y, z, r, r * (o.sy ?? 1), r, o);
    },
    inst(geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, a = 1, b = 1, c = 1, o: Turn = {}) {
      put(geo, m, x, y, z, a, b, c, o);
    },
    mesh(geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, o: MeshOptions = {}): T.Mesh {
      const q = new T.Mesh(geo, m);
      q.position.set(x, y, z);
      q.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ');
      q.castShadow = !m.transparent && o.cast !== false;
      q.receiveShadow = true;
      (o.parent || group).add(q);
      return q;
    },
    /* a ready-made model from engine/models.ts, resting at height y. sx, sy, sz stretch it. */
    model(name: string, x: number, y: number, z: number, o: ModelOptions = {}) {
      const m = models[name];
      if (!m) {
        return null;
      }
      const a = o.scale ?? 1;
      for (const [g, t] of m.parts) {
        put(g, t, x, y, z, a * (o.sx ?? 1), a * (o.sy ?? 1), a * (o.sz ?? 1), o);
      }
      return m.size;
    },
    /* set things along a counter without overlaps: items are [width, x => build it] */
    row(x: number, gap: number, items: [number, (x: number) => unknown][]) {
      for (const [w, f] of items) {
        f(x + w / 2);
        x += w + gap;
      }
      return x;
    },
    /* something on a roof you can't walk through */
    top(a: Point, b: Point, h: number) {
      S.tops.push({
        x0: Math.min(a.x, b.x),
        x1: Math.max(a.x, b.x),
        z0: Math.min(a.z, b.z),
        z1: Math.max(a.z, b.z),
        h,
      });
    },
    /* tells the climbs and the walking how high a roof is */
    roof(x: number, w: number, z0: number, z1: number, h: number) {
      const a = at(x - w / 2, 0, z0);
      const b = at(x + w / 2, 0, z1);
      S.roofs.push({
        x0: Math.min(a.x, b.x),
        x1: Math.max(a.x, b.x),
        z0: Math.min(a.z, b.z),
        z1: Math.max(a.z, b.z),
        h,
      });
    },
    /* flat printed panel facing the street */
    panel(m: T.Material, x: number, y: number, z: number, w: number, h: number, o: MeshOptions = {}): T.Mesh {
      return kit.mesh(new T.PlaneGeometry(w, h), m, x, y + h / 2, z, { cast: false, ...o });
    },
    glass(x: number, y: number, z: number, w: number, h: number, o: Turn = {}) {
      put(unit, M.glass, x, y + h / 2, z, w, h, 0.02, o);
      NOCAST.add(M.glass);
    },
    /* text drawn as a sign: lines are {t, size, y, font, color} in pixels of a w*200 canvas */
    sign(
      lines: SignLine[],
      w: number,
      h: number,
      { bg = '#22372f', fg = '#f1e8d6', day = 0, night = 0.5, px = 220, border }: SignOptions = {},
    ) {
      /* on dark signs only the lettering lights up at night */
      const dark = new T.Color(bg).getHSL({ h: 0, s: 0, l: 0 }).l < 0.42;
      const face = (lit: boolean) =>
        paint(Math.round(w * px), Math.round(h * px), (c, W, H) => {
          c.fillStyle = lit ? '#000' : bg;
          c.fillRect(0, 0, W, H);
          if (border) {
            c.strokeStyle = border;
            c.lineWidth = 5;
            c.strokeRect(14, 14, W - 28, H - 28);
          }
          c.textBaseline = 'middle';
          for (const l of lines) {
            c.textAlign = l.align || 'center';
            c.fillStyle = l.color || fg;
            c.font = `${l.weight || 400} ${l.size * px}px ${FONT[l.font || 'serif']}`;
            c.fillText(l.t, (l.x ?? 0.5) * W, (l.y ?? 0.5) * H, W * (l.max ?? 0.92));
          }
        });
      return print(face(false), day, dark ? night * 1.6 : night, dark ? { emissiveMap: face(true) } : {});
    },
    /* a title wrapped onto short lines for a cover or card of height h, ready to pass to sign */
    wrap(
      text: string,
      size: number,
      h: number,
      { chars = 11, y = 0.42, ...o }: { chars?: number } & Partial<SignLine> = {},
    ): SignLine[] {
      const L = [''];
      for (const w of text.split(' ')) {
        const t = L.at(-1)!;
        if (t && (t + ' ' + w).length > chars) {
          L.push(w);
        } else {
          L[L.length - 1] = t ? t + ' ' + w : w;
        }
      }
      return L.map((t, i) => ({ t, size, y: y + ((i - (L.length - 1) / 2) * size * 1.18) / h, ...o }));
    },
    /* invisible wall; set .on = false to open it */
    solid(x: number, z: number, w: number, d: number): Solid {
      const a = at(x - w / 2, 0, z - d / 2);
      const b = at(x + w / 2, 0, z + d / 2);
      const s = {
        x0: Math.min(a.x, b.x),
        x1: Math.max(a.x, b.x),
        z0: Math.min(a.z, b.z),
        z1: Math.max(a.z, b.z),
        on: true,
      };
      S.solids.push(s);
      return s;
    },
    /* indoor volume: keeps rain out, softens daylight, darkens corners */
    room(x: number, z: number, w: number, d: number, h: number, o: { wood?: boolean } = {}) {
      const a = at(x - w / 2, 0.0, z - d / 2);
      const b = at(x + w / 2, h, z + d / 2);
      const lo = a.clone().min(b);
      const hi = a.clone().max(b);
      addRoom(lo, hi);
      S.rooms.push({ lo, hi, ...o });
    },
    /* lights are only definitions; the engine lends its few real lamps to whichever matter most */
    light(
      x: number,
      y: number,
      z: number,
      hex: string,
      power: number,
      { range = 11, day = 0, night = 1, halo = 0 }: LightOptions = {},
    ): Light {
      const l: Light = { p: at(x, y, z), c: new T.Color(hex), power, range, day, night, level: 1 };
      S.lights.push(l);
      if (halo) {
        const s = new T.Sprite(
          new T.SpriteMaterial({
            map: haloT,
            color: hex,
            blending: T.AdditiveBlending,
            depthWrite: false,
            transparent: true,
          }),
        );
        s.scale.setScalar(halo);
        s.position.copy(l.p);
        S.world.add(s);
        S.halos.push([s, l]);
      }
      return l;
    },
    /* something to do nearby: label can be text or a function */
    action(x: number, z: number, label: Label, run: (c: Ctx) => void, o: { r?: number; y?: number } = {}) {
      const p = at(x, 0, z);
      S.actions.push({ x: p.x, y: o.y || 0, z: p.z, r: o.r ?? 1.9, label, run });
    },
    lastAction() {
      const a = S.actions.at(-1)!;
      return {
        move(x: number, z: number) {
          const p = at(x, 0, z);
          a.x = p.x;
          a.z = p.z;
        },
      };
    },
    /* where the visitor is, and which way they face, in local space */
    local(x: number, z: number) {
      return v.set(x, 0, z).applyMatrix4(back).clone();
    },
    dir(yaw: number) {
      return v.set(-Math.sin(yaw), 0, -Math.cos(yaw)).transformDirection(back).clone();
    },
    /* somewhere to sit: looks toward local (lx, ly, lz) */
    seat(x: number, y: number, z: number, lx: number, ly: number, lz: number): Seat {
      return { p: at(x, y, z), l: at(lx, ly, lz) };
    },
    /* a person: { ry, sit, shirt, pants, hair, skin, style }. Sitting height is a normal chair. */
    person(x: number, z: number, o: PersonOptions = {}) {
      const p = at(x, o.y || 0, z);
      const d = new T.Vector3(Math.sin(o.ry || 0), 0, Math.cos(o.ry || 0)).transformDirection(matrix);
      S.people.push({ ...o, x: p.x, y: p.y, z: p.z, yaw: Math.atan2(d.x, d.z) });
    },
    tick(f: TickFn, near = 45) {
      const p = at(0, 0, -3);
      S.ticks.push({ f, x: p.x, z: p.z, near });
    },
    noShadow(m: T.Material) {
      NOCAST.add(m);
    },
  };
  return kit;
};
export const flush = (S: Store) => {
  let n = 0;
  for (const [m, geos] of S.bins) {
    for (const [g, list] of geos) {
      const o = new T.InstancedMesh(g, m, list.length);
      list.forEach((q, i) => o.setMatrixAt(i, q));
      o.frustumCulled = false;
      o.castShadow = !NOCAST.has(m);
      o.receiveShadow = !NOCAST.has(m);
      if (m.transparent) {
        o.renderOrder = 5;
      }
      S.world.add(o);
      n++;
    }
  }
  S.bins.clear();
  return n;
};
