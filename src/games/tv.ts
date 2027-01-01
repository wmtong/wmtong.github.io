/* The television console: Super Nintendo and Genesis, run by RetroArch through Nostalgist. Runs inside console.html. */
import { Nostalgist } from 'nostalgist';
import { asset, byId, keep, wait } from '../dom';
import { halfStep, listKeys, pressed, showMenu, showSpeed, tap, wireButtons, wirePad, wirePanel } from './panel';
import { makeShelf } from './shelf';

type Core = 'snes9x' | 'genesis_plus_gx';
type Files = ReturnType<Nostalgist['getEmscriptenFS']>;
type KeyList = [key: string, does: string][];
const body = document.body;
const BAD = 'That doesn\u2019t look like a Super Nintendo or Genesis game file.';
const CFG = '/home/web_user/retroarch/userdata/retroarch.cfg';
let n: Nostalgist | null = null;
let now: { d: ArrayBuffer; name: string; core: Core } | null = null;
let turn = 0;
let speed = 1;
let fast = false;
let muted = keep.get('tvmute') === '1';
let quiet = false;
let held = false;
let saver = 0;
const shelf = makeShelf({
  db: 'console',
  max: 8 * 1048576,
  bad: BAD,
  big: 'That file is too big to be a Super Nintendo or Genesis game.',
  play: (d, name) => start(d, name),
});
/* which machine: look inside the file first, then at its name */
const kind = (d: ArrayBuffer, name: string): Core | null => {
  const u = new Uint8Array(d);
  const at = (o: number, t: string) => [...t].every((c, i) => u[o + i] === c.charCodeAt(0));
  const x = name.split('.').pop()!.toLowerCase();
  if (at(0x100, 'SEGA') || at(0x101, 'SEGA')) {
    return 'genesis_plus_gx';
  }
  const h = u.length % 1024 === 512 ? 512 : 0;
  for (const o of [0x7fdc, 0xffdc, 0x40ffdc]) {
    const a = u[h + o] | (u[h + o + 1] << 8);
    const b = u[h + o + 2] | (u[h + o + 3] << 8);
    if (a && (a ^ b) === 0xffff) {
      return 'snes9x';
    }
  }
  return x === 'smd' && u.length > 65536
    ? 'genesis_plus_gx'
    : /^(sfc|smc)$/.test(x) && u.length >= 32768 && (u.length % 1024) % 512 === 0
      ? 'snes9x'
      : null;
};
const KEYS: Record<Core, KeyList> = {
  snes9x: [
    ['Arrows', 'Move'],
    ['X, Z', 'A, B'],
    ['S, A', 'X, Y'],
    ['Q, W', 'L, R'],
  ],
  genesis_plus_gx: [
    ['Arrows', 'Move'],
    ['A, Z, X', 'A, B, C'],
  ],
};
const REST: KeyList = [
  ['Enter', 'Start'],
  ['Right Shift', 'Select'],
  ['- and =', 'Slower, faster'],
  ['P', 'Pause'],
];
const size = () => {
  const c = byId('glass').querySelector('canvas');
  const r = c?.getBoundingClientRect();
  const q = Math.min(2, devicePixelRatio || 1);
  if (n && r && r.width > 20) {
    n.resize({ width: Math.round(r.width * q), height: Math.round(r.height * q) });
  }
};
new ResizeObserver(() => size()).observe(byId('glass'));
/* keep the exact spot, so the game carries on next time. Changing speed moves the emulator's save folder, so look for the file wherever it lands. */
const ROOT = '/home/web_user/retroarch/userdata/states';
const spots = (fs: Files) => {
  const o: string[] = [];
  const walk = (d: string) => {
    let L: string[] = [];
    try {
      L = fs.readdir(d);
    } catch {
      return;
    }
    for (const f of L) {
      if (f === '.' || f === '..') {
        continue;
      }
      const p = d + '/' + f;
      if (fs.isDir(fs.stat(p).mode)) {
        walk(p);
      } else if (/\.state$/.test(f)) {
        o.push(p);
      }
    }
  };
  walk(ROOT);
  return o;
};
const snap = async (g: Nostalgist) => {
  const fs = g.getEmscriptenFS();
  spots(fs).forEach((p) => fs.unlink(p));
  g.sendCommand('SAVE_STATE');
  let last = 0;
  for (let i = 0; i < 40; i++) {
    await wait(50);
    const p = spots(fs)[0];
    const z = p ? fs.stat(p).size : 0;
    if (z && z === last) {
      return fs.readFile(p).slice().buffer;
    }
    last = z;
  }
  throw Error('no save');
};

