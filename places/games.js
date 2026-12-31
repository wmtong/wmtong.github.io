/* The game store. Two playable games open over the world; see the games folder. */
import * as T from '../vendor/three/three.module.min.js';
import { games as C } from '../content.js';
import { shell } from '../engine/shell.js';
import { chair, chessSet, plant, pendant, stool } from '../engine/props.js';
const chess = c => c.ui.play(() => import('../games/chess.js'), C.chess), cart = c => c.ui.play(() => import('../games/cartridge.js')), hand = c => c.ui.play(() => import('../games/mosslings.js'));
export default {
  id: 'games', name: C.name, line: C.line, width: 12, radius: 8, visit: { from: [0, 6.2], look: [0, 2, 0] },
  build(k) {
    const { M } = k, D = 9.5, W = 12; shell(k, { w: W, d: D, tone: '#2c3358', brick: M.brickWhite, name: C.name, sign: 3.6, wall: k.color('#d9cdb4', .9), door: -1 });
    /* chess: one board outside, one inside */
    const board = (x, z) => { k.cyl(M.iron, x, 0, z, .05, .72); k.cyl(M.iron, x, 0, z, .3, .03); k.box(M.walnut, x, .72, z, .95, .05, .95); chessSet(k, x, .772, z); k.solid(x, z, .85, .85); chair(k, x, z + .85, Math.PI); chair(k, x, z - .85, 0); k.action(x, z, `Play ${C.chess.name}, about ${C.chess.elo}`, chess, { r: 1.8 }); }; board(3.6, 1.35); board(3.2, -3);
    /* Will, waiting for a game */
    k.person(3.2, -3.82, { sit: true, ry: 0, shirt: '#4f9c86', pants: '#2c3646', hair: '#17120f', skin: '#e0ac84', tall: 1, look: .42, lean: .2 });
    /* cartridge wall */
    const tones = ['#b3392f', '#2f5fa8', '#d8a92f', '#3f8a55', '#6f4b8f', '#c86f3a', '#d9d4c6', '#2a2d33']; for (let r = 0; r < 5; r++) { const y = .3 + r * .5; k.box(M.oak, -5.65, y, -5.3, .3, .03, 6.4); for (let z = -8.4; z < -2.2;) { const w = k.rnd(.17, .1), q = k.rnd(); if (q < .88) { k.box(k.color(tones[k.rnd(8) | 0], .45), -5.68, y + .03, z, .2, .26, w * .86); k.box(M.cream, -5.575, y + .1, z, .004, .11, w * .56); } z += w + (q > .9 ? .2 : .01); } } k.solid(-5.65, -5.3, .4, 6.5);
    k.panel(k.sign([{ t: 'Old favorites', size: .2 }], 1.8, .32, { bg: '#2c3358', fg: '#f1e3c4', px: 400, night: .4 }), -5.8, 3.0, -5.3, 1.8, .32, { ry: Math.PI / 2 }); k.action(-4.6, -5.3, 'Look at the favorites', c => c.ui.card({ title: 'Old favorites', items: C.favorites }), { r: 1.9 });
    /* arcade cabinets along the back */
    const scr = i => k.print(k.paint(256, 200, c => { c.fillStyle = ['#10243a', '#26143a', '#123024'][i]; c.fillRect(0, 0, 256, 200); for (let j = 0; j < 26; j++) { c.fillStyle = ['#ffd36b', '#7fe0d0', '#ff8a6b', '#f3efe0'][j % 4]; c.fillRect((k.rnd(30) | 0) * 8, (k.rnd(22) | 0) * 8, 8 * (1 + (j % 3)), 8); } }), .7, 1.5);
    [-3.6, -2.5, -1.4].forEach((x, i) => { const c = k.color(['#23486b', '#7a2f35', '#2f5a46'][i], .45), z = -D + .75; k.box(c, x, 0, z, .82, .95, .85); k.box(c, x, .95, z - .15, .82, .9, .55); k.box(M.ink, x, 1.02, z + .11, .7, .62, .04, { rx: -.2 }); k.panel(scr(i), x, 1.06, z + .15, .6, .5, { rx: -.2 }); k.box(M.ink, x, .93, z + .3, .8, .06, .3, { rx: .18 }); k.cyl(M.steel, x - .2, .98, z + .3, .012, .1, { n: 8 }); k.ball(k.color('#c9382f', .3), x - .2, 1.1, z + .3, .032); for (let j = 0; j < 3; j++) k.cyl(k.color(tones[j + 1], .3), x + .05 + j * .1, .975, z + .3, .028, .02, { n: 14 }); k.box(k.glow(['#ffcf6b', '#ff8a5a', '#8fe3c4'][i], .5, 1.6), x, 1.72, z + .13, .76, .18, .03); k.solid(x, z, .85, 1); stool(k, x, z + 1); });
    /* television corner with the handheld */
    k.box(M.walnut, 2, 0, -D + .6, 2.6, .5, .6); k.box(k.color('#38342f', .6), 2, .5, -D + .6, 1, .82, .6); k.panel(scr(1), 2, .6, -D + .91, .78, .6); k.solid(2, -D + .6, 2.6, .7); for (const [x, c] of [[1.3, '#b3563a'], [2.7, '#2f5fa8']]) k.ball(k.color(c, .95), x, .24, -D + 2.2, .42, { sy: .62 });
    k.box(M.oak, 4.9, 0, -D + 1.1, 1, .95, .8); k.solid(4.9, -D + 1.1, 1, .8); k.box(k.color('#d7d3c4', .5), 4.9, .98, -D + 1.15, .16, .27, .05, { rx: -.6 }); k.box(k.glow('#a8c06a', .5, 1), 4.9, 1.1, -D + 1.15, .1, .09, .052, { rx: -.6 }); k.panel(k.sign([{ t: 'Try me', size: .1 }], .5, .18, { bg: '#f1e3c4', fg: '#2c3358', px: 700, night: .4 }), 4.9, .6, -D + 1.52, .5, .18); k.action(4.6, -D + 2.4, 'Play the handheld', hand, { r: 1.8 });
    k.panel(k.sign([{ t: 'Bring your own cartridge', size: .1, font: 'sans', weight: 700 }], 1.5, .22, { bg: '#f1e3c4', fg: '#2c3358', px: 600, night: .4 }), 2, 1.42, -D + .2, 1.5, .22); k.action(2, -D + 1.9, 'Put in a cartridge', cart, { r: 1.35 });
    /* counter */
    k.box(M.walnut, .9, 0, -5.6, 2.2, 1, .7); k.box(M.oak, .9, 1, -5.6, 2.3, .05, .8); k.solid(.9, -5.6, 2.3, .8); for (let i = 0; i < 7; i++) k.box(k.color(tones[i], .5), .1 + i * .13, 1.05, -5.6, .1, .15, .1); plant(k, 1.75, 1.05, -5.6, .8); k.box(k.color('#6a7196', 1), 3.2, .02, -3, 2.6, .012, 2.8);
    for (const [x, z] of [[-3, -3], [3.2, -3], [-2.5, -6.8], [2.4, -6.8]]) pendant(k, x, 2.55, z, 4.2, k.color('#c86f3a', .4)); k.light(-2.6, 2.5, -4.6, '#ffc88e', 13, { range: 9, day: .5 }); k.light(3, 2.4, -4.2, '#ffc88e', 12, { range: 8, day: .45 });
  },
};
