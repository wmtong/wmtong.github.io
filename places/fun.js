/* Hands-on games for the Entertainment Room: a basketball shoot-out and a dartboard. Both are played by walking up to them. */
import * as T from '../vendor/three/three.module.min.js';
const best = k => { try { return +localStorage.getItem(k) || 0; } catch { return 0; } }, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
/* a lit sign whose words can change while you play */
const board = (k, x, y, z, w, h, o) => { const c = document.createElement('canvas'); c.width = Math.round(w * 400); c.height = Math.round(h * 400); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const g = c.getContext('2d'); k.panel(new T.MeshBasicMaterial({ map: t }), x, y, z, w, h, o); let was = ''; return lines => { const key = JSON.stringify(lines); if (key === was) return; was = key; g.fillStyle = '#14181f'; g.fillRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [s, px, py, q, col] of lines) { g.font = `700 ${Math.round(q * c.height)}px Figtree,"Segoe UI",sans-serif`; g.fillStyle = col || '#ffcf7a'; g.fillText(s, px * c.width, py * c.height, c.width * .94); } t.needsUpdate = true; }; };

/* x: middle of the lane. back: the wall behind it. Press E while the bar is inside the marks. */
export const hoops = (k, x, back) => {
  const { M } = k, RY = 2.45, RZ = back + .5, RR = .235, BR = .118, SWEET = .68, ROUND = 40, red = k.color('#c8452f', .5), blue = k.color('#24406e', .6), W = 1.66;
  /* the machine */
  for (const s of [-1, 1]) { k.box(blue, x + s * (W / 2 + .05), 0, back + 1.55, .1, .95, 2.9); k.box(M.iron, x + s * (W / 2 + .05), .95, back + .25, .07, 2.5, .07); k.box(M.iron, x + s * (W / 2 + .05), .95, back + 2.92, .05, .05, .05); }
  k.box(red, x, 0, back + 2.95, W + .2, .86, .12); k.box(k.color('#3a3f4a', .9), x, .42, back + 1.5, W, .05, 2.9, { rx: .1 }); k.solid(x, back + 1.55, W + .3, 3.1);
  k.box(M.cream, x, 2.3, back + .16, 1.3, .9, .04); k.box(red, x, 2.5, back + .185, .5, .02, .01); k.box(red, x, 2.84, back + .185, .5, .02, .01); for (const s of [-1, 1]) k.box(red, x + s * .24, 2.5, back + .185, .02, .36, .01); k.box(red, x, RY - .06, back + .22, .14, .1, .12);
  k.inst(new T.TorusGeometry(RR, .013, 10, 36), red, x, RY, RZ, 1, 1, 1, { rx: Math.PI / 2 }); k.box(red, x, RY - .01, RZ - RR - .03, .1, .02, .1);
  const net = k.mesh(new T.CylinderGeometry(RR, RR * .62, .36, 12, 3, true), new T.MeshBasicMaterial({ color: '#f4f1e6', wireframe: true }), x, RY - .18, RZ, { cast: false });
  k.light(x, 3.2, back + 1.5, '#fff0d8', 10, { range: 6, day: .7, night: 1 }); const sign = board(k, x, 3.28, back + .2, 1.5, .5);
  /* the balls */
  const tex = k.paint(128, 64, c => { c.fillStyle = '#d9772f'; c.fillRect(0, 0, 128, 64); c.strokeStyle = '#3a2013'; c.lineWidth = 2.4; for (const [a, b, d, e] of [[0, 32, 128, 32], [0, 0, 0, 64], [64, 0, 64, 64]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } for (const q of [32, 96]) { c.beginPath(); c.ellipse(q, 32, 18, 34, 0, 0, 7); c.stroke(); } }), geo = new T.SphereGeometry(BR, 22, 16), mat = k.print(tex, 0, 0, { roughness: .8 }), rest = i => [x - .54 + i * .36, .6, back + 2.66];
  const balls = [0, 1, 2, 3].map(i => { const r = rest(i); return { i, m: k.mesh(geo, mat, ...r), x: r[0], y: r[1], z: r[2], vx: 0, vy: 0, vz: 0, t: -1, in: 0 }; }); let on = false, left = 0, score = 0, run = 0, pt = 0, pw = 0, top = best('hoops'), swish = 0, near = false;
  const show = () => sign(on ? [[String(score), .26, .54, .62], [`${Math.ceil(left)}s`, .74, .54, .44, '#9fe0d0']] : [['SHOOT-OUT', .5, .32, .34], [top ? `Best ${top}` : '40 seconds', .5, .72, .28, '#9fe0d0']]); show();
  k.action(x, back + 3.75, () => on ? 'Shoot' : 'Start the shoot-out', c => {
    if (!on) { on = true; left = ROUND; score = run = 0; pt = 0; c.ui.say('Press E or tap Shoot when the bar is inside the marks.'); c.sound.hit('bandpass', 900, 3, .4, .2); return; }
    const b = balls.find(q => q.t < 0); if (!b) return; const me = k.local(c.player.x, c.player.z), d = k.dir(c.player.yaw), px = me.x + d.x * .3, pz = me.z + d.z * .3, py = 1.62; let tx = x - px, tz = RZ - pz; const far = Math.hypot(tx, tz); tx /= far; tz /= far;
    /* mostly helped toward the rim, but facing the wrong way still misses */
    const off = Math.atan2(d.x * tz - d.z * tx, d.x * tx + d.z * tz), miss = Math.abs(off) < .12 ? off * .1 : off * .8, ca = Math.cos(-miss), sa = Math.sin(-miss), ux = tx * ca - tz * sa, uz = tx * sa + tz * ca, A = 1.0, v = Math.sqrt(9.8 * far * far / (2 * Math.cos(A) ** 2 * (far * Math.tan(A) - (RY - py)))), e = pw - SWEET, s = v * (1 + (Math.abs(e) < .06 ? e * .12 : e * .62));
    Object.assign(b, { x: px, y: py, z: pz, vx: ux * Math.cos(A) * s, vy: Math.sin(A) * s, vz: uz * Math.cos(A) * s, t: 0, in: 0, rim: 0 }); c.sound.hit('bandpass', 420, 1.4, .22, .06);
  }, { r: 1.5 });
  k.tick((dt, t, c) => {
    const me = k.local(c.player.x, c.player.z), was = near; near = on && Math.abs(me.x - x) < 2.2 && Math.abs(me.z - back - 3.9) < 2.4; if (near) { pt += dt; pw = .5 - .5 * Math.cos(pt * 3.4); c.ui.meter(pw, SWEET); } else if (was) c.ui.meter(null);
    if (on) { left -= dt; if (left <= 0) { on = false; c.ui.meter(null); near = false; const rec = score > top; if (rec) keep('hoops', top = score); c.ui.say(rec ? `${score} points. That’s your best yet.` : `${score} points. Your best is ${top}.`); c.sound.hit('lowpass', 300, 2, 1, .5); } show(); }
    swish = Math.max(0, swish - dt * 2.4); net.scale.set(1 - swish * .16, 1 + swish * .28, 1 - swish * .16);
    for (const b of balls) { if (b.t < 0) continue; b.t += dt; const n = Math.max(1, Math.ceil(dt / .005)), s = dt / n; for (let i = 0; i < n; i++) {
      const y0 = b.y; b.vy -= 9.8 * s; b.x += b.vx * s; b.y += b.vy * s; b.z += b.vz * s;
      const dx = b.x - x, dz = b.z - RZ, r = Math.hypot(dx, dz) || 1e-6; /* the rim is a ring: bounce off its nearest point */
      const qx = x + dx / r * RR, qz = RZ + dz / r * RR, nx = b.x - qx, ny = b.y - RY, nz = b.z - qz, q = Math.hypot(nx, ny, nz); if (q < BR + .012 && q > 1e-6) { const vn = (b.vx * nx + b.vy * ny + b.vz * nz) / q; if (vn < 0) { b.vx -= 1.55 * vn * nx / q; b.vy -= 1.55 * vn * ny / q; b.vz -= 1.55 * vn * nz / q; if (vn < -.6) { b.rim = 1; c.sound.hit('bandpass', 1500, 9, .18, .12); } } const g = (BR + .012 - q) / q; b.x += nx * g; b.y += ny * g; b.z += nz * g; }
      if (b.z < back + .18 + BR && b.y > 2.2 && b.y < 3.25 && Math.abs(dx) < .72 && b.vz < 0) { b.z = back + .18 + BR; b.vz *= -.62; c.sound.hit('lowpass', 260, 2, .5, .08); } else if (b.z < back + BR + .05) { b.z = back + BR + .05; b.vz = Math.abs(b.vz) * .5; }
      if (!b.in && y0 >= RY && b.y < RY && r < RR - .03) { b.in = 1; swish = 1; run++; const p = left < 10 ? 3 : 2; score += on ? p : 0; c.sound.hit('highpass', 2600, 1, b.rim ? .25 : .5, .22); if (on && run === 3) c.ui.say('Three in a row!'); if (b.y > RY - .4) { b.vx *= .35; b.vz *= .35; } }
      const fl = .62 + BR - (b.z - back - 1.5) * -.02; if (b.y < .6 + BR && Math.abs(dx) < W / 2 && b.z < back + 2.9) { b.y = .6 + BR; b.vy = Math.abs(b.vy) * .45; b.vz = Math.max(b.vz, .9); b.vx *= .8; if (!b.in && !b.miss) { b.miss = 1; run = 0; } } else if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy) * .6; b.vx *= .8; b.vz *= .8; if (!b.in) run = 0; }
      if (b.y < 2 && Math.abs(dx) > W / 2 - BR && Math.abs(dx) < W / 2 + BR && b.z < back + 3) { b.vx = -Math.sign(dx) * Math.abs(b.vx) * .5; b.x = x + Math.sign(dx) * (Math.abs(dx) < W / 2 ? W / 2 - BR : W / 2 + BR); } }
      b.m.rotation.x -= dt * 7 * Math.min(1, Math.abs(b.vz)); if (b.t > 2.1) { const r = rest(b.i); Object.assign(b, { x: r[0], y: r[1], z: r[2], t: -1, miss: 0 }); } b.m.position.set(b.x, b.y, b.z); }
  }, 16);
};

