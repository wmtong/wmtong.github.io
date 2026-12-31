/* Buildering: walls you can climb if you spot the chalk. The list of walls is in climbs.js. */
import * as T from '../vendor/three/three.module.min.js';
import { makeKit } from './kit.js';
import { rnd } from './materials.js';
const KEY = 'climbed', load = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { return new Set(); } };
export const makeClimbs = (S, list, spots, end) => {
  const done = load(), k = makeKit(S, new T.Matrix4()), all = list.map(c => ({ ...c, ...c.at({ ...spots, end }) })), ok = all.map(c => ({ ...c, h: S.roofs.find(r => c.x > r.x0 && c.x < r.x1 && c.z - c.face > r.z0 && c.z - c.face < r.z1)?.h })).filter(c => c.h);
  ok.forEach(c => {
    const { x, z, face: f, h } = c, n = Math.round((h - 1) / .72), chalk = k.color('#cfcabf', 1), hold = k.color('#75695d', .95), pts = [];
    /* small worn edges, and one old smudge of chalk low down: easy to walk past */
    for (let i = 0; i <= n; i++) { const y = .75 + i * (h - 1.1) / n, s = i % 2 ? 1 : -1, hx = x + s * (.2 + rnd(.12)) + Math.sin(i * .9) * .28; k.box(hold, hx, y, z + f * .012, .15, .035, .05); if (i === 1) k.ball(chalk, hx, y + .05, z + f * .002, .03, { sy: 1.1 }); pts.push([x + Math.sin(i * .9) * .28 + s * .06, y + .85, z + f * .72]); }
    /* a chair and a lantern wait at the top */
    const rz = z - f * 2.6; k.model('chairWood', x + .9, h, rz, { ry: Math.PI }); k.cyl(k.M.iron, x + 1.6, h, rz, .09, .02); k.cyl(k.glow('#ffd59a', .4, 3), x + 1.6, h + .021, rz, .07, .16); k.cyl(k.M.iron, x + 1.6, h + .182, rz, .09, .04, { top: .4 }); k.light(x + 1.6, h + .5, rz, '#ffc98f', 8, { range: 7 });
    k.action(x + .9, rz, c2 => c2.player.seat ? 'Get up' : 'Sit down', c2 => { const P = c2.player; P.seat ? P.seat = null : P.sit(k.seat(x + .9, h + 1.2, rz, 0, 30, -900)); }, { r: 1.1, y: h });
    const go = (c2, list, done2) => { const P = c2.player, run = P.climb = {}, step = i => { if (P.climb !== run || (i && !P.seat)) return; if (i < list.length) { const [a, b, d] = list[i]; P.sit(k.seat(a, b, d, a, b + .7, z)); c2.sound.hit('bandpass', 620 + (i % 3) * 90, 2, .2, .08); setTimeout(() => step(i + 1), 430); } else done2(P); }; step(0); };
    k.action(x, z + f * .8, c2 => c2.player.seat ? 'Let go' : 'Climb', c2 => { if (c2.player.seat) { c2.player.seat = c2.player.climb = null; return; }
      go(c2, pts, P => { P.land(x, h, z - f * 1.3); P.look(0, -f, -.06); done.add(c.name); try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { } const m = ok.filter(q => done.has(q.name)).length; c2.ui.say(m === ok.length ? `${c.name}. That’s all ${m} ways up. Walk around.` : `${c.name}. You’re on the roof. Walk around.`); });
    }, { r: .85 });
    k.action(x, z - f * .9, 'Climb down', c2 => go(c2, [...pts].reverse(), P => { P.land(x, 0, z + f * .8); P.look(0, f, 0); }), { r: 1.3, y: h });
  });
};
