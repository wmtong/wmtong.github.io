import * as T from '../vendor/three/three.module.min.js';
import { places } from '../content.js';
import { fence } from '../engine/props.js';
/* Pick balls up, hit them where you're looking, and hit them again on the bounce. */
const tennis = (k, { W, D, cz }) => {
  const R = .034, DR = .05, mat = k.color('#d4e14a', .9, 0, { emissive: '#3a4008' }), geo = new T.SphereGeometry(DR, 16, 12), balls = [[-9.1, -2.2], [-8.7, -2.7], [3, -7], [8.4, -13], [1.3, -1.9], [-1.2, -2.3], [-4, -12], [6, -4.5]].map(([x, z]) => ({ x, y: DR + .02, z, vx: 0, vy: 0, vz: 0, m: k.mesh(geo, mat, x, DR + .02, z), held: false })); let hits = 0, swing = 0, over = 0;
  /* the racket in your hand */
  const rk = new T.Group(), arm = new T.Group(); k.group.add(rk); rk.add(arm); const dark = k.color('#23345c', .4), o = { parent: arm, cast: false }; k.mesh(new T.TorusGeometry(.125, .009, 8, 32), dark, 0, .36, 0, o).scale.y = 1.25; k.mesh(new T.CylinderGeometry(.013, .015, .24, 10), k.color('#1c1c1e', .9), 0, 0, 0, o); k.mesh(new T.CylinderGeometry(.008, .011, .11, 8), dark, 0, .165, 0, o);
  k.mesh(new T.PlaneGeometry(.24, .3), k.print(k.paint(128, 160, c => { c.beginPath(); c.ellipse(64, 80, 62, 78, 0, 0, 7); c.clip(); c.strokeStyle = 'rgba(245,243,230,.85)'; c.lineWidth = 1.4; for (let i = 0; i < 160; i += 8) { c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.moveTo(i, 0); c.lineTo(i, 160); c.stroke(); } }), 0, 0, { transparent: true, side: T.DoubleSide, depthWrite: false }), 0, .36, 0, o); rk.visible = false;
  const near = (me, far, moving) => { let b = null, d = far; for (const q of balls) { if (q.held || q.cool > 0) continue; const v = Math.hypot(q.vx, q.vy, q.vz) > .6; if (v !== moving) continue; const e = Math.hypot(q.x - me.x, q.z - me.z, moving ? (q.y - 1.1) * .7 : 0); if (e < d) { d = e; b = q; } } return b; }, held = () => balls.filter(b => b.held);
  let job = null; const strike = (b, c, me) => { const d = k.dir(c.player.yaw), up = Math.max(-.1, Math.min(.9, c.player.pit + .13)), v = 17.5; Object.assign(b, { held: false, x: me.x + d.x * .7, y: 1.25, z: me.z + d.z * .7, vx: d.x * Math.cos(up) * v, vy: Math.sin(up) * v, vz: d.z * Math.cos(up) * v, cool: .4, sent: true }); b.m.visible = true; swing = 1; c.sound.hit('bandpass', 760, 2.4, .8, .09); };
  k.action(0, -D / 2, () => job?.t || '', c => { if (!job) return; const me = k.local(c.player.x, c.player.z); if (job.do === 'pick') { job.b.held = true; job.b.m.visible = false; c.sound.hit('lowpass', 500, 2, .3, .05); if (held().length === 1) c.ui.say('Look where you want it to go, then hit it.'); } else strike(job.b, c, me); }, { r: 1.5 }); const act = k.lastAction();
  k.tick((dt, t, c) => {
    const me = k.local(c.player.x, c.player.z), inside = Math.abs(me.x) < W / 2 && me.z < -.1 && me.z > -D && c.player.y < 1, h = held(); job = null;
    if (inside) { const live = near(me, 1.9, true), still = near(me, 1.25, false); job = live ? { do: 'hit', b: live, t: 'Hit it back' } : still && h.length < 6 ? { do: 'pick', b: still, t: 'Pick up the ball' } : h.length ? { do: 'hit', b: h[0], t: h.length > 1 ? `Hit a ball (${h.length} left)` : 'Hit the ball' } : null; } else if (h.length) h.forEach((b, i) => { Object.assign(b, { held: false, x: Math.max(-11, Math.min(11, me.x)) + i * .2, z: -1, y: .5, vx: 0, vy: 0, vz: 0 }); b.m.visible = true; });
    const d = k.dir(c.player.yaw); if (job) act.move(me.x + d.x * .2, me.z + d.z * .2); else act.move(0, 900);
    /* racket: held low to the right, swung across when you hit */
    swing = Math.max(0, swing - dt * 3.2); rk.visible = inside && !c.player.seat; if (rk.visible) { const s = Math.sin((1 - swing) * Math.PI) * (swing > 0 ? 1 : 0), yaw = Math.atan2(-d.x, -d.z), p = c.player.pit; rk.rotation.set(p, yaw, 0, 'YXZ'); rk.position.set(me.x, c.player.yy + c.player.eye, me.z); arm.position.set(.4 - s * .55, -.42 + s * .2, -.72 - s * .12); arm.rotation.set(-.35 - s * .5, -.35 + s * .9, -.25 + s * 1.1); }
    for (const b of balls) { if (b.held) continue; b.cool = Math.max(0, (b.cool || 0) - dt); const v0 = Math.hypot(b.vx, b.vy, b.vz); if (v0 < .03 && b.y < DR + .03) continue; const n = Math.max(1, Math.ceil(v0 * dt / .05)), s = dt / n; for (let i = 0; i < n; i++) {
      const x0 = b.x, air = 1 - .018 * Math.hypot(b.vx, b.vy, b.vz) * s * 2; b.vy -= 9.8 * s; b.vx *= air; b.vz *= air; b.x += b.vx * s; b.y += b.vy * s; b.z += b.vz * s;
      if (b.y < DR + .02) { b.y = DR + .02; if (b.vy < -.7) { c.sound.hit('bandpass', 420, 2, Math.min(.4, -b.vy * .05), .05); b.vy *= -.74; b.vx *= .8; b.vz *= .8; } else { b.vy = 0; const q = Math.max(0, 1 - 1.5 * s); b.vx *= q; b.vz *= q; } }
      if (x0 * b.x <= 0 && Math.abs(b.z - cz) < 5.3 && x0 !== 0) { if (b.y < .97) { b.x = Math.sign(x0) * .06; b.vx *= -.12; b.vz *= .3; b.sent = false; over = 0; } else if (b.sent) { b.sent = false; over++; if (over === 1) c.ui.say('Over the net.'); else if (over % 5 === 0) c.ui.say(`${over} over the net in a row.`); } }
      const X = W / 2 - .1; if (Math.abs(b.x) > X) { b.x = Math.sign(b.x) * X; b.vx *= -.55; if (v0 > 2) c.sound.hit('highpass', 1900, 1, .12, .12); } if (b.y < 3.3 || b.z > -.2) { if (b.z < -D + .1) { b.z = -D + .1; b.vz = Math.abs(b.vz) * .55; } if (b.z > -.25) { b.z = -.25; b.vz = -Math.abs(b.vz) * .55; } } }
      if (b.z < -D - 1 || b.z > 1 || b.y > 30) Object.assign(b, { x: 0, y: 1, z: -2, vx: 0, vy: 0, vz: 0 }); if (Math.hypot(b.vx, b.vz) < .05 && b.y < DR + .03) b.vx = b.vz = 0; b.m.position.set(b.x, b.y, b.z); b.m.rotation.x += b.vz * dt * 6; b.m.rotation.z -= b.vx * dt * 6; }
  }, 30);
};
export default {
  id: 'court', ...places.court, width: 24, radius: 14, visit: { from: [0, 6.6], look: [0, 1.7, -8] },
  build(k) {
    const { M } = k, D = 19, W = 24, cz = -9.4, u = 1024 / 24; 
    const t = k.paint(1024, 810, (c, w, h) => { c.fillStyle = '#4d7560'; c.fillRect(0, 0, w, h); const m = (x, z, a, b) => c.fillRect((x + 12) * u, (z + 9.5) * u, a * u, b * u); c.fillStyle = '#3c6c8c'; m(-9.5, -4.4, 19, 8.8); c.fillStyle = '#eef0ea'; const q = .07; for (const z of [-4.4, 4.33, -3.3, 3.23]) m(-9.5, z, 19, q); for (const x of [-9.5, 9.43]) m(x, -4.4, q, 8.8); for (const x of [-5.1, 5.03]) m(x, -3.3, q, 6.6); m(-5.1, -.035, 10.2, q); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${k.rnd() > .5 ? '255,255,255' : '0,0,0'},${k.rnd(.07)})`; c.fillRect(k.rnd(w), k.rnd(h), 2, 2); } });
    k.mesh(new T.PlaneGeometry(W, D), k.print(t, 0, 0, { roughness: .8 }), 0, .02, -D / 2, { rx: -Math.PI / 2, cast: false });
    fence(k, -6.9, -.1, 10, 3.2); fence(k, 6.9, -.1, 10, 3.2); fence(k, 0, -D, W, 3.2); for (const s of [-1, 1]) k.solid(s * 12, -D / 2, .3, D);
    k.mesh(new T.PlaneGeometry(10.6, .92), k.print(k.paint(1024, 90, c => { c.strokeStyle = 'rgba(30,34,34,.9)'; c.lineWidth = 1.6; for (let x = 0; x < 1024; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 90); c.stroke(); } for (let y = 0; y < 90; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } }), 0, 0, { transparent: true, side: T.DoubleSide, depthWrite: false }), 0, .5, cz, { ry: Math.PI / 2, cast: false }); k.box(M.cream, 0, .92, cz, .04, .07, 10.6); for (const s of [-1, 1]) k.cyl(M.iron, 0, 0, cz + s * 5.3, .045, 1.05); k.solid(0, cz, .1, 10.6);
    for (const x of [-11.2, 11.2]) k.box(M.oak, x, .42, -5, .4, .05, 1.8), k.box(M.iron, x, 0, -5.7, .34, .42, .05), k.box(M.iron, x, 0, -4.3, .34, .42, .05);
    for (const s of [-1, 1]) fence(k, s * 12, -D / 2, D, 3.2, Math.PI / 2);
    tennis(k, { W, D, cz });
    const on = { v: 0, to: 0 }, face = new T.MeshBasicMaterial({ color: 0 }), Ls = []; for (const s of [-1, 1]) for (const z of [-1.2, -D + 1]) { k.cyl(M.iron, s * 8, 0, z, .09, 7.6, { top: .7, n: 12, solid: true }); k.box(M.iron, s * 8, 7.6, z, 1.7, .4, .3); k.mesh(new T.PlaneGeometry(1.5, .3), face, s * 8, 7.75, z + (z > -9 ? -.17 : .17), { ry: z > -9 ? Math.PI : 0, cast: false }); }
    for (const s of [-1, 1]) Ls.push(k.light(s * 5.5, 7, cz, '#eaf3ff', 150, { range: 26, day: .15, night: 1, halo: 0 }));
    k.box(M.iron, 1.5, 0, .1, .3, 1.35, .2); k.box(M.steel, 1.5, .95, .21, .2, .28, .02); k.tick(dt => { on.v += (on.to - on.v) * (1 - Math.exp(-3 * dt)); Ls.forEach(l => l.level = on.v); face.color.setScalar(on.v * 4); }, 60); Ls.forEach(l => l.level = 0);
    k.action(1.2, .9, () => on.to ? 'Turn off the lights' : 'Turn on the lights', c => { on.to = on.to ? 0 : 1; c.sound.hit('lowpass', 190, 2, 1.3, .28); }, { r: 2 });
  },
};
