import type { Kit, Place } from '../types';
import * as T from 'three';
import { places } from '../content';
import { upper } from '../engine/block';
const place: Place = {
  id: 'garage',
  ...places.garage,
  width: 10,
  visit: { from: [0, 6.4], look: [0.2, 1.8, -2] },
  build(k: Kit) {
    const { M } = k;
    const D = 9.5;
    const H = 4;
    k.box(M.brickDark, 0, 3.2, -0.25, 10, 1.4, 0.5);
    k.box(M.brickDark, -4.1, 0, -0.25, 1.8, 3.3, 0.5);
    k.box(M.brickDark, 4.2, 0, -0.25, 1.6, 3.3, 0.5);
    k.solid(-4.1, -0.25, 1.8, 0.5);
    k.solid(4.2, -0.25, 1.6, 0.5);
    upper(k, { w: 10, y: 4.6, floors: 1, fh: 3.4, mat: M.brickDark, trim: M.iron, depth: D, bay: 3, lit: 0.5 });
    for (let i = 0; i < 6; i++) {
      k.box(k.color(i % 2 ? '#5f7272' : '#68797a', 0.5, 0.3), 0, 2.55 + i * 0.13, -0.22, 6.6, 0.12, 0.06);
    }
    k.box(M.steel, 0, 2.5, -0.22, 6.6, 0.06, 0.1);
    for (const s of [-1, 1]) {
      k.box(M.iron, s * 3.28, 0, -0.2, 0.08, 3.3, 0.14);
    }
    k.panel(
      k.sign([{ t: 'Work in progress', size: 0.34, font: 'sans', weight: 700 }], 3.4, 0.6, {
        bg: '#e6dfcd',
        fg: '#23292b',
        night: 0.25,
      }),
      0,
      3.6,
      0.03,
      3.4,
      0.6,
    );
    k.box(M.iron, 0, 4.42, 0.4, 0.05, 0.05, 0.8);
    k.box(k.glow('#ffe3b8', 0.1, 3), 0, 4.33, 0.75, 1.2, 0.05, 0.14);
    k.light(0, 4.1, 1, '#ffd2a0', 12, { range: 8, halo: 1.5 });
    k.room(0, -D / 2 - 0.3, 9.7, D - 0.4, H);
    k.box(M.slab, 0, 0, -D / 2, 9.8, 0.015, D);
    k.box(M.iron, 0, H, -D / 2 - 0.2, 9.8, 0.1, D - 0.3);
    k.box(M.concrete, 0, 0, -D, 10, H, 0.2);
    k.solid(0, -D, 10, 0.5);
    for (const s of [-1, 1]) {
      k.box(M.brickDark, s * 5.01, 0, -D / 2 - 0.15, 0.06, 4.8, D - 0.1);
    }
    k.box(M.brickDark, 0, 0, -D - 0.2, 10, 4.8, 0.2);
    for (const s of [-1, 1]) {
      k.box(M.concrete, s * 4.92, 0, -D / 2, 0.16, H, D);
      k.solid(s * 4.92, -D / 2, 0.2, D);
    }
    k.box(M.oak, 0, 0.88, -D + 0.55, 6, 0.07, 0.75);
    for (const x of [-2.8, 0, 2.8]) {
      k.box(M.iron, x, 0, -D + 0.55, 0.07, 0.88, 0.6);
    }
    k.solid(0, -D + 0.55, 6, 0.8);
    k.box(M.oak, 0, 1.25, -D + 0.15, 6, 1.1, 0.04);
    for (let i = 0; i < 16; i++) {
      k.box(
        i % 3 ? M.steel : k.color('#9a3e2c', 0.5),
        -2.7 + i * 0.36,
        1.4 + (i % 4) * 0.12,
        -D + 0.2,
        0.05,
        0.3 + (i % 3) * 0.14,
        0.03,
        { rz: ((i % 5) - 2) * 0.04 },
      );
    }
    k.box(k.color('#8f3a2a', 0.4, 0.3), -2.2, 0.95, -D + 0.5, 0.5, 0.26, 0.3);
    k.box(M.steel, 1.6, 0.95, -D + 0.5, 0.3, 0.22, 0.22);
    for (let i = 0; i < 3; i++) {
      k.box(k.color('#8f3a2a', 0.4, 0.3), -4.3, i * 0.32, -5, 0.6, 0.3, 0.9);
      k.box(M.steel, -3.98, i * 0.32 + 0.22, -5, 0.03, 0.02, 0.6);
    }
    k.solid(-4.3, -5, 0.7, 1);
    const tor = new T.TorusGeometry(0.26, 0.1, 12, 24);
    for (let i = 0; i < 4; i++) {
      k.inst(tor, M.ink, 4.2, 0.1 + i * 0.2, -2, 1, 1, 1, { rx: Math.PI / 2 });
    }
    k.solid(4.2, -2, 0.6, 0.6);
    /* the project, still covered */
    const g = new T.PlaneGeometry(4.6, 2.3, 60, 34);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const sm = (a: number, b: number, v: number) => {
      v = Math.min(1, Math.max(0, (v - a) / (b - a)));
      return v * v * (3 - 2 * v);
    };
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / 2.3;
      const b = p.getZ(i) / 1.15;
      const e = Math.max(0, 1 - Math.abs(a) ** 8) * Math.max(0, 1 - Math.abs(b) ** 8);
      const top = 0.8 - 0.1 * sm(0.3, 1, a) + 0.5 * sm(-0.8, -0.45, a) * sm(0.45, 0.02, a) * (1 - 0.22 * b * b);
      const sk = 1 - e ** 0.5;
      p.setY(
        i,
        e ** 0.28 * top +
          (Math.sin(a * 17 + b * 5) + Math.sin(b * 21 - a * 4)) * 0.009 +
          sk * Math.sin(a * 34 + b * 28) * 0.04 +
          0.03,
      );
    }
    g.computeVertexNormals();
    k.mesh(g, k.color('#6f8088', 0.8, 0, { side: T.DoubleSide }), 0.4, 0, -4.4, { ry: 1.15 });
    k.solid(0.4, -4.4, 2.6, 4.2);
    for (const x of [-2, 2]) {
      k.box(M.iron, x, 3.62, -4.5, 0.12, 0.06, 2.4);
      k.box(k.glow('#f2f3ea', 1.4, 2.2), x, 3.59, -4.5, 0.08, 0.03, 2.3);
    }
    k.light(0, 3.2, -4.4, '#f0eee0', 16, { range: 10, day: 0.7, night: 1 });
    k.action(0.2, -1.7, 'Look under the cover', (c) => c.ui.say('Not yet. It’ll be worth the wait.'), { r: 2.1 });
  },
};
export default place;
