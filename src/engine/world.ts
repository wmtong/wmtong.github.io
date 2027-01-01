/* Puts it all together: renderer, sunny and rainy moods, a small pool of real lamps, and a quality governor. */
import * as T from 'three';
import type { Action, Ctx, Light, Mood, Named, Room, StreetPlan, UI } from '../types';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ScenePass } from './post';
import { makeLife } from './life';
import { loadModels } from './models';
import { makeClimbs } from './climb';
import { tidy } from './tidy';
import { places } from '../content';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { U, applyMood, loadPhotos, clearRooms } from './materials';
import { makeSky, makeMountain, makeHills, makeWater, makeRain } from './sky';
import { makeGround, G } from './ground';
import { store, flush } from './kit';
import { buildStreet } from './block';
import { makePlayer } from './player';
import { Sound } from './sound';

/* the two moods, side by side: tune the look here */
interface Look {
  haze: string;
  density: number;
  sun: number;
  hemi: number;
  env: number;
  exposure: number;
}
const MOOD: Record<Mood, Look> = {
  sun: { haze: '#b4c9d6', density: 0.0024, sun: 4.6, hemi: 0.55, env: 0.8, exposure: 0.86 },
  rain: { haze: '#2b353b', density: 0.0098, sun: 0, hemi: 0.4, env: 1.0, exposure: 1.3 },
};
/* quality steps: sharpness, mirror size, shadow size, and the extra lighting pass */
const LEVELS: { pr: number; mir: number; sh: number; post?: boolean }[] = [
  { pr: 0.8, mir: 0.3, sh: 1024 },
  { pr: 1.1, mir: 0.5, sh: 1024 },
  { pr: 1.5, mir: 0.5, sh: 2048 },
  { pr: 2, mir: 0.6, sh: 2048, post: true },
];

interface WorldOptions {
  canvas: HTMLCanvasElement;
  stick: HTMLElement;
  plan: StreetPlan;
  ui: UI;
  mood: Mood;
  /** 0 to 1 while the street is built */
  progress(done: number): void;
  /** the plain version, for graphics that struggle */
  light?: boolean;
}
export type World = Awaited<ReturnType<typeof createWorld>>;

/* each real lamp remembers which light it is standing in for */
interface Lent {
  def: Light | null;
  k: number;
  out?: boolean;
}
class Lamp extends T.PointLight {
  lent: Lent = { def: null, k: 0 };
}

