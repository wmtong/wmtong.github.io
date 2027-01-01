/* Tong Cafe. Words come from content.ts: the coffee shoutout, the things on the shelf, the cooking list. */
import type { Item, Kit, Place } from '../types';
import * as T from 'three';
import { cafe as C } from '../content';
import { upper } from '../engine/block';
import { chair, stool, table, mug, plant, pendant, books, chessSet, TOP } from '../engine/props';

const place: Place = {
  id: 'cafe',
  name: C.name,
  line: C.line,
  width: 15,
  radius: 10,
  visit: { from: [1.2, 6.4], look: [0.2, 2.1, 0] },
  build(k: Kit) {
    const { M } = k;
    const wood = k.color('#26423a', 0.5);
    const D = 9.8;
    const H = 4.2;
    /* ---- outside ---- */
    k.box(wood, 0, 3.55, -0.2, 15, 0.95, 0.5);
    k.box(wood, 0, 4.5, -0.05, 15.1, 0.12, 0.8);
    for (const [x, w] of [
      [-7.28, 0.44],
      [-0.92, 0.32],
      [1.92, 0.32],
      [7.28, 0.44],
    ]) {
      k.box(wood, x, 0, -0.15, w, 3.6, 0.4);
      k.box(wood, x, 0, 0.02, w + 0.1, 0.3, 0.2);
    }
    for (const [a, b] of [
      [-7.06, -1.08],
      [2.08, 7.06],
    ]) {
      const w = b - a;
      const c = (a + b) / 2;
      k.box(wood, c, 0, -0.15, w, 0.62, 0.3);
      k.box(wood, c, 0.62, -0.05, w, 0.06, 0.5);
      k.glass(c, 0.68, -0.15, w, 2.87);
      k.box(wood, c, 2.78, -0.15, w, 0.07, 0.1);
      for (let i = 1; i < 4; i++) {
        k.box(wood, a + (w * i) / 4, 0.68, -0.15, 0.07, 2.87, 0.1);
      }
      k.solid(c, -0.15, w + 0.3, 0.3);
    }
    k.box(wood, 0.5, 3.0, -0.15, 2.6, 0.08, 0.2);
    k.glass(0.5, 3.08, -0.15, 2.5, 0.47);
    for (const x of [-0.7, 1.7]) {
      k.box(wood, x, 0, -0.85, 0.06, 0.7, 1.12);
      k.box(wood, x, 2.7, -0.85, 0.06, 0.28, 1.12);
      for (const z of [-0.34, -1.36]) {
        k.box(wood, x, 0, z, 0.06, 2.98, 0.12);
      }
      k.glass(x, 0.7, -0.85, 1, 2, { ry: Math.PI / 2 });
      k.box(M.brass, x + (x < 0 ? 0.06 : -0.06), 1, -1.3, 0.03, 0.4, 0.03);
      k.solid(x, -0.85, 0.1, 1.1);
    }
    for (const s of [-1, 1]) {
      k.box(M.brick, s * 7.51, 0, -D / 2 - 0.2, 0.06, 4.8, D - 0.3);
    }
    k.panel(
      k.sign([{ t: C.name, size: 0.6 }], 5.2, 0.74, { bg: '#26423a', fg: '#f0dfb8', day: 0.05, night: 0.75 }),
      0.5,
      3.66,
      0.07,
      5.2,
      0.74,
    );
    k.box(M.iron, 5.6, 3.35, 0.62, 0.05, 0.05, 1.3);
    k.cyl(wood, 5.6, 2.5, 0.95, 0.42, 0.1, { rz: Math.PI / 2, n: 32 });
    for (const s of [1, -1]) {
      k.mesh(
        new T.CircleGeometry(0.38, 40),
        k.sign([{ t: '童', size: 0.5, font: 'han', weight: 700 }], 0.76, 0.76, {
          bg: '#efe3c8',
          fg: '#8a2f22',
          night: 0.7,
        }),
        5.6 + s * 0.052,
        2.55,
        0.95,
        { ry: (s * Math.PI) / 2, cast: false },
      );
    }
    upper(k, { w: 15, y: 4.62, floors: 2, fh: 3.4, mat: M.brick, trim: M.stone, depth: D, lit: 0.55 });
    k.box(k.color('#c9b48a', 0.9), -4.1, 3.12, 0.72, 6, 0.05, 1.6, { rx: 0.3 });
    k.box(k.color('#c9b48a', 0.9), 4.6, 3.12, 0.72, 4.8, 0.05, 1.6, { rx: 0.3 });
    /* pavement tables and planters */
    for (const x of [-5.4, -2.9]) {
      table(k, x, 1.5, 0.36);
      chair(k, x - 0.62, 1.5, Math.PI / 2);
      chair(k, x + 0.62, 1.5, -Math.PI / 2);
    }
    mug(k, -5.35, TOP, 1.45);
    for (const x of [-1.25, 2.25]) {
      k.box(wood, x, 0, 0.5, 0.46, 0.5, 0.46, { solid: true });
      plant(k, x, 0.42, 0.5, 1.5);
    }
    k.box(M.walnut, 3.7, 0.02, 1.2, 0.62, 0.95, 0.04, { rx: -0.16 });
    k.panel(
      k.sign(
        [
          { t: 'Open', size: 0.2, y: 0.3 },
          { t: 'Come in,', size: 0.1, y: 0.58, font: 'sans' },
          { t: 'sit a while', size: 0.1, y: 0.72, font: 'sans' },
        ],
        0.54,
        0.84,
        { bg: '#20262a', fg: '#efe6d2', night: 0.1, px: 500 },
      ),
      3.7,
      0.08,
      1.24,
      0.54,
      0.84,
      { rx: -0.16 },
    );
    k.solid(3.7, 1.15, 0.6, 0.3);

    /* ---- shell ---- */
    k.room(0, -D / 2 - 0.1, 14.6, D - 0.3, H, { wood: true });
    k.box(M.parquet, 0, 0, -D / 2, 14.9, 0.02, D - 0.1);
    k.box(M.cream, 0, H, -D / 2 - 0.1, 14.9, 0.1, D - 0.2);
    for (let x = -6; x <= 6; x += 3) {
      k.box(M.walnut, x, H - 0.22, -D / 2 - 0.1, 0.16, 0.22, D - 0.3);
    }
    for (const s of [-1, 1]) {
      k.box(M.plaster, s * 7.42, 0, -D / 2, 0.16, H, D);
      k.box(wood, s * 7.32, 0, -D / 2, 0.05, 1.05, D - 0.3);
      k.solid(s * 7.45, -D / 2, 0.25, D);
    }
    k.box(M.plaster, 0, 0, -D + 0.05, 15, H, 0.2);
    k.solid(0, -D, 15, 0.4);

    /* ---- coffee bar ---- */
    const bz = -7.1;
    k.box(M.walnut, -3.2, 0, bz, 7.2, 1.02, 0.7);
    for (let x = -6.7; x < 0.4; x += 0.16) {
      k.box(M.oak, x, 0.1, bz + 0.37, 0.07, 0.86, 0.04);
    }
    k.box(M.stone, -3.2, 1.02, bz, 7.4, 0.06, 0.84);
    k.solid(-3.2, bz, 7.3, 0.8);
    k.box(M.tile, -3.2, 0, -D + 0.2, 7.6, 2.05, 0.12);
    k.box(M.walnut, -3.2, 0, -D + 0.5, 7.2, 0.9, 0.6);
    k.box(M.stone, -3.2, 0.9, -D + 0.5, 7.3, 0.05, 0.66);
    for (const [n, y] of [
      [0, 2.15],
      [1, 2.72],
    ]) {
      k.box(M.oak, -3.2, y, -D + 0.32, 7.2, 0.045, 0.3);
      for (let i = 0; i < 14; i++) {
        const x = -6.45 + i * 0.5;
        const t = y + 0.046;
        const q = (i * 3 + n * 2) % 5;
        if (q === 0) {
          k.model('jarA', x, t, -D + 0.32);
        } else if (q === 1) {
          for (let j = 0; j < 3; j++) {
            k.cyl(M.cream, x, t + j * 0.058, -D + 0.32, 0.045, 0.055, { top: 1.15, n: 18 });
          }
        } else if (q === 2) {
          k.model('jarB', x, t, -D + 0.32);
        } else if (q === 3) {
          plant(k, x, t, -D + 0.32, 0.55);
        } else {
          k.model('jarC', x, t, -D + 0.32);
        }
      }
    }
    /* everything on the bar is set out in a row, so nothing can overlap */
    const ey = 1.081;
    let ex = 0;
    let cup = 0;
    k.row(-6.7, 0.16, [
      [
        1.3,
        (x) => {
          for (let i = 0; i < 5; i++) {
            const a = x - 0.52 + i * 0.26;
            k.box(k.color(i % 2 ? '#24403a' : '#e2d3b2', 0.75), a, ey, bz, 0.2, 0.32, 0.12);
            k.box(M.brass, a, ey + 0.321, bz, 0.2, 0.02, 0.05);
            k.panel(
              k.sign(
                [
                  { t: 'Sidequest', size: 0.034, y: 0.4 },
                  { t: 'Espresso', size: 0.034, y: 0.68 },
                ],
                0.16,
                0.12,
                { bg: '#f3ead6', fg: '#1f2628', px: 1400, night: 0.25 },
              ),
              a,
              ey + 0.1,
              bz + 0.0615,
              0.16,
              0.12,
            );
          }
        },
      ],
      [
        0.5,
        (x) => {
          const g = k.color('#7f9e3c', 0.8);
          const b = k.color('#d8bd83', 0.8);
          const y = ey + 0.026;
          k.box(M.oak, x, ey, bz, 0.5, 0.025, 0.36);
          k.cyl(k.color('#4d5b58', 0.5), x - 0.11, y, bz, 0.055, 0.07, { top: 1.35, n: 26 });
          k.cyl(g, x - 0.11, y + 0.0705, bz, 0.068, 0.004, { n: 26 });
          k.cyl(b, x + 0.06, y, bz + 0.08, 0.022, 0.1, { top: 1.5, n: 14 });
          k.cyl(k.color('#8fae48', 0.4), x + 0.17, y, bz, 0.04, 0.09, { n: 20 });
          k.panel(
            k.sign([{ t: 'Matcha', size: 0.06 }], 0.3, 0.12, { bg: '#5f7a34', fg: '#fbf6e4', px: 900, night: 0.35 }),
            x,
            ey + 0.2,
            bz - 0.14,
            0.36,
            0.145,
          );
          for (const s of [-1, 1]) {
            k.cyl(M.brass, x + s * 0.15, ey + 0.0255, bz - 0.146, 0.006, 0.18, { n: 8 });
          }
        },
      ],
      [
        0.36,
        (x) => {
          cup = x;
          mug(k, x - 0.09, ey, bz + 0.1);
          mug(k, x + 0.09, ey, bz - 0.06);
        },
      ],
      [
        1.14,
        (x) => {
          ex = x;
          const s0 = k.color('#c9cdcb', 0.25, 0.9);
          k.box(M.ink, x, ey, bz, 0.94, 0.05, 0.5);
          k.box(s0, x, ey + 0.051, bz - 0.14, 1.02, 0.3, 0.22);
          k.box(s0, x, ey + 0.352, bz, 1.02, 0.14, 0.5);
          k.box(M.steel, x, ey + 0.051, bz + 0.11, 0.86, 0.012, 0.26);
          for (const s of [-1, 1]) {
            k.box(M.walnut, x + s * 0.5275, ey, bz, 0.033, 0.5, 0.52);
            k.cyl(M.steel, x + s * 0.22, ey + 0.29, bz + 0.12, 0.045, 0.06, { n: 20 });
            k.cyl(M.ink, x + s * 0.22, ey + 0.262, bz + 0.12, 0.04, 0.026, { n: 20 });
            k.box(M.walnut, x + s * 0.22, ey + 0.264, bz + 0.24, 0.028, 0.022, 0.17);
          }
          for (let i = 0; i < 9; i++) {
            k.cyl(M.cream, x - 0.4 + i * 0.1, ey + 0.493, bz, 0.036, 0.055, { top: 1.2, n: 14 });
          }
        },
      ],
      [
        0.5,
        (x) => {
          for (const s of [-1, 1]) {
            k.box(M.ink, x + s * 0.13, ey, bz, 0.19, 0.34, 0.24);
            k.cyl(k.color('#1e1a18', 0.18), x + s * 0.13, ey + 0.341, bz, 0.07, 0.18, { top: 1.4, n: 18 });
            k.cyl(M.ink, x + s * 0.13, ey + 0.522, bz, 0.104, 0.015, { n: 18 });
          }
        },
      ],
      [
        1.2,
        (x) => {
          for (let i = 0; i < 3; i++) {
            const a = x - 0.4 + i * 0.4;
            k.cyl(M.oak, a, ey, bz, 0.16, 0.025, { n: 28 });
            for (let j = 0; j < 4; j++) {
              k.ball(
                k.color(['#b9793a', '#c98b45', '#8a5226'][i], 0.7),
                a + Math.cos(j * 1.571 + 0.4) * 0.068,
                ey + 0.054,
                bz + Math.sin(j * 1.571 + 0.4) * 0.068,
                0.046,
                { sy: 0.62 },
              );
            }
            k.mesh(new T.SphereGeometry(0.15, 28, 14, 0, 6.3, 0, 1.57), M.glass, a, ey + 0.026, bz);
          }
        },
      ],
      [
        0.34,
        (x) => {
          k.box(M.ink, x, ey, bz + 0.04, 0.3, 0.02, 0.22);
          k.box(M.ink, x, ey + 0.021, bz - 0.09, 0.3, 0.22, 0.02, { rx: -0.3 });
        },
      ],
    ]);
    /* the shoutout */
    k.box(M.walnut, -3.4, 3.12, -D + 0.2, 3.7, 0.92, 0.06);
    k.panel(
      k.sign(
        [
          { t: 'Now pouring', size: 0.13, y: 0.24, font: 'sans', weight: 600 },
          { t: C.coffee.name, size: 0.34, y: 0.6 },
        ],
        3.56,
        0.78,
        { bg: '#1f2628', fg: '#f3e6cb', day: 0.12, night: 0.45, border: '#b48a4c' },
      ),
      -3.4,
      3.19,
      -D + 0.24,
      3.56,
      0.78,
    );
    k.action(
      -3.4,
      bz + 1.3,
      'Ask about the coffee',
      (ctx) => ctx.ui.card({ title: C.coffee.name, text: C.coffee.text, link: C.coffee.link }),
      { r: 2 },
    );
    k.action(-5.6, bz + 1.3, 'Order a matcha', (ctx) => ctx.ui.card(C.matcha), { r: 1.25 });
    /* steam from the machine */
    const st = k.paint(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,.5)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    });
    const puffs = [0, 1, 2, 3, 4].map((i) => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0.1 }));
      k.group.add(s);
      return [s, i / 5] as const;
    });
    k.tick(
      (dt, t) =>
        puffs.forEach(([s, o]) => {
          const q = (t * 0.22 + o) % 1;
          s.position.set(cup - 0.09 + Math.sin(t + o * 9) * 0.025 * q, ey + 0.1 + q * 0.42, bz + 0.1);
          s.scale.setScalar(0.06 + q * 0.2);
          s.material.opacity = 0.16 * Math.sin(q * 3.14);
        }),
      14,
    );

    /* ---- kitchen: things to cook ---- */
    const kx = 4.6;
    k.box(M.tile, kx, 0, -D + 0.2, 5.2, 3, 0.12);
    k.box(M.steel, kx, 0, -D + 0.62, 1.5, 0.88, 0.8);
    k.box(M.ink, kx, 0.88, -D + 0.62, 1.48, 0.03, 0.78);
    for (const x of [-0.37, 0.37]) {
      k.cyl(M.iron, kx + x, 0.91, -D + 0.62, 0.2, 0.025, { top: 0.8 });
    }
    for (let i = -2; i < 3; i++) {
      k.cyl(M.brass, kx + i * 0.24, 0.78, -D + 1.03, 0.028, 0.03, { rx: Math.PI / 2, n: 14 });
    }
    for (const x of [-1.72, 1.72]) {
      k.box(wood, kx + x, 0, -D + 0.55, 1.85, 0.87, 0.68);
      k.box(M.oak, kx + x, 0.87, -D + 0.55, 1.87, 0.05, 0.74);
      for (const e of [-0.45, 0.45]) {
        k.box(k.color('#2f5147', 0.5), kx + x + e, 0.08, -D + 0.9, 0.84, 0.72, 0.02);
        k.box(M.brass, kx + x + e, 0.62, -D + 0.92, 0.16, 0.015, 0.02);
      }
    }
    k.solid(kx, -D + 0.6, 5.4, 0.8);
    k.model('pan', kx - 0.37, 0.936, -D + 0.66, { ry: -0.5 });
    k.model('pot', kx + 0.37, 0.936, -D + 0.62);
    k.box(M.steel, kx, 2.5, -D + 0.55, 1.6, 0.22, 0.7);
    k.box(M.steel, kx, 2.72, -D + 0.45, 0.7, 1.4, 0.45);
    k.box(k.glow('#ffe2b4', 0.8, 2), kx, 2.48, -D + 0.6, 0.9, 0.02, 0.2);
    const ct = 0.921;
    k.row(kx - 2.5, 0.14, [
      [0.16, (x) => k.model('jarA', x, ct, -D + 0.5)],
      [0.16, (x) => k.model('jarB', x, ct, -D + 0.5)],
      [0.18, (x) => k.model('jarC', x, ct, -D + 0.5)],
      [0.28, (x) => k.model('bowl', x, ct, -D + 0.55)],
    ]);
    k.row(kx + 0.95, 0.16, [
      [
        0.55,
        (x) => {
          k.model('board', x, ct, -D + 0.55);
          k.ball(k.color('#4f7a38', 0.6), x - 0.1, ct + 0.1, -D + 0.55, 0.048);
          k.ball(k.color('#b5402c', 0.5), x + 0.08, ct + 0.1, -D + 0.52, 0.046);
        },
      ],
      [0.45, (x) => k.model('rack', x, ct, -D + 0.52)],
    ]);
    /* cards on a rail, one per dish */
    const dishes = C.cooking.slice(0, 6);
    const cards: Partial<Item>[] = dishes.length ? dishes : [{}, {}, {}, {}];
    const rx0 = kx - 1.72;
    k.panel(
      k.sign([{ t: 'Cooking lately', size: 0.2 }], 1.6, 0.32, {
        bg: '#1f2628',
        fg: '#f3e6cb',
        day: 0.1,
        night: 0.35,
        px: 400,
      }),
      rx0,
      2.28,
      -D + 0.28,
      1.6,
      0.32,
    );
    k.box(M.steel, rx0, 2.12, -D + 0.3, 1.75, 0.02, 0.02);
    cards.forEach((d, i) => {
      const n = Math.max(4, cards.length);
      const row = i % 3;
      const x = rx0 + (i - (cards.length - 1) / 2) * (1.7 / n);
      k.panel(
        k.sign(d.title ? k.wrap(d.title, 0.056, 0.46, { chars: 10 }) : [], 0.34, 0.46, {
          bg: '#f3ead6',
          fg: '#2a2420',
          px: 700,
          night: 0.3,
        }),
        x,
        1.62 - (i % 2) * 0.03,
        -D + 0.31 + i * 0.002,
        1.5 / n,
        0.47,
        { rz: [0.03, -0.04, 0.02][row] },
      );
    });
    k.action(
      3.6,
      -D + 1.9,
      'See what’s cooking',
      (ctx) =>
        ctx.ui.card({
          title: 'Food I’ve been into',
          text: C.cooking.length ? [] : ['The recipe cards are still blank. They’re on their way.'],
          items: C.cooking,
        }),
      { r: 2.1 },
    );

    /* ---- the shelf of interests, right wall ---- */
    const sx = 7.12;
    const sz = -5.2;
    for (const z of [-1.5, 0, 1.5]) {
      k.box(M.walnut, sx, 0, sz + z, 0.36, 2.5, 0.05);
    }
    for (const y of [0.08, 0.62, 1.16, 1.7, 2.46]) {
      k.box(M.walnut, sx, y, sz, 0.36, 0.04, 3.05);
    }
    k.solid(sx, sz, 0.4, 3.1);
    for (const [y, z, w] of [
      [0.12, -0.1, 1.3],
      [0.66, 1.4, 1.25],
      [1.74, -0.15, 0.85],
      [0.12, 1.4, 0.8],
    ]) {
      books(k, sx - 0.02, y, sz + z, w, Math.PI / 2);
    }
    chessSet(k, sx - 0.02, 1.205, sz + 0.72, 0.36);
    k.box(M.walnut, sx - 0.02, 1.2, sz + 0.72, 0.32, 0.004, 0.32);
    k.mesh(new T.TorusGeometry(0.13, 0.011, 8, 32), k.color('#26546b', 0.35), sx + 0.02, 0.92, sz - 0.5, {
      ry: Math.PI / 2,
    }).scale.y = 1.22;
    k.cyl(k.color('#1d1f20', 0.8), sx + 0.02, 0.66, sz - 0.5, 0.014, 0.12, { n: 8 });
    for (let i = -3; i < 4; i++) {
      k.box(M.cream, sx + 0.02, 0.78, sz - 0.5 + i * 0.033, 0.002, 0.28, 0.002);
      k.box(M.cream, sx + 0.02, 0.92 + i * 0.04, sz - 0.5, 0.002, 0.002, 0.24);
    }
    for (const z of [-0.85, -0.95, -1.05]) {
      k.ball(k.color('#c6d34a', 0.9), sx - 0.05, 0.695, sz + z, 0.034);
    }
    k.box(M.oak, sx, 1.74, sz + 1.05, 0.03, 0.46, 0.04);
    k.box(M.oak, sx, 2.02, sz + 1.05, 0.03, 0.04, 0.24);
    k.cyl(M.cream, sx - 0.02, 1.2, sz - 0.6, 0.07, 0.06, { top: 1.7, n: 24 });
    for (const e of [0, 0.03]) {
      k.cyl(M.walnut, sx - 0.02, 1.13, sz - 0.6 + e, 0.005, 0.28, { rz: 1.42, n: 6 });
    }
    plant(k, sx, 2.5, sz - 1.1, 1.1);
    plant(k, sx, 1.2, sz - 1.15, 0.7);
    k.action(5.9, sz, 'Browse the shelf', (ctx) => ctx.ui.card({ title: 'On the shelf lately', items: C.interests }), {
      r: 1.8,
    });

    /* ---- seats ---- */
    k.box(M.oak, -4.07, 0.98, -0.62, 5.9, 0.06, 0.46);
    for (const x of [-6.8, -4.07, -1.3]) {
      k.box(M.iron, x, 0, -0.62, 0.05, 0.98, 0.05);
    }
    for (let x = -6.3; x < -1.5; x += 0.95) {
      stool(k, x, -1.15);
    }
    k.solid(-4.07, -0.62, 5.9, 0.45);
    mug(k, -3.3, 1.04, -0.62);
    books(k, -5.2, 1.04, -0.6, 0.22);
    for (const [x, z] of [
      [-5.2, -3.6],
      [-2.4, -4.2],
      [0.6, -4.4],
    ]) {
      table(k, x, z);
      chair(k, x - 0.62, z, Math.PI / 2);
      chair(k, x + 0.62, z, -Math.PI / 2);
    }
    mug(k, -2.3, TOP, -4.1);
    mug(k, 0.5, TOP, -4.45);
    const rug = k.color('#7d3a30', 1);
    const F = 0.021;
    k.box(rug, 4.6, F, -2.0, 3.6, 0.01, 2.4);
    k.box(k.color('#d9c39a', 1), 4.6, F, -2.0, 3.3, 0.014, 2.1);
    k.box(rug, 4.6, F, -2.0, 3.1, 0.018, 1.9);
    const R = F + 0.019;
    for (const [x, ry] of [
      [3.6, 0.35],
      [5.6, -0.35],
    ]) {
      k.model('armchair', x, R, -2.55, { ry });
      k.solid(x, -2.55, 0.75, 0.75);
    }
    k.model('coffeeTable', 4.6, R, -1.6, { sx: 0.5, sy: 0.95, sz: 0.5 });
    k.solid(4.6, -1.6, 0.5, 0.5);
    mug(k, 4.52, R + 0.466, -1.56);
    books(k, 4.68, R + 0.467, -1.66, 0.1);
    k.cyl(M.iron, 6.7, F, -1.1, 0.16, 0.03);
    k.cyl(M.iron, 6.7, F + 0.03, -1.1, 0.014, 1.5, { n: 8 });
    k.cyl(k.glow('#ffd9a6', 0.35, 1.5), 6.7, 1.5, -1.1, 0.2, 0.26, { top: 0.7, n: 24 });
    plant(k, 6.8, F, -3.2, 1.9);
    const seat = k.seat(3.75, 1.08, -2.35, 4.2, 1.25, 6);
    k.action(
      3.9,
      -3.2,
      (ctx) => (ctx.player.seat ? 'Get up' : 'Sit by the window'),
      (ctx) => {
        if (ctx.player.seat) {
          ctx.player.seat = null;
        } else {
          ctx.player.sit(seat);
          ctx.ui.say('Stay as long as you like. Walk to get up.');
        }
      },
      { r: 2 },
    );
    for (const x of [-5.6, -3.4, -1.2]) {
      pendant(k, x, 2.35, bz, H - 0.2);
    }
    for (const [x, z] of [
      [-5.2, -3.6],
      [-2.4, -4.2],
      [0.6, -4.4],
      [4.6, -4.6],
    ]) {
      pendant(k, x, 2.5, z, H - 0.2);
    }
    for (const x of [-6.5, -1.5]) {
      plant(k, x, 3.2, -0.75, 1.1);
    }
    k.light(-3.4, 2.4, bz + 0.6, '#ffc487', 13, { range: 8, day: 0.55, night: 1 });
    k.light(-1.8, 2.5, -3.4, '#ffc081', 12, { range: 9, day: 0.4, night: 1 });
    k.light(4.8, 2.1, -2.3, '#ffbe80', 9, { range: 7, day: 0.3, night: 1 });
    k.light(4.6, 2.2, -D + 1.5, '#ffd6a0', 10, { range: 7, day: 0.6, night: 1 });
    /* warm spill onto the pavement and a string of bulbs */
    k.light(-1, 2.7, 1.9, '#ffbd7a', 13, { range: 10, day: 0, night: 1, halo: 0 });
    for (let i = 0; i <= 22; i++) {
      const q = i / 22;
      const x = -7.2 + q * 14.4;
      const y = 4.5 - Math.sin(((q * 3) % 1) * Math.PI) * 0.32;
      k.ball(k.glow('#ffcf8e', 0.25, 4), x, y, 1.15, 0.035);
      k.cyl(M.ink, x, y + 0.03, 1.15, 0.012, 0.05, { n: 6 });
    }
  },
};
export default place;
