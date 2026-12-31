/* Walking and looking: keys, mouse, wheel, touch stick. Circle against boxes for walls. */
import * as T from '../vendor/three/three.module.min.js';
export const makePlayer = (cam, cv, S, stick) => {
  const P = { x: 0, z: 1, yaw: 0, pit: .03, vx: 0, vz: 0, eye: 1.64, seat: null, on: false, moved: 0, touch: false, zMax: 13, zMin: -200, calm: matchMedia('(prefers-reduced-motion:reduce)').matches }, keys = {};
  let ty = 0, tp = .03, push = 0, jx = 0, jy = 0, seatK = 0, bobK = 0;
  const typing = e => /INPUT|TEXTAREA/.test(e.target.tagName), code = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', KeyQ: 'tl' };
  addEventListener('keydown', e => { const k = code[e.code]; if (k && P.on && !typing(e) && !e.ctrlKey && !e.metaKey) { keys[k] = 1; if (e.code.startsWith('Arrow')) e.preventDefault(); } });
  addEventListener('keyup', e => { const k = code[e.code]; if (k) keys[k] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
  addEventListener('wheel', e => { if (P.on && !e.ctrlKey && !e.target.closest?.('[data-ui]')) push = Math.max(-5, Math.min(5, push - e.deltaY * (e.deltaMode ? .16 : .006))); }, { passive: true });
  const pt = new Map(); cv.addEventListener('pointerdown', e => { if (!P.on) return; P.touch = e.pointerType !== 'mouse'; pt.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { const q = pt.get(e.pointerId); if (!q) return; const s = (P.touch ? .0052 : .0036) * (cam.fov / 60); ty += (e.clientX - q[0]) * s; tp = Math.max(-1.2, Math.min(1.2, tp + (e.clientY - q[1]) * s)); q[0] = e.clientX; q[1] = e.clientY; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => pt.delete(e.pointerId));
  const knob = stick.firstElementChild; let sid = null; const js = e => { const r = stick.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * 2 - 1, b = (e.clientY - r.top) / r.height * 2 - 1, d = Math.max(1, Math.hypot(a, b)); jx = a / d; jy = b / d; knob.style.transform = `translate(${jx * 34}px,${jy * 34}px)`; };
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); js(e); }); stick.addEventListener('pointermove', e => { if (e.pointerId === sid) js(e); });
  for (const n of ['pointerup', 'pointercancel']) stick.addEventListener(n, () => { sid = null; jx = jy = 0; knob.style.transform = ''; });
  P.face = l => { ty = P.yaw = Math.atan2(-(l.x - P.x), -(l.z - P.z)); tp = P.pit = Math.atan2(l.y - P.eye, Math.hypot(l.x - P.x, l.z - P.z)); };
  P.look = (dx, dz, up) => { const a = Math.atan2(-dx, -dz); ty = P.yaw + Math.atan2(Math.sin(a - P.yaw), Math.cos(a - P.yaw)); tp = up; };
  P.put = s => { P.seat = P.climb = P.hop = null; P.y = P.yy = P.vy = 0; P.x = s.p.x; P.z = s.p.z; P.vx = P.vz = push = 0; P.face(s.l); };
  P.sit = s => { if (!P.seat) P.stand = { x: P.x, z: P.z }; P.seat = s; push = 0; const a = Math.atan2(-(s.l.x - s.p.x), -(s.l.z - s.p.z)); ty = P.yaw + Math.atan2(Math.sin(a - P.yaw), Math.cos(a - P.yaw)); tp = Math.atan2(s.l.y - s.p.y, Math.hypot(s.l.x - s.p.x, s.l.z - s.p.z)); };
  P.stop = () => { for (const k in keys) keys[k] = 0; push = jx = jy = 0; };
  /* up on the roofs: stay on a roof, step or drop to a lower one, and climb to a higher one with P.ledge */
  const roofAt = (x, z) => { let b = null; for (const r of S.roofs) if (x > r.x0 - .06 && x < r.x1 + .06 && z > r.z0 - .06 && z < r.z1 + .06 && (!b || r.h > b.h)) b = r; return b; };
  const freeRoof = (x, z) => { for (const [a, b] of [[0, 0], [.36, 0], [-.36, 0], [0, .36], [0, -.36]]) { const r = roofAt(x + a, z + b); if (!r || r.h > P.y + .55) return false; } return !S.tops.some(s => Math.abs(s.h - P.y) < .6 && x > s.x0 - .3 && x < s.x1 + .3 && z > s.z0 - .3 && z < s.z1 + .3); };
  P.y = P.yy = P.vy = 0; P.hop = null;
  P.land = (x, y, z) => { P.seat = P.climb = P.hop = null; P.x = x; P.z = z; P.y = P.yy = y; P.vx = P.vz = P.vy = push = 0; };
  P.ledge = () => { if (P.y < 1 || P.seat || P.hop) return null; const a = -Math.sin(P.yaw), b = -Math.cos(P.yaw), r = roofAt(P.x + a * .9, P.z + b * .9); if (!r || r.h < P.y + .55) return null; const o = P.y, x = P.x + a * 1.5, z = P.z + b * 1.5; P.y = r.h; const ok = freeRoof(x, z); P.y = o; return ok ? { x, z, y: r.h } : null; };
  P.mantle = t => { P.hop = { a: [P.x, P.yy, P.z], b: [t.x, t.y, t.z], t: 0, d: .5 + (t.y - P.y) * .3 }; P.vx = P.vz = push = 0; };
  const R = .3, free = (x, z) => { if (P.y > 1) return freeRoof(x, z); for (const s of S.solids) { if (!s.on) continue; const a = Math.max(s.x0, Math.min(x, s.x1)) - x, b = Math.max(s.z0, Math.min(z, s.z1)) - z; if (a * a + b * b < R * R) return false; } return Math.abs(x) < 27 && z < P.zMax && z > P.zMin; };
  P.free = free; P.keys = keys;
  P.step = dt => {
    const e = r => 1 - Math.exp(-r * dt); ty += ((keys.tl ? 1 : 0) - (keys.tr ? 1 : 0)) * 1.9 * dt; P.yaw += (ty - P.yaw) * e(16); P.pit += (tp - P.pit) * e(16); if (P.touch && jy < -.3) tp += (.02 - tp) * e(.35);
    const f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - jy + Math.max(-1, Math.min(1, push)), s = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + jx, n = Math.max(1, Math.hypot(f, s)), sp = keys.run ? 5.4 : 3; push *= Math.exp(-2.2 * dt); if (Math.abs(push) < .03) push = 0;
    if (P.seat && Math.hypot(f, s) > .25) { P.x = P.stand.x; P.z = P.stand.z; P.seat = null; }
    const c = Math.cos(P.yaw), q = Math.sin(P.yaw), still = P.seat || P.hop, wx = still ? 0 : (-q * f + c * s) / n * sp, wz = still ? 0 : (-c * f - q * s) / n * sp; P.vx += (wx - P.vx) * e(9); P.vz += (wz - P.vz) * e(9);
    const m = Math.max(1, Math.ceil(Math.hypot(P.vx, P.vz) * dt / .12)), ox = P.x, oz = P.z; for (let i = 0; i < m; i++) { const a = P.vx * dt / m, b = P.vz * dt / m; if (free(P.x + a, P.z)) P.x += a; else P.vx = 0; if (free(P.x, P.z + b)) P.z += b; else P.vz = 0; }
    if (P.hop) { const h = P.hop, s = q => q * q * (3 - 2 * q); h.t = Math.min(1, h.t + dt / h.d); const u = s(Math.min(1, h.t / .75)), v = s(Math.max(0, (h.t - .6) / .4)); P.x = h.a[0] + (h.b[0] - h.a[0]) * v; P.z = h.a[2] + (h.b[2] - h.a[2]) * v; P.yy = h.a[1] + (h.b[1] - h.a[1]) * u; if (h.t === 1) { P.y = P.yy = h.b[1]; P.hop = null; } }
    else if (P.y > 1) { P.y = roofAt(P.x, P.z)?.h ?? P.y; if (P.yy > P.y + .01) { P.vy += 12 * dt; P.yy = Math.max(P.y, P.yy - P.vy * dt); } else { P.vy = 0; P.yy += (P.y - P.yy) * e(12); } }
    const d = Math.hypot(P.x - ox, P.z - oz); P.moved += d; bobK += ((d / dt > .6 ? 1 : 0) - bobK) * e(6); seatK += ((P.seat ? 1 : 0) - seatK) * e(3.2);
    const st = P.seat || P.last, k = seatK * seatK * (3 - 2 * seatK); if (P.seat) P.last = P.seat; if (st) { if (seatK < .02 || !P.sp) P.sp = st.p.clone(); else P.sp.lerp(st.p, e(3.4)); }
    const bob = P.calm ? 0 : Math.sin(P.moved * 4.3) * .018 * bobK; cam.position.set(P.x, P.yy + P.eye + bob, P.z); if (st && k > .001) cam.position.lerp(P.sp, k); cam.rotation.set(P.pit, P.yaw, 0, 'YXZ');
  };
  return P;
};
