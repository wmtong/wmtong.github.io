/* Hands-on games for the Entertainment Room: a basketball shoot-out and a dartboard. Both are played by walking up to them. */
import * as T from 'three';
import { keep } from '../dom';
import type { Kit, MeshOptions, Triple } from '../types';

/* words, where (0 to 1 across and down), size, and colour */
type Words = [text: string, x: number, y: number, size: number, color?: string][];
const best = (k: string) => Number(keep.get(k)) || 0;
/* a lit sign whose words can change while you play */
const board = (k: Kit, x: number, y: number, z: number, w: number, h: number, o?: MeshOptions) => {
  const c = document.createElement('canvas');
  c.width = Math.round(w * 400);
  c.height = Math.round(h * 400);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  const g = c.getContext('2d')!;
  k.panel(new T.MeshBasicMaterial({ map: t }), x, y, z, w, h, o);
  let was = '';
  return (lines: Words) => {
    const key = JSON.stringify(lines);
    if (key === was) {
      return;
    }
    was = key;
    g.fillStyle = '#14181f';
    g.fillRect(0, 0, c.width, c.height);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [s, px, py, q, col] of lines) {
      g.font = `700 ${Math.round(q * c.height)}px Figtree,"Segoe UI",sans-serif`;
      g.fillStyle = col || '#ffcf7a';
      g.fillText(s, px * c.width, py * c.height, c.width * 0.94);
    }
    t.needsUpdate = true;
  };
};

