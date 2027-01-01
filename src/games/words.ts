/* Word hunt: drag across touching letters to spell words before the time runs out. */
import { asset, keep } from '../dom';
import type { GameModule } from '../types';

/* change these to taste */
const SECONDS = 80;
const POINTS = [0, 0, 0, 100, 400, 800, 1400, 1800, 2200]; /* by word length; each letter past 8 adds 400 */
const LETTERS = 'eeeeeeeeeeeaaaaaaaaiiiiiiiooooooonnnnnnrrrrrrttttttlllllssssssuuuddddggghhbbccmmppffwwyykvxjz';

const points = (w: string) => POINTS[w.length] ?? 2200 + (w.length - 8) * 400;

/* the dictionary: every word in order, and the everyday ones worth showing if you missed them */
interface Dictionary {
  all: string[];
  has: Set<string>;
  common: Set<string>;
}
let book: Promise<Dictionary> | null = null;
const load = async (): Promise<Dictionary> => {
  const r = await fetch(asset('words/words.txt'));
  if (!r.ok) {
    throw new Error('no word list');
  }
  const common = new Set<string>();
  const all = (await r.text()).split('\n').map((w) => {
    const low = w.toLowerCase();
    if (low !== w) {
      common.add(low);
    }
    return low;
  });
  return { all, has: new Set(all), common };
};

const touching = Array.from({ length: 16 }, (_, a) =>
  Array.from({ length: 16 }, (_, b) => b).filter(
    (b) => a !== b && Math.abs((a & 3) - (b & 3)) < 2 && Math.abs((a >> 2) - (b >> 2)) < 2,
  ),
);
/** Every word hiding in these sixteen letters. */
export const solve = (tiles: string[], all: string[]): Set<string> => {
  const found = new Set<string>();
  const used = new Array<boolean>(16).fill(false);
  const first = (prefix: string, lo: number) => {
    let hi = all.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (all[m] < prefix) {
        lo = m + 1;
      } else {
        hi = m;
      }
    }
    return lo;
  };
  const walk = (i: number, prefix: string, lo: number) => {
    const w = prefix + tiles[i];
    const at = first(w, lo);
    if (!all[at]?.startsWith(w)) {
      return;
    }
    if (all[at] === w) {
      found.add(w);
    }
    used[i] = true;
    for (const n of touching[i]) {
      if (!used[n]) {
        walk(n, w, at);
      }
    }
    used[i] = false;
  };
  for (let i = 0; i < 16; i++) {
    walk(i, '', 0);
  }
  return found;
};
/** Shuffle up a board with plenty of everyday words in it. */
const deal = (d: Dictionary) => {
  for (let tries = 0; ; tries++) {
    const tiles = Array.from({ length: 16 }, () => LETTERS[(Math.random() * LETTERS.length) | 0]);
    const words = solve(tiles, d.all);
    const easy = [...words].filter((w) => d.common.has(w));
    if ((easy.length >= 50 && easy.some((w) => w.length > 5)) || tries > 60) {
      return { tiles, words, easy };
    }
  }
};

const CSS = `
.wh{display:grid;gap:12px;width:min(100%,56dvh);margin:0 auto}
.wt{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:22px;font-variant-numeric:tabular-nums}
.wt small{font-size:15px;color:var(--soft)}
.wb{position:relative;aspect-ratio:1;border-radius:14px;padding:2.5%;background:#5f8f5a;touch-action:none;display:grid;grid-template:repeat(4,1fr)/repeat(4,1fr);gap:2.5%;cursor:pointer}
.wb i{font:700 clamp(26px,8.5vmin,46px)/1 Figtree,"Segoe UI",sans-serif;text-transform:uppercase;display:grid;place-items:center;border-radius:12%;background:#e8cf9f;color:#33230f;box-shadow:0 3px 0 #b8965c;transition:transform .08s,background .08s}
.wb i.on{transform:scale(1.07);background:#fff6df}
.wb.new i.on{background:#9fe08c}.wb.old i.on{background:#f5d94e}
.wb svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wb polyline{fill:none;stroke:#fffdf5;stroke-opacity:.55;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.wb.wait i{color:transparent}
.wb button{position:absolute;inset:0;margin:auto;width:max-content;height:max-content}
.ws{margin:0;min-height:1.5em;text-align:center;font-weight:700;font-size:19px}
.we h3{margin:0 0 6px;font-size:16px}.we p{margin:0 0 14px;color:var(--soft);line-height:1.6;-webkit-user-select:text;user-select:text}
@media(max-height:480px){.wh{width:100%;grid-template-columns:auto minmax(0,1fr);align-items:start}.wb{grid-row:1/span 4;width:calc(100dvh - 110px)}}
`;

