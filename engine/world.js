/* Puts it all together: renderer, sunny and rainy moods, a small pool of real lamps, and a quality governor. */
import * as T from '../vendor/three/three.module.min.js';
import { EffectComposer } from '../vendor/three/postprocessing/EffectComposer.js';
import { ScenePass } from './post.js';
import { makeLife } from './life.js';
import { loadModels } from './models.js';
import { makeClimbs } from './climb.js';
import { tidy } from './tidy.js';
import { places } from '../content.js';
import { UnrealBloomPass } from '../vendor/three/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/three/postprocessing/OutputPass.js';
import { U, applyMood, loadPhotos, clearRooms } from './materials.js';
import { makeSky, makeMountain, makeHills, makeWater, makeRain } from './sky.js';
import { makeGround, G } from './ground.js';
import { store, flush } from './kit.js';
import { buildStreet } from './block.js';
import { makePlayer } from './player.js';
import { Sound } from './sound.js';

/* the two moods, side by side: tune the look here */
const MOOD = {
  sun:  { haze: '#b4c9d6', density: .0024, sun: 4.6, hemi: .55, env: .8, exposure: .86 },
  rain: { haze: '#2b353b', density: .0098, sun: 0, hemi: .4, env: 1.0, exposure: 1.3 },
};
const LEVELS = [{ pr: .8, mir: .3, sh: 1024 }, { pr: 1.1, mir: .5, sh: 1024 }, { pr: 1.5, mir: .5, sh: 2048 }, { pr: 2, mir: .6, sh: 2048, post: true }];