/* x: middle of the lane. back: the wall behind it. Press E while the bar is inside the marks. */
export const hoops = (k: Kit, x: number, back: number) => {
  const { M } = k;
  const RY = 2.45;
  const RZ = back + 0.5;
  const RR = 0.235;
  const BR = 0.118;
  const SWEET = 0.68;
  const ROUND = 40;
  const red = k.color('#c8452f', 0.5);
  const blue = k.color('#24406e', 0.6);
  const W = 1.66;
  /* the machine */
  for (const s of [-1, 1]) {
    k.box(blue, x + s * (W / 2 + 0.05), 0, back + 1.55, 0.1, 0.95, 2.9);
    k.box(M.iron, x + s * (W / 2 + 0.05), 0.95, back + 0.25, 0.07, 2.5, 0.07);
    k.box(M.iron, x + s * (W / 2 + 0.05), 0.95, back + 2.92, 0.05, 0.05, 0.05);
  }
  k.box(red, x, 0, back + 2.95, W + 0.2, 0.86, 0.12);
  k.box(k.color('#3a3f4a', 0.9), x, 0.42, back + 1.5, W, 0.05, 2.9, { rx: 0.1 });
  k.solid(x, back + 1.55, W + 0.3, 3.1);
  k.box(M.cream, x, 2.3, back + 0.16, 1.3, 0.9, 0.04);
  k.box(red, x, 2.5, back + 0.185, 0.5, 0.02, 0.01);
  k.box(red, x, 2.84, back + 0.185, 0.5, 0.02, 0.01);
  for (const s of [-1, 1]) {
    k.box(red, x + s * 0.24, 2.5, back + 0.185, 0.02, 0.36, 0.01);
  }
  k.box(red, x, RY - 0.06, back + 0.22, 0.14, 0.1, 0.12);
  k.inst(new T.TorusGeometry(RR, 0.013, 10, 36), red, x, RY, RZ, 1, 1, 1, { rx: Math.PI / 2 });
  k.box(red, x, RY - 0.01, RZ - RR - 0.03, 0.1, 0.02, 0.1);
  const net = k.mesh(
    new T.CylinderGeometry(RR, RR * 0.62, 0.36, 12, 3, true),
    new T.MeshBasicMaterial({ color: '#f4f1e6', wireframe: true }),
    x,
    RY - 0.18,
    RZ,
    { cast: false },
  );
  k.light(x, 3.2, back + 1.5, '#fff0d8', 10, { range: 6, day: 0.7, night: 1 });
  const sign = board(k, x, 3.28, back + 0.2, 1.5, 0.5);
  /* the balls */
  const tex = k.paint(128, 64, (c) => {
    c.fillStyle = '#d9772f';
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = '#3a2013';
    c.lineWidth = 2.4;
    for (const [a, b, d, e] of [
      [0, 32, 128, 32],
      [0, 0, 0, 64],
      [64, 0, 64, 64],
    ]) {
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(d, e);
      c.stroke();
    }
    for (const q of [32, 96]) {
      c.beginPath();
      c.ellipse(q, 32, 18, 34, 0, 0, 7);
      c.stroke();
    }
  });
  const geo = new T.SphereGeometry(BR, 22, 16);
  const mat = k.print(tex, 0, 0, { roughness: 0.8 });
  const rest = (i: number) => [x - 0.54 + i * 0.36, 0.6, back + 2.66];
  const balls = [0, 1, 2, 3].map((i) => {
    const r = rest(i);
    return {
      i,
      m: k.mesh(geo, mat, ...r),
      x: r[0],
      y: r[1],
      z: r[2],
      vx: 0,
      vy: 0,
      vz: 0,
      t: -1,
      in: 0,
      rim: 0,
      miss: false,
    };
  });
  let on = false;
  let left = 0;
  let score = 0;
  let run = 0;
  let pt = 0;
  let pw = 0;
  let top = best('hoops');
  let swish = 0;
  let near = false;
  const show = () =>
    sign(
      on
        ? [
            [String(score), 0.26, 0.54, 0.62],
            [`${Math.ceil(left)}s`, 0.74, 0.54, 0.44, '#9fe0d0'],
          ]
        : [
            ['SHOOT-OUT', 0.5, 0.32, 0.34],
            [top ? `Best ${top}` : '40 seconds', 0.5, 0.72, 0.28, '#9fe0d0'],
          ],
    );
  show();
  k.action(
    x,
    back + 3.75,
    () => (on ? 'Shoot' : 'Start the shoot-out'),
    (c) => {
      if (!on) {
        on = true;
        left = ROUND;
        score = run = 0;
        pt = 0;
        c.ui.say('Press E or tap Shoot when the bar is inside the marks.');
        c.sound.hit('bandpass', 900, 3, 0.4, 0.2);
        return;
      }
      const b = balls.find((q) => q.t < 0);
      if (!b) {
        return;
      }
      const me = k.local(c.player.x, c.player.z);
      const d = k.dir(c.player.yaw);
      const px = me.x + d.x * 0.3;
      const pz = me.z + d.z * 0.3;
      const py = 1.62;
      let tx = x - px;
      let tz = RZ - pz;
      const far = Math.hypot(tx, tz);
      tx /= far;
      tz /= far;
      /* mostly helped toward the rim, but facing the wrong way still misses */
      const off = Math.atan2(d.x * tz - d.z * tx, d.x * tx + d.z * tz);
      const miss = Math.abs(off) < 0.12 ? off * 0.1 : off * 0.8;
      const ca = Math.cos(-miss);
      const sa = Math.sin(-miss);
      const ux = tx * ca - tz * sa;
      const uz = tx * sa + tz * ca;
      const A = 1.0;
      const v = Math.sqrt((9.8 * far * far) / (2 * Math.cos(A) ** 2 * (far * Math.tan(A) - (RY - py))));
      const e = pw - SWEET;
      const s = v * (1 + (Math.abs(e) < 0.06 ? e * 0.12 : e * 0.62));
      Object.assign(b, {
        x: px,
        y: py,
        z: pz,
        vx: ux * Math.cos(A) * s,
        vy: Math.sin(A) * s,
        vz: uz * Math.cos(A) * s,
        t: 0,
        in: 0,
        rim: 0,
      });
      c.sound.hit('bandpass', 420, 1.4, 0.22, 0.06);
    },
    { r: 1.5 },
  );
  k.tick((dt, t, c) => {
    const me = k.local(c.player.x, c.player.z);
    const was = near;
    near = on && Math.abs(me.x - x) < 2.2 && Math.abs(me.z - back - 3.9) < 2.4;
    if (near) {
      pt += dt;
      pw = 0.5 - 0.5 * Math.cos(pt * 3.4);
      c.ui.meter(pw, SWEET);
    } else if (was) {
      c.ui.meter(null);
    }
    if (on) {
      left -= dt;
      if (left <= 0) {
        on = false;
        c.ui.meter(null);
        near = false;
        const rec = score > top;
        if (rec) {
          keep.set('hoops', (top = score));
        }
        c.ui.say(rec ? `${score} points. That’s your best yet.` : `${score} points. Your best is ${top}.`);
        c.sound.hit('lowpass', 300, 2, 1, 0.5);
      }
      show();
    }
    swish = Math.max(0, swish - dt * 2.4);
    net.scale.set(1 - swish * 0.16, 1 + swish * 0.28, 1 - swish * 0.16);
    for (const b of balls) {
      if (b.t < 0) {
        continue;
      }
      b.t += dt;
      const n = Math.max(1, Math.ceil(dt / 0.005));
      const s = dt / n;
      for (let i = 0; i < n; i++) {
        const y0 = b.y;
        b.vy -= 9.8 * s;
        b.x += b.vx * s;
        b.y += b.vy * s;
        b.z += b.vz * s;
        const dx = b.x - x;
        const dz = b.z - RZ;
        const r = Math.hypot(dx, dz) || 1e-6; /* the rim is a ring: bounce off its nearest point */
        const qx = x + (dx / r) * RR;
        const qz = RZ + (dz / r) * RR;
        const nx = b.x - qx;
        const ny = b.y - RY;
        const nz = b.z - qz;
        const q = Math.hypot(nx, ny, nz);
        if (q < BR + 0.012 && q > 1e-6) {
          const vn = (b.vx * nx + b.vy * ny + b.vz * nz) / q;
          if (vn < 0) {
            b.vx -= (1.55 * vn * nx) / q;
            b.vy -= (1.55 * vn * ny) / q;
            b.vz -= (1.55 * vn * nz) / q;
            if (vn < -0.6) {
              b.rim = 1;
              c.sound.hit('bandpass', 1500, 9, 0.18, 0.12);
            }
          }
          const g = (BR + 0.012 - q) / q;
          b.x += nx * g;
          b.y += ny * g;
          b.z += nz * g;
        }
        if (b.z < back + 0.18 + BR && b.y > 2.2 && b.y < 3.25 && Math.abs(dx) < 0.72 && b.vz < 0) {
          b.z = back + 0.18 + BR;
          b.vz *= -0.62;
          c.sound.hit('lowpass', 260, 2, 0.5, 0.08);
        } else if (b.z < back + BR + 0.05) {
          b.z = back + BR + 0.05;
          b.vz = Math.abs(b.vz) * 0.5;
        }
        if (!b.in && y0 >= RY && b.y < RY && r < RR - 0.03) {
          b.in = 1;
          swish = 1;
          run++;
          const p = left < 10 ? 3 : 2;
          score += on ? p : 0;
          c.sound.hit('highpass', 2600, 1, b.rim ? 0.25 : 0.5, 0.22);
          if (on && run === 3) {
            c.ui.say('Three in a row!');
          }
          if (b.y > RY - 0.4) {
            b.vx *= 0.35;
            b.vz *= 0.35;
          }
        }
        const fl = 0.62 + BR - (b.z - back - 1.5) * -0.02;
        if (b.y < 0.6 + BR && Math.abs(dx) < W / 2 && b.z < back + 2.9) {
          b.y = 0.6 + BR;
          b.vy = Math.abs(b.vy) * 0.45;
          b.vz = Math.max(b.vz, 0.9);
          b.vx *= 0.8;
          if (!b.in && !b.miss) {
            b.miss = true;
            run = 0;
          }
        } else if (b.y < BR) {
          b.y = BR;
          b.vy = Math.abs(b.vy) * 0.6;
          b.vx *= 0.8;
          b.vz *= 0.8;
          if (!b.in) {
            run = 0;
          }
        }
        if (b.y < 2 && Math.abs(dx) > W / 2 - BR && Math.abs(dx) < W / 2 + BR && b.z < back + 3) {
          b.vx = -Math.sign(dx) * Math.abs(b.vx) * 0.5;
          b.x = x + Math.sign(dx) * (Math.abs(dx) < W / 2 ? W / 2 - BR : W / 2 + BR);
        }
      }
      b.m.rotation.x -= dt * 7 * Math.min(1, Math.abs(b.vz));
      if (b.t > 2.1) {
        const r = rest(b.i);
        Object.assign(b, { x: r[0], y: r[1], z: r[2], t: -1, miss: false });
      }
      b.m.position.set(b.x, b.y, b.z);
    }
  }, 16);
};

