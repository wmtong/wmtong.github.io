/* Dreams to be built. Each entry in content.ts names a plot and picks its shape. */
import type { Kit, Place } from '../types';
import * as T from 'three';
import { places, dreams } from '../content';
import { fence } from '../engine/props';
const R = Math.random;
const pm = () => (R() < 0.5 ? -0.5 : 0.5);
const edges = (w: number, h: number, d: number, n = 8) => {
  const u = R() - 0.5;
  const k = Math.round(R() * n) / n;
  const s = R();
  return s < 0.45
    ? R() < 0.5
      ? [u * w, k * h, pm() * d]
      : [pm() * w, k * h, u * d]
    : s < 0.75
      ? [pm() * w, R() * h, pm() * d]
      : R() < 0.5
        ? [u * w, R() * h, pm() * d]
        : [pm() * w, R() * h, u * d];
};
const shapes = {
  tower: () => {
    const p = edges(3, 12, 3, 10);
    const a = p[1] * 0.08;
    const c = 1 - p[1] * 0.035;
    return [(p[0] * Math.cos(a) - p[2] * Math.sin(a)) * c, p[1], (p[0] * Math.sin(a) + p[2] * Math.cos(a)) * c];
  },
  house: () => {
    if (R() < 0.45) {
      const v = R() < 0.3 ? pm() + 0.5 : R();
      return [R() * 4.2 - 2.1, 2.2 + (1 - v) * 1.7, pm() * 2 * v * 1.9];
    }
    return edges(3.6, 2.2, 3.2, 2);
  },
  dome: () => {
    const a = R() < 0.5 ? (Math.round(R() * 14) / 14) * 6.283 : R() * 6.283;
    const b = R() < 0.5 ? (Math.round(R() * 6) / 6) * 1.571 : R() * 1.571;
    return [Math.cos(a) * Math.cos(b) * 2.7, Math.sin(b) * 3.4, Math.sin(a) * Math.cos(b) * 2.7];
  },
  stair: () => {
    const s = (Math.floor(R() * 34) / 34) * 8;
    const a = s * 1.5 + (R() < 0.5 ? 0 : Math.PI);
    if (R() < 0.2) {
      return [R() * 0.2 - 0.1, R() * 8.4, R() * 0.2 - 0.1];
    }
    const q = 0.2 + R() * 1.6;
    return [Math.cos(a) * q, s, Math.sin(a) * q];
  },
};
const place: Place = {
  id: 'lot',
  ...places.lot,
  width: 19,
  radius: 12,
  visit: { from: [0, 7], look: [0, 3, -8] },
  build(k: Kit) {
    const { M } = k;
    const D = 18;
    k.box(M.dirt, 0, 0, -D / 2, 19, 0.02, D);
    fence(k, -5.9, -0.1, 7.2, 1.7);
    fence(k, 5.9, -0.1, 7.2, 1.7);
    fence(k, 0, -D, 19, 2, 0);
    k.solid(-9.6, -D / 2, 0.3, D);
    k.solid(9.6, -D / 2, 0.3, D);
    k.box(M.concrete, 0, 0.01, -D / 2, 1.7, 0.03, D - 2);
    k.box(M.concrete, 0, 0.01, -9, 13, 0.03, 1.7);
    /* wild grass in tufts */
    const cone = new T.ConeGeometry(1, 1, 4).translate(0, 0.5, 0);
    const tone = ['#6f8a42', '#7f9450', '#94955a', '#5d7a3c'].map((q) => k.color(q, 0.95));
    for (let i = 0; i < 620; i++) {
      const x = k.rnd(9.2, -9.2);
      const z = -k.rnd(17.7, 0.4);
      if (Math.abs(x) < 1.15 || Math.abs(z + 9) < 1.15) {
        continue;
      }
      const h = k.rnd(0.5, 0.16);
      for (let j = 0; j < 6; j++) {
        k.inst(
          cone,
          tone[(i + j) % 4],
          x + k.rnd(0.12, -0.12),
          0,
          z + k.rnd(0.12, -0.12),
          0.016,
          h * k.rnd(1.1, 0.55),
          0.016,
          { ry: k.rnd(6), rx: k.rnd(0.6, -0.6), rz: k.rnd(0.6, -0.6) },
        );
      }
    }
    for (let i = 0; i < 90; i++) {
      k.ball(
        k.color(['#e8d169', '#e9e4d6', '#c58ab0'][i % 3], 0.9),
        k.rnd(9, -9),
        k.rnd(0.4, 0.2),
        -k.rnd(17, 0.5),
        0.028,
      );
    }
    for (const x of [-4.6, -1.9]) {
      k.box(M.walnut, x, 0, -0.5, 0.12, 3.2, 0.12);
    }
    k.box(M.walnut, -3.25, 1.35, -0.42, 3.1, 1.9, 0.06);
    k.panel(
      k.sign(
        [
          { t: 'Dreams', size: 0.5, y: 0.3 },
          { t: 'to be built', size: 0.32, y: 0.58 },
          { t: 'Walk in. Nothing here is finished.', size: 0.13, y: 0.84, font: 'sans' },
        ],
        3,
        1.8,
        { bg: '#ece5d2', fg: '#26423a', night: 0.2 },
      ),
      -3.25,
      1.4,
      -0.38,
      3,
      1.8,
    );
    k.box(M.iron, -3.25, 3.3, -0.1, 0.05, 0.05, 0.6);
    k.box(k.glow('#fff0d2', 0.1, 3), -3.25, 3.24, 0.15, 0.9, 0.05, 0.1);
    k.light(-3.25, 3, 0.5, '#ffe6c2', 9, { range: 7 });
    const px = [
      [-5, -4.6],
      [5, -4.6],
      [-5, -13.4],
      [5, -13.4],
    ];
    const order = [1, 2, 0, 3];
    dreams.slice(0, 4).forEach((d, i) => {
      const [x, z] = px[order[i]];
      const N = 7000;
      const a = new Float32Array(N * 3);
      const r = new Float32Array(N);
      let top = 0;
      for (let j = 0; j < N; j++) {
        const q = shapes[d.shape]();
        a.set(q, j * 3);
        r[j] = R();
        top = Math.max(top, q[1]);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(a, 3));
      g.setAttribute('r', new T.BufferAttribute(r, 1));
      const u = { b: { value: 0.25 }, t: k.time, rain: k.rain, top: { value: top }, px: { value: 1 } };
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: u,
        vertexShader: `attribute float r;uniform float b,t,top,px,rain;varying float a;void main(){vec3 p=position;float e=b*(top+1.),k=smoothstep(e,e-1.2,p.y+r*.6);p+=.015*sin(t*1.3+r*40.);p.y+=(1.-k)*r*1.2;a=k*(.5+.4*r)+smoothstep(.7,0.,abs(p.y-e+.6))*.5*k;a*=.85+.15*sin(t*3.+r*60.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.7+r*.6)*(mix(34.,24.,rain)/-m.z)+mix(1.5,.8,rain)*px;}`,
        fragmentShader: `varying float a;uniform float rain;void main(){float d=length(gl_PointCoord-.5);if(d>.5||a<.01)discard;gl_FragColor=vec4(mix(vec3(.0,.20,.34),vec3(1.1,1.5,1.6),rain),min(1.,a*mix(1.1,.95,rain)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
      });
      const o = new T.Points(g, m);
      o.position.set(x, 0.06, z);
      o.frustumCulled = false;
      k.group.add(o);
      k.cyl(M.concrete, x, 0.0, z, 0.5, 0.1);
      k.cyl(k.glow('#c9f2fb', 0.5, 3), x, 0.1, z, 0.3, 0.02);
      const L = k.light(x, 1.6, z, '#bfeaf5', 9, { range: 8 });
      const w = k.at(x, 0, z);
      k.panel(
        k.sign([{ t: d.title || 'Plot ' + (i + 1), size: 0.13 }], 0.8, 0.26, {
          bg: '#ece5d2',
          fg: '#26423a',
          px: 600,
          night: 0.25,
        }),
        x + (x < 0 ? 2.6 : -2.6),
        0.5,
        z + 2.1,
        0.8,
        0.26,
      );
      k.box(M.walnut, x + (x < 0 ? 2.6 : -2.6), 0, z + 2.07, 0.05, 0.56, 0.04);
      k.tick((dt, t, c) => {
        u.px.value = c.px;
        const q = Math.hypot(c.player.x - w.x, c.player.z - w.z);
        const go = q < 6.5 ? 1.15 : 0.3;
        u.b.value += (go - u.b.value) * (1 - Math.exp(-0.9 * dt));
        L.level = Math.max(0.15, u.b.value);
      }, 60);
      k.action(
        x + (x < 0 ? 2.8 : -2.8),
        z + 0.6,
        d.title ? 'Read about it' : 'What goes here?',
        (c) =>
          d.title
            ? c.ui.card({ title: d.title, text: [d.note] })
            : c.ui.say('Undecided. This plot is waiting for a dream.'),
        { r: 2.2 },
      );
    });
  },
};
export default place;
