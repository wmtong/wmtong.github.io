/* The DS, run by melonDS. Opened from the handheld shelf as ds.html#filename, and reads that game from the same shelf. Runs inside ds.html. */
import { asset, byId, keep } from '../dom';
import {
  download,
  halfStep,
  listKeys,
  onFile,
  pressed,
  showMenu,
  showSpeed,
  tap,
  wireButtons,
  wirePad,
  wirePanel,
} from './panel';
import { storage } from './shelf';

const body = document.body;
const name = decodeURIComponent(location.hash.slice(1));
const SAV = '/data/saves/melonDS/game.sav';
const LAY = [
  ['Top/Bottom', 'stacked'],
  ['Left/Right', 'side by side'],
  ['Hybrid Top', 'big top screen'],
];
const box = storage('cartridge');
const get = <R>(k: string) => box('readonly', (s) => s.get(k) as IDBRequest<R | undefined>).catch(() => undefined);
const set = (k: string, v: unknown) => box('readwrite', (s) => s.put(v, k)).catch((e) => console.warn('save', e));
let M: DsModule | null = null;
let speed = 1;
let fast = false;
let muted = keep.get('gbamute') === '1';
let held = false;
let lay = Math.min(2, Math.max(0, Number(keep.get('dslay')) || 0));
let last = '';
/* set when starting over, so the old spot isn't saved again on the way out */
let leaving = false;
const write = (m: DsModule, p: string, d: string | Uint8Array) => {
  let c = '';
  for (const q of p.split('/').slice(1, -1)) {
    c += '/' + q;
    try {
      m.FS.mkdir(c);
    } catch {
      /* already there */
    }
  }
  m.FS.writeFile(p, d);
};
const size = () => {
  const c = byId('glass').querySelector('canvas');
  if (!M || !c) {
    return;
  }
  try {
    const f = M.cwrap('get_video_dimensions', 'number', ['string']);
    const a = Number(f('width')) / Number(f('height'));
    if (a > 0.2 && a < 6) {
      c.style.setProperty('--a', String(a));
    }
  } catch {
    /* not drawing yet */
  }
  const r = c.getBoundingClientRect();
  const q = Math.min(2, devicePixelRatio || 1);
  if (r.width > 20) {
    M.setCanvasSize(Math.round(r.width * q), Math.round(r.height * q));
  }
};
/* saves: the cartridge's own save, and the exact spot you left at */
const cart = (m: DsModule) => {
  try {
    m._cmd_savefiles();
    return m.FS.readFile(SAV).slice();
  } catch {
    return null;
  }
};
const mark = (b: Uint8Array) => {
  let h = b.length;
  for (let i = 0; i < b.length; i += 7) {
    h = (h * 31 + b[i]) | 0;
  }
  return String(h);
};
const spot = (m: DsModule) => {
  const s = String(m.cwrap('save_state_info', 'string', [])()).split('|');
  if (s[2] !== '1') {
    throw Error(s[0]);
  }
  return m.HEAPU8.slice(+s[1], +s[1] + +s[0]);
};
const keepCart = async () => {
  const b = M && cart(M);
  if (!b) {
    return;
  }
  const m = mark(b);
  if (m === last) {
    return;
  }
  last = m;
  await set('c:' + name, { sav: b });
};
const keepSpot = async () => {
  if (!M || leaving) {
    return;
  }
  const jobs: Promise<unknown>[] = [keepCart()];
  try {
    jobs.push(set('s:' + name, { state: spot(M) }));
  } catch (e) {
    console.warn('spot', e);
  }
  await Promise.all(jobs);
};
window.keepSave = () => keepSpot();
const back = async () => {
  await keepSpot();
  location.replace('cartridge.html');
};
const fail = (t: string) => {
  byId('wait').hidden = false;
  byId('wait').textContent = t;
};
const start = async () => {
  const game = await get<{ data: Blob | ArrayBuffer }>('g:' + name);
  if (!game) {
    return fail('That game isn\u2019t on the shelf any more.');
  }
  const rom = new Uint8Array(game.data instanceof Blob ? await game.data.arrayBuffer() : game.data);
  const c = document.createElement('canvas');
  c.id = 'canvas';
  c.tabIndex = -1;
  c.setAttribute('aria-label', 'DS screens');
  c.width = 256;
  c.height = 384;
  byId('glass').prepend(c);
  try {
    const m = await EJS_Runtime({
      noInitialRun: true,
      onRuntimeInitialized: null,
      arguments: [],
      preRun: [],
      postRun: [],
      canvas: c,
      callbacks: {},
      parent: body,
      print() {},
      printErr() {},
      totalDependencies: 0,
      locateFile: (f: string) => asset('vendor/retro/' + f),
      getSavExt: () => '.sav',
    });
    window.ds = M = m;
    write(
      m,
      '/home/web_user/.config/retroarch/retroarch.cfg',
      'screenshot_directory = "/"\nvideo_vsync = true\naudio_latency = 64\nfastforward_ratio = 3.0\naudio_fastforward_mute = true\nsavefile_directory = "/data/saves"\nvideo_font_enable = false\ninput_joypad_driver = "null"\n',
    );
    m.callbacks.setupCoreSettingFile = (p) =>
      write(m, p, `melonds_touch_mode = "Touch"\nmelonds_screen_layout = "${LAY[lay][0]}"\n`);
    const own = await get<{ sav: Uint8Array }>('c:' + name);
    const old = await get<{ state: Uint8Array }>('s:' + name);
    write(m, '/data/saves/x', '');
    if (own?.sav) {
      write(m, SAV, own.sav);
    }
    write(m, '/game.nds', rom);
    m.callMain(['/game.nds']);
    m._ejs_set_keyboard_enabled(0);
    byId('wait').hidden = true;
    size();
    for (const t of [300, 900, 2000]) {
      setTimeout(size, t);
    }
    if (old?.state) {
      setTimeout(() => {
        m.FS.writeFile('/spot.state', old.state);
        m.cwrap('load_state', 'number', ['string', 'number'])('spot.state', 0);
        setTimeout(() => {
          try {
            m.FS.unlink('/spot.state');
          } catch {}
        }, 3000);
      }, 500);
    }
    setSpeed(speed);
    mute(muted);
    setInterval(() => {
      if (!held && !document.hidden) {
        keepCart();
      }
    }, 8000);
    setInterval(() => {
      if (!held && !document.hidden) {
        keepSpot();
      }
    }, 60000);
  } catch (e) {
    console.error(e);
    fail('That game couldn\u2019t be started.');
  }
};
const setSpeed = (v: number) => {
  speed = halfStep(v, 1);
  showSpeed(speed);
  keep.set('dsspeed', speed);
  if (!M) {
    return;
  }
  M._set_ff_ratio(speed);
  if (fast !== speed > 1) {
    M._toggle_fastforward((fast = speed > 1) ? 1 : 0);
  }
};
const mute = (on: boolean) => {
  muted = on;
  pressed('mute', on);
  keep.set('gbamute', on ? '1' : '0');
  hush();
};
const hush = () => {
  try {
    M?.AL?.currentCtx?.sources.forEach((s) => {
      s.gain.gain.value = muted ? 0 : 1;
    });
  } catch {
    /* no sound yet */
  }
};
setInterval(hush, 1000);
const hold = (on: boolean) => {
  held = on;
  pressed('pause', on);
  byId('paused').hidden = !on;
  if (on) {
    keepSpot();
  }
  M?._toggleMainLoop(on ? 0 : 1);
};
const layout = (n: number) => {
  lay = n;
  keep.set('dslay', n);
  byId('lay').textContent = 'Screens: ' + LAY[n][1];
  M?.cwrap('ejs_set_variable', 'null', ['string', 'string'])('melonds_screen_layout', LAY[n][0]);
  for (const t of [120, 400, 900]) {
    setTimeout(size, t);
  }
};
wirePanel({
  speed: () => speed,
  setSpeed,
  paused: () => held,
  setPaused: hold,
  muted: () => muted,
  setMuted: mute,
  back,
  resized: size,
  settle: 120,
});
tap('lay', () => layout((lay + 1) % LAY.length));
const fresh = async () => {
  leaving = true;
  await box('readwrite', (s) => s.delete('s:' + name)).catch(() => {});
  location.reload();
};
tap('again', async () => {
  await keepCart();
  fresh();
});
byId('dl').onclick = () => {
  const b = M && cart(M);
  if (!b) {
    byId('smsg').textContent = 'This game hasn\u2019t saved anything yet.';
    return;
  }
  download(b as BlobPart, name.replace(/\.[^.]+$/, '') + '.sav');
};
onFile('sf', async (f) => {
  if (f.size < 256 || f.size > 9e6) {
    byId('smsg').textContent = 'That doesn\u2019t look like a DS save.';
    return;
  }
  leaving = true;
  await set('c:' + name, { sav: new Uint8Array(await f.arrayBuffer()) });
  fresh();
});
new ResizeObserver(size).observe(byId('glass'));
document.addEventListener('visibilitychange', () => {
  if (M && !held) {
    M._toggleMainLoop(document.hidden ? 0 : 1);
  }
});
/* browsers keep sound off until the page is touched */
for (const t of ['pointerdown', 'keydown']) {
  addEventListener(
    t,
    () => {
      const a = M?.AL?.currentCtx?.audioCtx;
      if (a?.state === 'suspended') {
        a.resume();
      }
    },
    true,
  );
}

