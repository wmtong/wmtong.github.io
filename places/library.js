import { library as L } from '../content.js';
import { shell } from '../engine/shell.js';
import { table, chair, plant, pendant, books, mug } from '../engine/props.js';
export default {
  id: 'library', name: L.name, line: L.line, width: 14, radius: 9, visit: { from: [0, 6.2], look: [0, 2, 0] },
  build(k) {
    const { M } = k, D = 11, H = 4.9, W = 14; shell(k, { w: W, d: D, h: H, tone: '#3a2c36', brick: M.brickTan, name: 'Library', sign: 3.2, tall: 4, wall: k.M.plasterSage, floor: M.planks });
    const stack = (x, z, w, ry, top = 3.6) => { const c = Math.cos(ry), s = Math.sin(ry), at = a => [x + a * c, z - a * s], n = Math.round(w / 1.1); for (let i = 0; i <= n; i++) { const [a, b] = at(-w / 2 + w * i / n); k.box(M.oak, a, 0, b, .05, top, .34, { ry }); } for (let y = .08; y < top - .1; y += .43) { k.box(M.oak, x, y, z, w, .035, .34, { ry }); for (let i = 0; i < n; i++) { const [a, b] = at(-w / 2 + w * i / n + .05); books(k, a, y + .035, b, w / n * k.rnd(.9, .45), ry); } } k.box(M.oak, x, top, z, w + .1, .06, .4, { ry }); };
    stack(-3.9, -D + .4, 5.6, 0); stack(3.9, -D + .4, 5.6, 0); stack(-6.6, -5.6, 8, Math.PI / 2); stack(6.6, -7, 5.4, -Math.PI / 2); k.solid(0, -D + .4, W, .5); k.solid(-6.65, -5.6, .45, 8.1); k.solid(6.65, -7, .45, 5.5);
    k.box(M.oak, 0, 0, -D + .3, 1.9, 3.66, .2); k.box(M.walnut, 0, 1.1, -D + .42, 1.5, 1.9, .05); k.panel(k.sign([{ t: 'Reading', size: .3, y: .36 }, { t: 'lately', size: .3, y: .66 }], 1.3, 1.6, { bg: '#26332f', fg: '#f1e6cc', night: .3 }), 0, 1.25, -D + .46, 1.3, 1.6);
    for (const x of [-5.95]) for (const e of [0, .34]) k.cyl(M.brass, x, 0, -3.4 - e, .02, 3.5, { n: 8, rz: -.12 }); for (let y = .4; y < 3.3; y += .36) k.box(M.oak, -5.95 + (y - 1.7) * .12, y, -3.57, .06, .03, .34);
    /* the table of recommendations: books stand up, one stand per item */
    const pick = (list, x, z, w, blank) => { const n = Math.max(3, Math.min(6, list.length)), dark = ['#7a3a2c', '#26423a', '#2d4557', '#8a6a34', '#4a3550', '#50603a']; k.box(M.oak, x, .74, z, w, .05, .9); for (const s of [-1, 1]) for (const e of [-1, 1]) k.box(M.walnut, x + s * (w / 2 - .1), 0, z + e * .36, .07, .74, .07); k.solid(x, z, w, .9); for (let i = 0; i < n; i++) { const q = list[i], px = x + (i - (n - 1) / 2) * (w - .3) / n; k.box(k.color(dark[i % 6], .7), px, .8, z + .1, .27, .38, .035, { rx: -.24 }); k.panel(k.sign(q ? k.wrap(q.title, .035, .36) : [{ t: blank, size: .034, y: .45, font: 'sans' }], .25, .36, { bg: dark[i % 6], fg: '#f1e6cc', px: 900, night: .3 }), px, .81, z + .125, .25, .36, { rx: -.24 }); k.box(M.brass, px, .785, z + .14, .2, .02, .09); } };
    pick(L.books, 0, -3.4, 2.7, 'Soon'); k.action(0, -2.2, 'Browse the books', c => c.ui.card({ title: 'Read lately', text: L.books.length ? [] : ['The stands are empty for now. My list is on its way.'], items: L.books }), { r: 1.7 });
    /* the to-read table */
    pick(L.upNext, -3.9, -2.9, 1.7, 'Soon'); k.box(M.brass, -3.9, .79, -3.22, .02, .56, .02); k.panel(k.sign([{ t: 'Up next', size: .13 }], .8, .22, { bg: '#26332f', fg: '#f1e6cc', px: 600, night: .3 }), -3.9, 1.32, -3.2, .8, .22);
    k.action(-3.9, -1.8, 'See what I’m reading next', c => c.ui.card({ title: 'Up next', text: L.upNext.length ? [L.goal] : ['Nothing on the list right now.'], items: L.upNext }), { r: 1.6 });
    /* listening corner */
    pick(L.podcasts, 4.4, -2.9, 1.7, 'Soon'); k.box(M.walnut, 6.4, .9, -2.9, .5, .3, .7); k.box(M.oak, 6.4, 0, -2.9, .5, .9, 1.4); k.solid(6.4, -2.9, .5, 1.4); k.cyl(k.color('#c9b58c', .9), 6.13, 1.05, -3.05, .1, .02, { rz: Math.PI / 2 }); k.cyl(M.brass, 6.13, 1.05, -2.72, .035, .03, { rz: Math.PI / 2 }); k.panel(k.sign([{ t: 'Listening', size: .14 }], 1, .24, { bg: '#26332f', fg: '#f1e6cc', px: 500, night: .3 }), 6.74, 1.9, -2.9, 1, .24, { ry: -Math.PI / 2 });
    k.action(4.4, -1.8, 'Hear what I’m listening to', c => c.ui.card({ title: 'Podcasts I recommend', text: L.podcasts.length ? [] : ['Nothing queued up yet. My list is on its way.'], items: L.podcasts }), { r: 1.6 });
    /* long reading table with lamps */
    k.box(M.walnut, 0, .74, -6.7, 4.6, .06, 1.1); for (const x of [-2.1, 2.1]) k.box(M.walnut, x, 0, -6.7, .1, .74, .9); k.solid(0, -6.7, 4.6, 1.1); for (const x of [-1.5, 0, 1.5]) { chair(k, x, -5.85, Math.PI, 'chairWood'); chair(k, x, -7.55, 0, 'chairWood'); } for (const x of [-1, 1]) { k.cyl(M.brass, x, .8, -6.7, .08, .02); k.cyl(M.brass, x, .8, -6.7, .012, .32, { n: 8 }); k.cyl(k.color('#2c6b4f', .25), x, 1.08, -6.7, .11, .34, { rz: Math.PI / 2, n: 20 }); k.box(k.glow('#ffe0ac', .6, 3), x, 1.07, -6.7, .3, .012, .16); } books(k, -.3, .8, -6.6, .3); mug(k, 1.55, .8, -6.95);
    plant(k, -5.4, .021, -1.1, 2); k.box(k.color('#6b3f3a', 1), 0, .02, -6.7, 6, .012, 3.6); for (const [x, z] of [[-3, -3], [3, -3.2], [-3, -7], [3, -7]]) pendant(k, x, 3, z, H, M.brass);
    k.light(0, 2.8, -3.2, '#ffc88e', 14, { range: 9, day: .45 }); k.light(0, 2.4, -7, '#ffc282', 14, { range: 9, day: .5 }); k.light(4.8, 2.4, -3, '#ffc88e', 8, { range: 6, day: .3 });
    const seat = k.seat(-1.5, 1.2, -7.4, .4, 1.3, 4); k.action(-1.5, -8.4, c => c.player.seat ? 'Get up' : 'Sit down', c => c.player.seat ? c.player.seat = null : c.player.sit(seat), { r: 1.6 });
  },
};