/* wall: the x of the wall the board hangs on (it faces -x). Look where you want to throw, and press E. */
export const darts = (k, wall, z) => {
  const { M } = k, Y = 1.73, R = .3, S = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], ring = [.04, .095, .56, .63, .93, 1];
  const face = k.paint(768, 768, (c, w) => { const m = w / 2, q = m * .8; c.fillStyle = '#17181a'; c.fillRect(0, 0, w, w); for (let i = 0; i < 20; i++) { const a = (i - .5) * Math.PI / 10 - Math.PI / 2, b = a + Math.PI / 10; for (const [r, col] of [[1, i % 2 ? '#2f7a4c' : '#b8352d'], [.93, i % 2 ? '#e9dcb8' : '#1c1c1e'], [.63, i % 2 ? '#2f7a4c' : '#b8352d'], [.56, i % 2 ? '#e9dcb8' : '#1c1c1e']]) { c.beginPath(); c.moveTo(m, m); c.arc(m, m, q * r, a, b); c.fillStyle = col; c.fill(); } c.fillStyle = '#f2ead6'; c.font = `700 ${w * .062}px Figtree,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = (a + b) / 2; c.fillText(S[i], m + Math.cos(t) * q * 1.12, m + Math.sin(t) * q * 1.12); } for (const [r, col] of [[.095, '#2f7a4c'], [.04, '#b8352d']]) { c.beginPath(); c.arc(m, m, q * r, 0, 7); c.fillStyle = col; c.fill(); } });
  k.mesh(new T.CircleGeometry(R / .8, 48), k.print(face, .08, .2, { roughness: .95 }), wall - .075, Y, z, { ry: -Math.PI / 2, cast: false }); k.inst(new T.CylinderGeometry(1, 1, 1, 40), M.ink, wall - .04, Y, z, R / .8 + .02, .066, R / .8 + .02, { rz: Math.PI / 2 }); k.box(M.walnut, wall - .012, Y - .62, z, .02, 1.24, 1.3);
  const X = wall - .08, OCHE = wall - 2.37; k.box(M.cream, OCHE, .022, z, .05, .004, 1); k.light(wall - .9, 2.7, z, '#fff0d4', 7, { range: 4, day: .7, night: 1 }); const sign = board(k, wall - .03, 2.5, z, 1.1, .34, { ry: -Math.PI / 2 });
  const aim = k.mesh(new T.RingGeometry(.014, .022, 24), new T.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, depthTest: false }), X - .01, Y, z, { ry: -Math.PI / 2, cast: false }); aim.visible = false;
  const made = [0, 1, 2].map(i => { const g = new T.Group(); k.group.add(g); const col = k.color(['#c8452f', '#2f6fb0', '#3f8a55'][i], .6); k.mesh(new T.CylinderGeometry(.004, .002, .05, 8), M.steel, .02, 0, 0, { rz: -Math.PI / 2, parent: g, cast: false }); k.mesh(new T.CylinderGeometry(.009, .009, .06, 10), M.brass, -.035, 0, 0, { rz: Math.PI / 2, parent: g, cast: false }); k.mesh(new T.CylinderGeometry(.004, .004, .07, 8), M.ink, -.1, 0, 0, { rz: Math.PI / 2, parent: g, cast: false }); for (const r of [0, Math.PI / 2]) k.mesh(new T.BoxGeometry(.06, .085, .003), col, -.14, 0, 0, { rx: r, parent: g, cast: false }); g.visible = false; return { g, t: 0 }; });
  let n = 0, sum = 0, top = best('darts'), near = false, hx = 0, hy = 0; const show = s => sign(s || [['DARTS', .5, .34, .42], [top ? `Best of three: ${top}` : 'Three darts', .5, .74, .28, '#9fe0d0']]); show();
  const worth = (a, b) => { const r = Math.hypot(a, b) / R; if (r > 1) return [0, 'Off the board']; if (r < ring[0]) return [50, 'Bullseye!']; if (r < ring[1]) return [25, 'Outer bull, 25']; const v = S[Math.round(((Math.atan2(a, b) / Math.PI * 10) + 20) % 20) % 20]; return r > ring[4] ? [v * 2, `Double ${v}`] : r > ring[2] && r < ring[3] ? [v * 3, `Triple ${v}`] : [v, String(v)]; };
  k.action(OCHE, z, () => n === 3 ? 'Collect the darts' : 'Throw', c => {
    if (n === 3) { n = sum = 0; made.forEach(d => { d.g.visible = false; }); show(); return; } const d = made[n++], me = k.local(c.player.x, c.player.z); Object.assign(d, { t: .001, a: [me.x + .3, 1.5, me.z + .12], b: [X, hy, hx] }); d.g.visible = true; c.sound.hit('highpass', 1800, 1, .1, .08);
    setTimeout(() => { const [v, s] = worth(hxAt(d), d.b[1] - Y); sum += v; c.sound.hit('lowpass', v ? 420 : 200, 3, .9, .06); if (n === 3) { const rec = sum > top; if (rec) keep('darts', top = sum); c.ui.say(`${s}. ${sum} with three darts${rec ? ', your best yet' : ''}.`); } else c.ui.say(s); show([[String(sum), .5, .5, .7]]); }, 260);
  }, { r: 1.05 }); const hxAt = d => d.b[2] - z;
  k.tick((dt, t, c) => {
    const me = k.local(c.player.x, c.player.z), d = k.dir(c.player.yaw); near = n < 3 && Math.hypot(me.x - OCHE, me.z - z) < 1.05 && d.x > .5; aim.visible = near;
    if (near) { const f = (X - me.x) / d.x, y = 1.6 + Math.tan(c.player.pit) * f, px = me.z + d.z * f, w = .05; hx = Math.max(z - .62, Math.min(z + .62, px + (Math.sin(t * 2.3) * .7 + Math.sin(t * 3.7) * .4) * w)); hy = Math.max(Y - .6, Math.min(Y + .6, y + (Math.cos(t * 1.9) * .7 + Math.sin(t * 4.3) * .4) * w)); aim.position.set(X - .012, hy, hx); }
    for (const q of made) { if (!q.t) continue; q.t += dt; const u = Math.min(1, q.t / .26); q.g.position.set(q.a[0] + (q.b[0] - q.a[0]) * u, q.a[1] + (q.b[1] - q.a[1]) * u + Math.sin(u * Math.PI) * .12, q.a[2] + (q.b[2] - q.a[2]) * u); if (u === 1) q.t = 0; }
  }, 14);
};
