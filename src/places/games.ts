/* The Entertainment Room. The left half is video games, the right half is games you play with your hands. */
import * as T from 'three';
import type { Ctx, Kit, Place } from '../types';
import { games as C } from '../content';
import { shell } from '../engine/shell';
import { chair, chessSet, couch, plant, pendant } from '../engine/props';
import { darts } from './darts';
import { hoops } from './hoops';
const chess = (c: Ctx) => c.ui.play(() => import('../games/chess'), C.chess);
const words = (c: Ctx) => c.ui.play(() => import('../games/words'));
const cart = (c: Ctx) => c.ui.play(() => import('../games/cartridge'));
const tv = (c: Ctx) => c.ui.play(() => import('../games/console'));
const place: Place = {
  id: 'games',
  name: C.name,
  line: C.line,
  width: 12,
  radius: 8,
  visit: { from: [0, 6.2], look: [0, 2, 0] },
  build(k: Kit) {
    const { M } = k;
    const D = 9.5;
    const W = 12;
    shell(k, {
      w: W,
      d: D,
      tone: '#2c3358',
      brick: M.brickWhite,
      name: C.name,
      sign: 5,
      wall: k.color('#d9cdb4', 0.9),
      door: -1,
    });
    /* chess: one board outside, one inside */
    const board = (x: number, z: number) => {
      k.cyl(M.iron, x, 0, z, 0.05, 0.72);
      k.cyl(M.iron, x, 0, z, 0.3, 0.03);
      k.box(M.walnut, x, 0.72, z, 0.95, 0.05, 0.95);
      chessSet(k, x, 0.772, z);
      k.solid(x, z, 0.85, 0.85);
      chair(k, x, z + 0.85, Math.PI);
      chair(k, x, z - 0.85, 0);
      k.action(x, z, `Play ${C.chess.name}`, chess, { r: 1.45 });
    };
    board(3.6, 1.35);
    board(1.55, -3);
    /* Will, waiting for a game */
    k.person(1.55, -3.82, {
      sit: true,
      ry: 0,
      shirt: '#4f9c86',
      pants: '#2c3646',
      hair: '#17120f',
      skin: '#e0ac84',
      tall: 1,
      look: 0.42,
      lean: 0.2,
    });
    /* hands on */
    hoops(k, 4.45, -D + 0.1);
    darts(k, 5.86, -3, C.chess.name);
    /* word hunt, on a round table */
    const wx = 1.4;
    const wz = -5.85;
    k.cyl(M.iron, wx, 0, wz, 0.05, 0.72);
    k.cyl(M.iron, wx, 0, wz, 0.3, 0.03);
    k.cyl(M.walnut, wx, 0.72, wz, 0.52, 0.05, { n: 36 });
    k.box(k.color('#5f8f5a', 0.8), wx, 0.77, wz, 0.5, 0.03, 0.5);
    [...'WILLSWAYWORDHUNT'].forEach((t, i) => {
      const tx = wx + ((i % 4) - 1.5) * 0.115;
      const tz = wz + ((i >> 2) - 1.5) * 0.115;
      k.box(k.color('#e8cf9f', 0.7), tx, 0.8, tz, 0.1, 0.022, 0.1);
      k.mesh(
        new T.PlaneGeometry(0.09, 0.09),
        k.sign([{ t, size: 0.07, font: 'sans', weight: 700, y: 0.54 }], 0.09, 0.09, {
          bg: '#e8cf9f',
          fg: '#33230f',
          px: 700,
          night: 0.2,
        }),
        tx,
        0.8235,
        tz,
        { rx: -Math.PI / 2, cast: false },
      );
    });
    k.solid(wx, wz, 0.85, 0.85);
    chair(k, wx, wz + 0.88, Math.PI);
    chair(k, wx, wz - 0.88, 0);
    k.action(wx, wz, 'Play word hunt', words, { r: 1.4 });
    /* couches: one pair around the TV, one pair by the window */
    const sit = (x: number, z: number, ry: number, n: number, hex: string, pillow: string) => {
      couch(k, x, z, ry, n, hex, pillow);
      const a = Math.sin(ry);
      const b = Math.cos(ry);
      const seat = k.seat(x + a * 0.1, 1.16, z + b * 0.1, x + a * 3, 1.05, z + b * 3);
      k.action(
        x + a * 0.75,
        z + b * 0.75,
        (c) => (c.player.seat ? 'Get up' : 'Sit down'),
        (c) => (c.player.seat ? (c.player.seat = null) : c.player.sit(seat)),
        { r: 0.95 },
      );
    };
    sit(-3.4, -5.3, Math.PI, 3, '#3f5f86', '#d9a441');
    sit(-5.38, -7.15, Math.PI / 2, 2, '#3f5f86', '#c8452f');
    sit(-5.38, -2.55, Math.PI / 2, 3, '#a8583a', '#ecdcb9');
    sit(-2.75, -2.55, -Math.PI / 2, 2, '#a8583a', '#2c3358');
    k.box(k.color('#c9b48c', 1), -4.05, 0.02, -2.55, 2.6, 0.012, 2.5);
    k.box(M.oak, -4.05, 0.36, -2.55, 0.55, 0.05, 1.05);
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        k.box(M.walnut, -4.05 + a * 0.22, 0, -2.55 + b * 0.46, 0.05, 0.36, 0.05);
      }
    }
    k.solid(-4.05, -2.55, 0.55, 1.05);
    plant(k, -4.05, 0.41, -2.3, 0.55);
    /* three prints where the shelf was */
    [
      ['#e7d3a8', '#c8452f', '#2c3358'],
      ['#2c3358', '#ecdcb9', '#d9a441'],
      ['#dfe3d3', '#3f6b62', '#c86f3a'],
    ].forEach(([bg, one, two], i) => {
      const art = k.paint(300, 400, (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 300, 400);
        c.fillStyle = one;
        c.beginPath();
        c.arc(150, 150 + i * 30, 88, 0, 7);
        c.fill();
        c.fillStyle = two;
        c.beginPath();
        c.moveTo(0, 400);
        c.lineTo(0, 300 - i * 20);
        c.quadraticCurveTo(110, 190 + i * 30, 300, 310 - i * 30);
        c.lineTo(300, 400);
        c.fill();
      });
      const pz = -4.1 - i * 1.15;
      k.box(M.walnut, -5.86, 1.35, pz, 0.04, 1.2, 0.92);
      k.panel(k.print(art, 0.05, 0.25), -5.835, 1.39, pz, 0.84, 1.12, { ry: Math.PI / 2 });
    });
    /* the television, with a console and two beanbags */
    const scr = k.print(
      k.paint(400, 300, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 300);
        g.addColorStop(0, '#1b2b5e');
        g.addColorStop(1, '#7a3a6b');
        c.fillStyle = g;
        c.fillRect(0, 0, 400, 300);
        c.fillStyle = '#ffd98a';
        c.textAlign = 'center';
        c.font = '700 46px Figtree,sans-serif';
        c.fillText('PRESS START', 200, 166);
        c.fillStyle = '#9fe0d0';
        for (let i = 0; i < 40; i++) {
          c.fillRect(k.rnd(400), k.rnd(300), 3, 3);
        }
      }),
      0.8,
      1.5,
    );
    const x = -3.4;
    const z = -D + 0.65;
    k.box(M.walnut, x, 0, z, 2.5, 0.5, 0.7);
    k.solid(x, z, 2.5, 0.8);
    k.box(k.color('#38342f', 0.6), x, 0.5, z, 1.45, 1.15, 0.62);
    k.box(M.ink, x, 0.6, z + 0.3, 1.3, 0.96, 0.03);
    k.panel(scr, x, 0.63, z + 0.32, 1.2, 0.9);
    k.box(k.color('#b9b6c4', 0.6), x + 0.96, 0.5, z + 0.06, 0.42, 0.1, 0.34);
    k.box(k.color('#6a5a9a', 0.5), x + 0.96, 0.6, z + 0.1, 0.2, 0.025, 0.12);
    for (const s of [-1, 1]) {
      k.box(k.color('#b9b6c4', 0.6), x + s * 0.26 - 0.3, 0.5, z + 0.42, 0.2, 0.03, 0.09);
      k.ball(k.color(s < 0 ? '#b3563a' : '#2f5fa8', 0.95), x + s * 0.62, 0.24, z + 1.75, 0.44, { sy: 0.62 });
    }
    k.action(x, z + 1.35, 'Turn on the TV', tv, { r: 2.2 });
    /* the Game Boy, on its own counter */
    const cx = 0.35;
    const cz = -D + 0.55;
    k.box(M.walnut, cx, 0, cz, 1.9, 0.95, 0.75);
    k.box(M.oak, cx, 0.95, cz, 2, 0.05, 0.85);
    k.solid(cx, cz, 2, 0.9);
    k.box(k.color('#5b5f9c', 0.4), cx, 1.02, cz + 0.1, 0.42, 0.25, 0.05, { rx: -0.6 });
    k.box(k.glow('#8fb8ff', 0.6, 1.2), cx, 1.055, cz + 0.13, 0.2, 0.14, 0.053, { rx: -0.6 });
    k.panel(
      k.sign([{ t: 'Game Boy & DS', size: 0.15 }], 1.4, 0.25, { bg: '#f1e3c4', fg: '#2c3358', px: 600, night: 0.4 }),
      cx,
      0.56,
      cz + 0.38,
      1.4,
      0.25,
    );
    plant(k, cx + 0.7, 1, cz - 0.05, 0.7);
    k.action(cx, cz + 1.05, 'Play the Game Boy or DS', cart, { r: 1.7 });
    k.box(k.color('#6a7196', 1), x, 0.02, -6.9, 3, 0.012, 2.7);
    k.box(k.color('#8a4a3f', 1), 1.55, 0.02, -3, 2.3, 0.012, 2.7);
    for (const [a, b] of [
      [-3, -3],
      [1.55, -2.4],
      [-2.2, -6.4],
      [1.2, -6.4],
    ]) {
      pendant(k, a, 2.6, b, 4.2);
    }
    k.light(-2.6, 2.5, -4.6, '#ffc88e', 13, { range: 9, day: 0.5 });
    k.light(2.2, 2.5, -4.6, '#ffc88e', 12, { range: 8, day: 0.45 });
  },
};
export default place;
