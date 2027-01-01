/* The page around the world: title, buttons, reading cards, menu. */
import plan from './street';
import { me, street } from './content';
import { createWorld } from './engine/world';
import { Sound } from './engine/sound';
import { byId, keep, wait } from './dom';
import type { Card, GameModule, Hud, Mood, Named, Quit, UI } from './types';
import type { World } from './engine/world';

const root = document.documentElement;
let W: World | null = null;
let mood: Mood = 'sun';
let chosen = keep.get('mood');
let sayT = 0;
let promptNow = '';
let stopAim: (() => void) | null = null;
const system = (): Mood => {
  const t = root.dataset.theme;
  return (t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches) ? 'rain' : 'sun';
};
const setMood = (m: Mood, save = false) => {
  mood = m;
  root.dataset.mood = m;
  for (const b of document.querySelectorAll<HTMLElement>('[data-set]')) {
    b.setAttribute('aria-pressed', String(b.dataset.set === m));
  }
  W?.mood(m);
  if (save) {
    chosen = m;
    keep.set('mood', m);
  }
};
setMood(chosen === 'sun' || chosen === 'rain' ? chosen : system());
const follow = () => {
  if (!chosen) {
    setMood(system());
  }
};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', follow);
const seen = new MutationObserver(follow);
seen.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
document.querySelectorAll<HTMLElement>('[data-set]').forEach((b) => {
  b.onclick = () => setMood(b.dataset.set as Mood, true);
});

const ui: UI = {
  prompt(t: string) {
    if (t === promptNow) {
      return;
    }
    promptNow = t;
    byId('do').hidden = !t;
    if (t) {
      byId('dot').textContent = t;
    }
  },
  here(s: Named | null) {
    byId('here').classList.toggle('off', !s);
    if (s) {
      byId('hn').textContent = s.name;
      byId('hl').textContent = s.line;
    }
  },
  say(t: string) {
    byId('say').textContent = t;
    byId('say').classList.remove('off');
    clearTimeout(sayT);
    sayT = window.setTimeout(() => byId('say').classList.add('off'), 4200);
  },
  card({ title, text = [], items = [], link }: Card) {
    const b = byId('cb');
    b.replaceChildren();
    byId('ct').textContent = title;
    for (const t of text) {
      const p = document.createElement('p');
      p.textContent = t;
      b.append(p);
    }
    if (items.length) {
      const l = document.createElement('dl');
      for (const i of items) {
        const a = document.createElement('dt');
        const d = document.createElement('dd');
        if (i.link) {
          const h = document.createElement('a');
          h.href = i.link;
          h.textContent = i.title;
          a.append(h);
        } else {
          a.textContent = i.title;
        }
        d.textContent = i.note || '';
        l.append(a, d);
      }
      b.append(l);
    }
    if (link) {
      const p = document.createElement('p');
      const h = document.createElement('a');
      h.href = link;
      h.textContent = 'Visit ' + title;
      p.append(h);
      b.append(p);
    }
    byId('card').hidden = false;
    byId('cx').focus({ preventScroll: true });
  },
  meter(v: number | null, at?: number) {
    byId('meter').hidden = v === null;
    byId('mt').hidden = at === undefined;
    if (at !== undefined) {
      byId('mt').style.left = `calc(5px + ${at * 100}% - ${at * 10}px)`;
    }
    if (v !== null) {
      byId('mv').style.transform = `scaleX(${v})`;
    }
  },
  hud(h: Hud | null) {
    document.body.classList.toggle('aim', !!h);
    byId('hud').hidden = !h;
    stopAim = h?.leave ?? null;
    for (const [id, t] of [
      ['hs', h?.big ?? ''],
      ['ht', h?.small ?? ''],
    ]) {
      if (byId(id).textContent !== t) {
        byId(id).textContent = t;
      }
    }
  },
  async play(load: () => Promise<GameModule>, options?: object) {
    if (!W) {
      return;
    }
    W.player.on = false;
    W.player.stop();
    const g = await load();
    byId('pt').textContent = g.title;
    byId('play').hidden = false;
    quit = g.default(byId('ph'), options);
    W.rest(true);
    byId('pc').focus({ preventScroll: true });
  },
  quality() {},
};
let quit: Quit | null = null;
const endGame = () => {
  if (!quit) {
    return;
  }
  const q = quit();
  const old = [...byId('ph').childNodes];
  quit = null;
  byId('play').hidden = true;
  W?.rest(false);
  if (W) {
    W.player.on = true;
  }
  Promise.race([q, wait(2500)])
    .catch(() => {})
    .then(() => old.forEach((n) => n.remove()));
};
byId('pc').onclick = endGame;
byId('hx').onclick = () => stopAim?.();
const closeCard = () => {
  byId('card').hidden = true;
};
const menu = (o: boolean) => {
  byId('menu').hidden = !o;
  byId('mb').setAttribute('aria-expanded', String(o));
  byId('mb').textContent = o ? 'Close' : 'Menu';
};
byId('cx').onclick = closeCard;
byId('mb').onclick = () => menu(byId('menu').hidden);
byId('do').onclick = () => W?.use();
const snd = (v: boolean) => {
  Sound.set(v);
  byId('snd').textContent = Sound.on ? 'Sound on' : 'Sound off';
  byId('snd').setAttribute('aria-pressed', String(Sound.on));
};
byId('snd').onclick = () => snd(!Sound.on);
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (quit) {
      endGame();
    } else if (stopAim) {
      stopAim();
    } else if (!byId('card').hidden) {
      closeCard();
    } else {
      menu(false);
    }
  }
  if (e.code === 'KeyE' && W?.player.on && promptNow && !e.repeat) {
    if (!byId('card').hidden) {
      closeCard();
    } else {
      W.use();
    }
  }
});
const enter = (s?: boolean) => {
  if (!W) {
    return;
  }
  byId('title').classList.add('off');
  W.player.on = true;
  document.body.classList.add('in');
  if (s !== undefined) {
    snd(s);
  }
  const t = matchMedia('(pointer:coarse)').matches;
  ui.say(t ? 'Use the stick to walk. Drag anywhere to look.' : 'W A S D to walk, drag to look, E to use things.');
};
byId('in').onclick = () => enter(true);
byId('inq').onclick = () => enter(false);
const quality = byId<HTMLSelectElement>('gfx');
quality.onchange = () => W?.quality(quality.value);