export const createWorld = async ({ canvas, stick, plan, ui, mood, progress, light = false }) => {
  const touch = matchMedia('(pointer:coarse)').matches; clearRooms();
  /* ask for graphics politely: best settings first, plainest last */
  let gl = null; for (const o of light ? [{ antialias: false, powerPreference: 'default' }, { antialias: false, powerPreference: 'low-power' }] : [{ antialias: true, powerPreference: 'high-performance' }, { antialias: true }, { antialias: false }]) { gl = canvas.getContext('webgl2', { alpha: false, stencil: false, ...o }); if (gl) break; }
  if (!gl) throw new Error('no-graphics'); const alive = () => { if (gl.isContextLost()) throw new Error('graphics-stopped'); };
  const ren = new T.WebGLRenderer({ canvas, context: gl });
  ren.toneMapping = T.ACESFilmicToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), world = new T.Group(), cam = new T.PerspectiveCamera(60, 1, .08, 4000), S = store(world); scene.add(world);
  await Promise.all([loadPhotos(light || touch), loadModels()]); alive(); const { spots, end } = await buildStreet(S, plan, p => progress(p * .6)); G.end.value = end + 1;
  makeClimbs(S, plan.climbs || [], spots, end); tidy(S.bins); if (window.__audit) S.parts = new Map([...S.bins].map(([m, g]) => [m, new Map([...g].map(([q, l]) => [q, l.slice()]))]));
  alive(); flush(S); const life = makeLife(S, end, plan.walkers);
  const sky = makeSky(), mount = makeMountain(end - 1500), hills = makeHills(), water = makeWater(14); world.add(sky, hills, mount, water);
  const ground = makeGround(13.4, end - 90), rain = makeRain(touch ? 700 : 1300); scene.add(ground, rain);
  const sun = new T.DirectionalLight('#ffe6bf', 1), hemi = new T.HemisphereLight('#cfdce4', '#a08a6c', 1); sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 190 }); world.add(sun, sun.target, hemi);

  /* daylight captured from each sky, used for bounce light and reflections */
  const pm = new T.PMREMGenerator(ren), envs = (light || touch ? [0, .5, 1] : [0, .25, .5, .75, 1]).map(v => { const s = new T.Scene(); s.add(makeSky(0, { value: v })); return pm.fromScene(s, .02, .1, 4000).texture; }); pm.dispose();

  const pool = Array.from({ length: light ? 3 : touch ? 5 : 8 }, () => { const l = new T.PointLight('#fff', 0, 10, 1.8); l.userData = { def: null, k: 0 }; world.add(l); return l; });
  const player = makePlayer(cam, canvas, S, stick); player.zMin = end - 40;
  let mix = mood === 'rain' ? 1 : 0, want = mix, envNow = -1, top = light ? 0 : touch ? 2 : 3, level = light ? 0 : 1, auto = true, W = 1, H = 1, pr = 1, comp, bloom, inside = null, shAt = new T.Vector3(1e6, 0, 0), dirty = true;
  const mirror = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: light || touch ? 0 : 4 }); G.mirror.value = mirror.texture;
  const lerp = (a, b, t) => a + (b - a) * t, ha = new T.Color(MOOD.sun.haze), hb = new T.Color(MOOD.rain.haze);
  const setMood = () => { const k = mix * mix * (3 - 2 * mix), a = MOOD.sun, b = MOOD.rain, m = q => lerp(a[q], b[q], k); U.rain.value = k; U.haze.value.lerpColors(ha, hb, k); U.density.value = m('density'); sun.intensity = a.sun * Math.max(0, 1 - k * 1.7); /* the sun stays switched on at zero: removing a light makes every surface rebuild its shader */ hemi.intensity = m('hemi'); ren.toneMappingExposure = m('exposure'); applyMood(k, m('env')); const e = Math.round(k * (envs.length - 1)); if (e !== envNow) { envNow = e; scene.environment = envs[e]; } S.halos.forEach(([s, l]) => { s.material.opacity = lerp(l.day, l.night, k) * .5; s.visible = s.material.opacity > .02; }); mount.visible = k < .6; };
  const size = () => { W = innerWidth; H = innerHeight; const L = LEVELS[level]; pr = Math.min(devicePixelRatio || 1, L.pr); if (L.pr < 1) pr = L.pr; ren.setPixelRatio(pr); ren.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 74 : 62; cam.updateProjectionMatrix(); const dw = canvas.width, dh = canvas.height; G.res.value.set(dw, dh); mirror.setSize(Math.max(2, dw * L.mir | 0), Math.max(2, dh * L.mir | 0));
    if (sun.shadow.mapSize.x !== L.sh) { sun.shadow.mapSize.set(L.sh, L.sh); sun.shadow.map?.dispose(); sun.shadow.map = null; dirty = true; }
    if (L.post) { if (!comp) { comp = new EffectComposer(ren, new T.WebGLRenderTarget(dw, dh, { type: T.HalfFloatType })); comp.addPass(new ScenePass(scene, cam)); bloom = new UnrealBloomPass(new T.Vector2(dw / 2, dh / 2), .2, .55, 1.05); comp.addPass(bloom); comp.addPass(new OutputPass()); } comp.setPixelRatio(pr); comp.setSize(W, H); } };
  addEventListener('resize', size); size(); setMood();

  const ctx = { ui, player, sound: Sound, px: 1 }; let act = null, here = null;
  const lamps = first => { const k = U.rain.value; for (const l of S.lights) { const d = Math.hypot(l.p.x - player.x, l.p.z - player.z, Math.max(0, player.yy - l.p.y)), p = lerp(Math.min(1.3, l.day * 1.9), l.night, k) * l.level * l.power; const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), ahead = .8 + .2 * Math.max(-1, Math.min(1, ((l.p.x - player.x) * fx + (l.p.z - player.z) * fz) / 8)), held = pool.some(q => q.userData.def === l && !q.userData.out) ? 1.6 : 1; /* lamps already lit are kept unless another is clearly closer */ l.now = p; l.score = p < .05 || d > l.range + 34 ? 0 : p / (12 + d * d) * ahead * held; }
    const best = [...S.lights].sort((a, b) => b.score - a.score).slice(0, pool.length).filter(l => l.score > 0); for (const l of pool) if (l.userData.def && !best.includes(l.userData.def)) l.userData.out = true; else l.userData.out = false; for (const b of best) if (!pool.some(l => l.userData.def === b)) { const f = pool.find(l => !l.userData.def || (l.userData.out && (l.userData.k < .03 || first))); if (f) { f.userData = { def: b, k: first ? 1 : 0, out: false }; f.position.copy(b.p); f.color.copy(b.c); f.distance = b.range; } } };
  const roomAt = (x, z, y = 1) => S.rooms.find(r => y < r.hi.y + .3 && x > r.lo.x && x < r.hi.x && z > r.lo.z && z < r.hi.z) || null;

  let last = performance.now(), time = 0, tk = 0, foot = 0, avg = 12, slow = 0, wet = 0, frames = 0, checks = 3, blank = 0, good = 0;
  let shNew = false, rest = false, dead = false; const ROOFS = places.roofs;
  const frame = now => {
    if (dead) return; requestAnimationFrame(frame); const raw = now - last; last = now; if (rest) return; const dt = Math.min(.05, raw / 1000 || .016); time += dt; frames++;
    if (raw < 400) { avg += (raw - avg) * .05; if (auto && frames > 90 && avg > 23) { good = 0; if (++slow > 50 && level > 0) { level--; top = level; slow = 0; avg = 12; frames = 0; size(); ui.quality(level); } } else slow = Math.max(0, slow - 2);
      /* running easily: step the quality up, one notch at a time */
      if (auto && level < top && frames > 60 && avg < 18.5) { if (++good > 90) { level++; good = 0; frames = 0; checks = 3; size(); } } }
    if (mix !== want) { mix = player.calm ? want : Math.max(0, Math.min(1, mix + Math.sign(want - mix) * dt / 2.8)); if (Math.abs(mix - want) < .001) mix = want; setMood(); }
    player.step(dt); U.time.value = player.calm ? 1 : time; ctx.px = pr * H / 900; inside = roomAt(cam.position.x, cam.position.z, cam.position.y);
    const f = player.moved / .74 | 0; if (f !== foot) { foot = f; Sound.foot(inside?.wood, U.rain.value > .5); }
    if ((tk++ & 7) === 0) { lamps(tk === 1); Sound.mood(U.rain.value, !!inside); }
    for (const l of pool) { const u = l.userData; u.k += ((u.def && !u.out ? 1 : 0) - u.k) * (1 - Math.exp(-(u.out ? 5 : 3) * dt)); l.intensity = u.def ? u.def.now * u.k : 0; }
    for (const q of S.ticks) if (Math.hypot(q.x - player.x, q.z - player.z) < q.near) q.f(dt, time, ctx);

    life.step(dt, time, player);
    /* nearest thing to do, and where you are */
    let a = null, bd = 1e9; if (player.on) for (const q of S.actions) { if (Math.abs((q.y || 0) - player.y) > 1) continue; const dx = q.x - player.x, dz = q.z - player.z, d = Math.hypot(dx, dz); if (d < q.r && d < bd && (d < .9 || player.seat || (-Math.sin(player.yaw) * dx - Math.cos(player.yaw) * dz) / d > .1)) { a = q; bd = d; } } if (!a && player.on) { const t = player.ledge(); if (t) a = { label: 'Climb up', run: () => player.mantle(t) }; } act = a; ui.prompt(a ? (typeof a.label === 'function' ? a.label(ctx) : a.label) : '');
    let h = null; bd = 1e9; for (const id in spots) { const s = spots[id], d = Math.hypot(s.c.x - player.x, s.c.z - player.z); if (d < s.r && d < bd) { h = s; bd = d; } } if (player.y > 1) h = ROOFS; if (h !== here) { here = h; if (player.on) ui.here(h); }

    sky.position.copy(cam.position).setY(0); hills.position.set(cam.position.x * .9, 0, cam.position.z * .9);
    if (sun.intensity > .01 && (dirty || Math.hypot(shAt.x - player.x, shAt.z - player.z) > 7)) { const s = 92 / sun.shadow.mapSize.x, tx = Math.round(player.x / s) * s, tz = Math.round((player.z - 10 * Math.cos(player.yaw)) / s) * s; sun.target.position.set(tx * .4, 0, tz); sun.position.copy(sun.target.position).addScaledVector(U.sunDir.value, 95); shAt.set(player.x, 0, player.z); dirty = false; shNew = true; }
    const w = U.rain.value > .02 ? U.rain.value : 0; G.amount.value = w; rain.visible = w > 0 && !player.calm;
    if (w) { ground.visible = rain.visible = water.visible = false; const ex = sun.castShadow; world.scale.y = -1; ren.setRenderTarget(mirror); ren.clear(); ren.render(scene, cam); ren.setRenderTarget(null); world.scale.y = 1; ground.visible = water.visible = true; rain.visible = !player.calm; }
    /* shadows are drawn from the upright street, never the flipped one used for reflections */
    if (shNew) { shNew = false; ren.shadowMap.needsUpdate = true; }
    if (LEVELS[level].post) { bloom.strength = lerp(.1, .3, U.rain.value); comp.render(dt); } else ren.render(scene, cam);
    /* look at the first frames: if they come out blank, step down to a simpler way of drawing */
    if (checks && frames % 12 === 5) { checks--; const g = ren.getContext(), w1 = canvas.width, row = new Uint8Array(w1 * 4); let lo = 255, hi = 0; for (const y of [.3, .5, .7]) { g.readPixels(0, canvas.height * y | 0, w1, 1, g.RGBA, g.UNSIGNED_BYTE, row); for (let i = 1; i < row.length; i += 16) { lo = Math.min(lo, row[i]); hi = Math.max(hi, row[i]); } } if (hi - lo < 5 && !player.moved) { blank++; if (level > 1) { level = LEVELS[level].post ? 2 : 1; size(); } } }
  };
  const teleport = id => { const s = spots[id]; if (s) { player.put(s); shAt.set(1e6, 0, 0); lamps(true); } };
  player.put({ p: { x: .4, z: .6 }, l: { x: 0, y: 5, z: -60 } }); lamps(true);
  /* prepare shaders with visible progress, but never wait on them for long */
  alive();
  /* puddle reflections and the best quality draw into a texture, which needs its own set of shaders: make both sets now so switching modes never stalls */
  const main = [...ren.compile(scene, cam)].map(m => ren.properties.get(m).currentProgram); ren.setRenderTarget(mirror); const list = [...main, ...[...ren.compile(scene, cam)].map(m => ren.properties.get(m).currentProgram)].filter(Boolean); ren.setRenderTarget(null); const total = list.length, t0 = performance.now();
  while (list.length && performance.now() - t0 < 15000) { for (let i = list.length; i--;) if (list[i].isReady()) list.splice(i, 1); progress(.6 + .4 * (1 - list.length / total)); await new Promise(q => setTimeout(q, 30)); alive(); }
  { const r = rain.visible; rain.visible = true; ren.setRenderTarget(mirror); ren.render(scene, cam); ren.setRenderTarget(null); rain.visible = r; }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; ui.lost?.(); });
  requestAnimationFrame(frame);
  return { S, life, light, spots, player, stop() { dead = true; player.on = false; }, teleport, use: () => act?.run(ctx), /* hold the street still while a game is open over it */ rest: v => { rest = v; }, mood: m => { want = m === 'rain' ? 1 : 0; }, quality: q => { auto = q === 'auto'; level = auto ? Math.min(1, top) : +q; good = 0; checks = 3; frames = 0; avg = 12; size(); }, stats: () => ({ blank, programs: ren.info.programs.length, level, avg, calls: ren.info.render.calls, tris: ren.info.render.triangles, lights: S.lights.length, solids: S.solids.length }) };
};
