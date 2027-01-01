/* Mini golf, really playable. A hole is a rectangle of felt with a tee, a cup and some blocks to bounce off.
   Add a hole by adding a line to HOLES. Sizes are metres in the place's local space. */
import type { Kit, Place } from '../types';
import * as T from 'three';
import { places } from '../content';
const HOLES = [
  {
    x: -6.6,
    z: -8.6,
    w: 2.2,
    d: 13,
    tee: [0, 5.4],
    cup: [0, -5.3],
    blocks: [
      [-0.62, 0.4, 0.96, 0.3],
      [0.62, -2.4, 0.96, 0.3],
    ],
    par: 2,
  },
  {
    x: 0,
    z: -8.6,
    w: 2.6,
    d: 13,
    tee: [0, 5.4],
    cup: [0, -5.3],
    blocks: [
      [-0.85, -0.6, 0.9, 0.9],
      [0.85, -0.6, 0.9, 0.9],
    ],
    mill: [0, -0.6],
    par: 3,
  },
  {
    x: 6.6,
    z: -8.6,
    w: 2.8,
    d: 13,
    tee: [-0.7, 5.4],
    cup: [0.75, -5.2],
    blocks: [
      [-0.55, 2.6, 1.7, 0.25],
      [0.55, -0.4, 1.7, 0.25],
      [-0.55, -3.2, 1.7, 0.25],
    ],
    par: 4,
  },
];
const place: Place = {
  id: 'golf',
  ...places.golf,
  width: 20,
  radius: 13,
  visit: { from: [0, 6.6], look: [0, 1.4, -8] },
  build(k: Kit) {
    const { M } = k;
    const D = 17.5;
    const felt = k.color('#3f7d4a', 0.98);
    const rail = k.color('#a8543a', 0.7);
    const R = 0.034;
    k.box(M.grass, 0, 0, -D / 2, 20, 0.015, D);
    for (const s of [-1, 1]) {
      k.box(M.cream, s * 6, 0, -0.1, 8, 0.5, 0.12);
      for (let x = 0; x < 8; x += 0.28) {
        k.box(M.cream, s * 6 - 4 + x, 0, -0.1, 0.1, 0.78 + 0.06 * Math.sin(x * 9), 0.05);
      }
      k.solid(s * 6, -0.1, 8, 0.15);
      k.solid(s * 10, -D / 2, 0.3, D);
    }
    k.solid(0, -D, 20, 0.3);
    for (let i = 0; i < 80; i++) {
      k.ball(M.leaf, k.rnd(9.8, -9.8), k.rnd(1, 0.2), -D + k.rnd(0.5, 0.1), k.rnd(0.5, 0.3));
    }
    for (const x of [-2, 2]) {
      k.box(k.color('#a8543a', 0.7), x, 0, 0, 0.16, 3, 0.16);
    }
    k.box(k.color('#a8543a', 0.7), 0, 3, 0, 4.3, 0.75, 0.16);
    k.panel(
      k.sign([{ t: 'Mini golf', size: 0.5 }], 4, 0.62, { bg: '#f1e3c4', fg: '#a8543a', night: 0.6 }),
      0,
      3.06,
      0.1,
      4,
      0.62,
    );
    for (let i = 0; i < 15; i++) {
      k.ball(k.glow('#ffd08a', 0.2, 4), -2.1 + i * 0.3, 3.82, 0.05, 0.04);
    }
    for (const x of [-3.3, 3.3]) {
      k.box(M.stone, x, 0.0, -8.7, 0.9, 0.03, 15.6);
    }
    k.box(M.stone, 0, 0.0, -1, 19, 0.03, 1.2);
    const ballM = k.color('#f7f5ee', 0.25);
    const aim = k.mesh(
      new T.PlaneGeometry(0.05, 1.3),
      new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.75, depthWrite: false }),
      0,
      0.07,
      0,
      { rx: -Math.PI / 2, cast: false },
    );
    const pivot = new T.Group();
    k.group.add(pivot);
    pivot.add(aim);
    aim.position.set(0, 0.07, -0.8);
    pivot.visible = false;
    type Ball = { x: number; z: number; vx: number; vz: number; n: number; sunk: number; hole: (typeof HOLES)[number] };
    let active: Ball | null = null;
    let power: { t: number; v: number } | null = null;
    HOLES.forEach((h, n) => {
      const { x, z, w, d } = h;
      const bs = [
        ...h.blocks.map((b) => ({
          x0: x + b[0] - b[2] / 2,
          x1: x + b[0] + b[2] / 2,
          z0: z + b[1] - b[3] / 2,
          z1: z + b[1] + b[3] / 2,
        })),
      ];
      k.box(felt, x, 0.0, z, w, 0.04, d);
      for (const s of [-1, 1]) {
        k.box(rail, x + s * (w / 2 + 0.06), 0, z, 0.12, 0.15, d + 0.24);
        k.box(rail, x, 0, z + s * (d / 2 + 0.06), w, 0.15, 0.12);
      }
      h.blocks.forEach((b, i) => {
        k.box(h.mill ? k.color('#e9e0ca', 0.8) : rail, x + b[0], 0.04, z + b[1], b[2], h.mill ? 0.5 : 0.16, b[3]);
      });
      const cx = x + h.cup[0];
      const cz = z + h.cup[1];
      k.cyl(M.ink, cx, 0.038, cz, 0.075, 0.004, { n: 24 });
      k.cyl(M.steel, cx, 0.04, cz, 0.01, 1.5, { n: 8 });
      const flag = k.mesh(
        new T.PlaneGeometry(0.36, 0.22),
        k.sign([{ t: String(n + 1), size: 0.15, font: 'sans', weight: 700 }], 0.36, 0.22, {
          bg: ['#a8543a', '#2d4a7a', '#c29a35'][n],
          fg: '#fffaf0',
          px: 600,
          night: 0.4,
        }),
        cx + 0.19,
        1.4,
        cz,
        { cast: false },
      );
      (flag.material as T.Material).side = T.DoubleSide;
      let blades: T.Group | undefined;
      if (h.mill) {
        const mx = x;
        const mz = z + h.mill[1];
        k.box(k.color('#e9e0ca', 0.8), mx, 0.5, mz, 2.6, 0.12, 0.9);
        k.cyl(k.color('#e9e0ca', 0.8), mx, 0.62, mz, 0.55, 1.5, { top: 0.68, n: 8 });
        k.cyl(rail, mx, 2.12, mz, 0.5, 0.5, { top: 0.05, n: 8 });
        blades = new T.Group();
        k.group.add(blades);
        blades.position.set(mx, 1.75, mz + 0.52);
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          k.mesh(new T.BoxGeometry(0.17, 0.95, 0.03), M.cream, -Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0, {
            rz: a,
            parent: blades,
          });
        }
      }
      const tx = x + h.tee[0];
      const tz = z + h.tee[1];
      const b: Ball = { x: tx, z: tz, vx: 0, vz: 0, n: 0, sunk: 0, hole: h };
      const mesh = k.mesh(new T.SphereGeometry(R, 18, 12), ballM, tx, 0.04 + R, tz);
      k.box(M.cream, tx, 0.041, tz + 0.12, 0.4, 0.002, 0.03);
      const reset = () => Object.assign(b, { x: tx, z: tz, vx: 0, vz: 0, n: 0, sunk: 0 });
      k.action(
        tx,
        tz,
        (c) => (power && active === b ? 'Hit it' : `Putt, hole ${n + 1}`),
        (c) => {
          if (Math.hypot(b.vx, b.vz) > 0.02 || b.sunk) {
            return;
          }
          if (!power || active !== b) {
            active = b;
            power = { t: 0, v: 0 };
          } else {
            const q = k.dir(c.player.yaw);
            const s = 0.5 + power.v * 6.2;
            b.vx = q.x * s;
            b.vz = q.z * s;
            b.n++;
            power = null;
            c.ui.meter(null);
            c.sound.hit('bandpass', 2100, 3, 0.4, 0.05);
          }
        },
        { r: 1.7 },
      );
      const act = k.lastAction();
      k.tick((dt, t, c) => {
        if (blades) {
          blades.rotation.z = t * 0.7;
        }
        const me = k.local(c.player.x, c.player.z);
        const near = Math.hypot(me.x - b.x, me.z - b.z) < 1.7;
        const still = Math.hypot(b.vx, b.vz) < 0.02 && !b.sunk;
        if (near && still) {
          active = b;
          const q = k.dir(c.player.yaw);
          pivot.visible = true;
          pivot.position.set(b.x, 0, b.z);
          pivot.rotation.y = Math.atan2(-q.x, -q.z);
        } else if (active === b) {
          pivot.visible = false;
          if (power) {
            power = null;
            c.ui.meter(null);
          }
          active = null;
        }
        if (power && active === b) {
          power.t += dt;
          power.v = 0.5 - 0.5 * Math.cos(power.t * 2.6);
          c.ui.meter(power.v);
          aim.scale.y = 0.4 + power.v * 1.3;
          aim.position.z = -0.15 - 0.65 * aim.scale.y;
        }
        if (b.sunk) {
          b.sunk += dt;
          mesh.position.y = 0.04 + R - Math.min(0.09, b.sunk * 0.4);
          if (b.sunk > 3.4) {
            reset();
          }
          mesh.position.x = b.x;
          mesh.position.z = b.z;
          act.move(b.x, b.z);
          return;
        }
        const steps = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vz) * dt) / 0.02));
        const s = dt / steps;
        for (let i = 0; i < steps; i++) {
          b.x += b.vx * s;
          b.z += b.vz * s;
          const v = Math.hypot(b.vx, b.vz);
          const f = Math.max(0, v - 0.62 * s - v * 0.35 * s);
          if (v > 0) {
            b.vx *= f / v;
            b.vz *= f / v;
          }
          const lx = w / 2 - R;
          const lz = d / 2 - R;
          const knock = () => {
            if (v > 0.35) {
              c.sound.hit('bandpass', 900, 4, Math.min(0.3, v * 0.08), 0.05);
            }
          };
          if (Math.abs(b.x - x) > lx) {
            b.x = x + Math.sign(b.x - x) * lx;
            b.vx *= -0.72;
            knock();
          }
          if (Math.abs(b.z - z) > lz) {
            b.z = z + Math.sign(b.z - z) * lz;
            b.vz *= -0.72;
            knock();
          }
          for (const q of bs) {
            const px = Math.max(q.x0, Math.min(b.x, q.x1));
            const pz = Math.max(q.z0, Math.min(b.z, q.z1));
            let nx = b.x - px;
            let nz = b.z - pz;
            let l = Math.hypot(nx, nz);
            if (l < R) {
              if (l < 1e-6) {
                nx = 0;
                nz = Math.sign(-b.vz) || 1;
                l = 1;
                b.z += nz * R;
              } else {
                b.x = px + (nx / l) * R;
                b.z = pz + (nz / l) * R;
              }
              nx /= l;
              nz /= l;
              const vn = b.vx * nx + b.vz * nz;
              if (vn < 0) {
                b.vx -= 1.72 * vn * nx;
                b.vz -= 1.72 * vn * nz;
                knock();
              }
            }
          }
          if (Math.hypot(b.x - cx, b.z - cz) < 0.085 && v < 2.6) {
            b.sunk = 0.001;
            b.x = cx;
            b.z = cz;
            b.vx = b.vz = 0;
            c.sound.hit('bandpass', 520, 5, 0.5, 0.22);
            c.ui.say(b.n === 1 ? 'Hole in one!' : `In the cup in ${b.n}. Par is ${h.par}.`);
            break;
          }
        }
        if (Math.hypot(b.vx, b.vz) < 0.02) {
          b.vx = b.vz = 0;
        }
        mesh.position.set(b.x, 0.04 + R, b.z);
        mesh.rotation.x += (b.vz * dt) / R;
        mesh.rotation.z -= (b.vx * dt) / R;
        act.move(b.x, b.z);
      }, 40);
    });
    for (const [x, z] of [
      [-9, -5],
      [9, -5],
      [-3.3, -12],
      [3.3, -12],
    ]) {
      k.cyl(M.iron, x, 0, z, 0.04, 3, { n: 8, solid: true });
      k.ball(k.glow('#ffd9a0', 0.1, 4), x, 3.05, z, 0.13);
      k.light(x, 2.9, z, '#ffd09a', 15, { range: 10, halo: 1.8 });
    }
    k.mesh(new T.ConeGeometry(1, 1.35, 9, 4), k.color('#8b9299', 0.95), 9, 0.65, -13);
    k.mesh(new T.ConeGeometry(0.52, 0.71, 9), M.cream, 9, 0.985, -13);
  },
};
export default place;
