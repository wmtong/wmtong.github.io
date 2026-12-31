import * as T from '../vendor/three/three.module.min.js';
import { places } from '../content.js';
import { upper } from '../engine/block.js';
export default {
  id: 'garage', ...places.garage, width: 10, visit: { from: [0, 6.4], look: [.2, 1.8, -2] },
  build(k) {
    const { M } = k, D = 9.5, H = 4;
    k.box(M.brickDark, 0, 3.2, -.25, 10, 1.4, .5); k.box(M.brickDark, -4.1, 0, -.25, 1.8, 3.3, .5); k.box(M.brickDark, 4.2, 0, -.25, 1.6, 3.3, .5); k.solid(-4.1, -.25, 1.8, .5); k.solid(4.2, -.25, 1.6, .5); upper(k, { w: 10, y: 4.6, floors: 1, fh: 3.4, mat: M.brickDark, trim: M.iron, depth: D, bay: 3, lit: .5 });
    for (let i = 0; i < 6; i++) k.box(k.color(i % 2 ? '#5f7272' : '#68797a', .5, .3), 0, 2.55 + i * .13, -.22, 6.6, .12, .06); k.box(M.steel, 0, 2.5, -.22, 6.6, .06, .1); for (const s of [-1, 1]) k.box(M.iron, s * 3.28, 0, -.2, .08, 3.3, .14);
    k.panel(k.sign([{ t: 'Work in progress', size: .34, font: 'sans', weight: 700 }], 3.4, .6, { bg: '#e6dfcd', fg: '#23292b', night: .25 }), 0, 3.6, .03, 3.4, .6); k.box(M.iron, 0, 4.42, .4, .05, .05, .8); k.box(k.glow('#ffe3b8', .1, 3), 0, 4.33, .75, 1.2, .05, .14); k.light(0, 4.1, 1, '#ffd2a0', 12, { range: 8, halo: 1.5 });
    k.room(0, -D / 2 - .3, 9.7, D - .4, H); k.box(M.slab, 0, 0, -D / 2, 9.8, .015, D); k.box(M.iron, 0, H, -D / 2 - .2, 9.8, .1, D - .3); k.box(M.concrete, 0, 0, -D, 10, H, .2); k.solid(0, -D, 10, .5); for (const s of [-1, 1]) k.box(M.brickDark, s * 5.01, 0, -D / 2 - .15, .06, 4.8, D - .1); k.box(M.brickDark, 0, 0, -D - .2, 10, 4.8, .2); for (const s of [-1, 1]) { k.box(M.concrete, s * 4.92, 0, -D / 2, .16, H, D); k.solid(s * 4.92, -D / 2, .2, D); }
    k.box(M.oak, 0, .88, -D + .55, 6, .07, .75); for (const x of [-2.8, 0, 2.8]) k.box(M.iron, x, 0, -D + .55, .07, .88, .6); k.solid(0, -D + .55, 6, .8); k.box(M.oak, 0, 1.25, -D + .15, 6, 1.1, .04);
    for (let i = 0; i < 16; i++) k.box(i % 3 ? M.steel : k.color('#9a3e2c', .5), -2.7 + i * .36, 1.4 + (i % 4) * .12, -D + .2, .05, .3 + (i % 3) * .14, .03, { rz: (i % 5 - 2) * .04 }); k.box(k.color('#8f3a2a', .4, .3), -2.2, .95, -D + .5, .5, .26, .3); k.box(M.steel, 1.6, .95, -D + .5, .3, .22, .22);
    for (let i = 0; i < 3; i++) { k.box(k.color('#8f3a2a', .4, .3), -4.3, i * .32, -5, .6, .3, .9); k.box(M.steel, -3.98, i * .32 + .22, -5, .03, .02, .6); } k.solid(-4.3, -5, .7, 1); const tor = new T.TorusGeometry(.26, .1, 12, 24); for (let i = 0; i < 4; i++) k.inst(tor, M.ink, 4.2, .1 + i * .2, -2, 1, 1, 1, { rx: Math.PI / 2 }); k.solid(4.2, -2, .6, .6);
    /* the project, still covered */
    const g = new T.PlaneGeometry(4.6, 2.3, 60, 34); g.rotateX(-Math.PI / 2); const p = g.attributes.position, sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) / 2.3, b = p.getZ(i) / 1.15, e = Math.max(0, 1 - Math.abs(a) ** 8) * Math.max(0, 1 - Math.abs(b) ** 8), top = .8 - .1 * sm(.3, 1, a) + .5 * sm(-.8, -.45, a) * sm(.45, .02, a) * (1 - .22 * b * b), sk = 1 - e ** .5; p.setY(i, e ** .28 * top + (Math.sin(a * 17 + b * 5) + Math.sin(b * 21 - a * 4)) * .009 + sk * Math.sin(a * 34 + b * 28) * .04 + .03); } g.computeVertexNormals();
    k.mesh(g, k.color('#6f8088', .8, 0, { side: T.DoubleSide }), .4, 0, -4.4, { ry: 1.15 }); k.solid(.4, -4.4, 2.6, 4.2);
    for (const x of [-2, 2]) { k.box(M.iron, x, 3.62, -4.5, .12, .06, 2.4); k.box(k.glow('#f2f3ea', 1.4, 2.2), x, 3.59, -4.5, .08, .03, 2.3); } k.light(0, 3.2, -4.4, '#f0eee0', 16, { range: 10, day: .7, night: 1 });
    k.action(.2, -1.7, 'Look under the cover', c => c.ui.say('Not yet. It’ll be worth the wait.'), { r: 2.1 });
  },
};
