/* Mini golf, really playable. A hole is a rectangle of felt with a tee, a cup and some blocks to bounce off.
   Add a hole by adding a line to HOLES. Sizes are metres in the place's local space. */
import * as T from '../vendor/three/three.module.min.js';
import { places } from '../content.js';
const HOLES = [
  { x: -6.6, z: -8.6, w: 2.2, d: 13, tee: [0, 5.4], cup: [0, -5.3], blocks: [[-.62, .4, .96, .3], [.62, -2.4, .96, .3]], par: 2 },
  { x: 0, z: -8.6, w: 2.6, d: 13, tee: [0, 5.4], cup: [0, -5.3], blocks: [[-.85, -.6, .9, .9], [.85, -.6, .9, .9]], mill: [0, -.6], par: 3 },
  { x: 6.6, z: -8.6, w: 2.8, d: 13, tee: [-.7, 5.4], cup: [.75, -5.2], blocks: [[-.55, 2.6, 1.7, .25], [.55, -.4, 1.7, .25], [-.55, -3.2, 1.7, .25]], par: 4 },
];
export default {
  id: 'golf', ...places.golf, width: 20, radius: 13, visit: { from: [0, 6.6], look: [0, 1.4, -8] },
  build(k) {
    const { M } = k, D = 17.5, felt = k.color('#3f7d4a', .98), rail = k.color('#a8543a', .7), R = .034;
    k.box(M.grass, 0, 0, -D / 2, 20, .015, D); for (const s of [-1, 1]) { k.box(M.cream, s * 6, 0, -.1, 8, .5, .12); for (let x = 0; x < 8; x += .28) k.box(M.cream, s * 6 - 4 + x, 0, -.1, .1, .78 + .06 * Math.sin(x * 9), .05); k.solid(s * 6, -.1, 8, .15); k.solid(s * 10, -D / 2, .3, D); } k.solid(0, -D, 20, .3);
    for (let i = 0; i < 80; i++) k.ball(M.leaf, k.rnd(9.8, -9.8), k.rnd(1, .2), -D + k.rnd(.5, .1), k.rnd(.5, .3)); for (const x of [-2, 2]) k.box(k.color('#a8543a', .7), x, 0, 0, .16, 3, .16); k.box(k.color('#a8543a', .7), 0, 3, 0, 4.3, .75, .16); k.panel(k.sign([{ t: 'Mini golf', size: .5 }], 4, .62, { bg: '#f1e3c4', fg: '#a8543a', night: .6 }), 0, 3.06, .1, 4, .62); for (let i = 0; i < 15; i++) k.ball(k.glow('#ffd08a', .2, 4), -2.1 + i * .3, 3.82, .05, .04);
    for (const x of [-3.3, 3.3]) k.box(M.stone, x, .0, -8.7, .9, .03, 15.6); k.box(M.stone, 0, .0, -1, 19, .03, 1.2);
    const ballM = k.color('#f7f5ee', .25), aim = k.mesh(new T.PlaneGeometry(.05, 1.3), new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: .75, depthWrite: false }), 0, .07, 0, { rx: -Math.PI / 2, cast: false }), pivot = new T.Group(); k.group.add(pivot); pivot.add(aim); aim.position.set(0, .07, -.8); pivot.visible = false; let active = null, power = null;
    HOLES.forEach((h, n) => {
      const { x, z, w, d } = h, bs = [...h.blocks.map(b => ({ x0: x + b[0] - b[2] / 2, x1: x + b[0] + b[2] / 2, z0: z + b[1] - b[3] / 2, z1: z + b[1] + b[3] / 2 }))]; k.box(felt, x, .0, z, w, .04, d); for (const s of [-1, 1]) { k.box(rail, x + s * (w / 2 + .06), 0, z, .12, .15, d + .24); k.box(rail, x, 0, z + s * (d / 2 + .06), w, .15, .12); } h.blocks.forEach((b, i) => { k.box(h.mill ? k.color('#e9e0ca', .8) : rail, x + b[0], .04, z + b[1], b[2], h.mill ? .5 : .16, b[3]); });
      const cx = x + h.cup[0], cz = z + h.cup[1]; k.cyl(M.ink, cx, .038, cz, .075, .004, { n: 24 }); k.cyl(M.steel, cx, .04, cz, .01, 1.5, { n: 8 }); k.mesh(new T.PlaneGeometry(.36, .22), k.sign([{ t: String(n + 1), size: .15, font: 'sans', weight: 700 }], .36, .22, { bg: ['#a8543a', '#2d4a7a', '#c29a35'][n], fg: '#fffaf0', px: 600, night: .4 }), cx + .19, 1.4, cz, { cast: false }).material.side = T.DoubleSide;
      let blades; if (h.mill) { const mx = x, mz = z + h.mill[1]; k.box(k.color('#e9e0ca', .8), mx, .5, mz, 2.6, .12, .9); k.cyl(k.color('#e9e0ca', .8), mx, .62, mz, .55, 1.5, { top: .68, n: 8 }); k.cyl(rail, mx, 2.12, mz, .5, .5, { top: .05, n: 8 }); blades = new T.Group(); k.group.add(blades); blades.position.set(mx, 1.75, mz + .52); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.mesh(new T.BoxGeometry(.17, .95, .03), M.cream, -Math.sin(a) * .55, Math.cos(a) * .55, 0, { rz: a, parent: blades }); } }
      const tx = x + h.tee[0], tz = z + h.tee[1], b = { x: tx, z: tz, vx: 0, vz: 0, n: 0, sunk: 0, hole: h }, mesh = k.mesh(new T.SphereGeometry(R, 18, 12), ballM, tx, .04 + R, tz); k.box(M.cream, tx, .041, tz + .12, .4, .002, .03);
      const reset = () => Object.assign(b, { x: tx, z: tz, vx: 0, vz: 0, n: 0, sunk: 0 });
      k.action(tx, tz, c => power && active === b ? 'Hit it' : `Putt, hole ${n + 1}`, c => { if (Math.hypot(b.vx, b.vz) > .02 || b.sunk) return; if (!power || active !== b) { active = b; power = { t: 0, v: 0 }; } else { const q = k.dir(c.player.yaw), s = .5 + power.v * 6.2; b.vx = q.x * s; b.vz = q.z * s; b.n++; power = null; c.ui.meter(null); c.sound.hit('bandpass', 2100, 3, .4, .05); } }, { r: 1.7 });
      const act = k.lastAction();
      k.tick((dt, t, c) => {
        if (blades) blades.rotation.z = t * .7; const me = k.local(c.player.x, c.player.z), near = Math.hypot(me.x - b.x, me.z - b.z) < 1.7, still = Math.hypot(b.vx, b.vz) < .02 && !b.sunk;
        if (near && still) { active = b; const q = k.dir(c.player.yaw); pivot.visible = true; pivot.position.set(b.x, 0, b.z); pivot.rotation.y = Math.atan2(-q.x, -q.z); } else if (active === b) { pivot.visible = false; if (power) { power = null; c.ui.meter(null); } active = null; }
        if (power && active === b) { power.t += dt; power.v = .5 - .5 * Math.cos(power.t * 2.6); c.ui.meter(power.v); aim.scale.y = .4 + power.v * 1.3; aim.position.z = -.15 - .65 * aim.scale.y; }
        if (b.sunk) { b.sunk += dt; mesh.position.y = .04 + R - Math.min(.09, b.sunk * .4); if (b.sunk > 3.4) reset(); mesh.position.x = b.x; mesh.position.z = b.z; act.move(b.x, b.z); return; }
        const steps = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vz) * dt / .02)), s = dt / steps; for (let i = 0; i < steps; i++) {
          b.x += b.vx * s; b.z += b.vz * s; const v = Math.hypot(b.vx, b.vz), f = Math.max(0, v - .62 * s - v * .35 * s); if (v > 0) { b.vx *= f / v; b.vz *= f / v; }
          const lx = w / 2 - R, lz = d / 2 - R, knock = () => { if (v > .35) c.sound.hit('bandpass', 900, 4, Math.min(.3, v * .08), .05); }; if (Math.abs(b.x - x) > lx) { b.x = x + Math.sign(b.x - x) * lx; b.vx *= -.72; knock(); } if (Math.abs(b.z - z) > lz) { b.z = z + Math.sign(b.z - z) * lz; b.vz *= -.72; knock(); }
          for (const q of bs) { const px = Math.max(q.x0, Math.min(b.x, q.x1)), pz = Math.max(q.z0, Math.min(b.z, q.z1)); let nx = b.x - px, nz = b.z - pz, l = Math.hypot(nx, nz); if (l < R) { if (l < 1e-6) { nx = 0; nz = Math.sign(-b.vz) || 1; l = 1; b.z += nz * R; } else { b.x = px + nx / l * R; b.z = pz + nz / l * R; } nx /= l; nz /= l; const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.72 * vn * nx; b.vz -= 1.72 * vn * nz; knock(); } } }
          if (Math.hypot(b.x - cx, b.z - cz) < .085 && v < 2.6) { b.sunk = .001; b.x = cx; b.z = cz; b.vx = b.vz = 0; c.sound.hit('bandpass', 520, 5, .5, .22); c.ui.say(b.n === 1 ? 'Hole in one!' : `In the cup in ${b.n}. Par is ${h.par}.`); break; }
        }
        if (Math.hypot(b.vx, b.vz) < .02) b.vx = b.vz = 0; mesh.position.set(b.x, .04 + R, b.z); mesh.rotation.x += b.vz * dt / R; mesh.rotation.z -= b.vx * dt / R; act.move(b.x, b.z);
      }, 40);
    });
    for (const [x, z] of [[-9, -5], [9, -5], [-3.3, -12], [3.3, -12]]) { k.cyl(M.iron, x, 0, z, .04, 3, { n: 8, solid: true }); k.ball(k.glow('#ffd9a0', .1, 4), x, 3.05, z, .13); k.light(x, 2.9, z, '#ffd09a', 15, { range: 10, halo: 1.8 }); }
    k.mesh(new T.ConeGeometry(1, 1.35, 9, 4), k.color('#8b9299', .95), 9, .65, -13); k.mesh(new T.ConeGeometry(.52, .71, 9), M.cream, 9, .985, -13);
  },
};
