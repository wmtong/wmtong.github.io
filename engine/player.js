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
  P.put = s => { P.seat = null; P.x = s.p.x; P.z = s.p.z; P.vx = P.vz = push = 0; P.face(s.l); };
  P.sit = s => { if (!P.seat) P.stand = { x: P.x, z: P.z }; P.seat = s; push = 0; const a = Math.atan2(-(s.l.x - s.p.x), -(s.l.z - s.p.z)); ty = P.yaw + Math.atan2(Math.sin(a - P.yaw), Math.cos(a - P.yaw)); tp = Math.atan2(s.l.y - s.p.y, Math.hypot(s.l.x - s.p.x, s.l.z - s.p.z)); };
  P.stop = () => { for (const k in keys) keys[k] = 0; push = jx = jy = 0; };
  const R = .3, free = (x, z) => { for (const s of S.solids) { if (!s.on) continue; const a = Math.max(s.x0, Math.min(x, s.x1)) - x, b = Math.max(s.z0, Math.min(z, s.z1)) - z; if (a * a + b * b < R * R) return false; } return Math.abs(x) < 27 && z < P.zMax && z > P.zMin; };
  P.free = free; P.keys = keys;
  P.step = dt => {
    const e = r => 1 - Math.exp(-r * dt); ty += ((keys.tl ? 1 : 0) - (keys.tr ? 1 : 0)) * 1.9 * dt; P.yaw += (ty - P.yaw) * e(16); P.pit += (tp - P.pit) * e(16); if (P.touch && jy < -.3) tp += (.02 - tp) * e(.35);
    const f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - jy + Math.max(-1, Math.min(1, push)), s = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + jx, n = Math.max(1, Math.hypot(f, s)), sp = keys.run ? 5.4 : 3; push *= Math.exp(-2.2 * dt); if (Math.abs(push) < .03) push = 0;
    if (P.seat && Math.hypot(f, s) > .25) { P.x = P.stand.x; P.z = P.stand.z; P.seat = null; }
    const c = Math.cos(P.yaw), q = Math.sin(P.yaw), wx = P.seat ? 0 : (-q * f + c * s) / n * sp, wz = P.seat ? 0 : (-c * f - q * s) / n * sp; P.vx += (wx - P.vx) * e(9); P.vz += (wz - P.vz) * e(9);
    const m = Math.max(1, Math.ceil(Math.hypot(P.vx, P.vz) * dt / .12)), ox = P.x, oz = P.z; for (let i = 0; i < m; i++) { const a = P.vx * dt / m, b = P.vz * dt / m; if (free(P.x + a, P.z)) P.x += a; else P.vx = 0; if (free(P.x, P.z + b)) P.z += b; else P.vz = 0; }
    const d = Math.hypot(P.x - ox, P.z - oz); P.moved += d; bobK += ((d / dt > .6 ? 1 : 0) - bobK) * e(6); seatK += ((P.seat ? 1 : 0) - seatK) * e(3.2);
    const st = P.seat || P.last, k = seatK * seatK * (3 - 2 * seatK); if (P.seat) P.last = P.seat; if (st) { if (seatK < .02 || !P.sp) P.sp = st.p.clone(); else P.sp.lerp(st.p, e(3.4)); }
    const bob = P.calm ? 0 : Math.sin(P.moved * 4.3) * .018 * bobK; cam.position.set(P.x, P.eye + bob, P.z); if (st && k > .001) cam.position.lerp(P.sp, k); cam.rotation.set(P.pit, P.yaw, 0, 'YXZ');
  };
  return P;
};