const keepSpot = async () => {
  if (!n || !now) {
    return;
  }
  const me = n;
  const w = now;
  try {
    await shelf.set('s:' + w.name, { state: await snap(me) });
  } catch (e) {
    console.warn('save', e);
  }
};
window.keepSave = () => keepSpot();
const off = () => {
  clearInterval(saver);
  try {
    n?.exit();
  } catch {
    /* already gone */
  }
  n = null;
  byId('glass')
    .querySelectorAll('canvas')
    .forEach((c) => c.remove());
};
const stop = async (why = '') => {
  turn++;
  showMenu(false);
  if (!why) {
    await keepSpot();
  }
  off();
  now = null;
  byId('game').hidden = true;
  byId('shelf').hidden = false;
  shelf.say(why);
  shelf.show();
};
const start = async (d: ArrayBuffer, name: string, fromTop = false) => {
  const core = kind(d, name);
  if (!core) {
    return stop(BAD);
  }
  const id = ++turn;
  off();
  now = { d, name, core };
  shelf.say('');
  byId('shelf').hidden = true;
  byId('game').hidden = false;
  byId('wait').hidden = false;
  (document.activeElement as HTMLElement | null)?.blur();
  hold(false);
  fast = quiet = false;
  body.classList.toggle('gen', core !== 'snes9x');
  const gen = core !== 'snes9x';
  for (const [k, t] of Object.entries(gen ? { y: 'A', b: 'B', a: 'C' } : { y: 'Y', b: 'B', a: 'A' })) {
    document.querySelector(`#ab [data-k=${k}]`)!.textContent = t;
  }
  document.querySelectorAll<HTMLElement>('.sh,[data-k=select]').forEach((b) => {
    b.style.visibility = gen ? 'hidden' : '';
  });
  listKeys([...KEYS[core], ...REST.filter((r) => !gen || r[1] !== 'Select')]);
  shelf.put(name, d);
  const old = fromTop ? null : await shelf.get<{ state: ArrayBuffer }>('s:' + name);
  const c = document.createElement('canvas');
  c.setAttribute('aria-label', 'Game screen');
  byId('glass').prepend(c);
  const go = (state?: ArrayBuffer) =>
    Nostalgist.launch({
      element: c,
      core: {
        name: core,
        js: asset(`vendor/retro/${core}_libretro.js`),
        wasm: asset(`vendor/retro/${core}_libretro.wasm`),
      },
      rom: { fileName: 'game.' + (gen ? 'md' : 'sfc'), fileContent: new Blob([d]) },
      ...(state ? { state: new Blob([state]) } : {}),
      /* audio_fastforward_mute is missing from the library's list of settings */
      retroarchConfig: {
        fastforward_ratio: speed,
        audio_fastforward_mute: true,
        video_font_enable: false,
        notification_show_fast_forward: false,
        input_player1_select: 'rshift',
      } as Record<string, string | number | boolean>,
    });
  try {
    const g = await go(old?.state);
    if (id !== turn) {
      return g.exit();
    }
    n = g;
    window.tv = g;
    byId('wait').hidden = true;
    size();
    setTimeout(size, 300);
    setSpeed(speed);
    mute(muted);
    saver = window.setInterval(() => {
      if (!held && !document.hidden) {
        keepSpot();
      }
    }, 30000);
  } catch (e) {
    console.error(e);
    if (id === turn) {
      stop('That game couldn\u2019t be started.');
    }
  }
};
const ff = (on: boolean) => {
  if (n && on !== fast) {
    n.sendCommand('FAST_FORWARD');
    fast = on;
  }
};
const setSpeed = (v: number) => {
  speed = halfStep(v, 1);
  showSpeed(speed);
  keep.set('tvspeed', speed);
  if (!n) {
    return;
  }
  try {
    const fs = n.getEmscriptenFS();
    const t = fs.readFile(CFG, { encoding: 'utf8' });
    fs.writeFile(CFG, t.replace(/^fastforward_ratio.*$/m, '') + `\nfastforward_ratio = "${speed}"\n`);
    if (fast) {
      ff(false);
    }
    (n.getEmscriptenModule() as unknown as { _cmd_reload_config(): void })._cmd_reload_config();
  } catch (e) {
    console.warn('speed', e);
  }
  setTimeout(() => ff(speed > 1), 60);
};
const mute = (on: boolean) => {
  muted = on;
  pressed('mute', on);
  keep.set('tvmute', on ? '1' : '0');
  if (n && quiet !== on) {
    n.sendCommand('MUTE');
    quiet = on;
  }
};
const hold = (on: boolean) => {
  held = on;
  pressed('pause', on);
  byId('paused').hidden = !on;
  if (!n) {
    return;
  }
  if (on) {
    n.pause();
  } else {
    n.resume();
  }
};
wirePanel({
  speed: () => speed,
  setSpeed,
  paused: () => held,
  setPaused: hold,
  muted: () => muted,
  setMuted: mute,
  back: () => {
    if (held) {
      hold(false);
    }
    stop();
  },
  resized: size,
  settle: 120,
});
tap('again', () => {
  showMenu(false);
  if (now) {
    start(now.d, now.name, true);
  }
});
addEventListener('keydown', (e) => {
  /* keep the page from scrolling under the game */
  if (!byId('game').hidden && /^(Arrow|Space|Enter)/.test(e.code)) {
    e.preventDefault();
  }
});
document.addEventListener('visibilitychange', () => {
  if (!n || held) {
    return;
  }
  if (document.hidden) {
    n.pause();
  } else {
    n.resume();
  }
});
const press = (button: string, on: boolean) => {
  try {
    if (on) {
      n?.pressDown(button);
    } else {
      n?.pressUp(button);
    }
  } catch {
    /* not running yet */
  }
};
wireButtons(press);
wirePad(press);
setSpeed(Number(keep.get('tvspeed')) || 1);
mute(muted);
shelf.show();
