/* Basketball. Step up, then flick the ball at the hoop. Halfway through, the hoop starts to slide. */
import * as T from 'three';
import { keep } from '../dom';
import type { Ctx, Flick, Kit } from '../types';
import { scoreboard } from './scoreboard';

/* change these to make it easier or harder */
const SECONDS = 45;
const SLIDES_AT = 25; /* seconds left when the hoop starts moving */
const SLIDE = 0.27; /* metres each way */
const HELP = 0.65; /* 1 goes exactly where you flick; lower is more forgiving */

const RIM_Y = 2.45;
const RIM = 0.235;
const BALL = 0.118;
const ARC = 1.0;

interface Ball {
  i: number;
  m: T.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** seconds since the throw, or -1 when it isn't flying */
  t: number;
  in: boolean;
  rim: boolean;
  miss: boolean;
}

/** x: middle of the lane. back: the wall behind it. */
export const hoops = (k: Kit, x: number, back: number) => {
  const { M } = k;
  const RZ = back + 0.5;
  const W = 1.66;
  const red = k.color('#c8452f', 0.5);
  const blue = k.color('#24406e', 0.6);

  /* the machine */
  for (const s of [-1, 1]) {
    k.box(blue, x + s * (W / 2 + 0.05), 0, back + 1.55, 0.1, 0.95, 2.9);
    k.box(M.iron, x + s * (W / 2 + 0.05), 0.95, back + 0.25, 0.07, 2.5, 0.07);
    k.box(M.iron, x + s * (W / 2 + 0.05), 0.95, back + 2.92, 0.05, 0.05, 0.05);
  }
  k.box(red, x, 0, back + 2.95, W + 0.2, 0.86, 0.12);
  k.box(k.color('#3a3f4a', 0.9), x, 0.42, back + 1.5, W, 0.05, 2.9, { rx: 0.1 });
  k.box(M.iron, x, 2.24, back + 0.1, W + 0.1, 0.05, 0.05);
  k.solid(x, back + 1.55, W + 0.3, 3.1);

  /* the hoop, in one piece so it can slide */
  const hoop = new T.Group();
  hoop.position.x = x;
  k.group.add(hoop);
  const part = (m: T.Material, px: number, y: number, z: number, w: number, h: number, d: number) =>
    k.mesh(new T.BoxGeometry(w, h, d), m, px, y + h / 2, z, { parent: hoop });
  part(M.cream, 0, 2.3, back + 0.16, 1.1, 0.8, 0.04);
  part(red, 0, 2.5, back + 0.185, 0.5, 0.02, 0.012);
  part(red, 0, 2.84, back + 0.185, 0.5, 0.02, 0.012);
  for (const s of [-1, 1]) {
    part(red, s * 0.24, 2.5, back + 0.185, 0.02, 0.36, 0.01);
  }
  part(red, 0, RIM_Y - 0.06, back + 0.22, 0.14, 0.1, 0.12);
  k.mesh(new T.TorusGeometry(RIM, 0.013, 10, 36), red, 0, RIM_Y, RZ, { rx: Math.PI / 2, parent: hoop });
  const net = k.mesh(
    new T.CylinderGeometry(RIM, RIM * 0.62, 0.36, 12, 3, true),
    new T.MeshBasicMaterial({ color: '#f4f1e6', wireframe: true }),
    0,
    RIM_Y - 0.18,
    RZ,
    { cast: false, parent: hoop },
  );
  k.light(x, 3.2, back + 1.5, '#fff0d8', 10, { range: 6, day: 0.7, night: 1 });
  const sign = scoreboard(k, x, 3.28, back + 0.2, 1.5, 0.5);

  /* the balls */
  const skin = k.paint(128, 64, (c) => {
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
  const plain = k.print(skin, 0, 0, { roughness: 0.8 });
  const hot = k.print(skin, 0.9, 0.9, { roughness: 0.8 });
  const geo = new T.SphereGeometry(BALL, 22, 16);
  const rest = (i: number) => ({ x: x - 0.675 + i * 0.27, y: 0.6, z: back + 2.66 });
  const balls: Ball[] = [0, 1, 2, 3, 4, 5].map((i) => {
    const r = rest(i);
    return {
      i,
      m: k.mesh(geo, plain, r.x, r.y, r.z),
      ...r,
      vx: 0,
      vy: 0,
      vz: 0,
      t: -1,
      in: false,
      rim: false,
      miss: false,
    };
  });

  /* where you stand, and where the next ball waits */
  const EYE = { y: 1.72, z: back + 3.95 };
  const HAND = { x, y: 1.36, z: back + 3.1 };
  const stance = k.seat(x, EYE.y, EYE.z, x, 1.95, back + 0.5);
  /* how far across the hoop a flick goes, for each step sideways on the screen */
  const reach = ((RIM_Y - EYE.y) / (EYE.z - RZ) - (HAND.y - EYE.y) / (EYE.z - HAND.z)) * (EYE.z - RZ);

  let state: 'off' | 'play' | 'done' = 'off';
  let hand: Ball | null = null;
  let gap = 0;
  let clock = false;
  let left = SECONDS;
  let score = 0;
  let run = 0;
  let slide = 0;
  let swish = 0;
  let best = Number(keep.get('hoops')) || 0;
  let ctx: Ctx | null = null;

  const show = () => {
    const time = `${Math.ceil(left)}s`;
    sign(
      state === 'off'
        ? [
            ['BASKETBALL', 0.5, 0.32, 0.32],
            [best ? `Best ${best}` : `${SECONDS} seconds`, 0.5, 0.72, 0.28, '#9fe0d0'],
          ]
        : [
            [String(score), 0.26, 0.54, 0.62],
            [time, 0.74, 0.54, 0.44, '#9fe0d0'],
          ],
    );
    if (state !== 'off') {
      ctx?.ui.hud({ big: String(score), small: state === 'done' ? `Best ${best}` : time, leave });
    }
  };
  const leave = () => {
    const c = ctx;
    if (!c) {
      return;
    }
    state = 'off';
    ctx = null;
    hand = null;
    c.player.flick = null;
    if (c.player.seat === stance) {
      c.player.seat = null;
    }
    c.ui.hud(null);
    show();
  };
  const shoot = (f: Flick) => {
    const b = hand;
    if (state !== 'play' || !b || !ctx) {
      return;
    }
    hand = null;
    gap = 0;
    clock = true;
    const speed = Math.hypot(f.vx, f.vy);
    const side = Math.max(-1.3, Math.min(1.3, f.vx / f.vy));
    /* any decent flick reaches; a lazy one falls short and a wild one goes long */
    const long = speed < 1.1 ? (speed - 1.1) * 1.1 : Math.min(0.45, Math.max(0, speed - 6) * 0.08);
    const tx = x + side * reach * HELP + (Math.random() - 0.5) * 0.03 - b.x;
    const tz = RZ - long - b.z;
    const far = Math.hypot(tx, tz);
    const v = Math.sqrt((9.8 * far * far) / (2 * Math.cos(ARC) ** 2 * (far * Math.tan(ARC) - (RIM_Y - b.y))));
    b.vx = (tx / far) * Math.cos(ARC) * v;
    b.vz = (tz / far) * Math.cos(ARC) * v;
    b.vy = Math.sin(ARC) * v;
    b.t = 0;
    b.in = b.rim = b.miss = false;
    ctx.sound.hit('bandpass', 420, 1.4, 0.22, 0.06);
  };
  const made = (b: Ball, c: Ctx) => {
    b.in = true;
    swish = 1;
    c.sound.hit('highpass', 2600, 1, b.rim ? 0.25 : 0.5, 0.22);
    if (state !== 'play') {
      return;
    }
    run++;
    const points = 2 + (b.rim ? 0 : 1) + (run > 3 ? 1 : 0);
    score += points;
    c.ui.say(`${run === 3 ? 'On fire!' : b.rim ? 'In!' : 'Swish!'} +${points}`);
  };
  const missed = (b: Ball) => {
    if (!b.in && !b.miss) {
      b.miss = true;
      run = 0;
    }
  };
  const fly = (b: Ball, s: number, c: Ctx) => {
    const y0 = b.y;
    b.vy -= 9.8 * s;
    b.x += b.vx * s;
    b.y += b.vy * s;
    b.z += b.vz * s;
    const mid = x + slide;
    const dx = b.x - mid;
    const dz = b.z - RZ;
    const r = Math.hypot(dx, dz) || 1e-6;
    /* the rim is a ring: bounce off its nearest point */
    const nx = dx - (dx / r) * RIM;
    const ny = b.y - RIM_Y;
    const nz = dz - (dz / r) * RIM;
    const q = Math.hypot(nx, ny, nz);
    if (q < BALL + 0.012 && q > 1e-6) {
      const vn = (b.vx * nx + b.vy * ny + b.vz * nz) / q;
      if (vn < 0) {
        b.vx -= (1.55 * vn * nx) / q;
        b.vy -= (1.55 * vn * ny) / q;
        b.vz -= (1.55 * vn * nz) / q;
        if (vn < -0.6) {
          b.rim = true;
          c.sound.hit('bandpass', 1500, 9, 0.18, 0.12);
        }
      }
      const g = (BALL + 0.012 - q) / q;
      b.x += nx * g;
      b.y += ny * g;
      b.z += nz * g;
    }
    /* the backboard, then the wall */
    if (b.z < back + 0.18 + BALL && b.y > 2.25 && b.y < 3.15 && Math.abs(dx) < 0.62 && b.vz < 0) {
      b.z = back + 0.18 + BALL;
      b.vz *= -0.62;
      b.rim = true;
      c.sound.hit('lowpass', 260, 2, 0.5, 0.08);
    } else if (b.z < back + BALL + 0.05) {
      b.z = back + BALL + 0.05;
      b.vz = Math.abs(b.vz) * 0.5;
    }
    if (!b.in && y0 >= RIM_Y && b.y < RIM_Y && r < RIM - 0.03) {
      made(b, c);
      b.vx *= 0.35;
      b.vz *= 0.35;
    }
    /* the ramp, the floor and the side walls */
    const lane = b.x - x;
    if (b.y < 0.6 + BALL && Math.abs(lane) < W / 2 && b.z < back + 2.9) {
      b.y = 0.6 + BALL;
      b.vy = Math.abs(b.vy) * 0.45;
      b.vz = Math.max(b.vz, 0.9);
      b.vx *= 0.8;
      missed(b);
    } else if (b.y < BALL) {
      b.y = BALL;
      b.vy = Math.abs(b.vy) * 0.6;
      b.vx *= 0.8;
      b.vz *= 0.8;
      missed(b);
    }
    if (b.y < 2 && Math.abs(lane) > W / 2 - BALL && Math.abs(lane) < W / 2 + BALL && b.z < back + 3) {
      b.vx = -Math.sign(lane) * Math.abs(b.vx) * 0.5;
      b.x = x + Math.sign(lane) * (Math.abs(lane) < W / 2 ? W / 2 - BALL : W / 2 + BALL);
    }
  };

  show();
  k.action(
    x,
    back + 3.75,
    () => ({ off: 'Play basketball', play: '', done: 'Play again' })[state],
    (c) => {
      if (state === 'play') {
        return;
      }
      if (state === 'off') {
        c.player.stop();
        c.player.sit(stance);
        c.ui.say('Flick the ball up at the hoop.');
      }
      ctx = c;
      c.player.flick = shoot;
      state = 'play';
      clock = false;
      left = SECONDS;
      score = run = 0;
      show();
    },
    { r: 1.5 },
  );
  k.tick((dt, t, c) => {
    if (state !== 'off' && c.player.seat !== stance) {
      leave();
    }
    if (state === 'play') {
      if (clock) {
        left = Math.max(0, left - dt);
      }
      /* the last ball in the air still counts */
      if (left === 0) {
        hand = null;
        if (!balls.some((b) => b.t >= 0 && !b.in && !b.miss)) {
          state = 'done';
          if (score > best) {
            keep.set('hoops', (best = score));
            c.ui.say(`${score} points. That’s your best yet.`);
          } else {
            c.ui.say(`${score} points.`);
          }
          c.sound.hit('lowpass', 300, 2, 1, 0.5);
        }
      } else if (!hand) {
        gap += dt;
        if (gap > 0.14) {
          hand = balls.find((b) => b.t < 0) ?? null;
        }
      }
      show();
    }
    const want = state === 'play' && left < SLIDES_AT ? SLIDE * Math.sin((SLIDES_AT - left) * 1.15) : 0;
    slide += (want - slide) * (1 - Math.exp(-8 * dt));
    hoop.position.x = x + slide;
    swish = Math.max(0, swish - dt * 2.4);
    net.scale.set(1 - swish * 0.16, 1 + swish * 0.28, 1 - swish * 0.16);
    for (const b of balls) {
      if (b.t >= 0) {
        b.t += dt;
        const n = Math.max(1, Math.ceil(dt / 0.005));
        for (let i = 0; i < n; i++) {
          fly(b, dt / n, c);
        }
        b.m.rotation.x -= dt * 7 * Math.min(1, Math.abs(b.vz));
        if (b.t > 1.9) {
          missed(b);
          b.t = -1;
          Object.assign(b, rest(b.i));
        }
      } else {
        /* roll back to the rack, or up into your hand */
        const to = b === hand ? HAND : rest(b.i);
        const e = 1 - Math.exp(-(b === hand ? 22 : 9) * dt);
        b.x += (to.x - b.x) * e;
        b.y += (to.y - b.y) * e;
        b.z += (to.z - b.z) * e;
      }
      b.m.material = run >= 3 && state === 'play' && (b === hand || b.t >= 0) ? hot : plain;
      b.m.position.set(b.x, b.y, b.z);
    }
  }, 1e4);
};
