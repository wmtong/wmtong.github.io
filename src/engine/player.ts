/* Walking and looking: keys, mouse, wheel, touch stick. Circle against boxes for walls. */
import * as T from 'three';
import type { Player, Roof, Seat, Store } from '../types';
export const makePlayer = (cam: T.PerspectiveCamera, cv: HTMLCanvasElement, S: Store, stick: HTMLElement): Player => {
  const P = {
    x: 0,
    z: 1,
    yaw: 0,
    pit: 0.03,
    vx: 0,
    vz: 0,
    eye: 1.64,
    seat: null,
    flick: null,
    on: false,
    moved: 0,
    touch: false,
    zMax: 13,
    zMin: -200,
    calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
    stand: { x: 0, z: 1 },
  } as unknown as Player; /* the methods are filled in below */
  const keys: Record<string, number> = {};
  let ty = 0;
  let tp = 0.03;
  let push = 0;
  let jx = 0;
  let jy = 0;
  let seatK = 0;
  let bobK = 0;
  const typing = (e: Event) => /INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName);
  const code: Record<string, string> = {
    KeyW: 'f',
    ArrowUp: 'f',
    KeyS: 'b',
    ArrowDown: 'b',
    KeyA: 'l',
    KeyD: 'r',
    ArrowLeft: 'tl',
    ArrowRight: 'tr',
    ShiftLeft: 'run',
    KeyQ: 'tl',
  };
  addEventListener('keydown', (e) => {
    const k = code[e.code];
    if (k && P.on && !typing(e) && !e.ctrlKey && !e.metaKey) {
      keys[k] = 1;
      if (e.code.startsWith('Arrow')) {
        e.preventDefault();
      }
    }
  });
  addEventListener('keyup', (e) => {
    const k = code[e.code];
    if (k) {
      keys[k] = 0;
    }
  });
  addEventListener('blur', () => {
    for (const k in keys) {
      keys[k] = 0;
    }
  });
  addEventListener(
    'wheel',
    (e) => {
      if (P.on && !P.flick && !e.ctrlKey && !(e.target as HTMLElement).closest?.('[data-ui]')) {
        push = Math.max(-5, Math.min(5, push - e.deltaY * (e.deltaMode ? 0.16 : 0.006)));
      }
    },
    { passive: true },
  );
  /* a flick is the last moment of a swipe: how fast it was going, and where it was headed */
  const SWIPE = 90;
  let swipe: { id: number; at: [x: number, y: number, t: number][] } | null = null;
  const release = (e: PointerEvent) => {
    const at = swipe!.at;
    swipe = null;
    at.push([e.clientX, e.clientY, e.timeStamp]);
    const now = at.at(-1)!;
    const then = at.findLast((q) => now[2] - q[2] >= SWIPE) ?? at[0];
    const dt = Math.max(8, now[2] - then[2]) / 1000;
    const vx = (now[0] - then[0]) / dt;
    const vy = (then[1] - now[1]) / dt;
    const h = innerHeight;
    if (vy < h * 0.35 || Math.hypot(now[0] - at[0][0], now[1] - at[0][1]) < 24) {
      return;
    }
    /* it carries on a little past your finger */
    const px = now[0] + vx * 0.07;
    const py = now[1] - vy * 0.07;
    const dir = new T.Vector3((px / innerWidth) * 2 - 1, 1 - (py / h) * 2, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize();
    P.flick?.({ vx: vx / h, vy: vy / h, eye: cam.position.clone(), dir });
  };
  const pt = new Map<number, [number, number]>();
  cv.addEventListener('pointerdown', (e) => {
    if (!P.on) {
      return;
    }
    P.touch = e.pointerType !== 'mouse';
    cv.setPointerCapture(e.pointerId);
    if (P.flick) {
      swipe ??= { id: e.pointerId, at: [[e.clientX, e.clientY, e.timeStamp]] };
      return;
    }
    pt.set(e.pointerId, [e.clientX, e.clientY]);
  });
  cv.addEventListener('pointermove', (e) => {
    if (swipe?.id === e.pointerId) {
      for (const q of [...(e.getCoalescedEvents?.() ?? []), e]) {
        swipe.at.push([q.clientX, q.clientY, q.timeStamp]);
      }
      return;
    }
    const q = pt.get(e.pointerId);
    if (!q) {
      return;
    }
    const s = (P.touch ? 0.0052 : 0.0036) * (cam.fov / 60);
    ty += (e.clientX - q[0]) * s;
    tp = Math.max(-1.2, Math.min(1.2, tp + (e.clientY - q[1]) * s));
    q[0] = e.clientX;
    q[1] = e.clientY;
  });
  for (const n of ['pointerup', 'pointercancel'] as const) {
    cv.addEventListener(n, (e) => {
      pt.delete(e.pointerId);
      if (swipe?.id === e.pointerId) {
        if (n === 'pointerup' && P.flick) {
          release(e);
        }
        swipe = null;
      }
    });
  }
  const knob = stick.firstElementChild as HTMLElement;
  let sid: number | null = null;
  const js = (e: PointerEvent) => {
    const r = stick.getBoundingClientRect();
    const a = ((e.clientX - r.left) / r.width) * 2 - 1;
    const b = ((e.clientY - r.top) / r.height) * 2 - 1;
    const d = Math.max(1, Math.hypot(a, b));
    jx = a / d;
    jy = b / d;
    knob.style.transform = `translate(${jx * 34}px,${jy * 34}px)`;
  };
  stick.addEventListener('pointerdown', (e) => {
    sid = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    js(e);
  });
  stick.addEventListener('pointermove', (e) => {
    if (e.pointerId === sid) {
      js(e);
    }
  });
  for (const n of ['pointerup', 'pointercancel'] as const) {
    stick.addEventListener(n, () => {
      sid = null;
      jx = jy = 0;
      knob.style.transform = '';
    });
  }
  P.face = (l) => {
    ty = P.yaw = Math.atan2(-(l.x - P.x), -(l.z - P.z));
    tp = P.pit = Math.atan2(l.y - P.eye, Math.hypot(l.x - P.x, l.z - P.z));
  };
  P.look = (dx, dz, up) => {
    const a = Math.atan2(-dx, -dz);
    ty = P.yaw + Math.atan2(Math.sin(a - P.yaw), Math.cos(a - P.yaw));
    tp = up;
  };
  P.put = (s) => {
    P.seat = P.climb = P.hop = null;
    P.y = P.yy = P.vy = 0;
    P.x = s.p.x;
    P.z = s.p.z;
    P.vx = P.vz = push = 0;
    P.face(s.l);
  };
  P.sit = (s) => {
    if (!P.seat) {
      P.stand = { x: P.x, z: P.z };
    }
    P.seat = s;
    push = 0;
    const a = Math.atan2(-(s.l.x - s.p.x), -(s.l.z - s.p.z));
    ty = P.yaw + Math.atan2(Math.sin(a - P.yaw), Math.cos(a - P.yaw));
    tp = Math.atan2(s.l.y - s.p.y, Math.hypot(s.l.x - s.p.x, s.l.z - s.p.z));
  };
  P.stop = () => {
    for (const k in keys) {
      keys[k] = 0;
    }
    push = jx = jy = 0;
  };
  /* up on the roofs: stay on a roof, step or drop to a lower one, and climb to a higher one with P.ledge */
  const roofAt = (x: number, z: number): Roof | null => {
    let b: Roof | null = null;
    for (const r of S.roofs) {
      if (x > r.x0 - 0.06 && x < r.x1 + 0.06 && z > r.z0 - 0.06 && z < r.z1 + 0.06 && (!b || r.h > b.h)) {
        b = r;
      }
    }
    return b;
  };
  const freeRoof = (x: number, z: number) => {
    for (const [a, b] of [
      [0, 0],
      [0.36, 0],
      [-0.36, 0],
      [0, 0.36],
      [0, -0.36],
    ]) {
      const r = roofAt(x + a, z + b);
      if (!r || r.h > P.y + 0.55) {
        return false;
      }
    }
    return !S.tops.some(
      (s) => Math.abs(s.h - P.y) < 0.6 && x > s.x0 - 0.3 && x < s.x1 + 0.3 && z > s.z0 - 0.3 && z < s.z1 + 0.3,
    );
  };
  P.y = P.yy = P.vy = 0;
  P.hop = null;
  P.land = (x, y, z) => {
    P.seat = P.climb = P.hop = null;
    P.x = x;
    P.z = z;
    P.y = P.yy = y;
    P.vx = P.vz = P.vy = push = 0;
  };
  P.ledge = () => {
    if (P.y < 1 || P.seat || P.hop) {
      return null;
    }
    const a = -Math.sin(P.yaw);
    const b = -Math.cos(P.yaw);
    const r = roofAt(P.x + a * 0.9, P.z + b * 0.9);
    if (!r || r.h < P.y + 0.55) {
      return null;
    }
    const o = P.y;
    const x = P.x + a * 1.5;
    const z = P.z + b * 1.5;
    P.y = r.h;
    const ok = freeRoof(x, z);
    P.y = o;
    return ok ? { x, z, y: r.h } : null;
  };
  P.mantle = (t) => {
    P.hop = { a: [P.x, P.yy, P.z], b: [t.x, t.y, t.z], t: 0, d: 0.5 + (t.y - P.y) * 0.3 };
    P.vx = P.vz = push = 0;
  };
  const R = 0.3;
  const free = (x: number, z: number) => {
    if (P.y > 1) {
      return freeRoof(x, z);
    }
    for (const s of S.solids) {
      if (!s.on) {
        continue;
      }
      const a = Math.max(s.x0, Math.min(x, s.x1)) - x;
      const b = Math.max(s.z0, Math.min(z, s.z1)) - z;
      if (a * a + b * b < R * R) {
        return false;
      }
    }
    return Math.abs(x) < 27 && z < P.zMax && z > P.zMin;
  };
  P.free = free;
  P.keys = keys;
  P.step = (dt) => {
    const e = (r: number) => 1 - Math.exp(-r * dt);
    if (!P.flick) {
      ty += ((keys.tl ? 1 : 0) - (keys.tr ? 1 : 0)) * 1.9 * dt;
    }
    P.yaw += (ty - P.yaw) * e(16);
    P.pit += (tp - P.pit) * e(16);
    if (P.touch && jy < -0.3) {
      tp += (0.02 - tp) * e(0.35);
    }
    const f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - jy + Math.max(-1, Math.min(1, push));
    const s = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + jx;
    const n = Math.max(1, Math.hypot(f, s));
    const sp = keys.run ? 5.4 : 3;
    push *= Math.exp(-2.2 * dt);
    if (Math.abs(push) < 0.03) {
      push = 0;
    }
    if (P.seat && Math.hypot(f, s) > 0.25) {
      P.x = P.stand.x;
      P.z = P.stand.z;
      P.seat = null;
    }
    const c = Math.cos(P.yaw);
    const q = Math.sin(P.yaw);
    const still = P.seat || P.hop;
    const wx = still ? 0 : ((-q * f + c * s) / n) * sp;
    const wz = still ? 0 : ((-c * f - q * s) / n) * sp;
    P.vx += (wx - P.vx) * e(9);
    P.vz += (wz - P.vz) * e(9);
    const m = Math.max(1, Math.ceil((Math.hypot(P.vx, P.vz) * dt) / 0.12));
    const ox = P.x;
    const oz = P.z;
    for (let i = 0; i < m; i++) {
      const a = (P.vx * dt) / m;
      const b = (P.vz * dt) / m;
      if (free(P.x + a, P.z)) {
        P.x += a;
      } else {
        P.vx = 0;
      }
      if (free(P.x, P.z + b)) {
        P.z += b;
      } else {
        P.vz = 0;
      }
    }
    if (P.hop) {
      const h = P.hop;
      const s = (q: number) => q * q * (3 - 2 * q);
      h.t = Math.min(1, h.t + dt / h.d);
      const u = s(Math.min(1, h.t / 0.75));
      const v = s(Math.max(0, (h.t - 0.6) / 0.4));
      P.x = h.a[0] + (h.b[0] - h.a[0]) * v;
      P.z = h.a[2] + (h.b[2] - h.a[2]) * v;
      P.yy = h.a[1] + (h.b[1] - h.a[1]) * u;
      if (h.t === 1) {
        P.y = P.yy = h.b[1];
        P.hop = null;
      }
    } else if (P.y > 1) {
      P.y = roofAt(P.x, P.z)?.h ?? P.y;
      if (P.yy > P.y + 0.01) {
        P.vy += 12 * dt;
        P.yy = Math.max(P.y, P.yy - P.vy * dt);
      } else {
        P.vy = 0;
        P.yy += (P.y - P.yy) * e(12);
      }
    }
    const d = Math.hypot(P.x - ox, P.z - oz);
    P.moved += d;
    bobK += ((d / dt > 0.6 ? 1 : 0) - bobK) * e(6);
    seatK += ((P.seat ? 1 : 0) - seatK) * e(3.2);
    const st: Seat | undefined = P.seat ?? P.last;
    const k = seatK * seatK * (3 - 2 * seatK);
    if (P.seat) {
      P.last = P.seat;
    }
    if (st) {
      if (seatK < 0.02 || !P.sp) {
        P.sp = st.p.clone();
      } else {
        P.sp.lerp(st.p, e(3.4));
      }
    }
    const bob = P.calm ? 0 : Math.sin(P.moved * 4.3) * 0.018 * bobK;
    cam.position.set(P.x, P.yy + P.eye + bob, P.z);
    if (st && P.sp && k > 0.001) {
      cam.position.lerp(P.sp, k);
    }
    cam.rotation.set(P.pit, P.yaw, 0, 'YXZ');
  };
  return P;
};
