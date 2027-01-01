/* The shelf of a visitor's own games, shared by both machines. Files are kept in this browser's own storage and never sent anywhere.
   makeShelf({ db, max, bad, big, play }) gives back show(), put(name, data), get(key), set(key, value), say(text) and nice(filename). */
window.makeShelf = ({ db: DB, max, bad, big, play }) => {
  const $ = i => document.getElementById(i);
  const box = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('slot'); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction('slot', mode), q = fn(t.objectStore('slot')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
  const INK = ['#2f6b5b', '#a8543a', '#2d5a8c', '#7a3a6b', '#8a6a1f', '#4a4a8f'], tint = s => INK[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % INK.length], nice = n => n.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim().slice(0, 60) || 'Game';
  const when = t => { if (!t) return 'Not played yet'; const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'Played today' : d === 1 ? 'Played yesterday' : `Played ${d} days ago`; };
  const say = t => { $('err').textContent = t; };
  const show = async () => {
    let all = []; try { const old = await box('readonly', s => s.get('last')); if (old) await box('readwrite', s => { s.delete('last'); return s.put({ ...old, at: Date.now() }, 'g:' + old.name); }); all = (await box('readonly', s => s.getAll())).filter(v => v.data && v.name); } catch { /* storage is off: games still play, they just aren't kept */ }
    all.sort((a, b) => (b.at || 0) - (a.at || 0)); document.querySelectorAll('#carts li:not(#addli)').forEach(e => e.remove()); $('lead').hidden = all.length > 0;
    for (const v of all) {
      const li = document.createElement('li'), b = document.createElement('button'), l = document.createElement('span'), n = document.createElement('b'), w = document.createElement('small'), x = document.createElement('button'); b.className = 'cart'; l.className = 'label'; l.style.background = tint(v.name); n.textContent = nice(v.name); w.textContent = when(v.at); l.append(n, w); b.append(l); b.setAttribute('aria-label', `Play ${nice(v.name)}`); b.onclick = async () => play(v.data instanceof Blob ? await v.data.arrayBuffer() : v.data, v.name);
      x.className = 'rm'; x.setAttribute('aria-label', `Remove ${nice(v.name)}`); x.append($('xicon').content.cloneNode(true)); x.onclick = async () => { if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = 'Remove?'; setTimeout(() => x.isConnected && show(), 3500); return; } await box('readwrite', s => { s.delete('s:' + v.name); s.delete('c:' + v.name); return s.delete('g:' + v.name); }).catch(() => { }); show(); }; li.append(b, x); $('addli').before(li);
    }
  };
  const add = async f => { if (!f) return; say(''); if (f.size > (typeof max === 'function' ? max(f.name) : max)) return say(big); if (f.size < 192) return say(bad); play(await f.arrayBuffer(), f.name); };
  $('f').onchange = e => { add(e.target.files[0]); e.target.value = ''; };
  addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('drop'); }); addEventListener('dragleave', e => e.relatedTarget || document.body.classList.remove('drop')); addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('drop'); if (!$('shelf').hidden) add(e.dataTransfer.files[0]); });
  return { show, say, nice, put: (name, data) => box('readwrite', s => s.put({ name, data: data instanceof Blob ? data : new Blob([data]), at: Date.now() }, 'g:' + name)).then(() => true, () => false), get: k => box('readonly', s => s.get(k)).catch(() => null), set: (k, v) => box('readwrite', s => s.put(v, k)).catch(() => { }) };
};
