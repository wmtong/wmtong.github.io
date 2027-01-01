/* Darts against Will. Flick a dart at the board; first to take their score from 101 to exactly zero wins. */
import * as T from 'three';
import { keep, wait } from '../dom';
import type { Ctx, Flick, Kit } from '../types';
import { scoreboard } from './scoreboard';

/* change these to make it easier or harder */
const START = 101;
const WILLS_SPREAD = 0.05; /* how far Will's darts stray, in metres */

const Y = 1.73;
const R = 0.3;
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
/* edges of the bullseye, outer bull, triple ring and double ring, from the middle out */
const RING = [0.04, 0.095, 0.56, 0.63, 0.93];

/** A spot on the board: metres right of and above the middle. */
type Spot = [right: number, up: number];
type Band = [radius: number, color: string];
interface Dart {
  g: T.Group;
  /** seconds into the throw, or -1 when it isn't flying */
  t: number;
  from: T.Vector3;
  to: T.Vector3;
  landed: () => void;
}

const worth = ([right, up]: Spot): [points: number, say: string] => {
  const r = Math.hypot(right, up) / R;
  if (r > 1) {
    return [0, 'Off the board'];
  }
  if (r < RING[0]) {
    return [50, 'Bullseye, 50'];
  }
  if (r < RING[1]) {
    return [25, 'Outer bull, 25'];
  }
  const v = ORDER[Math.round((Math.atan2(right, up) / Math.PI) * 10 + 20) % 20];
  if (r > RING[4]) {
    return [v * 2, `Double ${v}`];
  }
  return r > RING[2] && r < RING[3] ? [v * 3, `Triple ${v}`] : [v, String(v)];
};
const spot = (v: number, r: number): Spot => {
  const a = (ORDER.indexOf(v) * Math.PI) / 10;
  return [Math.sin(a) * r * R, Math.cos(a) * r * R];
};
/** What Will goes for with this much left. */
const plan = (left: number): Spot => {
  if (left === 50 || left === 25) {
    return [0, 0];
  }
  if (left <= 20) {
    return spot(left, 0.78);
  }
  if (left <= 40) {
    return spot(left - 20, 0.78);
  }
  return left > 60 ? spot(20, 0.595) : spot(20, 0.78);
};
const stray = () => WILLS_SPREAD * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * 6.283);

