import * as T from '../vendor/three/three.module.min.js';
import { places } from '../content.js';
import { tree } from '../engine/block.js';
export default {
  id: 'chapel', ...places.chapel, width: 26, radius: 9, visit: { from: [0, 11.5], look: [0, 4.4, 0] },
  build(k) {
    const { M } = k, D = 13, W = 8.4, H = 4.4, A = 8.6, rf = k.color('#39464b', .8), wl = M.siding && k.color('#ece6d8', .85), warm = k.glow('#ffc887', .1, 1.5);
    for (const s of [-1, 1]) { k.box(M.grass, s * 15.4, 0, -4, 25.6, .05, 30); k.box(M.stone, s * 2.6, 0, 4, .16, .09, 14); }
    const sh = new T.Shape([[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, A], [-W / 2, H]].map(a => new T.Vector2(...a))), hole = f => { const p = new T.Path(); f(p); sh.holes.push(p); }; hole(p => { p.moveTo(-1, .001); p.lineTo(-1, 2.1); p.absarc(0, 2.1, 1, Math.PI, 0, true); p.lineTo(1, .001); }); hole(p => p.absarc(0, 5.5, .62, 0, 6.283));
    for (const s of [-1, 1]) hole(p => { p.moveTo(s * 2.6 - .32, 1.3); p.lineTo(s * 2.6 - .32, 3); p.absarc(s * 2.6, 3, .32, Math.PI, 0, true); p.lineTo(s * 2.6 + .32, 1.3); });
    k.mesh(new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false, curveSegments: 24 }), wl, 0, 0, -.3); k.mesh(new T.ExtrudeGeometry(new T.Shape([[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, A], [-W / 2, H]].map(a => new T.Vector2(...a))), { depth: .2, bevelEnabled: false }), wl, 0, 0, -D);
    k.mesh(new T.CircleGeometry(.6, 32), warm, 0, 5.5, -.12, { cast: false }); for (const r of [0, 1]) k.box(wl, 0, r ? 5.47 : 4.9, -.08, r ? 1.2 : .06, r ? .06 : 1.2, .05); for (const s of [-1, 1]) { k.box(warm, s * 2.6, 1.3, -.16, .6, 2, .02); k.box(wl, s * 2.6, 1.3, -.1, .05, 2, .05); k.solid(s * (W / 4 + .52), -.15, W / 2 - 1.05, .3); k.solid(s * W / 2, -D / 2, .3, D); }
    /* side walls with windows that take the sun */
    const gl = k.glow('#e9c690', .35, 1.1); for (const s of [-1, 1]) { k.box(wl, s * (W / 2 - .12), 0, -D / 2, .24, 1.2, D); k.box(wl, s * (W / 2 - .12), 3.4, -D / 2, .24, 1, D); for (let i = 0; i <= 4; i++) k.box(wl, s * (W / 2 - .12), 1.2, -.6 - i * (D - 1.2) / 4, .24, 2.2, i % 4 ? 1.6 : 1.4); for (let i = 0; i < 4; i++) k.box(gl, s * (W / 2 - .12), 1.2, -.6 - (i + .5) * (D - 1.2) / 4, .03, 2.2, 1.5); }
    const an = Math.atan2(A - H, W / 2), ln = Math.hypot(A - H, W / 2) + .5; for (const s of [-1, 1]) k.box(rf, s * (W / 4 + .13), (A + H) / 2 - .02, -D / 2, ln, .16, D + .7, { rz: -s * an });
    k.box(wl, 0, 7.6, -1.1, 1.7, 2.7, 1.7); k.box(M.ink, 0, 8.6, -.22, .7, 1.2, .04); k.box(rf, 0, 10.3, -1.1, 2, .16, 2); k.mesh(new T.ConeGeometry(1.35, 2.8, 4), rf, 0, 11.85, -1.1, { ry: Math.PI / 4 }); k.box(M.cream, 0, 13.1, -1.1, .1, 1.5, .1); k.box(M.cream, 0, 13.95, -1.1, .8, .1, .1);
    k.room(0, -D / 2 - .1, W - .5, D - .5, 7.5, { wood: true }); k.box(M.planks, 0, 0, -D / 2, W - .3, .07, D - .2); k.box(k.color('#7b3b30', 1), 0, .07, -D / 2, 1.3, .012, D - 1); k.solid(0, -D, W, .5);
    for (const s of [-1, 1]) { const c = k.color('#5b4030', .6), pz = -.85; k.box(c, s * 1.02, 0, pz, .07, 2.2, .98); k.box(c, s * 1.02, 2.2, pz, .07, .45, .7); k.solid(s * 1.05, pz, .1, 1);
      for (let i = 0; i < 6; i++) { const z = -3 - i * 1.25; k.box(M.walnut, s * 2.35, .42, z, 2.6, .05, .42); k.box(M.walnut, s * 2.35, .42, z + .22, 2.6, .5, .05); for (const e of [-1.28, 1.28]) k.box(M.walnut, s * 2.35 + e, 0, z + .04, .05, .8, .5); k.solid(s * 2.35, z + .05, 2.6, .5); } }
    for (let i = 0; i < 4; i++) k.box(M.walnut, 0, 4.5, -1.6 - i * 3.2, W - .4, .18, .16); k.box(M.oak, 0, 0, -D + 1.5, 4.4, .18, 2); k.box(M.oak, 0, .18, -D + 1.3, 1.7, .9, .6); k.box(M.cream, 0, 1.08, -D + 1.3, 1.8, .02, .66); k.solid(0, -D + 1.4, 4.4, 2.1); k.box(M.oak, 0, 2.2, -D + .34, .14, 2.7, .08); k.box(M.oak, 0, 3.95, -D + .34, 1.5, .14, .08); for (const x of [-.55, .55]) { k.cyl(M.cream, x, 1.1, -D + 1.3, .035, .22, { n: 12 }); k.ball(k.glow('#ffd08a', 3, 6), x, 1.35, -D + 1.3, .016, { sy: 2 }); }
    k.light(0, 3.4, -D + 3, '#ffcd92', 20, { range: 11, day: .5, night: 1 }); k.light(0, 3.4, -4, '#ffc88a', 15, { range: 10, day: .3, night: 1 }); k.light(0, 3.1, 1.6, '#ffce98', 11, { range: 9, halo: 0 }); k.box(M.iron, 0, 3.36, .1, .18, .26, .16); k.box(k.glow('#ffd9a6', .1, 4), 0, 3.4, .19, .1, .16, .02);
    const seat = k.seat(1.7, 1.2, -5.45, .2, 1.9, -13); k.action(0, -5.4, c => c.player.seat ? 'Get up' : 'Sit down', c => { c.player.seat ? c.player.seat = null : c.player.sit(seat); }, { r: 2.2 });
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) k.ball(M.leaf, s * (4.9 + i * .1 + k.rnd(.3)), k.rnd(.8, .25), -1 - i * 2.4 - j * .24, k.rnd(.34, .2)); k.box(M.oak, s * 5.6, .42, 4, .44, .06, 2); k.box(M.iron, s * 5.6, 0, 3.2, .4, .42, .06); k.box(M.iron, s * 5.6, 0, 4.8, .4, .42, .06); k.solid(s * 5.6, 4, .45, 2); }
    const b = k.at(0, 0, 0).z; for (const [x, z, h] of [[-9, 4, 7.5], [9.5, 3, 6.5], [-13, -4, 8], [13, -5, 7.4], [-10, -13, 8.2], [10.5, -14, 8], [-18, 6, 7], [18, 6, 7.4]]) tree(x, b + z, h);
  },
};
