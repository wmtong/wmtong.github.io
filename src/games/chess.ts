/* Chess against a small built-in opponent. Full rules except draw by repetition; pawns promote to a queen. */
import { asset, keep as store, wait as pause } from '../dom';
import type { GameModule } from '../types';

/** A position: 64 squares from a8, whose turn, castling rights, and the en passant square (or -1). */
interface Position {
  b: string[];
  w: boolean;
  c: string;
  e: number;
}
type Move = number[];
type Level = { name?: string; elo?: number };

const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const DIR: Record<string, number[]> = { n: [-17, -15, -10, -6, 6, 10, 15, 17], b: [-9, -7, 7, 9], r: [-8, -1, 1, 8] };
DIR.q = DIR.k = [...DIR.b, ...DIR.r];
export const fresh = (f = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -') => {
  const [b, t, c, e] = f.split(' ');
  const s: Position = { b: [], w: t === 'w', c, e: e === '-' ? -1 : 'abcdefgh'.indexOf(e[0]) + (8 - Number(e[1])) * 8 };
  for (const q of b.replaceAll('/', '')) {
    if (+q) {
      for (let i = 0; i < +q; i++) {
        s.b.push('');
      }
    } else {
      s.b.push(q);
    }
  }
  return s;
};
const white = (p: string) => p < 'a';
const step = (a: number, b: number) => b >= 0 && b < 64 && Math.abs((a & 7) - (b & 7)) < 3;
export const hit = (s: Position, sq: number, byW: boolean) => {
  const b = s.b;
  const f = byW ? 8 : -8;
  for (const d of [f - 1, f + 1]) {
    const q = sq + d;
    if (q >= 0 && q < 64 && Math.abs((q & 7) - (sq & 7)) === 1 && b[q] === (byW ? 'P' : 'p')) {
      return true;
    }
  }
  for (const k of 'nk') {
    for (const d of DIR[k]) {
      const q = sq + d;
      if (step(sq, q) && b[q] === (byW ? k.toUpperCase() : k)) {
        return true;
      }
    }
  }
  for (const k of 'br') {
    for (const d of DIR[k]) {
      let a = sq;
      let q = sq + d;
      while (step(a, q)) {
        if (b[q]) {
          const p = b[q].toLowerCase();
          if (white(b[q]) === byW && (p === k || p === 'q')) {
            return true;
          }
          break;
        }
        a = q;
        q += d;
      }
    }
  }
  return false;
};
const raw = (s: Position) => {
  const o: Move[] = [];
  const { b, w } = s;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || white(p) !== w) {
      continue;
    }
    const k = p.toLowerCase();
    if (k === 'p') {
      const d = w ? -8 : 8;
      const r = i >> 3;
      if (!b[i + d]) {
        o.push([i, i + d]);
        if (r === (w ? 6 : 1) && !b[i + 2 * d]) {
          o.push([i, i + 2 * d]);
        }
      }
      for (const e of [d - 1, d + 1]) {
        const q = i + e;
        if (q >= 0 && q < 64 && Math.abs((q & 7) - (i & 7)) === 1 && ((b[q] && white(b[q]) !== w) || q === s.e)) {
          o.push([i, q]);
        }
      }
    } else {
      for (const d of DIR[k]) {
        let a = i;
        let q = i + d;
        while (step(a, q)) {
          if (!b[q] || white(b[q]) !== w) {
            o.push([i, q]);
          }
          if (b[q] || k === 'n' || k === 'k') {
            break;
          }
          a = q;
          q += d;
        }
      }
      if (k === 'k' && !hit(s, i, !w)) {
        if (s.c.includes(w ? 'K' : 'k') && !b[i + 1] && !b[i + 2] && !hit(s, i + 1, !w)) {
          o.push([i, i + 2]);
        }
        if (s.c.includes(w ? 'Q' : 'q') && !b[i - 1] && !b[i - 2] && !b[i - 3] && !hit(s, i - 1, !w)) {
          o.push([i, i - 2]);
        }
      }
    }
  }
  return o;
};
export const play = (s: Position, [f, t]: Move): Position => {
  const b = s.b.slice();
  const p = b[f];
  const k = p.toLowerCase();
  const w = s.w;
  let c = s.c;
  let e = -1;
  if (k === 'p') {
    if (t === s.e) {
      b[t + (w ? 8 : -8)] = '';
    }
    if (Math.abs(t - f) === 16) {
      e = (t + f) / 2;
    }
  }
  if (k === 'k') {
    if (t - f === 2) {
      b[t - 1] = b[t + 1];
      b[t + 1] = '';
    }
    if (f - t === 2) {
      b[t + 1] = b[t - 2];
      b[t - 2] = '';
    }
    c = c.replace(w ? /[KQ]/g : /[kq]/g, '');
  }
  const corners: [square: number, right: string][] = [
    [63, 'K'],
    [56, 'Q'],
    [7, 'k'],
    [0, 'q'],
  ];
  for (const [q, x] of corners) {
    if (f === q || t === q) {
      c = c.replace(x, '');
    }
  }
  b[t] = k === 'p' && (t < 8 || t > 55) ? (w ? 'Q' : 'q') : p;
  b[f] = '';
  return { b, w: !w, c, e };
};
export const moves = (s: Position) =>
  raw(s).filter((m) => {
    const n = play(s, m);
    return !hit(n, n.b.indexOf(s.w ? 'K' : 'k'), !s.w);
  });
