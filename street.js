/* The street plan. Add, remove or reorder a line and the block rebuilds itself:
   homes(n) puts n quiet brick houses in a gap, and the shorter side is topped up with them for you. */
import waterfront from './places/waterfront.js';
import cafe from './places/cafe.js';
import library from './places/library.js';
import golf from './places/golf.js';
import court from './places/court.js';
import games from './places/games.js';
import climbs from './climbs.js';
import lot from './places/lot.js';
import park from './places/park.js';
/* the garage is off too: import garage from './places/garage.js' and add it to a side. */
/* the chapel is off for now. To bring it back: import chapel from './places/chapel.js' and set end: chapel */

const homes = n => ({ homes: n });

export default {
  start: waterfront,
  left:  [cafe, library, golf, court],
  right: [games, homes(2), lot],
  end: park,
  /* people strolling the pavement; try 10 for a busy street */
  walkers: 0,
  climbs,
  /* parked cars: [side, metres down the street], -1 is left, 1 is right */
  cars: [[-1, 5], [1, 5.5], [1, 23], [-1, 25.5], [-1, 39.5], [1, 38.5], [1, 44], [-1, 59.5], [1, 68], [-1, 80]],
};
