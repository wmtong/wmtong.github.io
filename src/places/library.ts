import type { Item, Kit, Place } from '../types';
import { library as L } from '../content';
import { shell } from '../engine/shell';
import { table, chair, plant, pendant, books, mug } from '../engine/props';
const place: Place = {
  id: 'library',
  name: L.name,
  line: L.line,
  width: 14,
  radius: 9,
  visit: { from: [0, 6.2], look: [0, 2, 0] },
  build(k: Kit) {
    const { M } = k;
    const D = 11;
    const H = 4.9;
    const W = 14;
    shell(k, {
      w: W,
      d: D,
      h: H,
      tone: '#3a2c36',
      brick: M.brickTan,
      name: 'Library',
      sign: 3.2,
      tall: 4,
      wall: k.M.plasterSage,
      floor: M.planks,
    });
    const stack = (x: number, z: number, w: number, ry: number, top = 3.6) => {
      const c = Math.cos(ry);
      const s = Math.sin(ry);
      const at = (a: number) => [x + a * c, z - a * s];
      const n = Math.round(w / 1.1);
      for (let i = 0; i <= n; i++) {
        const [a, b] = at(-w / 2 + (w * i) / n);
        k.box(M.oak, a, 0, b, 0.05, top, 0.34, { ry });
      }
      for (let y = 0.08; y < top - 0.1; y += 0.43) {
        k.box(M.oak, x, y, z, w, 0.035, 0.34, { ry });
        for (let i = 0; i < n; i++) {
          const [a, b] = at(-w / 2 + (w * i) / n + 0.05);
          books(k, a, y + 0.035, b, (w / n) * k.rnd(0.9, 0.45), ry);
        }
      }
      k.box(M.oak, x, top, z, w + 0.1, 0.06, 0.4, { ry });
    };
    stack(-3.9, -D + 0.4, 5.6, 0);
    stack(3.9, -D + 0.4, 5.6, 0);
    stack(-6.6, -5.6, 8, Math.PI / 2);
    stack(6.6, -7, 5.4, -Math.PI / 2);
    k.solid(0, -D + 0.4, W, 0.5);
    k.solid(-6.65, -5.6, 0.45, 8.1);
    k.solid(6.65, -7, 0.45, 5.5);
    k.box(M.oak, 0, 0, -D + 0.3, 1.9, 3.66, 0.2);
    k.box(M.walnut, 0, 1.1, -D + 0.42, 1.5, 1.9, 0.05);
    k.panel(
      k.sign(
        [
          { t: 'Reading', size: 0.3, y: 0.36 },
          { t: 'lately', size: 0.3, y: 0.66 },
        ],
        1.3,
        1.6,
        { bg: '#26332f', fg: '#f1e6cc', night: 0.3 },
      ),
      0,
      1.25,
      -D + 0.46,
      1.3,
      1.6,
    );
    for (const x of [-5.95]) {
      for (const e of [0, 0.34]) {
        k.cyl(M.brass, x, 0, -3.4 - e, 0.02, 3.5, { n: 8, rz: -0.12 });
      }
    }
    for (let y = 0.4; y < 3.3; y += 0.36) {
      k.box(M.oak, -5.95 + (y - 1.7) * 0.12, y, -3.57, 0.06, 0.03, 0.34);
    }
    /* the table of recommendations: books stand up, one stand per item */
    const pick = (list: Item[], x: number, z: number, w: number, blank: string) => {
      const n = Math.max(3, Math.min(6, list.length));
      const dark = ['#7a3a2c', '#26423a', '#2d4557', '#8a6a34', '#4a3550', '#50603a'];
      k.box(M.oak, x, 0.74, z, w, 0.05, 0.9);
      for (const s of [-1, 1]) {
        for (const e of [-1, 1]) {
          k.box(M.walnut, x + s * (w / 2 - 0.1), 0, z + e * 0.36, 0.07, 0.74, 0.07);
        }
      }
      k.solid(x, z, w, 0.9);
      for (let i = 0; i < n; i++) {
        const q: Item | undefined = list[i];
        const px = x + ((i - (n - 1) / 2) * (w - 0.3)) / n;
        k.box(k.color(dark[i % 6], 0.7), px, 0.8, z + 0.1, 0.27, 0.38, 0.035, { rx: -0.24 });
        k.panel(
          k.sign(q ? k.wrap(q.title, 0.035, 0.36) : [{ t: blank, size: 0.034, y: 0.45, font: 'sans' }], 0.25, 0.36, {
            bg: dark[i % 6],
            fg: '#f1e6cc',
            px: 900,
            night: 0.3,
          }),
          px,
          0.81,
          z + 0.125,
          0.25,
          0.36,
          { rx: -0.24 },
        );
        k.box(M.brass, px, 0.785, z + 0.14, 0.2, 0.02, 0.09);
      }
    };
    pick(L.books, 0, -3.4, 2.7, 'Soon');
    k.action(
      0,
      -2.2,
      'Browse the books',
      (c) =>
        c.ui.card({
          title: 'Read lately',
          text: L.books.length ? [] : ['The stands are empty for now. My list is on its way.'],
          items: L.books,
        }),
      { r: 1.7 },
    );
    /* the to-read table */
    pick(L.upNext, -3.9, -2.9, 1.7, 'Soon');
    k.box(M.brass, -3.9, 0.79, -3.22, 0.02, 0.56, 0.02);
    k.panel(
      k.sign([{ t: 'Up next', size: 0.13 }], 0.8, 0.22, { bg: '#26332f', fg: '#f1e6cc', px: 600, night: 0.3 }),
      -3.9,
      1.32,
      -3.2,
      0.8,
      0.22,
    );
    k.action(
      -3.9,
      -1.8,
      'See what I’m reading next',
      (c) =>
        c.ui.card({
          title: 'Up next',
          text: L.upNext.length ? [L.goal] : ['Nothing on the list right now.'],
          items: L.upNext,
        }),
      { r: 1.6 },
    );
    /* listening corner */
    pick(L.podcasts, 4.4, -2.9, 1.7, 'Soon');
    k.box(M.walnut, 6.4, 0.9, -2.9, 0.5, 0.3, 0.7);
    k.box(M.oak, 6.4, 0, -2.9, 0.5, 0.9, 1.4);
    k.solid(6.4, -2.9, 0.5, 1.4);
    k.cyl(k.color('#c9b58c', 0.9), 6.13, 1.05, -3.05, 0.1, 0.02, { rz: Math.PI / 2 });
    k.cyl(M.brass, 6.13, 1.05, -2.72, 0.035, 0.03, { rz: Math.PI / 2 });
    k.panel(
      k.sign([{ t: 'Listening', size: 0.14 }], 1, 0.24, { bg: '#26332f', fg: '#f1e6cc', px: 500, night: 0.3 }),
      6.74,
      1.9,
      -2.9,
      1,
      0.24,
      { ry: -Math.PI / 2 },
    );
    k.action(
      4.4,
      -1.8,
      'Hear what I’m listening to',
      (c) =>
        c.ui.card({
          title: 'Podcasts I recommend',
          text: L.podcasts.length ? [] : ['Nothing queued up yet. My list is on its way.'],
          items: L.podcasts,
        }),
      { r: 1.6 },
    );
    /* long reading table with lamps */
    k.box(M.walnut, 0, 0.74, -6.7, 4.6, 0.06, 1.1);
    for (const x of [-2.1, 2.1]) {
      k.box(M.walnut, x, 0, -6.7, 0.1, 0.74, 0.9);
    }
    k.solid(0, -6.7, 4.6, 1.1);
    for (const x of [-1.5, 0, 1.5]) {
      chair(k, x, -5.85, Math.PI, 'chairWood');
      chair(k, x, -7.55, 0, 'chairWood');
    }
    for (const x of [-1, 1]) {
      k.cyl(M.brass, x, 0.8, -6.7, 0.08, 0.02);
      k.cyl(M.brass, x, 0.8, -6.7, 0.012, 0.32, { n: 8 });
      k.cyl(k.color('#2c6b4f', 0.25), x, 1.08, -6.7, 0.11, 0.34, { rz: Math.PI / 2, n: 20 });
      k.box(k.glow('#ffe0ac', 0.6, 3), x, 1.07, -6.7, 0.3, 0.012, 0.16);
    }
    books(k, -0.3, 0.8, -6.6, 0.3);
    mug(k, 1.55, 0.8, -6.95);
    plant(k, -5.4, 0.021, -1.1, 2);
    k.box(k.color('#6b3f3a', 1), 0, 0.02, -6.7, 6, 0.012, 3.6);
    for (const [x, z] of [
      [-3, -3],
      [3, -3.2],
      [-3, -7],
      [3, -7],
    ]) {
      pendant(k, x, 3, z, H);
    }
    k.light(0, 2.8, -3.2, '#ffc88e', 14, { range: 9, day: 0.45 });
    k.light(0, 2.4, -7, '#ffc282', 14, { range: 9, day: 0.5 });
    k.light(4.8, 2.4, -3, '#ffc88e', 8, { range: 6, day: 0.3 });
    const seat = k.seat(-1.5, 1.2, -7.4, 0.4, 1.3, 4);
    k.action(
      -1.5,
      -8.4,
      (c) => (c.player.seat ? 'Get up' : 'Sit down'),
      (c) => (c.player.seat ? (c.player.seat = null) : c.player.sit(seat)),
      { r: 1.6 },
    );
  },
};
export default place;