/* wall: the x of the wall the board hangs on (it faces -x). Look where you want to throw, and press E. */
export const darts = (k: Kit, wall: number, z: number) => {
  const { M } = k;
  const Y = 1.73;
  const R = 0.3;
  const S = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const ring = [0.04, 0.095, 0.56, 0.63, 0.93, 1];
  type Band = [radius: number, color: string];
  const face = k.paint(768, 768, (c, w) => {
    const m = w / 2;
    const q = m * 0.8;
    c.fillStyle = '#17181a';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 20; i++) {
      const a = ((i - 0.5) * Math.PI) / 10 - Math.PI / 2;
      const b = a + Math.PI / 10;
      const bands: Band[] = [
        [1, i % 2 ? '#2f7a4c' : '#b8352d'],
        [0.93, i % 2 ? '#e9dcb8' : '#1c1c1e'],
        [0.63, i % 2 ? '#2f7a4c' : '#b8352d'],
        [0.56, i % 2 ? '#e9dcb8' : '#1c1c1e'],
      ];
      for (const [r, col] of bands) {
        c.beginPath();
        c.moveTo(m, m);
        c.arc(m, m, q * r, a, b);
        c.fillStyle = col;
        c.fill();
      }
      c.fillStyle = '#f2ead6';
      c.font = `700 ${w * 0.062}px Figtree,sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const t = (a + b) / 2;
      c.fillText(String(S[i]), m + Math.cos(t) * q * 1.12, m + Math.sin(t) * q * 1.12);
    }
    const middle: Band[] = [
      [0.095, '#2f7a4c'],
      [0.04, '#b8352d'],
    ];
    for (const [r, col] of middle) {
      c.beginPath();
      c.arc(m, m, q * r, 0, 7);
      c.fillStyle = col;
      c.fill();
    }
  });
  k.mesh(new T.CircleGeometry(R / 0.8, 48), k.print(face, 0.08, 0.2, { roughness: 0.95 }), wall - 0.075, Y, z, {
    ry: -Math.PI / 2,
    cast: false,
  });
  k.inst(new T.CylinderGeometry(1, 1, 1, 40), M.ink, wall - 0.04, Y, z, R / 0.8 + 0.02, 0.066, R / 0.8 + 0.02, {
    rz: Math.PI / 2,
  });
  k.box(M.walnut, wall - 0.012, Y - 0.62, z, 0.02, 1.24, 1.3);
  const X = wall - 0.08;
  const OCHE = wall - 2.37;
  k.box(M.cream, OCHE, 0.022, z, 0.05, 0.004, 1);
  k.light(wall - 0.9, 2.7, z, '#fff0d4', 7, { range: 4, day: 0.7, night: 1 });
  const sign = board(k, wall - 0.03, 2.5, z, 1.1, 0.34, { ry: -Math.PI / 2 });
  const aim = k.mesh(
    new T.RingGeometry(0.014, 0.022, 24),
    new T.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, depthTest: false }),
    X - 0.01,
    Y,
    z,
    { ry: -Math.PI / 2, cast: false },
  );
  aim.visible = false;
  const made = [0, 1, 2].map((i) => {
    const g = new T.Group();
    k.group.add(g);
    const col = k.color(['#c8452f', '#2f6fb0', '#3f8a55'][i], 0.6);
    k.mesh(new T.CylinderGeometry(0.004, 0.002, 0.05, 8), M.steel, 0.02, 0, 0, {
      rz: -Math.PI / 2,
      parent: g,
      cast: false,
    });
    k.mesh(new T.CylinderGeometry(0.009, 0.009, 0.06, 10), M.brass, -0.035, 0, 0, {
      rz: Math.PI / 2,
      parent: g,
      cast: false,
    });
    k.mesh(new T.CylinderGeometry(0.004, 0.004, 0.07, 8), M.ink, -0.1, 0, 0, {
      rz: Math.PI / 2,
      parent: g,
      cast: false,
    });
    for (const r of [0, Math.PI / 2]) {
      k.mesh(new T.BoxGeometry(0.06, 0.085, 0.003), col, -0.14, 0, 0, { rx: r, parent: g, cast: false });
    }
    g.visible = false;
    /* a and b: where the throw starts and lands */
    return { g, t: 0, a: [0, 0, 0] as Triple, b: [0, 0, 0] as Triple };
  });
  let n = 0;
  let sum = 0;
  let top = best('darts');
  let near = false;
  let hx = 0;
  let hy = 0;
  const show = (s?: Words) =>
    sign(
      s || [
        ['DARTS', 0.5, 0.34, 0.42],
        [top ? `Best of three: ${top}` : 'Three darts', 0.5, 0.74, 0.28, '#9fe0d0'],
      ],
    );
  show();
  const worth = (a: number, b: number): [points: number, say: string] => {
    const r = Math.hypot(a, b) / R;
    if (r > 1) {
      return [0, 'Off the board'];
    }
    if (r < ring[0]) {
      return [50, 'Bullseye!'];
    }
    if (r < ring[1]) {
      return [25, 'Outer bull, 25'];
    }
    const v = S[Math.round(((Math.atan2(a, b) / Math.PI) * 10 + 20) % 20) % 20];
    return r > ring[4] ? [v * 2, `Double ${v}`] : r > ring[2] && r < ring[3] ? [v * 3, `Triple ${v}`] : [v, String(v)];
  };
  k.action(
    OCHE,
    z,
    () => (n === 3 ? 'Collect the darts' : 'Throw'),
    (c) => {
      if (n === 3) {
        n = sum = 0;
        made.forEach((d) => {
          d.g.visible = false;
        });
        show();
        return;
      }
      const d = made[n++];
      const me = k.local(c.player.x, c.player.z);
      Object.assign(d, { t: 0.001, a: [me.x + 0.3, 1.5, me.z + 0.12], b: [X, hy, hx] });
      d.g.visible = true;
      c.sound.hit('highpass', 1800, 1, 0.1, 0.08);
      setTimeout(() => {
        const [v, s] = worth(hxAt(d), d.b[1] - Y);
        sum += v;
        c.sound.hit('lowpass', v ? 420 : 200, 3, 0.9, 0.06);
        if (n === 3) {
          const rec = sum > top;
          if (rec) {
            keep.set('darts', (top = sum));
          }
          c.ui.say(`${s}. ${sum} with three darts${rec ? ', your best yet' : ''}.`);
        } else {
          c.ui.say(s);
        }
        show([[String(sum), 0.5, 0.5, 0.7]]);
      }, 260);
    },
    { r: 1.05 },
  );
  const hxAt = (d: { b: Triple }) => d.b[2] - z;
  k.tick((dt, t, c) => {
    const me = k.local(c.player.x, c.player.z);
    const d = k.dir(c.player.yaw);
    near = n < 3 && Math.hypot(me.x - OCHE, me.z - z) < 1.05 && d.x > 0.5;
    aim.visible = near;
    if (near) {
      const f = (X - me.x) / d.x;
      const y = 1.6 + Math.tan(c.player.pit) * f;
      const px = me.z + d.z * f;
      const w = 0.05;
      hx = Math.max(z - 0.62, Math.min(z + 0.62, px + (Math.sin(t * 2.3) * 0.7 + Math.sin(t * 3.7) * 0.4) * w));
      hy = Math.max(Y - 0.6, Math.min(Y + 0.6, y + (Math.cos(t * 1.9) * 0.7 + Math.sin(t * 4.3) * 0.4) * w));
      aim.position.set(X - 0.012, hy, hx);
    }
    for (const q of made) {
      if (!q.t) {
        continue;
      }
      q.t += dt;
      const u = Math.min(1, q.t / 0.26);
      q.g.position.set(
        q.a[0] + (q.b[0] - q.a[0]) * u,
        q.a[1] + (q.b[1] - q.a[1]) * u + Math.sin(u * Math.PI) * 0.12,
        q.a[2] + (q.b[2] - q.a[2]) * u,
      );
      if (u === 1) {
        q.t = 0;
      }
    }
  }, 14);
};