const score = (s: Position) => {
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const p = s.b[i];
    if (!p) {
      continue;
    }
    const w = white(p);
    const k = p.toLowerCase();
    const r = w ? 7 - (i >> 3) : i >> 3;
    const c = 3.5 - Math.abs((i & 7) - 3.5);
    const m = 3.5 - Math.abs((i >> 3) - 3.5);
    let q = VAL[k];
    q +=
      k === 'p'
        ? r * r * 1.6 + c * r * 1.4
        : k === 'k'
          ? r === 0
            ? 18 - c * 9
            : -r * 14
          : k === 'q'
            ? c + m
            : (c + m) * 5;
    v += w ? q : -q;
  }
  return s.w ? v : -v;
};
const search = (s: Position, d: number, a: number, z: number, end: number): number => {
  if (d <= 0) {
    const v = score(s);
    if (d < -3 || v >= z) {
      return v;
    }
    a = Math.max(a, v);
    const cap = raw(s)
      .filter((m) => s.b[m[1]])
      .sort((x, y) => VAL[s.b[y[1]].toLowerCase()] - VAL[s.b[x[1]].toLowerCase()]);
    for (const m of cap) {
      const n = play(s, m);
      if (hit(n, n.b.indexOf(s.w ? 'K' : 'k'), !s.w)) {
        continue;
      }
      const q = -search(n, d - 1, -z, -a, end);
      if (q >= z) {
        return q;
      }
      if (q > a) {
        a = q;
      }
    }
    return a;
  }
  const L = moves(s);
  if (!L.length) {
    return hit(s, s.b.indexOf(s.w ? 'K' : 'k'), !s.w) ? -1e5 - d : 0;
  }
  if (performance.now() > end) {
    return score(s);
  }
  L.sort((x, y) => (s.b[y[1]] ? 1 : 0) - (s.b[x[1]] ? 1 : 0));
  for (const m of L) {
    const q = -search(play(s, m), d - 1, -z, -a, end);
    if (q >= z) {
      return q;
    }
    if (q > a) {
      a = q;
    }
  }
  return a;
};
export const think = (s: Position, depth = 3): Move | null => {
  const end = performance.now() + 900;
  let best: Move | null = null;
  let bv = -1e9;
  for (const m of moves(s).sort((x, y) => (s.b[y[1]] ? 1 : 0) - (s.b[x[1]] ? 1 : 0))) {
    const v = -search(play(s, m), depth - 1, -1e9, -bv + 12, end) + Math.random() * 12;
    if (v > bv) {
      bv = v;
      best = m;
    }
  }
  return best;
};
export const title = 'Chess';
const sq = (i: number) => 'abcdefgh'[i & 7] + (8 - (i >> 3));
const un = (q: string) => 'abcdefgh'.indexOf(q[0]) + (8 - Number(q[1])) * 8;
/* Stockfish can't be set below 1320, so a lower rating also plays a careless move now and then: about one in eight at 1000. */
const LOW = 1320;
const slip = (elo: number) => Math.random() < (LOW - elo) / 2600;
/* Will's brain is Stockfish held to his rating, running in the background. If it can't start, the small engine above takes over. */
const brain = () => {
  let w: Worker | null = null;
  let ok = false;
  let wait: ((move: string | null) => void) | null = null;
  const ready = new Promise<boolean>((res) => {
    const no = () => {
      ok = false;
      w = null;
      res(false);
      wait?.(null);
    };
    try {
      w = new Worker(asset('vendor/stockfish/stockfish-19-lite-single.js'));
      w.onerror = (e) => {
        e.preventDefault?.();
        no();
      };
      w.onmessage = (e) => {
        const t = String(e.data);
        if (t === 'readyok') {
          ok = true;
          res(true);
        }
        if (t.startsWith('bestmove')) {
          const m = t.split(' ')[1];
          wait?.(m && m !== '(none)' ? m : null);
          wait = null;
        }
      };
      w.postMessage('uci');
      w.postMessage('isready');
      setTimeout(() => ok || no(), 12000);
    } catch {
      no();
    }
  });
  return {
    ready,
    stop() {
      w?.terminate();
      w = null;
    },
    async move(list: string[], elo: number): Promise<string | null> {
      if (!(await ready) || !w) {
        return null;
      }
      const engine = w;
      engine.postMessage('setoption name UCI_LimitStrength value true');
      engine.postMessage('setoption name UCI_Elo value ' + Math.max(LOW, elo));
      engine.postMessage('position startpos' + (list.length ? ' moves ' + list.join(' ') : ''));
      return new Promise((r) => {
        wait = r;
        engine.postMessage('go movetime 900');
        setTimeout(() => {
          if (wait === r) {
            wait = null;
            r(null);
          }
        }, 8000);
      });
    },
  };
};
const open = (host: HTMLElement, who: Level = {}) => {
  const name = who.name || 'Will';
  const top = who.elo || 2400;
  const G: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const N: Record<string, string> = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
  const B = brain();
  let s = fresh();
  let past: Position[] = [];
  let log: string[] = [];
  let pick = -1;
  let last: Move = [];
  let busy = false;
  let dead = false;
  let mine = true;
  let elo = top;
  let game = 0;
  let over = '';
  host.innerHTML = `<style>.cb{display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr);width:min(100%,58dvh);aspect-ratio:1;margin:0 auto;border-radius:8px;overflow:hidden}.cb button{border-radius:0;overflow:hidden;min-height:0;font:clamp(24px,6vmin,46px)/1 "Segoe UI Symbol","Noto Sans Symbols 2","Apple Symbols",sans-serif;padding:0;background:#dcc9a3;display:grid;place-items:center;position:relative}.cb .d{background:#8d6b4a}.cb .w{color:#fffaf0;-webkit-text-stroke:1.2px #3a2a1c}.cb .b{color:#1d1916}.cb .l{box-shadow:inset 0 0 0 4px #e2a93b}.cb .s{box-shadow:inset 0 0 0 4px #2f7d6a}.cb .m::after{content:"";width:26%;aspect-ratio:1;border-radius:50%;background:#2f7d6acc;position:absolute}.cr{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:12px auto 0;width:min(100%,58dvh);flex-wrap:wrap}.cr p{margin:0;font-weight:700}.cr select{min-height:44px}.cr .b{padding:0 14px}@media(max-height:480px){#ph{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 16px;align-content:start}#ph .cb{grid-column:1;grid-row:1/span 4;width:calc(100dvh - 118px)}#ph .cr,#ph>p{grid-column:2;width:100%!important;margin:0 0 8px!important}}</style><div class="cr" style="margin:0 auto 12px"><label for="lv">Playing <select id="lv"><option value="${top}">${name} (${top})</option><option value="1500">${name} at 10 (1500)</option><option value="1000">${name} at 6 (1000)</option></select></label></div><div class="cb"></div><div class="cr"><p role="status"></p><span><button class="b q" data-u>Undo</button> <button class="b q" data-f>Switch sides</button> <button class="b q" data-n>New game</button></span></div><p style="margin:12px auto 0;width:min(100%,58dvh);font-size:14px">${name}’s moves come from <a href="https://github.com/nmrugg/stockfish.js" style="color:inherit">Stockfish</a>, an open-source engine, held to his level.</p>`;
  const cb = host.querySelector('.cb')!;
  const msg = host.querySelector('p')!;
  const cells = Array.from({ length: 64 }, (_, n) => {
    const e = document.createElement('button');
    e.onclick = () => tap(mine ? n : 63 - n);
    cb.append(e);
    return e;
  });
  const key = (t: Position) => t.b.map((p) => p || '.').join('') + t.w + t.c + t.e;
  /* the game in progress is kept in this browser */
  const save = () => {
    store.set('chess', JSON.stringify({ log, mine, elo }));
  };
  const draw = () => {
    const L = moves(s);
    const chk = hit(s, s.b.indexOf(s.w ? 'K' : 'k'), !s.w);
    const to = L.filter((m) => m[0] === pick).map((m) => m[1]);
    cells.forEach((e, n) => {
      const i = mine ? n : 63 - n;
      const p = s.b[i];
      e.textContent = p ? G[p.toLowerCase()] + '\uFE0E' : '';
      e.className = [
        (i + (i >> 3)) % 2 ? 'd' : '',
        p ? (white(p) ? 'w' : 'b') : '',
        last.includes(i) ? 'l' : '',
        pick === i ? 's' : '',
        to.includes(i) ? 'm' : '',
      ].join(' ');
      e.setAttribute('aria-label', sq(i) + (p ? `, ${white(p) ? 'white' : 'black'} ${N[p.toLowerCase()]}` : ''));
    });
    const men = s.b
      .filter(Boolean)
      .map((p) => p.toLowerCase())
      .filter((p) => p !== 'k');
    const k = key(s);
    over = !L.length
      ? chk
        ? s.w === mine
          ? `Checkmate. ${name} wins.`
          : `Checkmate. You beat ${name}!`
        : 'Stalemate. A draw.'
      : !men.length || (men.length === 1 && 'nb'.includes(men[0]))
        ? 'Not enough pieces left. A draw.'
        : [...past, s].filter((q) => key(q) === k).length > 2
          ? 'Same position three times. A draw.'
          : '';
    msg.textContent = over || (busy ? `${name} is thinking` : chk ? 'You’re in check.' : 'Your move.');
  };
  const put = (m: Move) => {
    const p = s.b[m[0]].toLowerCase();
    past.push(s);
    log.push(sq(m[0]) + sq(m[1]) + (p === 'p' && (m[1] < 8 || m[1] > 55) ? 'q' : ''));
    s = play(s, m);
    last = m;
    pick = -1;
    save();
  };
  const reply = async () => {
    const id = game;
    busy = true;
    draw();
    if (over) {
      busy = false;
      return;
    }
    const [u] = await Promise.all([B.move(log, elo), pause(450)]);
    if (dead || id !== game) {
      return;
    }
    let m: Move | null | undefined = u ? moves(s).find((q) => q[0] === un(u) && q[1] === un(u.slice(2))) : null;
    if (slip(elo)) {
      const L = moves(s);
      m = L[(Math.random() * L.length) | 0];
    }
    if (!m) {
      m = think(s, elo < LOW ? 1 : 3);
    }
    if (m) {
      put(m);
    }
    busy = false;
    draw();
  };
  const tap = (i: number) => {
    if (busy || over || s.w !== mine) {
      return;
    }
    const m = moves(s).find((q) => q[0] === pick && q[1] === i);
    if (m) {
      put(m);
      reply();
    } else {
      pick = s.b[i] && white(s.b[i]) === mine ? i : -1;
      draw();
    }
  };
  const start = () => {
    game++;
    s = fresh();
    past = [];
    log = [];
    pick = -1;
    last = [];
    busy = false;
    save();
    draw();
    if (!mine) {
      reply();
    }
  };
  host.querySelector<HTMLElement>('[data-u]')!.onclick = () => {
    if (busy || past.length < 2) {
      return;
    }
    const n = s.w === mine ? 2 : 1;
    s = past[past.length - n];
    past.length -= n;
    log.length -= n;
    pick = -1;
    last = [];
    save();
    draw();
  };
  host.querySelector<HTMLElement>('[data-n]')!.onclick = start;
  host.querySelector<HTMLElement>('[data-f]')!.onclick = () => {
    mine = !mine;
    start();
  };
  const level = host.querySelector<HTMLSelectElement>('#lv')!;
  level.onchange = () => {
    elo = +level.value;
    save();
  };
  try {
    const v = JSON.parse(store.get('chess') ?? 'null') as { log: string[]; mine: boolean; elo: number } | null;
    if (v?.log?.length) {
      const S: Position[] = [];
      let q = fresh();
      let m: Move | undefined;
      for (const u of v.log) {
        m = moves(q).find((x) => x[0] === un(u) && x[1] === un(u.slice(2)));
        if (!m) {
          throw new Error('not a legal game');
        }
        S.push(q);
        q = play(q, m);
      }
      if (m && moves(q).length) {
        past = S;
        s = q;
        log = v.log;
        last = m;
        mine = v.mine !== false;
        /* older saves used 1900 and 1400 */
        const e = ({ 1900: 1500, 1400: 1000 } as Record<number, number>)[v.elo] || +v.elo;
        const o = host.querySelector<HTMLOptionElement>(`#lv option[value="${e}"]`);
        if (o) {
          elo = e;
          o.selected = true;
        }
      }
    }
  } catch {
    /* an unreadable save just means a new game */
  }
  draw();
  if (!over && s.w !== mine) {
    reply();
  }
  return () => {
    dead = true;
    B.stop();
  };
};
export default open satisfies GameModule['default'];
