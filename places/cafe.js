/* Tong Cafe. Words come from content.js: the coffee shoutout, the things on the shelf, the cooking list. */
import * as T from '../vendor/three/three.module.min.js';
import { cafe as C } from '../content.js';
import { upper } from '../engine/block.js';
import { chair, stool, table, mug, plant, pendant, books, chessSet, TOP } from '../engine/props.js';

export default {
  id: 'cafe', name: C.name, line: C.line, width: 15, radius: 10,
  visit: { from: [1.2, 6.4], look: [.2, 2.1, 0] },
  build(k) {
    const { M } = k, wood = k.color('#26423a', .5), D = 9.8, H = 4.2;
    /* ---- outside ---- */
    k.box(wood, 0, 3.55, -.2, 15, .95, .5); k.box(wood, 0, 4.5, -.05, 15.1, .12, .8);
    for (const [x, w] of [[-7.28, .44], [-.92, .32], [1.92, .32], [7.28, .44]]) { k.box(wood, x, 0, -.15, w, 3.6, .4); k.box(wood, x, 0, .02, w + .1, .3, .2); }
    for (const [a, b] of [[-7.06, -1.08], [2.08, 7.06]]) { const w = b - a, c = (a + b) / 2; k.box(wood, c, 0, -.15, w, .62, .3); k.box(wood, c, .62, -.05, w, .06, .5); k.glass(c, .68, -.15, w, 2.87); k.box(wood, c, 2.78, -.15, w, .07, .1); for (let i = 1; i < 4; i++) k.box(wood, a + w * i / 4, .68, -.15, .07, 2.87, .1); k.solid(c, -.15, w + .3, .3); }
    k.box(wood, .5, 3.0, -.15, 2.6, .08, .2); k.glass(.5, 3.08, -.15, 2.5, .47);
    for (const x of [-.7, 1.7]) { k.box(wood, x, 0, -.85, .06, .7, 1.12); k.box(wood, x, 2.7, -.85, .06, .28, 1.12); for (const z of [-.34, -1.36]) k.box(wood, x, 0, z, .06, 2.98, .12); k.glass(x, .7, -.85, 1, 2, { ry: Math.PI / 2 }); k.box(M.brass, x + (x < 0 ? .06 : -.06), 1, -1.3, .03, .4, .03); k.solid(x, -.85, .1, 1.1); }
    for (const s of [-1, 1]) k.box(M.brick, s * 7.51, 0, -D / 2 - .2, .06, 4.8, D - .3);
    k.panel(k.sign([{ t: C.name, size: .6 }], 5.2, .74, { bg: '#26423a', fg: '#f0dfb8', day: .05, night: .75 }), .5, 3.66, .07, 5.2, .74);
    k.box(M.iron, 5.6, 3.35, .62, .05, .05, 1.3); k.cyl(wood, 5.6, 2.5, .95, .42, .1, { rz: Math.PI / 2, n: 32 });
    for (const s of [1, -1]) k.mesh(new T.CircleGeometry(.38, 40), k.sign([{ t: '童', size: .5, font: 'han', weight: 700 }], .76, .76, { bg: '#efe3c8', fg: '#8a2f22', night: .7 }), 5.6 + s * .052, 2.55, .95, { ry: s * Math.PI / 2, cast: false });
    upper(k, { w: 15, y: 4.62, floors: 2, fh: 3.4, mat: M.brick, trim: M.stone, depth: D, lit: .55 });
    k.box(k.color('#c9b48a', .9), -4.1, 3.12, .72, 6, .05, 1.6, { rx: .3 }); k.box(k.color('#c9b48a', .9), 4.6, 3.12, .72, 4.8, .05, 1.6, { rx: .3 });
    /* pavement tables and planters */
    for (const x of [-5.4, -2.9]) { table(k, x, 1.5, .36); chair(k, x - .62, 1.5, Math.PI / 2); chair(k, x + .62, 1.5, -Math.PI / 2); } mug(k, -5.35, TOP, 1.45);
    for (const x of [-1.25, 2.25]) { k.box(wood, x, 0, .5, .46, .5, .46, { solid: true }); plant(k, x, .42, .5, 1.5); }
    k.box(M.walnut, 3.7, .02, 1.2, .62, .95, .04, { rx: -.16 }); k.panel(k.sign([{ t: 'Open', size: .2, y: .3 }, { t: 'Come in,', size: .1, y: .58, font: 'sans' }, { t: 'sit a while', size: .1, y: .72, font: 'sans' }], .54, .84, { bg: '#20262a', fg: '#efe6d2', night: .1, px: 500 }), 3.7, .08, 1.24, .54, .84, { rx: -.16 }); k.solid(3.7, 1.15, .6, .3);

    /* ---- shell ---- */
    k.room(0, -D / 2 - .1, 14.6, D - .3, H, { wood: true });
    k.box(M.parquet, 0, 0, -D / 2, 14.9, .02, D - .1); k.box(M.cream, 0, H, -D / 2 - .1, 14.9, .1, D - .2);
    for (let x = -6; x <= 6; x += 3) k.box(M.walnut, x, H - .22, -D / 2 - .1, .16, .22, D - .3);
    for (const s of [-1, 1]) { k.box(M.plaster, s * 7.42, 0, -D / 2, .16, H, D); k.box(wood, s * 7.32, 0, -D / 2, .05, 1.05, D - .3); k.solid(s * 7.45, -D / 2, .25, D); }
    k.box(M.plaster, 0, 0, -D + .05, 15, H, .2); k.solid(0, -D, 15, .4);

    /* ---- coffee bar ---- */
    const bz = -7.1; k.box(M.walnut, -3.2, 0, bz, 7.2, 1.02, .7); for (let x = -6.7; x < .4; x += .16) k.box(M.oak, x, .1, bz + .37, .07, .86, .04); k.box(M.stone, -3.2, 1.02, bz, 7.4, .06, .84); k.solid(-3.2, bz, 7.3, .8);
    k.box(M.tile, -3.2, 0, -D + .2, 7.6, 2.05, .12); k.box(M.walnut, -3.2, 0, -D + .5, 7.2, .9, .6); k.box(M.stone, -3.2, .9, -D + .5, 7.3, .05, .66);
for (const [n, y] of [[0, 2.15], [1, 2.72]]) { k.box(M.oak, -3.2, y, -D + .32, 7.2, .045, .3); for (let i = 0; i < 14; i++) { const x = -6.45 + i * .5, t = y + .046, q = (i * 3 + n * 2) % 5; if (q === 0) k.model('jarA', x, t, -D + .32); else if (q === 1) for (let j = 0; j < 3; j++) k.cyl(M.cream, x, t + j * .058, -D + .32, .045, .055, { top: 1.15, n: 18 }); else if (q === 2) k.model('jarB', x, t, -D + .32); else if (q === 3) plant(k, x, t, -D + .32, .55); else k.model('jarC', x, t, -D + .32); } }
    /* everything on the bar is set out in a row, so nothing can overlap */
    const ey = 1.081; let ex = 0, cup = 0;
    k.row(-6.7, .16, [
      [1.3, x => { for (let i = 0; i < 5; i++) { const a = x - .52 + i * .26; k.box(k.color(i % 2 ? '#24403a' : '#e2d3b2', .75), a, ey, bz, .2, .32, .12); k.box(M.brass, a, ey + .321, bz, .2, .02, .05); k.panel(k.sign([{ t: 'Sidequest', size: .034, y: .4 }, { t: 'Espresso', size: .034, y: .68 }], .16, .12, { bg: '#f3ead6', fg: '#1f2628', px: 1400, night: .25 }), a, ey + .1, bz + .0615, .16, .12); } }],
      [.5, x => { const g = k.color('#7f9e3c', .8), b = k.color('#d8bd83', .8), y = ey + .026; k.box(M.oak, x, ey, bz, .5, .025, .36); k.cyl(k.color('#4d5b58', .5), x - .11, y, bz, .055, .07, { top: 1.35, n: 26 }); k.cyl(g, x - .11, y + .0705, bz, .068, .004, { n: 26 }); k.cyl(b, x + .06, y, bz + .08, .022, .1, { top: 1.5, n: 14 }); k.cyl(k.color('#8fae48', .4), x + .17, y, bz, .04, .09, { n: 20 }); k.panel(k.sign([{ t: 'Matcha', size: .06 }], .3, .12, { bg: '#5f7a34', fg: '#fbf6e4', px: 900, night: .35 }), x, ey + .2, bz - .14, .36, .145); for (const s of [-1, 1]) k.cyl(M.brass, x + s * .15, ey + .0255, bz - .146, .006, .18, { n: 8 }); }],
      [.36, x => { cup = x; mug(k, x - .09, ey, bz + .1); mug(k, x + .09, ey, bz - .06); }],
      [1.14, x => { ex = x; const s0 = k.color('#c9cdcb', .25, .9); k.box(M.ink, x, ey, bz, .94, .05, .5); k.box(s0, x, ey + .051, bz - .14, 1.02, .3, .22); k.box(s0, x, ey + .352, bz, 1.02, .14, .5); k.box(M.steel, x, ey + .051, bz + .11, .86, .012, .26); for (const s of [-1, 1]) { k.box(M.walnut, x + s * .5275, ey, bz, .033, .5, .52); k.cyl(M.steel, x + s * .22, ey + .29, bz + .12, .045, .06, { n: 20 }); k.cyl(M.ink, x + s * .22, ey + .262, bz + .12, .04, .026, { n: 20 }); k.box(M.walnut, x + s * .22, ey + .264, bz + .24, .028, .022, .17); } for (let i = 0; i < 9; i++) k.cyl(M.cream, x - .4 + i * .1, ey + .493, bz, .036, .055, { top: 1.2, n: 14 }); }],
      [.5, x => { for (const s of [-1, 1]) { k.box(M.ink, x + s * .13, ey, bz, .19, .34, .24); k.cyl(k.color('#1e1a18', .18), x + s * .13, ey + .341, bz, .07, .18, { top: 1.4, n: 18 }); k.cyl(M.ink, x + s * .13, ey + .522, bz, .104, .015, { n: 18 }); } }],
      [1.2, x => { for (let i = 0; i < 3; i++) { const a = x - .4 + i * .4; k.cyl(M.oak, a, ey, bz, .16, .025, { n: 28 }); for (let j = 0; j < 4; j++) k.ball(k.color(['#b9793a', '#c98b45', '#8a5226'][i], .7), a + Math.cos(j * 1.571 + .4) * .068, ey + .054, bz + Math.sin(j * 1.571 + .4) * .068, .046, { sy: .62 }); k.mesh(new T.SphereGeometry(.15, 28, 14, 0, 6.3, 0, 1.57), M.glass, a, ey + .026, bz); } }],
      [.34, x => { k.box(M.ink, x, ey, bz + .04, .3, .02, .22); k.box(M.ink, x, ey + .021, bz - .09, .3, .22, .02, { rx: -.3 }); }],
    ]);
    /* the shoutout */
    k.box(M.walnut, -3.4, 3.12, -D + .2, 3.7, .92, .06);
    k.panel(k.sign([{ t: 'Now pouring', size: .13, y: .24, font: 'sans', weight: 600 }, { t: C.coffee.name, size: .34, y: .6 }], 3.56, .78, { bg: '#1f2628', fg: '#f3e6cb', day: .12, night: .45, border: '#b48a4c' }), -3.4, 3.19, -D + .24, 3.56, .78);
    k.action(-3.4, bz + 1.3, 'Ask about the coffee', ctx => ctx.ui.card({ title: C.coffee.name, text: C.coffee.text, link: C.coffee.link }), { r: 2 });
    k.action(-5.6, bz + 1.3, 'Order a matcha', ctx => ctx.ui.card(C.matcha), { r: 1.25 });
    /* steam from the machine */
    const st = k.paint(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), puffs = [0, 1, 2, 3, 4].map(i => { const s = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: .1 })); k.group.add(s); return [s, i / 5]; });
    k.tick((dt, t) => puffs.forEach(([s, o]) => { const q = (t * .22 + o) % 1; s.position.set(cup - .09 + Math.sin(t + o * 9) * .025 * q, ey + .1 + q * .42, bz + .1); s.scale.setScalar(.06 + q * .2); s.material.opacity = .16 * Math.sin(q * 3.14); }), 14);

    /* ---- kitchen: things to cook ---- */
    const kx = 4.6; k.box(M.tile, kx, 0, -D + .2, 5.2, 3, .12); k.box(M.steel, kx, 0, -D + .62, 1.5, .88, .8); k.box(M.ink, kx, .88, -D + .62, 1.48, .03, .78); for (const x of [-.37, .37]) k.cyl(M.iron, kx + x, .91, -D + .62, .2, .025, { top: .8 }); for (let i = -2; i < 3; i++) k.cyl(M.brass, kx + i * .24, .78, -D + 1.03, .028, .03, { rx: Math.PI / 2, n: 14 });
    for (const x of [-1.72, 1.72]) { k.box(wood, kx + x, 0, -D + .55, 1.85, .87, .68); k.box(M.oak, kx + x, .87, -D + .55, 1.87, .05, .74); for (const e of [-.45, .45]) { k.box(k.color('#2f5147', .5), kx + x + e, .08, -D + .9, .84, .72, .02); k.box(M.brass, kx + x + e, .62, -D + .92, .16, .015, .02); } } k.solid(kx, -D + .6, 5.4, .8);
    k.model('pan', kx - .37, .936, -D + .66, { ry: -.5 }); k.model('pot', kx + .37, .936, -D + .62);
    k.box(M.steel, kx, 2.5, -D + .55, 1.6, .22, .7); k.box(M.steel, kx, 2.72, -D + .45, .7, 1.4, .45); k.box(k.glow('#ffe2b4', .8, 2), kx, 2.48, -D + .6, .9, .02, .2);
    const ct = .921; k.row(kx - 2.5, .14, [[.16, x => k.model('jarA', x, ct, -D + .5)], [.16, x => k.model('jarB', x, ct, -D + .5)], [.18, x => k.model('jarC', x, ct, -D + .5)], [.28, x => k.model('bowl', x, ct, -D + .55)]]);
    k.row(kx + .95, .16, [[.55, x => { k.model('board', x, ct, -D + .55); k.ball(k.color('#4f7a38', .6), x - .1, ct + .1, -D + .55, .048); k.ball(k.color('#b5402c', .5), x + .08, ct + .1, -D + .52, .046); }], [.45, x => k.model('rack', x, ct, -D + .52)]]);
    /* cards on a rail, one per dish */
    const dishes = C.cooking.slice(0, 6), cards = dishes.length ? dishes : [{}, {}, {}, {}], rx0 = kx - 1.72;
    k.panel(k.sign([{ t: 'Cooking lately', size: .2 }], 1.6, .32, { bg: '#1f2628', fg: '#f3e6cb', day: .1, night: .35, px: 400 }), rx0, 2.28, -D + .28, 1.6, .32);
    k.box(M.steel, rx0, 2.12, -D + .3, 1.75, .02, .02); cards.forEach((d, i) => { const n = Math.max(4, cards.length), row = i % 3, x = rx0 + (i - (cards.length - 1) / 2) * (1.7 / n); k.panel(k.sign(d.title ? k.wrap(d.title, .056, .46, { chars: 10 }) : [], .34, .46, { bg: '#f3ead6', fg: '#2a2420', px: 700, night: .3 }), x, 1.62 - (i % 2) * .03, -D + .31 + i * .002, 1.5 / n, .47, { rz: [.03, -.04, .02][row] }); });
    k.action(3.6, -D + 1.9, 'See what’s cooking', ctx => ctx.ui.card({ title: 'Food I’ve been into', text: C.cooking.length ? [] : ['The recipe cards are still blank. They’re on their way.'], items: C.cooking }), { r: 2.1 });

    /* ---- the shelf of interests, right wall ---- */
    const sx = 7.12, sz = -5.2; for (const z of [-1.5, 0, 1.5]) k.box(M.walnut, sx, 0, sz + z, .36, 2.5, .05); for (const y of [.08, .62, 1.16, 1.7, 2.46]) k.box(M.walnut, sx, y, sz, .36, .04, 3.05); k.solid(sx, sz, .4, 3.1);
    for (const [y, z, w] of [[.12, -.1, 1.3], [.66, 1.4, 1.25], [1.74, -.15, .85], [.12, 1.4, .8]]) books(k, sx - .02, y, sz + z, w, Math.PI / 2);
    chessSet(k, sx - .02, 1.205, sz + .72, .36); k.box(M.walnut, sx - .02, 1.2, sz + .72, .32, .004, .32);
    k.mesh(new T.TorusGeometry(.13, .011, 8, 32), k.color('#26546b', .35), sx + .02, .92, sz - .5, { ry: Math.PI / 2 }).scale.y = 1.22; k.cyl(k.color('#1d1f20', .8), sx + .02, .66, sz - .5, .014, .12, { n: 8 }); for (let i = -3; i < 4; i++) { k.box(M.cream, sx + .02, .78, sz - .5 + i * .033, .002, .28, .002); k.box(M.cream, sx + .02, .92 + i * .04, sz - .5, .002, .002, .24); } for (const z of [-.85, -.95, -1.05]) k.ball(k.color('#c6d34a', .9), sx - .05, .695, sz + z, .034);
    k.box(M.oak, sx, 1.74, sz + 1.05, .03, .46, .04); k.box(M.oak, sx, 2.02, sz + 1.05, .03, .04, .24); k.cyl(M.cream, sx - .02, 1.2, sz - .6, .07, .06, { top: 1.7, n: 24 }); for (const e of [0, .03]) k.cyl(M.walnut, sx - .02, 1.13, sz - .6 + e, .005, .28, { rz: 1.42, n: 6 }); plant(k, sx, 2.5, sz - 1.1, 1.1); plant(k, sx, 1.2, sz - 1.15, .7);
    k.action(5.9, sz, 'Browse the shelf', ctx => ctx.ui.card({ title: 'On the shelf lately', items: C.interests }), { r: 1.8 });

    /* ---- seats ---- */
    k.box(M.oak, -4.07, .98, -.62, 5.9, .06, .46); for (const x of [-6.8, -4.07, -1.3]) k.box(M.iron, x, 0, -.62, .05, .98, .05); for (let x = -6.3; x < -1.5; x += .95) stool(k, x, -1.15); k.solid(-4.07, -.62, 5.9, .45); mug(k, -3.3, 1.04, -.62); books(k, -5.2, 1.04, -.6, .22);
    for (const [x, z] of [[-5.2, -3.6], [-2.4, -4.2], [.6, -4.4]]) { table(k, x, z); chair(k, x - .62, z, Math.PI / 2); chair(k, x + .62, z, -Math.PI / 2); } mug(k, -2.3, TOP, -4.1); mug(k, .5, TOP, -4.45);
    const rug = k.color('#7d3a30', 1), F = .021; k.box(rug, 4.6, F, -2.0, 3.6, .010, 2.4); k.box(k.color('#d9c39a', 1), 4.6, F, -2.0, 3.3, .014, 2.1); k.box(rug, 4.6, F, -2.0, 3.1, .018, 1.9); const R = F + .019;
    for (const [x, ry] of [[3.6, .35], [5.6, -.35]]) { k.model('armchair', x, R, -2.55, { ry }); k.solid(x, -2.55, .75, .75); } k.model('coffeeTable', 4.6, R, -1.6, { sx: .5, sy: .95, sz: .5 }); k.solid(4.6, -1.6, .5, .5); mug(k, 4.52, R + .466, -1.56); books(k, 4.68, R + .467, -1.66, .1);
    k.cyl(M.iron, 6.7, F, -1.1, .16, .03); k.cyl(M.iron, 6.7, F + .03, -1.1, .014, 1.5, { n: 8 }); k.cyl(k.glow('#ffd9a6', .35, 1.5), 6.7, 1.5, -1.1, .2, .26, { top: .7, n: 24 }); plant(k, 6.8, F, -3.2, 1.9);
    const seat = k.seat(3.75, 1.08, -2.35, 4.2, 1.25, 6); k.action(3.9, -3.2, ctx => ctx.player.seat ? 'Get up' : 'Sit by the window', ctx => { if (ctx.player.seat) { ctx.player.seat = null; } else { ctx.player.sit(seat); ctx.ui.say('Stay as long as you like. Walk to get up.'); } }, { r: 2 });
    for (const x of [-5.6, -3.4, -1.2]) pendant(k, x, 2.35, bz, H - .2); for (const [x, z] of [[-5.2, -3.6], [-2.4, -4.2], [.6, -4.4], [4.6, -4.6]]) pendant(k, x, 2.5, z, H - .2, M.brass); for (const x of [-6.5, -1.5]) plant(k, x, 3.2, -.75, 1.1);
    k.light(-3.4, 2.4, bz + .6, '#ffc487', 13, { range: 8, day: .55, night: 1 }); k.light(-1.8, 2.5, -3.4, '#ffc081', 12, { range: 9, day: .4, night: 1 }); k.light(4.8, 2.1, -2.3, '#ffbe80', 9, { range: 7, day: .3, night: 1 }); k.light(4.6, 2.2, -D + 1.5, '#ffd6a0', 10, { range: 7, day: .6, night: 1 });
    /* warm spill onto the pavement and a string of bulbs */
    k.light(-1, 2.7, 1.9, '#ffbd7a', 13, { range: 10, day: 0, night: 1, halo: 0 }); for (let i = 0; i <= 22; i++) { const q = i / 22, x = -7.2 + q * 14.4, y = 4.5 - Math.sin((q * 3 % 1) * Math.PI) * .32; k.ball(k.glow('#ffcf8e', .25, 4), x, y, 1.15, .035); k.cyl(M.ink, x, y + .03, 1.15, .012, .05, { n: 6 }); }
  },
};