/* start the street; if the graphics give out, start again by itself with a lighter version */
const PLAIN: Record<string, string> = {
  'no-graphics':
    'This browser has 3D graphics turned off or in use elsewhere. Closing other tabs, or restarting the browser, usually brings it back.',
  'graphics-stopped': 'The graphics on this device ran out of room. Closing other tabs usually helps.',
};
const build = async (light: boolean) => {
  let cv = byId<HTMLCanvasElement>('view');
  if (W || cv.dataset.used) {
    const n = cv.cloneNode(false) as HTMLCanvasElement;
    cv.replaceWith(n);
    cv = n;
  }
  cv.dataset.used = '1';
  W?.stop();
  W = null;
  const bar = byId('prog').firstElementChild as HTMLElement;
  document.body.classList.remove('ready');
  byId('load').hidden = byId('prog').hidden = false;
  const made = await createWorld({
    canvas: cv,
    stick: byId('stick'),
    plan,
    ui,
    mood,
    light,
    progress: (p) => {
      bar.style.width = Math.round(4 + p * 96) + '%';
      byId('load').textContent = light
        ? 'Starting a lighter version'
        : p < 0.6
          ? 'Building the street'
          : 'Turning on the lights';
    },
  });
  W = made;
  made.mood(mood);
  byId('load').hidden = byId('prog').hidden = byId('fix').hidden = byId('plainl').hidden = true;
  byId('go').hidden = false;
  document.body.classList.add('ready');
  root.classList.add('ready-root');
  const order = Object.values(made.spots);
  byId('list').replaceChildren(
    ...order.map((s) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.textContent = s.name;
      b.onclick = () => {
        menu(false);
        closeCard();
        if (!made.player.on) {
          enter();
        }
        document.body.classList.add('cut');
        setTimeout(() => {
          made.teleport(s.id);
          document.body.classList.remove('cut');
        }, 260);
      };
      li.append(b);
      return li;
    }),
  );
  window.__w = made;
};
const begin = async (light: boolean) => {
  let why: unknown;
  for (const l of light ? [true] : [false, true]) {
    try {
      await build(l);
      return;
    } catch (e) {
      console.error(e);
      why = e;
      await wait(700);
    }
  }
  const t = why instanceof Error ? why.message : String(why);
  byId('load').hidden = false;
  byId('prog').hidden = true;
  byId('load').textContent = PLAIN[t] || 'The 3D street didn’t start on this device. (' + t.slice(0, 160) + ')';
  byId('fix').hidden = byId('plainl').hidden = false;
  byId('go').hidden = true;
};
let lostOnce = false;
ui.lost = async () => {
  const at = W && { x: W.player.x, z: W.player.z, on: W.player.on };
  if (lostOnce) {
    byId('title').classList.remove('off');
    window.trouble('graphics-stopped');
    return;
  }
  lostOnce = true;
  ui.hud(null);
  ui.say('One moment, switching to a lighter version.');
  await wait(900);
  await begin(true);
  if (W && at?.on) {
    W.player.x = at.x;
    W.player.z = at.z;
    W.player.on = true;
  }
};
byId('fix').onclick = () => {
  byId('fix').hidden = true;
  begin(true);
};
await Promise.race([
  Promise.all(
    ['40px "Young Serif"', '600 40px Figtree', '700 40px Figtree']
      .map((f) => document.fonts.load(f))
      .concat(document.fonts.load('700 40px "Noto Serif TC"', '童')),
  ),
  wait(2500),
]).catch(() => {});
byId('sn').textContent = street.name;
byId('sl').textContent = street.line;
for (const id of ['links', 'plainl']) {
  byId(id).replaceChildren(
    ...me.links.map((l) => {
      const a = document.createElement('a');
      a.href = l.href;
      a.textContent = l.label;
      return a;
    }),
  );
}
await begin(false);