export const title = 'Word Hunt';
const open = (host: HTMLElement) => {
  host.innerHTML = `<style>${CSS}</style><div class="wh">
    <div class="wb wait" aria-label="Sixteen letter tiles. You can also type words and press Enter.">${'<i></i>'.repeat(16)}<svg viewBox="0 0 100 100" aria-hidden="true"><polyline points=""/></svg><button class="b" disabled>Getting the words</button></div>
    <div class="wt"><span data-score>0</span><small data-count></small><span data-time>${SECONDS}s</span></div>
    <p class="ws" role="status"></p><div class="we"></div></div>`;
  const $ = <E extends Element = HTMLElement>(s: string) => host.querySelector<E>(s)!;
  const board = $('.wb');
  const tiles = [...host.querySelectorAll<HTMLElement>('.wb i')];
  const line = $<SVGPolylineElement>('polyline');
  const start = $<HTMLButtonElement>('.wb button');
  const say = $('.ws');
  const end = $('.we');

  let dict: Dictionary | null = null;
  let game: ReturnType<typeof deal> | null = null;
  let path: number[] = [];
  let typed = '';
  let got = new Set<string>();
  let score = 0;
  let until = 0;
  let on = false;
  let finger: number | null = null;
  let best = Number(keep.get('words')) || 0;

  const spell = () => path.map((i) => game!.tiles[i]).join('');
  const draw = () => {
    const w = game && on ? spell() : '';
    const good = w.length > 2 && !!game?.words.has(w);
    board.classList.toggle('new', good && !got.has(w));
    board.classList.toggle('old', good && got.has(w));
    tiles.forEach((t, i) => t.classList.toggle('on', path.includes(i)));
    line.setAttribute('points', path.map((i) => `${14 + (i & 3) * 24},${14 + (i >> 2) * 24}`).join(' '));
    if (w || typed) {
      const shown = (w || typed).toUpperCase();
      say.textContent = good && !got.has(w) ? `${shown} +${points(w)}` : good ? `${shown}, already found` : shown;
    }
    $('[data-score]').textContent = String(score);
    $('[data-count]').textContent = game ? `${got.size} ${got.size === 1 ? 'word' : 'words'}` : '';
  };
  const submit = () => {
    const w = path.length ? spell() : typed;
    if (on && w.length > 2) {
      if (got.has(w)) {
        say.textContent = `${w.toUpperCase()}, already found`;
      } else if (game!.words.has(w)) {
        got.add(w);
        score += points(w);
        say.textContent = `${w.toUpperCase()} +${points(w)}`;
      } else {
        say.textContent = path.length
          ? `${w.toUpperCase()} isn’t in the word list`
          : `${w.toUpperCase()} isn’t on the board`;
      }
    } else {
      say.textContent = '';
    }
    const note = say.textContent;
    path = [];
    typed = '';
    draw();
    say.textContent = note;
  };

  /* dragging: a tile counts once you're near its middle, so diagonals are easy */
  const tileAt = (e: PointerEvent) => {
    const r = board.getBoundingClientRect();
    const u = (((e.clientX - r.left) / r.width) * 100 - 2) / 24;
    const v = (((e.clientY - r.top) / r.height) * 100 - 2) / 24;
    const x = Math.floor(u);
    const y = Math.floor(v);
    const inside = x >= 0 && x < 4 && y >= 0 && y < 4 && Math.hypot(u - x - 0.5, v - y - 0.5) < 0.42;
    return inside ? y * 4 + x : -1;
  };
  const drag = (e: PointerEvent) => {
    const i = tileAt(e);
    if (i < 0 || i === path.at(-1)) {
      return;
    }
    if (i === path.at(-2)) {
      path.pop();
    } else if (!path.includes(i) && (!path.length || touching[path.at(-1)!].includes(i))) {
      path.push(i);
    } else {
      return;
    }
    draw();
  };
  board.addEventListener('pointerdown', (e) => {
    if (!on || finger !== null) {
      return;
    }
    finger = e.pointerId;
    board.setPointerCapture(e.pointerId);
    path = [];
    typed = '';
    drag(e);
  });
  board.addEventListener('pointermove', (e) => {
    if (e.pointerId === finger) {
      for (const p of e.getCoalescedEvents?.() ?? []) {
        drag(p);
      }
      drag(e);
    }
  });
  for (const n of ['pointerup', 'pointercancel'] as const) {
    board.addEventListener(n, (e) => {
      if (e.pointerId === finger) {
        finger = null;
        submit();
      }
    });
  }
  /* typing works too */
  const route = (w: string, used: number[] = []): number[] | null => {
    if (used.length === w.length) {
      return used;
    }
    const from = used.length ? touching[used.at(-1)!] : tiles.map((_, i) => i);
    for (const i of from) {
      if (!used.includes(i) && game!.tiles[i] === w[used.length]) {
        const r = route(w, [...used, i]);
        if (r) {
          return r;
        }
      }
    }
    return null;
  };
  const key = (e: KeyboardEvent) => {
    if (!on || finger !== null || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'Backspace' || /^[a-z]$/i.test(e.key)) {
      typed = e.key === 'Backspace' ? typed.slice(0, -1) : typed + e.key.toLowerCase();
      path = (typed && route(typed)) || [];
      say.textContent = '';
      draw();
    }
  };
  addEventListener('keydown', key);

  const list = (name: string, words: string[]) => {
    if (words.length) {
      const h = document.createElement('h3');
      const p = document.createElement('p');
      h.textContent = name;
      p.textContent = words.join(', ');
      end.append(h, p);
    }
  };
  const longest = (a: string, b: string) => b.length - a.length || (a < b ? -1 : 1);
  const finish = () => {
    submit();
    on = false;
    finger = null;
    const record = score > best;
    if (record) {
      keep.set('words', (best = score));
    }
    say.textContent = record ? `Time! ${score} points, your best yet.` : `Time! ${score} points. Your best is ${best}.`;
    list('You found', [...got].sort(longest));
    list(
      'You could have had',
      game!.easy
        .filter((w) => !got.has(w))
        .sort(longest)
        .slice(0, 12),
    );
    start.textContent = 'Play again';
    start.hidden = false;
  };
  const clock = setInterval(() => {
    if (on) {
      const s = Math.max(0, (until - performance.now()) / 1000);
      $('[data-time]').textContent = `${Math.ceil(s)}s`;
      if (!s) {
        finish();
      }
    }
  }, 100);
  start.onclick = () => {
    if (!dict) {
      return;
    }
    game = deal(dict);
    tiles.forEach((t, i) => (t.textContent = game!.tiles[i]));
    got = new Set();
    score = 0;
    path = [];
    typed = '';
    end.replaceChildren();
    say.textContent = '';
    board.classList.remove('wait');
    start.hidden = true;
    start.blur();
    until = performance.now() + SECONDS * 1000;
    on = true;
    draw();
  };
  say.textContent = 'Drag across touching letters to spell words.';
  (book ??= load()).then(
    (d) => {
      dict = d;
      start.disabled = false;
      start.textContent = 'Start';
    },
    () => {
      book = null;
      start.textContent = 'The word list didn’t load';
    },
  );
  return () => {
    on = false;
    clearInterval(clock);
    removeEventListener('keydown', key);
  };
};
export default open satisfies GameModule['default'];