export const createWorld = async ({ canvas, stick, plan, ui, mood, progress, light = false }: WorldOptions) => {
  const touch = matchMedia('(pointer:coarse)').matches;
  clearRooms();
  /* ask for graphics politely: best settings first, plainest last */
  let gl: WebGL2RenderingContext | null = null;
  for (const o of light
    ? [
        { antialias: false, powerPreference: 'default' },
        { antialias: false, powerPreference: 'low-power' },
      ]
    : [{ antialias: true, powerPreference: 'high-performance' }, { antialias: true }, { antialias: false }]) {
    gl = canvas.getContext('webgl2', { alpha: false, stencil: false, ...o }) as WebGL2RenderingContext | null;
    if (gl) {
      break;
    }
  }
  if (!gl) {
    throw new Error('no-graphics');
  }
  const context = gl;
  const alive = () => {
    if (context.isContextLost()) {
      throw new Error('graphics-stopped');
    }
  };
  const ren = new T.WebGLRenderer({ canvas, context });
  ren.toneMapping = T.ACESFilmicToneMapping;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  ren.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const world = new T.Group();
  const cam = new T.PerspectiveCamera(60, 1, 0.08, 4000);
  const S = store(world);
  scene.add(world);
  await Promise.all([loadPhotos(light || touch), loadModels()]);
  alive();
  const { spots, end } = await buildStreet(S, plan, (p) => progress(p * 0.6));
  G.end.value = end + 1;
  makeClimbs(S, plan.climbs || [], spots, end);
  tidy(S.bins);
  if (window.__audit) {
    S.parts = new Map([...S.bins].map(([m, g]) => [m, new Map([...g].map(([q, l]) => [q, l.slice()]))]));
  }
  alive();
  flush(S);
  const life = makeLife(S, end, plan.walkers);
  const sky = makeSky();
  const mount = makeMountain(end - 1500);
  const hills = makeHills();
  const water = makeWater(14);
  world.add(sky, hills, mount, water);
  const ground = makeGround(13.4, end - 90);
  const rain = makeRain(touch ? 700 : 1300);
  scene.add(ground, rain);
  const sun = new T.DirectionalLight('#ffe6bf', 1);
  const hemi = new T.HemisphereLight('#cfdce4', '#a08a6c', 1);
  sun.castShadow = true;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 190 });
  world.add(sun, sun.target, hemi);

  /* daylight captured from each sky, used for bounce light and reflections */
  const pm = new T.PMREMGenerator(ren);
  const envs = (light || touch ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((v) => {
    const s = new T.Scene();
    s.add(makeSky(0, { value: v }));
    return pm.fromScene(s, 0.02, 0.1, 4000).texture;
  });
  pm.dispose();

  const pool = Array.from({ length: light ? 3 : touch ? 5 : 8 }, () => {
    const l = new Lamp('#fff', 0, 10, 1.8);
    world.add(l);
    return l;
  });
  const player = makePlayer(cam, canvas, S, stick);
  player.zMin = end - 40;
  let mix = mood === 'rain' ? 1 : 0;
  let want = mix;
  let envNow = -1;
  let top = light ? 0 : touch ? 2 : 3;
  let level = light ? 0 : 1;
  let auto = true;
  let W = 1;
  let H = 1;
  let pr = 1;
  let comp: EffectComposer | undefined;
  let bloom: UnrealBloomPass | undefined;
  let inside: Room | null = null;
  const shAt = new T.Vector3(1e6, 0, 0);
  let dirty = true;
  const mirror = new T.WebGLRenderTarget(4, 4, {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    samples: light || touch ? 0 : 4,
  });
  G.mirror.value = mirror.texture;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const ha = new T.Color(MOOD.sun.haze);
  const hb = new T.Color(MOOD.rain.haze);
  const setMood = () => {
    const k = mix * mix * (3 - 2 * mix);
    const a = MOOD.sun;
    const b = MOOD.rain;
    const m = (q: 'density' | 'hemi' | 'env' | 'exposure') => lerp(a[q], b[q], k);
    U.rain.value = k;
    U.haze.value.lerpColors(ha, hb, k);
    U.density.value = m('density');
    sun.intensity = a.sun * Math.max(0, 1 - k * 1.7);
    /* the sun stays switched on at zero: removing a light makes every surface rebuild its shader */
    hemi.intensity = m('hemi');
    ren.toneMappingExposure = m('exposure');
    applyMood(k, m('env'));
    const e = Math.round(k * (envs.length - 1));
    if (e !== envNow) {
      envNow = e;
      scene.environment = envs[e];
    }
    S.halos.forEach(([s, l]) => {
      s.material.opacity = lerp(l.day, l.night, k) * 0.5;
      s.visible = s.material.opacity > 0.02;
    });
    mount.visible = k < 0.6;
  };
  const size = () => {
    W = innerWidth;
    H = innerHeight;
    const L = LEVELS[level];
    pr = Math.min(devicePixelRatio || 1, L.pr);
    if (L.pr < 1) {
      pr = L.pr;
    }
    ren.setPixelRatio(pr);
    ren.setSize(W, H, false);
    cam.aspect = W / H;
    cam.fov = W < H ? 74 : 62;
    cam.updateProjectionMatrix();
    const dw = canvas.width;
    const dh = canvas.height;
    G.res.value.set(dw, dh);
    mirror.setSize(Math.max(2, (dw * L.mir) | 0), Math.max(2, (dh * L.mir) | 0));
    if (sun.shadow.mapSize.x !== L.sh) {
      sun.shadow.mapSize.set(L.sh, L.sh);
      sun.shadow.map?.dispose();
      (sun.shadow as { map: T.WebGLRenderTarget | null }).map = null;
      dirty = true;
    }
    if (L.post) {
      if (!comp) {
        comp = new EffectComposer(ren, new T.WebGLRenderTarget(dw, dh, { type: T.HalfFloatType }));
        comp.addPass(new ScenePass(scene, cam));
        bloom = new UnrealBloomPass(new T.Vector2(dw / 2, dh / 2), 0.2, 0.55, 1.05);
        comp.addPass(bloom);
        comp.addPass(new OutputPass());
      }
      comp.setPixelRatio(pr);
      comp.setSize(W, H);
    }
  };
  addEventListener('resize', size);
  size();
  setMood();

  const ctx: Ctx = { ui, player, sound: Sound, px: 1 };
  let act: Pick<Action, 'label' | 'run'> | null = null;
  let here: Named | null = null;
  const lamps = (first: boolean) => {
    const k = U.rain.value;
    for (const l of S.lights) {
      const d = Math.hypot(l.p.x - player.x, l.p.z - player.z, Math.max(0, player.yy - l.p.y));
      const p = lerp(Math.min(1.3, l.day * 1.9), l.night, k) * l.level * l.power;
      const fx = -Math.sin(player.yaw);
      const fz = -Math.cos(player.yaw);
      const ahead = 0.8 + 0.2 * Math.max(-1, Math.min(1, ((l.p.x - player.x) * fx + (l.p.z - player.z) * fz) / 8));
      const held = pool.some((q) => q.lent.def === l && !q.lent.out) ? 1.6 : 1;
      /* lamps already lit are kept unless another is clearly closer */
      l.now = p;
      l.score = p < 0.05 || d > l.range + 34 ? 0 : (p / (12 + d * d)) * ahead * held;
    }
    const best = [...S.lights]
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, pool.length)
      .filter((l) => (l.score ?? 0) > 0);
    for (const l of pool) {
      if (l.lent.def && !best.includes(l.lent.def)) {
        l.lent.out = true;
      } else {
        l.lent.out = false;
      }
    }
    for (const b of best) {
      if (!pool.some((l) => l.lent.def === b)) {
        const f = pool.find((l) => !l.lent.def || (l.lent.out && (l.lent.k < 0.03 || first)));
        if (f) {
          f.lent = { def: b, k: first ? 1 : 0, out: false };
          f.position.copy(b.p);
          f.color.copy(b.c);
          f.distance = b.range;
        }
      }
    }
  };
  const roomAt = (x: number, z: number, y = 1) =>
    S.rooms.find((r) => y < r.hi.y + 0.3 && x > r.lo.x && x < r.hi.x && z > r.lo.z && z < r.hi.z) || null;

  let last = performance.now();
  let time = 0;
  let tk = 0;
  let foot = 0;
  let avg = 12;
  let slow = 0;
  let frames = 0;
  let checks = 3;
  let blank = 0;
  let good = 0;
  let shNew = false;
  let rest = false;
  let dead = false;
  const ROOFS = places.roofs;
  const frame = (now: number) => {
    if (dead) {
      return;
    }
    requestAnimationFrame(frame);
    const raw = now - last;
    last = now;
    if (rest) {
      return;
    }
    const dt = Math.min(0.05, raw / 1000 || 0.016);
    time += dt;
    frames++;
    if (raw < 400) {
      avg += (raw - avg) * 0.05;
      if (auto && frames > 90 && avg > 23) {
        good = 0;
        if (++slow > 50 && level > 0) {
          level--;
          top = level;
          slow = 0;
          avg = 12;
          frames = 0;
          size();
          ui.quality(String(level));
        }
      } else {
        slow = Math.max(0, slow - 2);
      }
      /* running easily: step the quality up, one notch at a time */
      if (auto && level < top && frames > 60 && avg < 18.5) {
        if (++good > 90) {
          level++;
          good = 0;
          frames = 0;
          checks = 3;
          size();
        }
      }
    }
    if (mix !== want) {
      mix = player.calm ? want : Math.max(0, Math.min(1, mix + (Math.sign(want - mix) * dt) / 2.8));
      if (Math.abs(mix - want) < 0.001) {
        mix = want;
      }
      setMood();
    }
    player.step(dt);
    U.time.value = player.calm ? 1 : time;
    ctx.px = (pr * H) / 900;
    inside = roomAt(cam.position.x, cam.position.z, cam.position.y);
    const f = (player.moved / 0.74) | 0;
    if (f !== foot) {
      foot = f;
      Sound.foot(inside?.wood, U.rain.value > 0.5);
    }
    if ((tk++ & 7) === 0) {
      lamps(tk === 1);
      Sound.mood(U.rain.value, !!inside);
    }
    for (const l of pool) {
      const u = l.lent;
      u.k += ((u.def && !u.out ? 1 : 0) - u.k) * (1 - Math.exp(-(u.out ? 5 : 3) * dt));
      l.intensity = u.def ? (u.def.now ?? 0) * u.k : 0;
    }
    for (const q of S.ticks) {
      if (Math.hypot(q.x - player.x, q.z - player.z) < q.near) {
        q.f(dt, time, ctx);
      }
    }

    life.step(dt, time, player);
    /* nearest thing to do, and where you are */
    let a: Pick<Action, 'label' | 'run'> | null = null;
    let bd = 1e9;
    if (player.on) {
      for (const q of S.actions) {
        if (Math.abs((q.y || 0) - player.y) > 1) {
          continue;
        }
        const dx = q.x - player.x;
        const dz = q.z - player.z;
        const d = Math.hypot(dx, dz);
        if (
          d < q.r &&
          d < bd &&
          (d < 0.9 || player.seat || (-Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz) / d > 0.1)
        ) {
          a = q;
          bd = d;
        }
      }
    }
    if (!a && player.on) {
      const t = player.ledge();
      if (t) {
        a = { label: 'Climb up', run: () => player.mantle(t) };
      }
    }
    act = a;
    ui.prompt(a ? (typeof a.label === 'function' ? a.label(ctx) : a.label) : '');
    let h: Named | null = null;
    bd = 1e9;
    for (const id in spots) {
      const s = spots[id];
      const d = Math.hypot(s.c.x - player.x, s.c.z - player.z);
      if (d < s.r && d < bd) {
        h = s;
        bd = d;
      }
    }
    if (player.y > 1) {
      h = ROOFS;
    }
    if (h !== here) {
      here = h;
      if (player.on) {
        ui.here(h);
      }
    }

    sky.position.copy(cam.position).setY(0);
    hills.position.set(cam.position.x * 0.9, 0, cam.position.z * 0.9);
    if (sun.intensity > 0.01 && (dirty || Math.hypot(shAt.x - player.x, shAt.z - player.z) > 7)) {
      const s = 92 / sun.shadow.mapSize.x;
      const tx = Math.round(player.x / s) * s;
      const tz = Math.round((player.z - 10 * Math.cos(player.yaw)) / s) * s;
      sun.target.position.set(tx * 0.4, 0, tz);
      sun.position.copy(sun.target.position).addScaledVector(U.sunDir.value, 95);
      shAt.set(player.x, 0, player.z);
      dirty = false;
      shNew = true;
    }
    const w = U.rain.value > 0.02 ? U.rain.value : 0;
    G.amount.value = w;
    rain.visible = w > 0 && !player.calm;
    if (w) {
      ground.visible = rain.visible = water.visible = false;
      const ex = sun.castShadow;
      world.scale.y = -1;
      ren.setRenderTarget(mirror);
      ren.clear();
      ren.render(scene, cam);
      ren.setRenderTarget(null);
      world.scale.y = 1;
      ground.visible = water.visible = true;
      rain.visible = !player.calm;
    }
    /* shadows are drawn from the upright street, never the flipped one used for reflections */
    if (shNew) {
      shNew = false;
      ren.shadowMap.needsUpdate = true;
    }
    if (LEVELS[level].post && bloom && comp) {
      bloom.strength = lerp(0.1, 0.3, U.rain.value);
      comp.render(dt);
    } else {
      ren.render(scene, cam);
    }
    /* look at the first frames: if they come out blank, step down to a simpler way of drawing */
    if (checks && frames % 12 === 5) {
      checks--;
      const g = ren.getContext();
      const w1 = canvas.width;
      const row = new Uint8Array(w1 * 4);
      let lo = 255;
      let hi = 0;
      for (const y of [0.3, 0.5, 0.7]) {
        g.readPixels(0, (canvas.height * y) | 0, w1, 1, g.RGBA, g.UNSIGNED_BYTE, row);
        for (let i = 1; i < row.length; i += 16) {
          lo = Math.min(lo, row[i]);
          hi = Math.max(hi, row[i]);
        }
      }
      if (hi - lo < 5 && !player.moved) {
        blank++;
        if (level > 1) {
          level = LEVELS[level].post ? 2 : 1;
          size();
        }
      }
    }
  };
  const teleport = (id: string) => {
    const s = spots[id];
    if (s) {
      player.put(s);
      shAt.set(1e6, 0, 0);
      lamps(true);
    }
  };
  player.put({ p: { x: 0.4, z: 0.6 }, l: { x: 0, y: 5, z: -60 } });
  lamps(true);
  /* prepare shaders with visible progress, but never wait on them for long */
  alive();
  /* puddle reflections and the best quality draw into a texture, which needs its own set of shaders: make both sets now so switching modes never stalls */
  const main = [...ren.compile(scene, cam)].map((m) => ren.properties.get(m).currentProgram);
  ren.setRenderTarget(mirror);
  const list = [...main, ...[...ren.compile(scene, cam)].map((m) => ren.properties.get(m).currentProgram)].filter(
    Boolean,
  );
  ren.setRenderTarget(null);
  const total = list.length;
  const t0 = performance.now();
  while (list.length && performance.now() - t0 < 15000) {
    for (let i = list.length; i--;) {
      if (list[i].isReady()) {
        list.splice(i, 1);
      }
    }
    progress(0.6 + 0.4 * (1 - list.length / total));
    await new Promise((q) => setTimeout(q, 30));
    alive();
  }
  {
    const r = rain.visible;
    rain.visible = true;
    ren.setRenderTarget(mirror);
    ren.render(scene, cam);
    ren.setRenderTarget(null);
    rain.visible = r;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    ui.lost?.();
  });
  requestAnimationFrame(frame);
  return {
    S,
    life,
    light,
    spots,
    player,
    stop() {
      dead = true;
      player.on = false;
    },
    teleport,
    use: () => act?.run(ctx),
    /* hold the street still while a game is open over it */
    rest: (v: boolean) => {
      rest = v;
    },
    mood: (m: Mood) => {
      want = m === 'rain' ? 1 : 0;
    },
    quality: (q: string) => {
      auto = q === 'auto';
      level = auto ? Math.min(1, top) : +q;
      good = 0;
      checks = 3;
      frames = 0;
      avg = 12;
      size();
    },
    stats: () => ({
      blank,
      programs: ren.info.programs?.length,
      level,
      avg,
      calls: ren.info.render.calls,
      tris: ren.info.render.triangles,
      lights: S.lights.length,
      solids: S.solids.length,
    }),
  };
};
