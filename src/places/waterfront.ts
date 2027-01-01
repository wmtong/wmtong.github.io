import type * as T from 'three';
import type { Kit, Place } from '../types';
import { places } from '../content';
const place: Place = {
  id: 'waterfront',
  ...places.waterfront,
  width: 40,
  radius: 9,
  visit: { from: [0, 2.5], look: [0, 1.4, -30] },
  build(k: Kit) {
    const { M } = k;
    k.box(M.deck, 0, -0.4, -2, 60, 0.42, 5.4);
    k.box(M.concrete, 0, -3, -4.4, 60, 2.6, 0.4);
    for (let x = -29; x <= 29; x += 2) {
      k.box(M.iron, x, 0, -4.4, 0.07, 1.05, 0.07);
    }
    k.box(M.oak, 0, 1.05, -4.4, 60, 0.06, 0.16);
    for (const y of [0.25, 0.45, 0.65, 0.85]) {
      k.box(M.steel, 0, y, -4.4, 60, 0.015, 0.015);
    }
    k.solid(0, -4.4, 60, 0.3);
    for (const x of [-7, 7]) {
      k.box(M.oak, x, 0.42, -2.6, 2, 0.06, 0.48);
      k.box(M.oak, x, 0.62, -2.38, 2, 0.32, 0.05);
      for (const e of [-0.8, 0.8]) {
        k.box(M.iron, x + e, 0, -2.6, 0.06, 0.42, 0.44);
      }
      k.solid(x, -2.6, 2, 0.5);
    }
    const seat = k.seat(-7, 1.18, -2.55, -4, 1, -40);
    k.action(
      -7,
      -1.9,
      (c) => (c.player.seat ? 'Get up' : 'Sit and watch the water'),
      (c) => (c.player.seat ? (c.player.seat = null) : c.player.sit(seat)),
      { r: 2 },
    );
    for (const x of [-21, -10.5, 10.5, 21]) {
      k.cyl(M.iron, x, 0, -3.8, 0.06, 3.6, { n: 10 });
      k.ball(k.glow('#ffdfb0', 0.1, 4), x, 3.7, -3.8, 0.14);
      k.light(x, 3.5, -3.5, '#ffcb94', 16, { range: 11, halo: 2 });
    }
    for (let i = 0; i < 9; i++) {
      for (const s of [-1, 1]) {
        k.cyl(M.walnut, s * (10 + i * 2.3), -4, -7 - (i % 3) * 1.6, 0.17, 3.6 + (i % 3) * 0.3, { n: 10 });
      }
    }
    /* a ferry crossing the bay */
    const f = new k.T.Group();
    k.group.add(f);
    const w = k.color('#eef0ea', 0.6);
    const g = k.color('#2f5b4d', 0.6);
    const b = (m: T.Material, x: number, y: number, z: number, a: number, h: number, d: number) =>
      k.mesh(new k.T.BoxGeometry(a, h, d), m, x, y + h / 2, z, { parent: f });
    b(g, 0, -1.6, 0, 60, 3, 11);
    b(w, 0, 1.4, 0, 56, 3.4, 10.6);
    b(w, 0, 4.8, 0, 42, 2.8, 9.4);
    b(w, 0, 7.6, 0, 26, 1.6, 7);
    for (const s of [-1, 1]) {
      b(w, s * 17, 7.6, 0, 4.4, 2.6, 5);
    }
    b(g, 0, 9.2, 0, 3.4, 4, 3);
    for (const [y, l, n] of [
      [5.6, 40, 20],
      [2.6, 52, 13],
    ]) {
      for (let i = 0; i < n; i++) {
        b(
          k.glow('#ffdca6', 0, 2.2),
          ((i + 0.5) / n) * l - l / 2,
          y,
          5.32 - (y > 4 ? 0.6 : 0),
          (l / n) * 0.62,
          1.1,
          0.05,
        );
      }
    }
    k.tick((dt, t) => f.position.set(((t * 3.2 + 260) % 640) - 320, 0, -230), 1e4);
  },
};
export default place;