/* ---- buttons: on screen, keyboard and controller all go through the same pad ---- */
type Button = keyof typeof ID;
const ID = { b: 0, y: 1, select: 2, start: 3, up: 4, down: 5, left: 6, right: 7, a: 8, x: 9, l: 10, r: 11 };
const from: Record<string, Set<Button>> = {};
const press = (k: Button, on: boolean, who = 'screen') => {
  const was = Object.values(from).some((s) => s.has(k));
  (from[who] ??= new Set())[on ? 'add' : 'delete'](k);
  const now = Object.values(from).some((s) => s.has(k));
  if (now !== was) {
    M?._simulate_input(0, ID[k], now ? 1 : 0);
  }
};
const KEY: Record<string, Button> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyZ: 'a',
  KeyX: 'b',
  KeyS: 'x',
  KeyA: 'y',
  KeyQ: 'l',
  KeyW: 'r',
  Enter: 'start',
  Backspace: 'select',
};
listKeys([
  ['Arrows', 'Move'],
  ['Z, X', 'A, B'],
  ['S, A', 'X, Y'],
  ['Q, W', 'L, R'],
  ['Enter', 'Start'],
  ['Backspace', 'Select'],
  ['- and =', 'Slower, faster'],
  ['P', 'Pause'],
]);
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) {
    return;
  }
  const k = KEY[e.code];
  if (k) {
    e.preventDefault();
    press(k, true, 'keys');
  }
});
addEventListener('keyup', (e) => {
  const k = KEY[e.code];
  if (k) {
    e.preventDefault();
    press(k, false, 'keys');
  }
});
addEventListener('blur', () => {
  for (const w in from) {
    for (const k of [...from[w]]) {
      press(k, false, w);
    }
  }
});
/* standard controller buttons, in order */
const PAD: (Button | null)[] = [
  'b',
  'a',
  'y',
  'x',
  'l',
  'r',
  null,
  null,
  'select',
  'start',
  null,
  null,
  'up',
  'down',
  'left',
  'right',
];
const pads = () => {
  requestAnimationFrame(pads);
  const p = [...(navigator.getGamepads?.() || [])].find(Boolean);
  if (!p) {
    return;
  }
  PAD.forEach((k, i) => {
    if (k) {
      press(k, !!p.buttons[i]?.pressed, 'pad' + i);
    }
  });
  press('left', p.axes[0] < -0.45, 'sl');
  press('right', p.axes[0] > 0.45, 'sr');
  press('up', p.axes[1] < -0.45, 'su');
  press('down', p.axes[1] > 0.45, 'sd');
};
pads();
wireButtons((k, on) => press(k as Button, on));
wirePad(press);
setSpeed(Number(keep.get('dsspeed')) || 1);
mute(muted);
layout(lay);
start();
