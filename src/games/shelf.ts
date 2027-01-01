/* The shelf of a visitor's own games, shared by both machines. Files are kept in this browser's own storage and never sent anywhere.
   makeShelf({ db, max, bad, big, play }) gives back show(), put(name, data), get(key), set(key, value), say(text) and nice(filename). */
import { byId } from '../dom';
import { onFile } from './panel';

interface Game {
  name: string;
  data: Blob | ArrayBuffer;
  /** when it was last played */
  at?: number;
}
export interface ShelfOptions {
  /** name of the storage */
  db: string;
  /** biggest file allowed, in bytes */
  max: number | ((name: string) => number);
  /** what to say about a file that isn't a game, or is too big */
  bad: string;
  big: string;
  play(data: ArrayBuffer, name: string): unknown;
}

/** One request to this browser's storage. */
export const storage =
  (db: string) =>
  <R>(mode: IDBTransactionMode, ask: (s: IDBObjectStore) => IDBRequest<R>): Promise<R> =>
    new Promise((ok, no) => {
      const r = indexedDB.open(db, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('slot');
      r.onerror = () => no(r.error);
      r.onsuccess = () => {
        const d = r.result;
        const t = d.transaction('slot', mode);
        const q = ask(t.objectStore('slot'));
        t.oncomplete = () => {
          d.close();
          ok(q.result);
        };
        t.onerror = t.onabort = () => {
          d.close();
          no(t.error);
        };
      };
    });

export const makeShelf = ({ db, max, bad, big, play }: ShelfOptions) => {
  const box = storage(db);

  const INK = ['#2f6b5b', '#a8543a', '#2d5a8c', '#7a3a6b', '#8a6a1f', '#4a4a8f'];
  const tint = (s: string) => INK[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % INK.length];
  const nice = (n: string) =>
    n
      .replace(/\.[^.]+$/, '')
      .replace(/[_]+/g, ' ')
      .trim()
      .slice(0, 60) || 'Game';
  const when = (t?: number) => {
    if (!t) {
      return 'Not played yet';
    }
    const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
    return d < 1 ? 'Played today' : d === 1 ? 'Played yesterday' : `Played ${d} days ago`;
  };
  const say = (t: string) => {
    byId('err').textContent = t;
  };
  const show = async () => {
    let all: Game[] = [];
    try {
      const old = await box('readonly', (s) => s.get('last') as IDBRequest<Game | undefined>);
      if (old) {
        await box('readwrite', (s) => {
          s.delete('last');
          return s.put({ ...old, at: Date.now() }, 'g:' + old.name);
        });
      }
      all = (await box('readonly', (s) => s.getAll() as IDBRequest<Game[]>)).filter((v) => v.data && v.name);
    } catch {
      /* storage is off: games still play, they just aren't kept */
    }
    all.sort((a, b) => (b.at || 0) - (a.at || 0));
    document.querySelectorAll('#carts li:not(#addli)').forEach((e) => e.remove());
    byId('lead').hidden = all.length > 0;
    for (const v of all) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      const l = document.createElement('span');
      const n = document.createElement('b');
      const w = document.createElement('small');
      const x = document.createElement('button');
      b.className = 'cart';
      l.className = 'label';
      l.style.background = tint(v.name);
      n.textContent = nice(v.name);
      w.textContent = when(v.at);
      l.append(n, w);
      b.append(l);
      b.setAttribute('aria-label', `Play ${nice(v.name)}`);
      b.onclick = async () => play(v.data instanceof Blob ? await v.data.arrayBuffer() : v.data, v.name);
      x.className = 'rm';
      x.setAttribute('aria-label', `Remove ${nice(v.name)}`);
      x.append(byId<HTMLTemplateElement>('xicon').content.cloneNode(true));
      x.onclick = async () => {
        if (!x.classList.contains('sure')) {
          x.classList.add('sure');
          x.textContent = 'Remove?';
          setTimeout(() => x.isConnected && show(), 3500);
          return;
        }
        await box('readwrite', (s) => {
          s.delete('s:' + v.name);
          s.delete('c:' + v.name);
          return s.delete('g:' + v.name);
        }).catch(() => {});
        show();
      };
      li.append(b, x);
      byId('addli').before(li);
    }
  };
  const add = async (f: File) => {
    say('');
    if (f.size > (typeof max === 'function' ? max(f.name) : max)) {
      return say(big);
    }
    if (f.size < 192) {
      return say(bad);
    }
    play(await f.arrayBuffer(), f.name);
  };
  onFile('f', add);
  addEventListener('dragover', (e) => {
    e.preventDefault();
    document.body.classList.add('drop');
  });
  addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) {
      document.body.classList.remove('drop');
    }
  });
  addEventListener('drop', (e) => {
    e.preventDefault();
    document.body.classList.remove('drop');
    const f = e.dataTransfer?.files[0];
    if (f && !byId('shelf').hidden) {
      add(f);
    }
  });
  return {
    show,
    say,
    nice,
    put: (name: string, data: Blob | ArrayBuffer) =>
      box('readwrite', (s) =>
        s.put({ name, data: data instanceof Blob ? data : new Blob([data]), at: Date.now() }, 'g:' + name),
      ).then(
        () => true,
        () => false,
      ),
    get: <R>(k: string) => box('readonly', (s) => s.get(k) as IDBRequest<R | undefined>).catch(() => undefined),
    set: (k: string, v: unknown) => box('readwrite', (s) => s.put(v, k)).catch(() => {}),
  };
};
