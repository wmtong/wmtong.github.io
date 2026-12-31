import * as T from '../vendor/three/three.module.min.js';
import { places } from '../content.js';
import { fence } from '../engine/props.js';
export default {
  id: 'court', ...places.court, width: 24, radius: 14, visit: { from: [0, 6.6], look: [0, 1.7, -8] },
  build(k) {
    const { M } = k, D = 19, W = 24, cz = -9.4, u = 1024 / 24; 
    const t = k.paint(1024, 810, (c, w, h) => { c.fillStyle = '#4d7560'; c.fillRect(0, 0, w, h); const m = (x, z, a, b) => c.fillRect((x + 12) * u, (z + 9.5) * u, a * u, b * u); c.fillStyle = '#3c6c8c'; m(-9.5, -4.4, 19, 8.8); c.fillStyle = '#eef0ea'; const q = .07; for (const z of [-4.4, 4.33, -3.3, 3.23]) m(-9.5, z, 19, q); for (const x of [-9.5, 9.43]) m(x, -4.4, q, 8.8); for (const x of [-5.1, 5.03]) m(x, -3.3, q, 6.6); m(-5.1, -.035, 10.2, q); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${k.rnd() > .5 ? '255,255,255' : '0,0,0'},${k.rnd(.07)})`; c.fillRect(k.rnd(w), k.rnd(h), 2, 2); } });
    k.mesh(new T.PlaneGeometry(W, D), k.print(t, 0, 0, { roughness: .8 }), 0, .02, -D / 2, { rx: -Math.PI / 2, cast: false });
    fence(k, -6.9, -.1, 10, 3.2); fence(k, 6.9, -.1, 10, 3.2); fence(k, 0, -D, W, 3.2); for (const s of [-1, 1]) k.solid(s * 12, -D / 2, .3, D);
    k.mesh(new T.PlaneGeometry(10.6, .92), k.print(k.paint(1024, 90, c => { c.strokeStyle = 'rgba(30,34,34,.9)'; c.lineWidth = 1.6; for (let x = 0; x < 1024; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 90); c.stroke(); } for (let y = 0; y < 90; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } }), 0, 0, { transparent: true, side: T.DoubleSide, depthWrite: false }), 0, .5, cz, { ry: Math.PI / 2, cast: false }); k.box(M.cream, 0, .92, cz, .04, .07, 10.6); for (const s of [-1, 1]) k.cyl(M.iron, 0, 0, cz + s * 5.3, .045, 1.05); k.solid(0, cz, .1, 10.6);
    for (const x of [-11.2, 11.2]) k.box(M.oak, x, .42, -5, .4, .05, 1.8), k.box(M.iron, x, 0, -5.7, .34, .42, .05), k.box(M.iron, x, 0, -4.3, .34, .42, .05);
    for (const [x, z] of [[-9.1, -2.2], [-8.8, -2.6], [3, -7], [8.4, -13]]) k.ball(k.color('#cfdc4a', .9), x, .055, z, .034);
    const on = { v: 0, to: 0 }, face = new T.MeshBasicMaterial({ color: 0 }), Ls = []; for (const s of [-1, 1]) for (const z of [-1.2, -D + 1]) { k.cyl(M.iron, s * 8, 0, z, .09, 7.6, { top: .7, n: 12, solid: true }); k.box(M.iron, s * 8, 7.6, z, 1.7, .4, .3); k.mesh(new T.PlaneGeometry(1.5, .3), face, s * 8, 7.75, z + (z > -9 ? -.17 : .17), { ry: z > -9 ? Math.PI : 0, cast: false }); }
    for (const s of [-1, 1]) Ls.push(k.light(s * 5.5, 7, cz, '#eaf3ff', 150, { range: 26, day: .15, night: 1, halo: 0 }));
    k.box(M.iron, 1.5, 0, .1, .3, 1.35, .2); k.box(M.steel, 1.5, .95, .21, .2, .28, .02); k.tick(dt => { on.v += (on.to - on.v) * (1 - Math.exp(-3 * dt)); Ls.forEach(l => l.level = on.v); face.color.setScalar(on.v * 4); }, 60); Ls.forEach(l => l.level = 0);
    k.action(1.2, .9, () => on.to ? 'Turn off the lights' : 'Turn on the lights', c => { on.to = on.to ? 0 : 1; c.sound.hit('lowpass', 190, 2, 1.3, .28); }, { r: 2 });
  },
};
