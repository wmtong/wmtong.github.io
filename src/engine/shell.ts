/* A ready-made building you can walk into: walls, floor, ceiling, windows, open doors and a sign.
   Everything inside is up to the place. Interior runs from z = -0.3 to z = -d. */
import type * as T from 'three';
import type { Kit } from '../types';
import { upper } from './block';
export interface ShellOptions {
  w: number;
  d?: number;
  /** ceiling height */
  h?: number;
  /** colour of the shopfront */
  tone?: string;
  brick?: T.Material;
  /** storeys above */
  floors?: number;
  /** the words on the sign, and how wide it is */
  name?: string;
  sign?: number;
  /** where the door is, and how wide */
  door?: number;
  dw?: number;
  wall?: T.Material;
  floor?: T.Material;
  ceil?: T.Material;
  /** height of the window ledge, and of the top of the glass */
  sill?: number;
  tall?: number;
  /** a wooden floor sounds different underfoot */
  wood?: boolean;
  trim?: T.Material;
}
export const shell = (
  k: Kit,
  {
    w,
    d = 10,
    h = 4.2,
    tone = '#26423a',
    brick = k.M.brick,
    floors = 2,
    name,
    sign = 4.4,
    door = 0,
    dw = 2.3,
    wall = k.M.plaster,
    floor = k.M.parquet,
    ceil = k.M.cream,
    sill = 0.6,
    wood = true,
    tall = 3.45,
    trim,
  }: ShellOptions,
) => {
  const { M } = k;
  const t = k.color(tone, 0.5);
  const a = -w / 2;
  const b = w / 2;
  const l = door - dw / 2;
  const r = door + dw / 2;
  k.box(t, 0, tall, -0.18, w, h + 0.45 - tall, 0.46);
  k.box(t, 0, h + 0.4, -0.03, w + 0.1, 0.12, 0.8);
  for (const [x0, x1] of [
    [a + 0.35, l - 0.15],
    [r + 0.15, b - 0.35],
  ]) {
    if (x1 - x0 > 0.5) {
      const c = (x0 + x1) / 2;
      const q = x1 - x0;
      const n = Math.max(1, Math.round(q / 1.5));
      k.box(t, c, 0, -0.15, q, sill, 0.3);
      k.box(t, c, sill, -0.06, q, 0.06, 0.48);
      k.glass(c, sill, -0.15, q, tall - sill);
      for (let i = 1; i < n; i++) {
        k.box(t, x0 + (q * i) / n, sill, -0.15, 0.07, tall - sill, 0.11);
      }
      k.box(t, c, tall - 0.72, -0.15, q, 0.07, 0.11);
      k.solid(c, -0.15, q + 0.4, 0.3);
    }
  }
  for (const [x, q] of [
    [a + 0.18, 0.36],
    [l - 0.08, 0.2],
    [r + 0.08, 0.2],
    [b - 0.18, 0.36],
  ]) {
    k.box(t, x, 0, -0.13, q, tall, 0.42);
  }
  if (tall > 3.1) {
    k.box(t, door, 2.75, -0.15, dw, 0.08, 0.2);
    k.glass(door, 2.83, -0.15, dw, tall - 2.83);
  }
  for (const s of [-1, 1]) {
    const x = door + s * (dw / 2 - 0.05);
    k.box(t, x, 0, -0.85, 0.06, 0.5, 1.05);
    k.box(t, x, 2.48, -0.85, 0.06, 0.24, 1.05);
    for (const z of [-0.36, -1.34]) {
      k.box(t, x, 0, z, 0.06, 2.72, 0.1);
    }
    k.glass(x, 0.5, -0.85, 0.95, 2, { ry: Math.PI / 2 });
    k.box(M.brass, x - s * 0.06, 1, -1.27, 0.03, 0.36, 0.03);
    k.solid(x, -0.85, 0.1, 1.1);
  }
  if (name) {
    k.panel(
      k.sign([{ t: name, size: 0.5 }], sign, 0.64, { bg: tone, fg: '#f1e3c4', day: 0.05, night: 0.7 }),
      door,
      tall + (h + 0.45 - tall - 0.64) / 2,
      0.06,
      sign,
      0.64,
    );
  }
  if (floors) {
    upper(k, { w, y: h + 0.5, floors, mat: brick, trim: trim || M.stone, depth: d });
  } else {
    k.box(brick, 0, h + 0.5, -0.2, w, 0.9, 0.4);
    k.box(M.stone, 0, h + 1.4, -0.15, w + 0.1, 0.14, 0.6);
    k.box(M.roof, 0, h + 0.3, -d / 2, w, 0.12, d);
    k.roof(0, w, -0.45, -d, h + 0.42);
  }
  k.room(0, -d / 2 - 0.1, w - 0.4, d - 0.3, h, { wood });
  k.box(floor, 0, 0, -d / 2, w - 0.1, 0.02, d - 0.1);
  k.box(ceil, 0, h, -d / 2 - 0.1, w - 0.1, 0.1, d - 0.2);
  for (const s of [-1, 1]) {
    k.box(wall, s * (b - 0.08), 0, -d / 2, 0.16, h, d);
    k.solid(s * (b - 0.05), -d / 2, 0.25, d);
  }
  k.box(wall, 0, 0, -d + 0.05, w, h, 0.2);
  k.solid(0, -d, w, 0.4);
  for (const s of [-1, 1]) {
    k.box(brick, s * (b + 0.01), 0, -d / 2 - 0.1, 0.06, h + 0.7, d - 0.2);
  }
  k.box(brick, 0, 0, -d - 0.1, w, h + 0.7, 0.08);
  k.light(door, 2.7, 1.7, '#ffc98f', 10, { range: 9 });
};
