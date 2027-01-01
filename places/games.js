/* The Entertainment Room. The left half is video games, the right half is games you play with your hands. */
import { games as C } from '../content.js';
import { shell } from '../engine/shell.js';
import { chair, chessSet, plant, pendant } from '../engine/props.js';
import { hoops, darts } from './fun.js';
const chess = c => c.ui.play(() => import('../games/chess.js'), C.chess), cart = c => c.ui.play(() => import('../games/cartridge.js')), tv = c => c.ui.play(() => import('../games/console.js')), hand = c => c.ui.play(() => import('../games/mosslings.js'));
export default {
  id: 'games', name: C.name, line: C.line, width: 12, radius: 8, visit: { from: [0, 6.2], look: [0, 2, 0] },
  build(k) {
    const { M } = k, D = 9.5, W = 12; shell(k, { w: W, d: D, tone: '#2c3358', brick: M.brickWhite, name: C.name, sign: 5, wall: k.color('#d9cdb4', .9), door: -1 });
    /* chess: one board outside, one inside */
    const board = (x, z) => { k.cyl(M.iron, x, 0, z, .05, .72); k.cyl(M.iron, x, 0, z, .3, .03); k.box(M.walnut, x, .72, z, .95, .05, .95); chessSet(k, x, .772, z); k.solid(x, z, .85, .85); chair(k, x, z + .85, Math.PI); chair(k, x, z - .85, 0); k.action(x, z, `Play ${C.chess.name}`, chess, { r: 1.45 }); }; board(3.6, 1.35); board(1.55, -3);
    /* Will, waiting for a game */
    k.person(1.55, -3.82, { sit: true, ry: 0, shirt: '#4f9c86', pants: '#2c3646', hair: '#17120f', skin: '#e0ac84', tall: 1, look: .42, lean: .2 });
    /* hands on */
    hoops(k, 4.45, -D + .1); darts(k, 5.86, -3);
    /* cartridge wall */
    const tones = ['#b3392f', '#2f5fa8', '#d8a92f', '#3f8a55', '#6f4b8f', '#c86f3a', '#d9d4c6', '#2a2d33']; for (let r = 0; r < 5; r++) { const y = .3 + r * .5; k.box(M.oak, -5.65, y, -5.3, .3, .03, 6.4); for (let z = -8.4; z < -2.2;) { const w = k.rnd(.17, .1), q = k.rnd(); if (q < .88) { k.box(k.color(tones[k.rnd(8) | 0], .45), -5.68, y + .03, z, .2, .26, w * .86); k.box(M.cream, -5.575, y + .1, z, .004, .11, w * .56); } z += w + (q > .9 ? .2 : .01); } } k.solid(-5.65, -5.3, .4, 6.5);
    k.panel(k.sign([{ t: 'Old favorites', size: .2 }], 1.8, .32, { bg: '#2c3358', fg: '#f1e3c4', px: 400, night: .4 }), -5.8, 3.0, -5.3, 1.8, .32, { ry: Math.PI / 2 }); k.action(-4.7, -4.4, 'Look at the favorites', c => c.ui.card({ title: 'Old favorites', items: C.favorites }), { r: 1.6 });
    /* the television, with a console and two beanbags */
    const scr = k.print(k.paint(400, 300, c => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#1b2b5e'); g.addColorStop(1, '#7a3a6b'); c.fillStyle = g; c.fillRect(0, 0, 400, 300); c.fillStyle = '#ffd98a'; c.textAlign = 'center'; c.font = '700 46px Figtree,sans-serif'; c.fillText('PRESS START', 200, 166); c.fillStyle = '#9fe0d0'; for (let i = 0; i < 40; i++) c.fillRect(k.rnd(400), k.rnd(300), 3, 3); }), .8, 1.5), x = -3.4, z = -D + .65;
    k.box(M.walnut, x, 0, z, 2.5, .5, .7); k.solid(x, z, 2.5, .8); k.box(k.color('#38342f', .6), x, .5, z, 1.45, 1.15, .62); k.box(M.ink, x, .6, z + .3, 1.3, .96, .03); k.panel(scr, x, .63, z + .32, 1.2, .9); k.box(k.color('#b9b6c4', .6), x + .96, .5, z + .06, .42, .1, .34); k.box(k.color('#6a5a9a', .5), x + .96, .6, z + .1, .2, .025, .12); for (const s of [-1, 1]) { k.box(k.color('#b9b6c4', .6), x + s * .26 - .3, .5, z + .42, .2, .03, .09); k.ball(k.color(s < 0 ? '#b3563a' : '#2f5fa8', .95), x + s * .62, .24, z + 1.75, .44, { sy: .62 }); }
    k.action(x, z + 1.35, 'Turn on the TV', tv, { r: 2.2 });
    /* the handhelds, side by side on a counter */
    const cx = .35, cz = -D + .55; k.box(M.walnut, cx, 0, cz, 2.9, .95, .75); k.box(M.oak, cx, .95, cz, 3, .05, .85); k.solid(cx, cz, 3, .9); k.box(k.color('#5b5f9c', .4), cx - .75, 1.02, cz + .05, .34, .2, .045, { rx: -.6 }); k.box(k.glow('#8fb8ff', .6, 1.2), cx - .75, 1.05, cz + .075, .16, .11, .048, { rx: -.6 }); k.box(k.color('#d7d3c4', .5), cx + .75, 1.01, cz + .05, .17, .28, .05, { rx: -.6 }); k.box(k.glow('#a8c06a', .5, 1), cx + .75, 1.13, cz + .02, .11, .1, .052, { rx: -.6 });
    for (const [s, t] of [[-1, 'Game Boy'], [1, 'Mosslings']]) k.panel(k.sign([{ t, size: .13 }], .9, .22, { bg: '#f1e3c4', fg: '#2c3358', px: 600, night: .4 }), cx + s * .75, .6, cz + .38, .9, .22); plant(k, cx, 1, cz - .05, .7);
    k.action(cx - .75, cz + 1.05, 'Play the Game Boy', cart, { r: 1.5 }); k.action(cx + .75, cz + 1.05, 'Play Mosslings', hand, { r: 1.5 });
    k.box(k.color('#6a7196', 1), x, .02, -6.9, 3, .012, 2.7); k.box(k.color('#8a4a3f', 1), 1.55, .02, -3, 2.3, .012, 2.7);
    for (const [a, b] of [[-3, -3], [1.55, -2.4], [-2.2, -6.4], [1.2, -6.4]]) pendant(k, a, 2.6, b, 4.2, k.color('#c86f3a', .4)); k.light(-2.6, 2.5, -4.6, '#ffc88e', 13, { range: 9, day: .5 }); k.light(2.2, 2.5, -4.6, '#ffc88e', 12, { range: 8, day: .45 });
  },
};
