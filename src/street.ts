/* The street plan. Add, remove or reorder a line and the block rebuilds itself:
   homes(n) puts n quiet brick houses in a gap, and the shorter side is topped up with them for you. */
import type { Homes, StreetPlan } from './types';
import waterfront from './places/waterfront';
import cafe from './places/cafe';
import library from './places/library';
import golf from './places/golf';
import court from './places/court';
import games from './places/games';
import climbs from './climbs';
import lot from './places/lot';
import park from './places/park';
/* the garage is off too: import garage from './places/garage' and add it to a side. */
/* the chapel is off for now. To bring it back: import chapel from './places/chapel' and set end: chapel */

const homes = (n: number): Homes => ({ homes: n });

const plan: StreetPlan = {
  start: waterfront,
  left: [cafe, library, golf, court],
  right: [games, homes(2), lot],
  end: park,
  /* people strolling the pavement; try 10 for a busy street */
  walkers: 0,
  climbs,
  /* parked cars: [side, metres down the street], -1 is left, 1 is right */
  cars: [
    [-1, 5],
    [1, 5.5],
    [1, 23],
    [-1, 25.5],
    [-1, 39.5],
    [1, 38.5],
    [1, 44],
    [-1, 59.5],
    [1, 68],
    [-1, 80],
  ],
};
export default plan;
