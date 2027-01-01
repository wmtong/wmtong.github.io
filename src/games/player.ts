/* The handhelds: a shelf of the visitor's own games, and the Game Boy Advance that plays .gba files. DS games (.nds) open in ds.html. Runs inside cartridge.html. */
import { byId, keep } from '../dom';
import { download, halfStep, onFile, pressed, showMenu, showSpeed, wireButtons, wirePad, wirePanel } from './panel';
import { makeShelf } from './shelf';

const MAX = 32 * 1048576; /* the biggest a real cartridge gets */
const bios = Uint8Array.from(
  atob(
    'BgAA6v7//+oFAADq/v//6v7//+oAAKDhDAAA6v7//+oC86DjAABd4wHToAMg0E0CAEAt6QIAXuUEAFDjCQAACwUAUOMHAAALAEC96A7wsOEPUC3pAQOg4wDgj+IE8BDlD1C96ATwXuIQQC3pBNBN4rAQzeEBQ6DjAkyE4rAA1OGyAM3hsBDd4QEAgOGwAMThAUOg4x8AoOMA8CnhAACg4wEDxOXTAKDjAPAp4bgAVOGwEN3hABAR4AAQIRC4EEQR8///CgFDoOMCTITisgDd4bAAxOEE0I3iEIC96A==',
  ),
  (c) => c.charCodeAt(0),
).buffer;
let g: GameBoyAdvance | null = null;
let now: { d: ArrayBuffer; name: string } | null = null;
let loop = 0;
let speed = 1;
let muted = keep.get('gbamute') === '1';
let held = false;

const isDS = (name: string) => /\.(nds|srl)$/i.test(name);
const openDS = async (d: ArrayBuffer, name: string) => {
  const v = new DataView(d);
  if (d.byteLength < 32768 || v.getUint16(0x15c, true) !== 0xcf56) {
    return say('That doesn\u2019t look like a DS game file.');
  }
  say('Opening');
  if (await shelf.put(name, d)) {
    location.replace('ds.html#' + encodeURIComponent(name));
  } else {
    say('DS games need this browser\u2019s storage, which is off or full.');
  }
};
const shelf = makeShelf({
  db: 'cartridge',
  max: (name) => (isDS(name) ? 512 * 1048576 : MAX),
  bad: 'That doesn\u2019t look like a Game Boy Advance or DS game file.',
  big: 'That file is too big to be a game for these.',
  play: (d, name) => (isDS(name) ? openDS(d, name) : start(d, name)),
});
const { nice, say } = shelf;

/* ---- playing ---- */
const stop = (why = '') => {
  keepSave();
  loop++;
  g?.pause();
  byId('game').hidden = true;
  byId('shelf').hidden = false;
  showMenu(false);
  say(why);
  shelf.show();
};
const start = (d: ArrayBuffer, name: string) => {
  keepSave();
  loop++;
  g?.pause();
  say('');
  try {
    g = new GameBoyAdvance();
    g.keypad.eatInput = true;
    g.keypad.KEYCODE_SELECT = 8;
    g.logLevel = g.LOG_ERROR;
    g.setLogger((_level, m) => {
      console.log(m);
      stop('That game stopped unexpectedly. It may not work in this player.');
    });
    g.setCanvasDirect(byId('scr'));
    g.setBios(bios);
    if (!g.setRom(d)) {
      g = null;
      return stop('That doesn\u2019t look like a Game Boy Advance game file.');
    }
  } catch (x) {
    console.error(x);
    g = null;
    return stop('That file couldn\u2019t be opened.');
  }
  now = { d, name };
  window.gba = g;
  byId('shelf').hidden = true;
  byId('game').hidden = false;
  hold(false);
  (document.activeElement as HTMLElement | null)?.blur();
  shelf.put(name, d);
};
/* how many game frames to play for each real one. Sound only plays at 1x. */
const sound = () => {
  if (!g) {
    return;
  }
  g.audio.masterEnable = speed === 1 && !muted;
};
const run = (me: GameBoyAdvance) => {
  const id = ++loop;
  let last = performance.now();
  let owed = 0;
  me.paused = false;
  me.audio.pause(false);
  sound();
  const tick = (t: number) => {
    if (id !== loop || me.paused) {
      return;
    }
    requestAnimationFrame(tick);
    owed = Math.min(owed + (Math.max(0, t - last) / 1000) * 59.73 * speed, speed * 4 + 1);
    last = t;
    const end = performance.now() + (speed > 1 ? 28 : 14);
    try {
      while (owed >= 1) {
        me.advanceFrame();
        owed--;
        if (performance.now() > end) {
          break;
        }
      }
    } catch (x) {
      console.error(x);
      stop('That game stopped unexpectedly. It may not work in this player.');
    }
  };
  requestAnimationFrame(tick);
};
const hold = (on: boolean) => {
  held = on;
  pressed('pause', on);
  byId('paused').hidden = !on;
  if (!g) {
    return;
  }
  if (on) {
    keepSave();
    loop++;
    g.pause();
  } else {
    run(g);
  }
};
const setSpeed = (v: number) => {
  speed = halfStep(v, 0.5);
  showSpeed(speed);
  sound();
  keep.set('gbaspeed', speed);
};
const mute = (on: boolean) => {
  muted = on;
  pressed('mute', on);
  sound();
  keep.set('gbamute', on ? '1' : '0');
};
/* in-game saves live in localStorage; write any still on their way when the game closes */
const keepSave = (window.keepSave = () => {
  if (g?.mmu?.save && (g.seenSave || g.mmu.saveNeedsFlush())) {
    g.mmu.flushSave();
    g.storeSavedata();
    g.seenSave = false;
  }
});
addEventListener('pagehide', keepSave);
document.addEventListener('visibilitychange', () => {
  if (g && !held && !byId('game').hidden) {
    g.audio.pause(document.hidden);
  }
});
wirePanel({
  speed: () => speed,
  setSpeed,
  paused: () => held,
  setPaused: hold,
  muted: () => muted,
  setMuted: mute,
  back: () => stop(),
});
byId('dl').onclick = () => {
  if (g?.mmu.save) {
    download(g.mmu.save.buffer, nice(now?.name || 'game') + '.sav');
  }
};
onFile('sf', async (f) => {
  if (!g?.mmu.save || !now) {
    return;
  }
  const size = g.mmu.save.buffer.byteLength;
  if (f.size !== size) {
    byId('smsg').textContent = `That save doesn’t fit this game. It should be ${size / 1024} KB.`;
    return;
  }
  g.setSavedata(await f.arrayBuffer());
  g.storeSavedata();
  g.seenSave = false;
  g.mmu.flushSave();
  showMenu(false);
  start(now.d, now.name);
});

/* ---- buttons on screen ---- */
const press = (k: GbaButton, on: boolean) => {
  const p = g?.keypad;
  if (!p) {
    return;
  }
  const bit = 1 << p[k];
  p.currentDown = on ? p.currentDown & ~bit : p.currentDown | bit;
};
wireButtons((k, on) => press(k as GbaButton, on));
wirePad((d, on) => press(d.toUpperCase() as GbaButton, on));
addEventListener('blur', () => {
  if (g?.keypad) {
    g.keypad.currentDown = 0x3ff;
  }
});
setSpeed(Number(keep.get('gbaspeed')) || 1);
mute(muted);
shelf.show();
