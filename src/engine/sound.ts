/* All sound is made here in the browser: rain, room tone, footsteps, small knocks. */
import type { SoundKit } from '../types';

export const Sound = { on: false } as SoundKit; /* the methods are filled in below */
let ac: AudioContext | undefined;
let out: GainNode;
let nb: AudioBuffer;
let rain: GainNode;
let air: GainNode;
let room: GainNode;
let lp: BiquadFilterNode;
const noise = (ac: AudioContext, s: number, brown = false) => {
  const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate);
  const d = b.getChannelData(0);
  let l = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    l = (l + 0.02 * w) / 1.02;
    d[i] = brown ? l * 3.5 : w;
  }
  return b;
};
const loop = (ac: AudioContext, buf: AudioBuffer, type: BiquadFilterType, f: number, to: AudioNode) => {
  const s = ac.createBufferSource();
  const q = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = buf;
  s.loop = true;
  q.type = type;
  q.frequency.value = f;
  g.gain.value = 0;
  s.connect(q).connect(g).connect(to);
  s.start();
  return g;
};
Sound.set = (v) => {
  try {
    if (v && !ac) {
      ac = new AudioContext();
      out = ac.createGain();
      out.gain.value = 0;
      out.connect(ac.destination);
      lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 9000;
      lp.connect(out);
      nb = noise(ac, 3);
      const br = noise(ac, 5, true);
      rain = loop(ac, nb, 'highpass', 1400, lp);
      air = loop(ac, br, 'lowpass', 320, lp);
      room = loop(ac, br, 'lowpass', 190, out);
    }
    if (ac) {
      ac.resume();
      out.gain.setTargetAtTime(v ? 0.8 : 0, ac.currentTime, 0.4);
    }
    Sound.on = !!v && !!ac;
  } catch {
    Sound.on = false;
  }
};
Sound.hit = (type, f, q, g, d, when = 0) => {
  if (!Sound.on || !ac) {
    return;
  }
  const s = ac.createBufferSource();
  const b = ac.createBiquadFilter();
  const a = ac.createGain();
  const t = ac.currentTime + when;
  s.buffer = nb;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  a.gain.setValueAtTime(g, t);
  a.gain.exponentialRampToValueAtTime(1e-4, t + d);
  s.connect(b).connect(a).connect(out);
  s.start(t, Math.random());
  s.stop(t + d);
};
Sound.foot = (wood, wet) => {
  Sound.hit('lowpass', (wood ? 260 : 540) + Math.random() * 160, 1, wood ? 0.34 : 0.17, 0.11);
  if (wet && !wood) {
    Sound.hit('highpass', 2800, 1, 0.035, 0.17);
  }
};
Sound.mood = (r, inside) => {
  if (!Sound.on || !ac) {
    return;
  }
  const t = ac.currentTime;
  rain.gain.setTargetAtTime(0.055 * r * (inside ? 0.55 : 1), t, 0.4);
  lp.frequency.setTargetAtTime(inside ? 900 : 9000, t, 0.25);
  air.gain.setTargetAtTime(0.22 + 0.1 * r, t, 0.5);
  room.gain.setTargetAtTime(inside ? 0.5 : 0, t, 0.4);
};
