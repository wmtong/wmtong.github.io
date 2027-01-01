import type { Climb } from './types';

/* Hidden walls to climb. Each needs a spot at the foot of a wall: x across the street, z along it,
   and face: which way the wall looks along the street (1 toward the water, -1 toward the mountain).
   Add a line to add a wall; the climb and the rooftop are worked out from the building behind it. */
const climbs: Climb[] = [
  { name: 'Harbor corner', at: () => ({ x: -15.4, z: -3, face: 1 }) },
  { name: 'Library alley', at: (s) => ({ x: -15.8, z: s.library.c.z - 7, face: -1 }) },
  { name: 'Back lot', at: (s) => ({ x: 15.5, z: s.lot.c.z + 9.5, face: -1 }) },
  { name: 'Far side of the lot', at: (s) => ({ x: 13, z: s.lot.c.z - 9.5, face: 1 }) },
  { name: 'Last house', at: (_s, end) => ({ x: 13.5, z: end, face: -1 }) },
];
export default climbs;
