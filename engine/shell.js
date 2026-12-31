/* A ready-made building you can walk into: walls, floor, ceiling, windows, open doors and a sign.
   Everything inside is up to the place. Interior runs from z = -0.3 to z = -d. */
import { upper } from './block.js';
export const shell = (k, { w, d = 10, h = 4.2, tone = '#26423a', brick = k.M.brick, floors = 2, name, sign = 4.4, door = 0, dw = 2.3, wall = k.M.plaster, floor = k.M.parquet, ceil = k.M.cream, sill = .6, wood = true, tall = 3.45, trim }) => {
  const { M } = k, t = k.color(tone, .5), a = -w / 2, b = w / 2, l = door - dw / 2, r = door + dw / 2;
  k.box(t, 0, tall, -.18, w, h + .45 - tall, .46); k.box(t, 0, h + .4, -.03, w + .1, .12, .8);
  for (const [x0, x1] of [[a + .35, l - .15], [r + .15, b - .35]]) if (x1 - x0 > .5) { const c = (x0 + x1) / 2, q = x1 - x0, n = Math.max(1, Math.round(q / 1.5)); k.box(t, c, 0, -.15, q, sill, .3); k.box(t, c, sill, -.06, q, .06, .48); k.glass(c, sill, -.15, q, tall - sill); for (let i = 1; i < n; i++) k.box(t, x0 + q * i / n, sill, -.15, .07, tall - sill, .11); k.box(t, c, tall - .72, -.15, q, .07, .11); k.solid(c, -.15, q + .4, .3); }
  for (const [x, q] of [[a + .18, .36], [l - .08, .2], [r + .08, .2], [b - .18, .36]]) k.box(t, x, 0, -.13, q, tall, .42);
  if (tall > 3.1) { k.box(t, door, 2.75, -.15, dw, .08, .2); k.glass(door, 2.83, -.15, dw, tall - 2.83); }
  for (const s of [-1, 1]) { const x = door + s * (dw / 2 - .05); k.box(t, x, 0, -.85, .06, .5, 1.05); k.box(t, x, 2.48, -.85, .06, .24, 1.05); for (const z of [-.36, -1.34]) k.box(t, x, 0, z, .06, 2.72, .1); k.glass(x, .5, -.85, .95, 2, { ry: Math.PI / 2 }); k.box(M.brass, x - s * .06, 1, -1.27, .03, .36, .03); k.solid(x, -.85, .1, 1.1); }
  if (name) k.panel(k.sign([{ t: name, size: .5 }], sign, .64, { bg: tone, fg: '#f1e3c4', day: .05, night: .7 }), door, tall + (h + .45 - tall - .64) / 2, .06, sign, .64);
  if (floors) upper(k, { w, y: h + .5, floors, mat: brick, trim: trim || M.stone, depth: d }); else { k.box(brick, 0, h + .5, -.2, w, .9, .4); k.box(M.stone, 0, h + 1.4, -.15, w + .1, .14, .6); k.box(M.roof, 0, h + .3, -d / 2, w, .12, d); k.roof(0, w, -.45, -d, h + .42); }
  k.room(0, -d / 2 - .1, w - .4, d - .3, h, { wood }); k.box(floor, 0, 0, -d / 2, w - .1, .02, d - .1); k.box(ceil, 0, h, -d / 2 - .1, w - .1, .1, d - .2);
  for (const s of [-1, 1]) { k.box(wall, s * (b - .08), 0, -d / 2, .16, h, d); k.solid(s * (b - .05), -d / 2, .25, d); } k.box(wall, 0, 0, -d + .05, w, h, .2); k.solid(0, -d, w, .4);
  for (const s of [-1, 1]) k.box(brick, s * (b + .01), 0, -d / 2 - .1, .06, h + .7, d - .2); k.box(brick, 0, 0, -d - .1, w, h + .7, .08);
  k.light(door, 2.7, 1.7, '#ffc98f', 10, { range: 9 });
};
