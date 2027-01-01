import type { Ctx, Kit, Light, Place } from '../types';
import * as T from 'three';
import { places } from '../content';
import { fence } from '../engine/props';
/* Pick balls up, hit them where you're looking, and hit them again on the bounce. */
interface Ball {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  m: T.Mesh;
  held: boolean;
  /** a moment after a hit when it can't be hit again */
  cool: number;
  /** hit by you and not over the net yet */
  sent: boolean;
}
type Job = { do: 'hit' | 'pick'; b: Ball; t: string };
type Flat = { x: number; z: number };

const tennis = (k: Kit, { W, D, cz }: { W: number; D: number; cz: number }) => {
  const R = 0.034;
  const DR = 0.05;
  const mat = k.color('#d4e14a', 0.9, 0, { emissive: '#3a4008' });
  const geo = new T.SphereGeometry(DR, 16, 12);
  const balls: Ball[] = [
    [-9.1, -2.2],
    [-8.7, -2.7],
    [3, -7],
    [8.4, -13],
    [1.3, -1.9],
    [-1.2, -2.3],
    [-4, -12],
    [6, -4.5],
  ].map(([x, z]) => ({
    x,
    y: DR + 0.02,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    m: k.mesh(geo, mat, x, DR + 0.02, z),
    held: false,
    cool: 0,
    sent: false,
  }));
  let swing = 0;
  let over = 0;
  /* the racket in your hand */
  const rk = new T.Group();
  const arm = new T.Group();
  k.group.add(rk);
  rk.add(arm);
  const dark = k.color('#23345c', 0.4);
  const o = { parent: arm, cast: false };
  k.mesh(new T.TorusGeometry(0.125, 0.009, 8, 32), dark, 0, 0.36, 0, o).scale.y = 1.25;
  k.mesh(new T.CylinderGeometry(0.013, 0.015, 0.24, 10), k.color('#1c1c1e', 0.9), 0, 0, 0, o);
  k.mesh(new T.CylinderGeometry(0.008, 0.011, 0.11, 8), dark, 0, 0.165, 0, o);
  k.mesh(
    new T.PlaneGeometry(0.24, 0.3),
    k.print(
      k.paint(128, 160, (c) => {
        c.beginPath();
        c.ellipse(64, 80, 62, 78, 0, 0, 7);
        c.clip();
        c.strokeStyle = 'rgba(245,243,230,.85)';
        c.lineWidth = 1.4;
        for (let i = 0; i < 160; i += 8) {
          c.beginPath();
          c.moveTo(0, i);
          c.lineTo(128, i);
          c.moveTo(i, 0);
          c.lineTo(i, 160);
          c.stroke();
        }
      }),
      0,
      0,
      { transparent: true, side: T.DoubleSide, depthWrite: false },
    ),
    0,
    0.36,
    0,
    o,
  );
  rk.visible = false;
  const near = (me: Flat, far: number, moving: boolean) => {
    let b: Ball | null = null;
    let d = far;
    for (const q of balls) {
      if (q.held || q.cool > 0) {
        continue;
      }
      const v = Math.hypot(q.vx, q.vy, q.vz) > 0.6;
      if (v !== moving) {
        continue;
      }
      const e = Math.hypot(q.x - me.x, q.z - me.z, moving ? (q.y - 1.1) * 0.7 : 0);
      if (e < d) {
        d = e;
        b = q;
      }
    }
    return b;
  };
  const held = () => balls.filter((b) => b.held);
  let job: Job | null = null;
  const strike = (b: Ball, c: Ctx, me: Flat) => {
    const d = k.dir(c.player.yaw);
    const up = Math.max(-0.1, Math.min(0.9, c.player.pit + 0.13));
    const v = 17.5;
    Object.assign(b, {
      held: false,
      x: me.x + d.x * 0.7,
      y: 1.25,
      z: me.z + d.z * 0.7,
      vx: d.x * Math.cos(up) * v,
      vy: Math.sin(up) * v,
      vz: d.z * Math.cos(up) * v,
      cool: 0.4,
      sent: true,
    });
    b.m.visible = true;
    swing = 1;
    c.sound.hit('bandpass', 760, 2.4, 0.8, 0.09);
  };
  k.action(
    0,
    -D / 2,
    () => job?.t || '',
    (c) => {
      if (!job) {
        return;
      }
      const me = k.local(c.player.x, c.player.z);
      if (job.do === 'pick') {
        job.b.held = true;
        job.b.m.visible = false;
        c.sound.hit('lowpass', 500, 2, 0.3, 0.05);
        if (held().length === 1) {
          c.ui.say('Look where you want it to go, then hit it.');
        }
      } else {
        strike(job.b, c, me);
      }
    },
    { r: 1.5 },
  );
  const act = k.lastAction();
  k.tick((dt, t, c) => {
    const me = k.local(c.player.x, c.player.z);
    const inside = Math.abs(me.x) < W / 2 && me.z < -0.1 && me.z > -D && c.player.y < 1;
    const h = held();
    job = null;
    if (inside) {
      const live = near(me, 1.9, true);
      const still = near(me, 1.25, false);
      job = live
        ? { do: 'hit', b: live, t: 'Hit it back' }
        : still && h.length < 6
          ? { do: 'pick', b: still, t: 'Pick up the ball' }
          : h.length
            ? { do: 'hit', b: h[0], t: h.length > 1 ? `Hit a ball (${h.length} left)` : 'Hit the ball' }
            : null;
    } else if (h.length) {
      h.forEach((b, i) => {
        Object.assign(b, {
          held: false,
          x: Math.max(-11, Math.min(11, me.x)) + i * 0.2,
          z: -1,
          y: 0.5,
          vx: 0,
          vy: 0,
          vz: 0,
        });
        b.m.visible = true;
      });
    }
    const d = k.dir(c.player.yaw);
    if (job) {
      act.move(me.x + d.x * 0.2, me.z + d.z * 0.2);
    } else {
      act.move(0, 900);
    }
    /* racket: held low to the right, swung across when you hit */
    swing = Math.max(0, swing - dt * 3.2);
    rk.visible = inside && !c.player.seat;
    if (rk.visible) {
      const s = Math.sin((1 - swing) * Math.PI) * (swing > 0 ? 1 : 0);
      const yaw = Math.atan2(-d.x, -d.z);
      const p = c.player.pit;
      rk.rotation.set(p, yaw, 0, 'YXZ');
      rk.position.set(me.x, c.player.yy + c.player.eye, me.z);
      arm.position.set(0.4 - s * 0.55, -0.42 + s * 0.2, -0.72 - s * 0.12);
      arm.rotation.set(-0.35 - s * 0.5, -0.35 + s * 0.9, -0.25 + s * 1.1);
    }
    for (const b of balls) {
      if (b.held) {
        continue;
      }
      b.cool = Math.max(0, b.cool - dt);
      const v0 = Math.hypot(b.vx, b.vy, b.vz);
      if (v0 < 0.03 && b.y < DR + 0.03) {
        continue;
      }
      const n = Math.max(1, Math.ceil((v0 * dt) / 0.05));
      const s = dt / n;
      for (let i = 0; i < n; i++) {
        const x0 = b.x;
        const air = 1 - 0.018 * Math.hypot(b.vx, b.vy, b.vz) * s * 2;
        b.vy -= 9.8 * s;
        b.vx *= air;
        b.vz *= air;
        b.x += b.vx * s;
        b.y += b.vy * s;
        b.z += b.vz * s;
        if (b.y < DR + 0.02) {
          b.y = DR + 0.02;
          if (b.vy < -0.7) {
            c.sound.hit('bandpass', 420, 2, Math.min(0.4, -b.vy * 0.05), 0.05);
            b.vy *= -0.74;
            b.vx *= 0.8;
            b.vz *= 0.8;
          } else {
            b.vy = 0;
            const q = Math.max(0, 1 - 1.5 * s);
            b.vx *= q;
            b.vz *= q;
          }
        }
        if (x0 * b.x <= 0 && Math.abs(b.z - cz) < 5.3 && x0 !== 0) {
          if (b.y < 0.97) {
            b.x = Math.sign(x0) * 0.06;
            b.vx *= -0.12;
            b.vz *= 0.3;
            b.sent = false;
            over = 0;
          } else if (b.sent) {
            b.sent = false;
            over++;
            if (over === 1) {
              c.ui.say('Over the net.');
            } else if (over % 5 === 0) {
              c.ui.say(`${over} over the net in a row.`);
            }
          }
        }
        const X = W / 2 - 0.1;
        if (Math.abs(b.x) > X) {
          b.x = Math.sign(b.x) * X;
          b.vx *= -0.55;
          if (v0 > 2) {
            c.sound.hit('highpass', 1900, 1, 0.12, 0.12);
          }
        }
        if (b.y < 3.3 || b.z > -0.2) {
          if (b.z < -D + 0.1) {
            b.z = -D + 0.1;
            b.vz = Math.abs(b.vz) * 0.55;
          }
          if (b.z > -0.25) {
            b.z = -0.25;
            b.vz = -Math.abs(b.vz) * 0.55;
          }
        }
      }
      if (b.z < -D - 1 || b.z > 1 || b.y > 30) {
        Object.assign(b, { x: 0, y: 1, z: -2, vx: 0, vy: 0, vz: 0 });
      }
      if (Math.hypot(b.vx, b.vz) < 0.05 && b.y < DR + 0.03) {
        b.vx = b.vz = 0;
      }
      b.m.position.set(b.x, b.y, b.z);
      b.m.rotation.x += b.vz * dt * 6;
      b.m.rotation.z -= b.vx * dt * 6;
    }
  }, 30);
};
const place: Place = {
  id: 'court',
  ...places.court,
  width: 24,
  radius: 14,
  visit: { from: [0, 6.6], look: [0, 1.7, -8] },
  build(k: Kit) {
    const { M } = k;
    const D = 19;
    const W = 24;
    const cz = -9.4;
    const u = 1024 / 24;
    const t = k.paint(1024, 810, (c, w, h) => {
      c.fillStyle = '#4d7560';
      c.fillRect(0, 0, w, h);
      const m = (x: number, z: number, a: number, b: number) => c.fillRect((x + 12) * u, (z + 9.5) * u, a * u, b * u);
      c.fillStyle = '#3c6c8c';
      m(-9.5, -4.4, 19, 8.8);
      c.fillStyle = '#eef0ea';
      const q = 0.07;
      for (const z of [-4.4, 4.33, -3.3, 3.23]) {
        m(-9.5, z, 19, q);
      }
      for (const x of [-9.5, 9.43]) {
        m(x, -4.4, q, 8.8);
      }
      for (const x of [-5.1, 5.03]) {
        m(x, -3.3, q, 6.6);
      }
      m(-5.1, -0.035, 10.2, q);
      for (let i = 0; i < 5000; i++) {
        c.fillStyle = `rgba(${k.rnd() > 0.5 ? '255,255,255' : '0,0,0'},${k.rnd(0.07)})`;
        c.fillRect(k.rnd(w), k.rnd(h), 2, 2);
      }
    });
    k.mesh(new T.PlaneGeometry(W, D), k.print(t, 0, 0, { roughness: 0.8 }), 0, 0.02, -D / 2, {
      rx: -Math.PI / 2,
      cast: false,
    });
    fence(k, -6.9, -0.1, 10, 3.2);
    fence(k, 6.9, -0.1, 10, 3.2);
    fence(k, 0, -D, W, 3.2);
    for (const s of [-1, 1]) {
      k.solid(s * 12, -D / 2, 0.3, D);
    }
    k.mesh(
      new T.PlaneGeometry(10.6, 0.92),
      k.print(
        k.paint(1024, 90, (c) => {
          c.strokeStyle = 'rgba(30,34,34,.9)';
          c.lineWidth = 1.6;
          for (let x = 0; x < 1024; x += 6) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 90);
            c.stroke();
          }
          for (let y = 0; y < 90; y += 6) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(1024, y);
            c.stroke();
          }
        }),
        0,
        0,
        { transparent: true, side: T.DoubleSide, depthWrite: false },
      ),
      0,
      0.5,
      cz,
      { ry: Math.PI / 2, cast: false },
    );
    k.box(M.cream, 0, 0.92, cz, 0.04, 0.07, 10.6);
    for (const s of [-1, 1]) {
      k.cyl(M.iron, 0, 0, cz + s * 5.3, 0.045, 1.05);
    }
    k.solid(0, cz, 0.1, 10.6);
    for (const x of [-11.2, 11.2]) {
      (k.box(M.oak, x, 0.42, -5, 0.4, 0.05, 1.8),
        k.box(M.iron, x, 0, -5.7, 0.34, 0.42, 0.05),
        k.box(M.iron, x, 0, -4.3, 0.34, 0.42, 0.05));
    }
    for (const s of [-1, 1]) {
      fence(k, s * 12, -D / 2, D, 3.2, Math.PI / 2);
    }
    tennis(k, { W, D, cz });
    const on = { v: 0, to: 0 };
    const face = new T.MeshBasicMaterial({ color: 0 });
    const Ls: Light[] = [];
    for (const s of [-1, 1]) {
      for (const z of [-1.2, -D + 1]) {
        k.cyl(M.iron, s * 8, 0, z, 0.09, 7.6, { top: 0.7, n: 12, solid: true });
        k.box(M.iron, s * 8, 7.6, z, 1.7, 0.4, 0.3);
        k.mesh(new T.PlaneGeometry(1.5, 0.3), face, s * 8, 7.75, z + (z > -9 ? -0.17 : 0.17), {
          ry: z > -9 ? Math.PI : 0,
          cast: false,
        });
      }
    }
    for (const s of [-1, 1]) {
      Ls.push(k.light(s * 5.5, 7, cz, '#eaf3ff', 150, { range: 26, day: 0.15, night: 1, halo: 0 }));
    }
    k.box(M.iron, 1.5, 0, 0.1, 0.3, 1.35, 0.2);
    k.box(M.steel, 1.5, 0.95, 0.21, 0.2, 0.28, 0.02);
    k.tick((dt) => {
      on.v += (on.to - on.v) * (1 - Math.exp(-3 * dt));
      Ls.forEach((l) => (l.level = on.v));
      face.color.setScalar(on.v * 4);
    }, 60);
    Ls.forEach((l) => (l.level = 0));
    k.action(
      1.2,
      0.9,
      () => (on.to ? 'Turn off the lights' : 'Turn on the lights'),
      (c) => {
        on.to = on.to ? 0 : 1;
        c.sound.hit('lowpass', 190, 2, 1.3, 0.28);
      },
      { r: 2 },
    );
  },
};
export default place;
