import type { Kit, Place } from '../types';
import * as T from 'three';
import { places } from '../content';
import { tree } from '../engine/block';
const place: Place = {
  id: 'chapel',
  ...places.chapel,
  width: 26,
  radius: 9,
  visit: { from: [0, 11.5], look: [0, 4.4, 0] },
  build(k: Kit) {
    const { M } = k;
    const D = 13;
    const W = 8.4;
    const H = 4.4;
    const A = 8.6;
    const rf = k.color('#39464b', 0.8);
    const wl = M.siding && k.color('#ece6d8', 0.85);
    const warm = k.glow('#ffc887', 0.1, 1.5);
    for (const s of [-1, 1]) {
      k.box(M.grass, s * 15.4, 0, -4, 25.6, 0.05, 30);
      k.box(M.stone, s * 2.6, 0, 4, 0.16, 0.09, 14);
    }
    const sh = new T.Shape(
      [
        [-W / 2, 0],
        [W / 2, 0],
        [W / 2, H],
        [0, A],
        [-W / 2, H],
      ].map((a) => new T.Vector2(...a)),
    );
    const hole = (f: (p: T.Path) => void) => {
      const p = new T.Path();
      f(p);
      sh.holes.push(p);
    };
    hole((p) => {
      p.moveTo(-1, 0.001);
      p.lineTo(-1, 2.1);
      p.absarc(0, 2.1, 1, Math.PI, 0, true);
      p.lineTo(1, 0.001);
    });
    hole((p) => p.absarc(0, 5.5, 0.62, 0, 6.283));
    for (const s of [-1, 1]) {
      hole((p) => {
        p.moveTo(s * 2.6 - 0.32, 1.3);
        p.lineTo(s * 2.6 - 0.32, 3);
        p.absarc(s * 2.6, 3, 0.32, Math.PI, 0, true);
        p.lineTo(s * 2.6 + 0.32, 1.3);
      });
    }
    k.mesh(new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 24 }), wl, 0, 0, -0.3);
    k.mesh(
      new T.ExtrudeGeometry(
        new T.Shape(
          [
            [-W / 2, 0],
            [W / 2, 0],
            [W / 2, H],
            [0, A],
            [-W / 2, H],
          ].map((a) => new T.Vector2(...a)),
        ),
        { depth: 0.2, bevelEnabled: false },
      ),
      wl,
      0,
      0,
      -D,
    );
    k.mesh(new T.CircleGeometry(0.6, 32), warm, 0, 5.5, -0.12, { cast: false });
    for (const r of [0, 1]) {
      k.box(wl, 0, r ? 5.47 : 4.9, -0.08, r ? 1.2 : 0.06, r ? 0.06 : 1.2, 0.05);
    }
    for (const s of [-1, 1]) {
      k.box(warm, s * 2.6, 1.3, -0.16, 0.6, 2, 0.02);
      k.box(wl, s * 2.6, 1.3, -0.1, 0.05, 2, 0.05);
      k.solid(s * (W / 4 + 0.52), -0.15, W / 2 - 1.05, 0.3);
      k.solid((s * W) / 2, -D / 2, 0.3, D);
    }
    /* side walls with windows that take the sun */
    const gl = k.glow('#e9c690', 0.35, 1.1);
    for (const s of [-1, 1]) {
      k.box(wl, s * (W / 2 - 0.12), 0, -D / 2, 0.24, 1.2, D);
      k.box(wl, s * (W / 2 - 0.12), 3.4, -D / 2, 0.24, 1, D);
      for (let i = 0; i <= 4; i++) {
        k.box(wl, s * (W / 2 - 0.12), 1.2, -0.6 - (i * (D - 1.2)) / 4, 0.24, 2.2, i % 4 ? 1.6 : 1.4);
      }
      for (let i = 0; i < 4; i++) {
        k.box(gl, s * (W / 2 - 0.12), 1.2, -0.6 - ((i + 0.5) * (D - 1.2)) / 4, 0.03, 2.2, 1.5);
      }
    }
    const an = Math.atan2(A - H, W / 2);
    const ln = Math.hypot(A - H, W / 2) + 0.5;
    for (const s of [-1, 1]) {
      k.box(rf, s * (W / 4 + 0.13), (A + H) / 2 - 0.02, -D / 2, ln, 0.16, D + 0.7, { rz: -s * an });
    }
    k.box(wl, 0, 7.6, -1.1, 1.7, 2.7, 1.7);
    k.box(M.ink, 0, 8.6, -0.22, 0.7, 1.2, 0.04);
    k.box(rf, 0, 10.3, -1.1, 2, 0.16, 2);
    k.mesh(new T.ConeGeometry(1.35, 2.8, 4), rf, 0, 11.85, -1.1, { ry: Math.PI / 4 });
    k.box(M.cream, 0, 13.1, -1.1, 0.1, 1.5, 0.1);
    k.box(M.cream, 0, 13.95, -1.1, 0.8, 0.1, 0.1);
    k.room(0, -D / 2 - 0.1, W - 0.5, D - 0.5, 7.5, { wood: true });
    k.box(M.planks, 0, 0, -D / 2, W - 0.3, 0.07, D - 0.2);
    k.box(k.color('#7b3b30', 1), 0, 0.07, -D / 2, 1.3, 0.012, D - 1);
    k.solid(0, -D, W, 0.5);
    for (const s of [-1, 1]) {
      const c = k.color('#5b4030', 0.6);
      const pz = -0.85;
      k.box(c, s * 1.02, 0, pz, 0.07, 2.2, 0.98);
      k.box(c, s * 1.02, 2.2, pz, 0.07, 0.45, 0.7);
      k.solid(s * 1.05, pz, 0.1, 1);
      for (let i = 0; i < 6; i++) {
        const z = -3 - i * 1.25;
        k.box(M.walnut, s * 2.35, 0.42, z, 2.6, 0.05, 0.42);
        k.box(M.walnut, s * 2.35, 0.42, z + 0.22, 2.6, 0.5, 0.05);
        for (const e of [-1.28, 1.28]) {
          k.box(M.walnut, s * 2.35 + e, 0, z + 0.04, 0.05, 0.8, 0.5);
        }
        k.solid(s * 2.35, z + 0.05, 2.6, 0.5);
      }
    }
    for (let i = 0; i < 4; i++) {
      k.box(M.walnut, 0, 4.5, -1.6 - i * 3.2, W - 0.4, 0.18, 0.16);
    }
    k.box(M.oak, 0, 0, -D + 1.5, 4.4, 0.18, 2);
    k.box(M.oak, 0, 0.18, -D + 1.3, 1.7, 0.9, 0.6);
    k.box(M.cream, 0, 1.08, -D + 1.3, 1.8, 0.02, 0.66);
    k.solid(0, -D + 1.4, 4.4, 2.1);
    k.box(M.oak, 0, 2.2, -D + 0.34, 0.14, 2.7, 0.08);
    k.box(M.oak, 0, 3.95, -D + 0.34, 1.5, 0.14, 0.08);
    for (const x of [-0.55, 0.55]) {
      k.cyl(M.cream, x, 1.1, -D + 1.3, 0.035, 0.22, { n: 12 });
      k.ball(k.glow('#ffd08a', 3, 6), x, 1.35, -D + 1.3, 0.016, { sy: 2 });
    }
    k.light(0, 3.4, -D + 3, '#ffcd92', 20, { range: 11, day: 0.5, night: 1 });
    k.light(0, 3.4, -4, '#ffc88a', 15, { range: 10, day: 0.3, night: 1 });
    k.light(0, 3.1, 1.6, '#ffce98', 11, { range: 9, halo: 0 });
    k.box(M.iron, 0, 3.36, 0.1, 0.18, 0.26, 0.16);
    k.box(k.glow('#ffd9a6', 0.1, 4), 0, 3.4, 0.19, 0.1, 0.16, 0.02);
    const seat = k.seat(1.7, 1.2, -5.45, 0.2, 1.9, -13);
    k.action(
      0,
      -5.4,
      (c) => (c.player.seat ? 'Get up' : 'Sit down'),
      (c) => {
        c.player.seat ? (c.player.seat = null) : c.player.sit(seat);
      },
      { r: 2.2 },
    );
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 9; j++) {
          k.ball(M.leaf, s * (4.9 + i * 0.1 + k.rnd(0.3)), k.rnd(0.8, 0.25), -1 - i * 2.4 - j * 0.24, k.rnd(0.34, 0.2));
        }
      }
      k.box(M.oak, s * 5.6, 0.42, 4, 0.44, 0.06, 2);
      k.box(M.iron, s * 5.6, 0, 3.2, 0.4, 0.42, 0.06);
      k.box(M.iron, s * 5.6, 0, 4.8, 0.4, 0.42, 0.06);
      k.solid(s * 5.6, 4, 0.45, 2);
    }
    const b = k.at(0, 0, 0).z;
    for (const [x, z, h] of [
      [-9, 4, 7.5],
      [9.5, 3, 6.5],
      [-13, -4, 8],
      [13, -5, 7.4],
      [-10, -13, 8.2],
      [10.5, -14, 8],
      [-18, 6, 7],
      [18, 6, 7.4],
    ]) {
      tree(x, b + z, h);
    }
  },
};
export default place;
