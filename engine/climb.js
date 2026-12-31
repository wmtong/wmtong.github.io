/* Buildering: walls you can climb if you spot the chalk. The list of walls is in climbs.js. */
import * as T from '../vendor/three/three.module.min.js';
import { makeKit } from './kit.js';
import { rnd } from './materials.js';
const KEY = 'climbed', load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { return new Set(); } };
export const makeClimbs = (S, list, spots, end) => {
  const done = load(), k = makeKit(S, new T.Matrix4()), all = list.map(c => ({ ...c, ...c.at({ ...spots, end }) })), ok = all.map(c => ({ ...c, h: S.roofs.find(r => c.x > r.x0 && c.x < r.x1 && c.z - c.face > r.z0 && c.z - c.face < r.z1)?.h })).filter(c => c.h);
  ok.forEach(c => {
    const { x, z, face: f, h } = c, n = Math.round((h - 1) / .72), chalk = k.color('#f2f0ea', 1), hold = k.color('#8c8378', .95), pts = [];
    for (let i = 0; i <= n; i++) { const y = .75 + i * (h - 1.1) / n, s = i % 2 ? 1 : -1, hx = x + s * (.2 + rnd(.12)) + Math.sin(i * .9) * .28; k.box(hold, hx, y, z + f * .035, .2, .05, .07); k.box(chalk, hx, y + .05, z + f * .04, .13, .004, .05); if (i < 3) k.ball(chalk, hx + rnd(.05, -.05), y + .1, z + f * .004, .045, { sy: 1.2 }); pts.push([x + Math.sin(i * .9) * .28 + s * .06, y + .85, z + f * .72]); }
    /* a chair and a lantern wait on the roof */
    const rz = z - f * 2.6; k.model('chairWood', x + .9, h, rz, { ry: Math.PI }); k.cyl(k.M.iron, x - .8, h, rz, .09, .02); k.cyl(k.glow('#ffd59a', .4, 3), x - .8, h + .021, rz, .07, .16); k.cyl(k.M.iron, x - .8, h + .182, rz, .09, .04, { top: .4 }); k.light(x - .8, h + .5, rz, '#ffc98f', 8, { range: 7 });
    k.action(x, z + f * .8, c2 => c2.player.seat ? 'Climb down' : 'Climb the wall', c2 => {
      const P = c2.player; if (P.seat) { P.seat = null; P.climb = null; return; } const run = P.climb = {};
      const step = i => { if (P.climb !== run || (i && !P.seat)) return; if (i < pts.length) { const [a, b, d] = pts[i]; P.sit(k.seat(a, b, d, a, b + .7, z)); c2.sound.hit('bandpass', 620 + (i % 3) * 90, 2, .2, .08); setTimeout(() => step(i + 1), 430); }
        else { P.sit(k.seat(x, h + 1.62, rz, c.look?.[0] ?? 0, c.look?.[1] ?? 30, c.look?.[2] ?? -900)); done.add(c.name); try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { } const m = ok.filter(q => done.has(q.name)).length; c2.ui.say(m === ok.length ? `${c.name}. That’s all ${m} walls on the street.` : `${c.name}. You’ve found ${m} of ${ok.length} walls.`); } }; step(0);
    }, { r: 1.5 });
  });
};
