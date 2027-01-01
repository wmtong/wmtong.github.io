/* The end of the street: a lawn with trees, two benches and the mountain. */
import type { Kit, Place } from '../types';
import { places } from '../content';
import { tree } from '../engine/block';
import { bench } from '../engine/props';
const place: Place = {
  id: 'park',
  ...places.park,
  width: 26,
  radius: 9,
  visit: { from: [0, 11.5], look: [0, 4.4, 0] },
  build(k: Kit) {
    const { M } = k;
    for (const s of [-1, 1]) {
      k.box(M.grass, s * 15.4, 0, -4, 25.6, 0.05, 30);
      k.box(M.stone, s * 2.6, 0, 4, 0.16, 0.09, 14);
    }
    k.box(M.grass, 0, 0, -11.2, 5.2, 0.05, 15.6);
    k.box(M.stone, 0, 0, -3.3, 5.4, 0.09, 0.16);
    const seat = k.seat(0, 1.2, -1.6, 0, 6, -60);
    k.action(
      0,
      -1.6,
      (c) => (c.player.seat ? 'Get up' : 'Sit and look at the mountain'),
      (c) => {
        c.player.seat ? (c.player.seat = null) : c.player.sit(seat);
      },
      { r: 3 },
    );
    bench(k, 0, 0.02, -1.6, Math.PI, 1.8);
    k.solid(0, -1.6, 1.9, 0.6);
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