/** wall: the x of the wall the board hangs on (it faces -x). */
export const darts = (k: Kit, wall: number, z: number, name: string) => {
  const { M } = k;
  const face = k.paint(768, 768, (c, w) => {
    const m = w / 2;
    const q = m * 0.8;
    c.fillStyle = '#17181a';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 20; i++) {
      const a = ((i - 0.5) * Math.PI) / 10 - Math.PI / 2;
      const b = a + Math.PI / 10;
      const ring = i % 2 ? '#2f7a4c' : '#b8352d';
      const bed = i % 2 ? '#e9dcb8' : '#1c1c1e';
      const bands: Band[] = [
        [1, ring],
        [0.93, bed],
        [0.63, ring],
        [0.56, bed],
      ];
      for (const [r, col] of bands) {
        c.beginPath();
        c.moveTo(m, m);
        c.arc(m, m, q * r, a, b);
        c.fillStyle = col;
        c.fill();
      }
      c.fillStyle = '#f2ead6';
      c.font = `700 ${w * 0.062}px Figtree,sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const t = (a + b) / 2;
      c.fillText(String(ORDER[i]), m + Math.cos(t) * q * 1.12, m + Math.sin(t) * q * 1.12);
    }
    const middle: Band[] = [
      [0.095, '#2f7a4c'],
      [0.04, '#b8352d'],
    ];
    for (const [r, col] of middle) {
      c.beginPath();
      c.arc(m, m, q * r, 0, 7);
      c.fillStyle = col;
      c.fill();
    }
  });
  k.mesh(new T.CircleGeometry(R / 0.8, 48), k.print(face, 0.08, 0.2, { roughness: 0.95 }), wall - 0.075, Y, z, {
    ry: -Math.PI / 2,
    cast: false,
  });
  k.inst(new T.CylinderGeometry(1, 1, 1, 40), M.ink, wall - 0.04, Y, z, R / 0.8 + 0.02, 0.066, R / 0.8 + 0.02, {
    rz: Math.PI / 2,
  });
  k.box(M.walnut, wall - 0.012, Y - 0.62, z, 0.02, 1.24, 1.3);
  const X = wall - 0.08;
  const LINE = wall - 2.37;
  k.box(M.cream, LINE, 0.022, z, 0.05, 0.004, 1);
  k.light(wall - 0.9, 2.7, z, '#fff0d4', 7, { range: 4, day: 0.7, night: 1 });
  const sign = scoreboard(k, wall - 0.03, 2.5, z, 1.1, 0.34, { ry: -Math.PI / 2 });

  /* three darts each: yours are red, Will's are blue. They point along +x. */
  const makeDart = (flight: T.Material): Dart => {
    const g = new T.Group();
    k.group.add(g);
    const rod = (m: T.Material, a: number, b: number, h: number, at: number, rz: number) =>
      k.mesh(new T.CylinderGeometry(a, b, h, 10), m, at, 0, 0, { rz, parent: g, cast: false });
    rod(M.steel, 0.004, 0.002, 0.05, 0.02, -Math.PI / 2);
    rod(M.brass, 0.009, 0.009, 0.06, -0.035, Math.PI / 2);
    rod(M.ink, 0.004, 0.004, 0.07, -0.1, Math.PI / 2);
    for (const rx of [0, Math.PI / 2]) {
      k.mesh(new T.BoxGeometry(0.06, 0.085, 0.003), flight, -0.14, 0, 0, { rx, parent: g, cast: false });
    }
    g.visible = false;
    return { g, t: -1, from: new T.Vector3(), to: new T.Vector3(), landed: () => {} };
  };
  const sets = ['#c8452f', '#2f6fb0'].map((hex) => {
    const m = k.color(hex, 0.6);
    return [makeDart(m), makeDart(m), makeDart(m)];
  });

  const stance = k.seat(X - 1.55, Y - 0.02, z, X, Y - 0.1, z);
  const hand = new T.Vector3(X - 1.0, Y - 0.2, z);
  const wills = new T.Vector3(X - 1.5, Y - 0.1, z - 0.75);

  let state: 'off' | 'play' | 'done' = 'off';
  /* goes up each time a game starts or stops, so an old game knows to give up */
  let game = 0;
  let ctx: Ctx | null = null;
  let left = [START, START];
  let turn = 0;
  let thrown: ((s: Spot) => void) | null = null;
  const wins = (keep.get('darts-wins') ?? '').split(',').map(Number);
  const tally = [wins[0] || 0, wins[1] || 0];

  const show = () => {
    const both = `You ${tally[0]}, ${name} ${tally[1]}`;
    sign(
      state === 'off'
        ? [
            ['DARTS', 0.5, 0.34, 0.42],
            [tally[0] + tally[1] ? both : `${START}, first to zero`, 0.5, 0.74, 0.26, '#9fe0d0'],
          ]
        : [
            [`You ${left[0]}`, 0.27, 0.52, 0.36, turn === 0 ? '#ffcf7a' : '#8d93a0'],
            [`${name} ${left[1]}`, 0.73, 0.52, 0.36, turn === 1 ? '#ffcf7a' : '#8d93a0'],
          ],
    );
    if (state !== 'off') {
      ctx?.ui.hud({ big: `You ${left[0]}`, small: `${name} ${left[1]}`, leave });
    }
  };
  const clear = () => {
    for (const d of sets.flat()) {
      d.g.visible = false;
      d.t = -1;
    }
  };
  const leave = () => {
    const c = ctx;
    if (!c) {
      return;
    }
    game++;
    state = 'off';
    ctx = thrown = null;
    clear();
    c.player.flick = null;
    if (c.player.seat === stance) {
      c.player.seat = null;
    }
    c.ui.hud(null);
    show();
  };
  const hold = (d: Dart) => {
    d.g.visible = true;
    d.g.position.copy(hand);
    d.g.rotation.set(0, 0, 0.55);
  };
  const fly = (d: Dart, from: T.Vector3, [right, up]: Spot) =>
    new Promise<void>((landed) => {
      d.from.copy(from);
      d.to.set(X, Y + up, z + right);
      d.g.visible = true;
      d.g.rotation.set(0, 0, 0);
      d.t = 0;
      d.landed = landed;
    });
  const toss = (f: Flick) => {
    if (!thrown) {
      return;
    }
    /* where the flick points, on the wall */
    const a = k.local(f.eye.x, f.eye.z);
    const b = k.local(f.eye.x + f.dir.x, f.eye.z + f.dir.z);
    const far = (X - a.x) / Math.max(0.2, b.x - a.x);
    const inside = (v: number) => Math.max(-0.6, Math.min(0.6, v));
    const go = thrown;
    thrown = null;
    go([inside(a.z + (b.z - a.z) * far - z), inside(f.eye.y + f.dir.y * far - Y)]);
  };

  const play = async (c: Ctx) => {
    const id = ++game;
    const over = () => id !== game;
    left = [START, START];
    for (turn = 0; ; turn = 1 - turn) {
      const before = left[turn];
      clear();
      show();
      for (const d of sets[turn]) {
        let at: Spot;
        if (turn === 0) {
          hold(d);
          at = await new Promise<Spot>((r) => {
            thrown = r;
          });
        } else {
          await wait(600);
          const p = plan(left[1]);
          at = [p[0] + stray(), p[1] + stray()];
        }
        if (over()) {
          return;
        }
        c.sound.hit('highpass', 1800, 1, 0.1, 0.08);
        await fly(d, turn === 0 ? hand : wills, at);
        if (over()) {
          return;
        }
        const [points, say] = worth(at);
        c.sound.hit('lowpass', points ? 420 : 200, 3, 0.9, 0.06);
        if (points > left[turn]) {
          left[turn] = before;
          c.ui.say(`${say}. Too many, so back to ${before}.`);
          break;
        }
        left[turn] -= points;
        show();
        if (left[turn] === 0) {
          tally[turn]++;
          keep.set('darts-wins', tally.join());
          state = 'done';
          show();
          c.ui.say(turn === 0 ? `${say}. You win!` : `${say}. ${name} wins this one.`);
          return;
        }
        c.ui.say(turn === 0 ? say : `${name}: ${say}`);
      }
      show();
      await wait(1100);
      if (over()) {
        return;
      }
    }
  };

  show();
  k.action(
    LINE,
    z,
    () => ({ off: 'Play darts', play: '', done: 'Play again' })[state],
    (c) => {
      if (state === 'play') {
        return;
      }
      if (state === 'off') {
        c.player.stop();
        c.player.sit(stance);
      }
      c.ui.say(`Flick a dart at the board. Get from ${START} to exactly zero before ${name} does.`);
      ctx = c;
      c.player.flick = toss;
      state = 'play';
      play(c);
    },
    { r: 1.05 },
  );
  k.tick((dt, t, c) => {
    if (state !== 'off' && c.player.seat !== stance) {
      leave();
    }
    for (const d of sets.flat()) {
      if (d.t < 0) {
        continue;
      }
      d.t += dt;
      const u = Math.min(1, d.t / 0.26);
      d.g.position.lerpVectors(d.from, d.to, u);
      d.g.position.y += Math.sin(u * Math.PI) * 0.1;
      if (u === 1) {
        d.t = -1;
        /* they hang a little, which also makes them easier to see */
        d.g.rotation.set(0, 0.22, 0.3);
        d.landed();
      }
    }
  }, 1e4);
};
