/* Buildering: walls you can climb if you spot the chalk. The list of walls is in climbs.ts. */
import * as T from 'three';
import { makeKit } from './kit';
import type { Climb, Ctx, Player, Spots, Store, Triple } from '../types';
import { rnd } from './materials';
const KEY = 'climbed';
const load = (): Set<string> => {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return new Set();
  }
};
export const makeClimbs = (S: Store, list: Climb[], spots: Spots, end: number) => {
  const done = load();
  const k = makeKit(S, new T.Matrix4());
  const all = list.map((c) => ({ ...c, ...c.at(spots, end) }));
  /* keep the ones with a roof behind them */
  const ok = all.flatMap((c) => {
    const roof = S.roofs.find((r) => c.x > r.x0 && c.x < r.x1 && c.z - c.face > r.z0 && c.z - c.face < r.z1);
    return roof ? [{ ...c, h: roof.h }] : [];
  });
  ok.forEach((c) => {
    const { x, z, face: f, h } = c;
    const n = Math.round((h - 1) / 0.72);
    const chalk = k.color('#cfcabf', 1);
    const hold = k.color('#75695d', 0.95);
    const pts: Triple[] = [];
    /* small worn edges, and one old smudge of chalk low down: easy to walk past */
    for (let i = 0; i <= n; i++) {
      const y = 0.75 + (i * (h - 1.1)) / n;
      const s = i % 2 ? 1 : -1;
      const hx = x + s * (0.2 + rnd(0.12)) + Math.sin(i * 0.9) * 0.28;
      k.box(hold, hx, y, z + f * 0.012, 0.15, 0.035, 0.05);
      if (i === 1) {
        k.ball(chalk, hx, y + 0.05, z + f * 0.002, 0.03, { sy: 1.1 });
      }
      pts.push([x + Math.sin(i * 0.9) * 0.28 + s * 0.06, y + 0.85, z + f * 0.72]);
    }
    /* a chair and a lantern wait at the top */
    const rz = z - f * 2.6;
    k.model('chairWood', x + 0.9, h, rz, { ry: Math.PI });
    k.cyl(k.M.iron, x + 1.6, h, rz, 0.09, 0.02);
    k.cyl(k.glow('#ffd59a', 0.4, 3), x + 1.6, h + 0.021, rz, 0.07, 0.16);
    k.cyl(k.M.iron, x + 1.6, h + 0.182, rz, 0.09, 0.04, { top: 0.4 });
    k.light(x + 1.6, h + 0.5, rz, '#ffc98f', 8, { range: 7 });
    k.action(
      x + 0.9,
      rz,
      (c2) => (c2.player.seat ? 'Get up' : 'Sit down'),
      (c2) => {
        const P = c2.player;
        if (P.seat) {
          P.seat = null;
        } else {
          P.sit(k.seat(x + 0.9, h + 1.2, rz, 0, 30, -900));
        }
      },
      { r: 1.1, y: h },
    );
    const go = (c2: Ctx, list: Triple[], done2: (P: Player) => void) => {
      const P = c2.player;
      const run = (P.climb = {});
      const step = (i: number) => {
        if (P.climb !== run || (i && !P.seat)) {
          return;
        }
        if (i < list.length) {
          const [a, b, d] = list[i];
          P.sit(k.seat(a, b, d, a, b + 0.7, z));
          c2.sound.hit('bandpass', 620 + (i % 3) * 90, 2, 0.2, 0.08);
          setTimeout(() => step(i + 1), 430);
        } else {
          done2(P);
        }
      };
      step(0);
    };
    k.action(
      x,
      z + f * 0.8,
      (c2) => (c2.player.seat ? 'Let go' : 'Climb'),
      (c2) => {
        if (c2.player.seat) {
          c2.player.seat = c2.player.climb = null;
          return;
        }
        go(c2, pts, (P) => {
          P.land(x, h, z - f * 1.3);
          P.look(0, -f, -0.06);
          done.add(c.name);
          try {
            localStorage.setItem(KEY, JSON.stringify([...done]));
          } catch {}
          const m = ok.filter((q) => done.has(q.name)).length;
          c2.ui.say(
            m === ok.length
              ? `${c.name}. That’s all ${m} ways up. Walk around.`
              : `${c.name}. You’re on the roof. Walk around.`,
          );
        });
      },
      { r: 0.85 },
    );
    k.action(
      x,
      z - f * 0.9,
      'Climb down',
      (c2) =>
        go(c2, [...pts].reverse(), (P) => {
          P.land(x, 0, z + f * 0.8);
          P.look(0, f, 0);
        }),
      { r: 1.3, y: h },
    );
  });
};
