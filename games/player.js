/* The Game Boy: a shelf of the visitor's own games, and the handheld that plays them. Runs inside cartridge.html. */
{
const $ = i => document.getElementById(i), body = document.body, MAX = 32 * 1048576; /* the biggest a real cartridge gets */
const bios = Uint8Array.from(atob('BgAA6v7//+oFAADq/v//6v7//+oAAKDhDAAA6v7//+oC86DjAABd4wHToAMg0E0CAEAt6QIAXuUEAFDjCQAACwUAUOMHAAALAEC96A7wsOEPUC3pAQOg4wDgj+IE8BDlD1C96ATwXuIQQC3pBNBN4rAQzeEBQ6DjAkyE4rAA1OGyAM3hsBDd4QEAgOGwAMThAUOg4x8AoOMA8CnhAACg4wEDxOXTAKDjAPAp4bgAVOGwEN3hABAR4AAQIRC4EEQR8///CgFDoOMCTITisgDd4bAAxOEE0I3iEIC96A=='), c => c.charCodeAt(0)).buffer;
const keep = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
let g = null, now = null, loop = 0, speed = 1, muted = keep.get('gbamute') === '1', held = false;

/* ---- the shelf: game files are kept in this browser's own storage ---- */
const box = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('cartridge', 1); r.onupgradeneeded = () => r.result.createObjectStore('slot'); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction('slot', mode), q = fn(t.objectStore('slot')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
const INK = ['#2f6b5b', '#a8543a', '#2d5a8c', '#7a3a6b', '#8a6a1f', '#4a4a8f'], tint = s => INK[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % INK.length], nice = n => n.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim().slice(0, 60) || 'Game';
const when = t => { if (!t) return 'Not played yet'; const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'Played today' : d === 1 ? 'Played yesterday' : `Played ${d} days ago`; };
const say = t => { $('err').textContent = t; };
const shelf = async () => {
  let all = []; try { const old = await box('readonly', s => s.get('last')); if (old) { await box('readwrite', s => { s.delete('last'); return s.put({ ...old, at: Date.now() }, 'g:' + old.name); }); } all = await box('readonly', s => s.getAll()); } catch { /* storage is off: games still play, they just aren't kept */ }
  all.sort((a, b) => (b.at || 0) - (a.at || 0)); document.querySelectorAll('#carts li:not(#addli)').forEach(e => e.remove()); $('lead').hidden = all.length > 0;
  for (const v of all) { const li = document.createElement('li'), b = document.createElement('button'), l = document.createElement('span'), n = document.createElement('b'), w = document.createElement('small'), x = document.createElement('button'); b.className = 'cart'; l.className = 'label'; l.style.background = tint(v.name); n.textContent = nice(v.name); w.textContent = when(v.at); l.append(n, w); b.append(l); b.setAttribute('aria-label', `Play ${nice(v.name)}`); b.onclick = () => start(v.data, v.name);
    x.className = 'rm'; x.setAttribute('aria-label', `Remove ${nice(v.name)}`); x.append($('xicon').content.cloneNode(true)); x.onclick = async () => { if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = 'Remove?'; setTimeout(() => x.isConnected && shelf(), 3500); return; } await box('readwrite', s => s.delete('g:' + v.name)).catch(() => { }); shelf(); }; li.append(b, x); $('addli').before(li); }
};
const add = async f => { if (!f) return; say(''); if (f.size > MAX) return say('That file is too big to be a Game Boy Advance game.'); if (f.size < 192) return say('That doesn\u2019t look like a Game Boy Advance game file.'); start(await f.arrayBuffer(), f.name); };
$('f').onchange = e => { add(e.target.files[0]); e.target.value = ''; };
addEventListener('dragover', e => { e.preventDefault(); body.classList.add('drop'); }); addEventListener('dragleave', e => e.relatedTarget || body.classList.remove('drop')); addEventListener('drop', e => { e.preventDefault(); body.classList.remove('drop'); if (!$('shelf').hidden) add(e.dataTransfer.files[0]); });

/* ---- playing ---- */
const stop = why => { keepSave(); loop++; g?.pause(); $('game').hidden = true; $('shelf').hidden = false; menu(false); say(why || ''); shelf(); };
const start = async (d, name) => {
  keepSave(); loop++; g?.pause(); say('');
  try {
    g = new GameBoyAdvance(); g.keypad.eatInput = true; g.keypad.KEYCODE_SELECT = 8; g.logLevel = g.LOG_ERROR; g.setLogger((l, m) => { console.log(m); stop('That game stopped unexpectedly. It may not work in this player.'); }); g.setCanvasDirect($('scr')); g.setBios(bios);
    if (!g.setRom(d)) { g = null; return stop('That doesn\u2019t look like a Game Boy Advance game file.'); }
  } catch (x) { console.error(x); g = null; return stop('That file couldn\u2019t be opened.'); }
  now = { d, name }; window.gba = g; $('shelf').hidden = true; $('game').hidden = false; hold(false); document.activeElement?.blur();
  if (name) box('readwrite', s => s.put({ name, data: d, at: Date.now() }, 'g:' + name)).catch(() => { });
};
/* how many game frames to play for each real one. Sound only plays at 1x. */
const sound = () => { if (!g) return; g.audio.masterEnable = speed === 1 && !muted; }, run = () => {
  const me = g, id = ++loop; let last = performance.now(), owed = 0; me.paused = false; me.audio.pause(false); sound();
  const tick = t => { if (id !== loop || me.paused) return; requestAnimationFrame(tick); owed = Math.min(owed + Math.max(0, t - last) / 1000 * 59.73 * speed, speed * 4 + 1); last = t; const end = performance.now() + (speed > 1 ? 28 : 14); try { while (owed >= 1) { me.advanceFrame(); owed--; if (performance.now() > end) break; } } catch (x) { console.error(x); stop('That game stopped unexpectedly. It may not work in this player.'); } };
  requestAnimationFrame(tick);
};
const hold = on => { held = on; $('pause').setAttribute('aria-pressed', on); $('paused').hidden = !on; if (!g) return; if (on) { keepSave(); loop++; g.pause(); } else run(); };
const setSpeed = v => { speed = Math.min(10, Math.max(.5, Math.round(v * 2) / 2 || 1)); $('sp').value = speed; $('sv').textContent = speed + 'x'; sound(); keep.set('gbaspeed', speed); };
const mute = on => { muted = on; $('mute').setAttribute('aria-pressed', on); sound(); keep.set('gbamute', on ? '1' : '0'); };
const menu = on => { $('menu').hidden = !on; $('more').setAttribute('aria-expanded', on); $('smsg').textContent = ''; };
/* in-game saves live in localStorage; write any still on their way when the game closes */
const keepSave = window.keepSave = () => { if (g?.mmu?.save && (g.seenSave || g.mmu.saveNeedsFlush())) { g.mmu.flushSave(); g.storeSavedata(); g.seenSave = false; } };
addEventListener('pagehide', keepSave); document.addEventListener('visibilitychange', () => { if (g && !held && !$('game').hidden) g.audio.pause(document.hidden); });
const tap = (id, f) => { $(id).onclick = e => { f(); e.currentTarget.blur(); }; };
tap('back', () => stop()); tap('pause', () => hold(!held)); tap('paused', () => hold(false)); tap('mute', () => mute(!muted)); tap('more', () => menu($('menu').hidden)); tap('sv', () => setSpeed(1)); tap('fs', () => window.setFull?.());
$('sp').oninput = e => setSpeed(+e.target.value); $('sp').onchange = e => e.target.blur(); $('glass').onpointerdown = () => menu(false);
window.isFull = on => { body.classList.toggle('full', on); $('fs').setAttribute('aria-pressed', on); $('fs').title = on ? 'Exit full screen' : 'Full screen'; $('fs').setAttribute('aria-label', $('fs').title); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || $('game').hidden) return; if (e.code === 'Minus') setSpeed(speed - .5); if (e.code === 'Equal') setSpeed(speed + .5); if (e.code === 'KeyP' && !e.repeat) hold(!held); });
$('dl').onclick = () => { if (!g?.mmu?.save) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([g.mmu.save.buffer])); a.download = nice(now.name || 'game') + '.sav'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('sf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !g) return; const size = g.mmu.save.buffer.byteLength; if (f.size !== size) { $('smsg').textContent = `That save doesn\u2019t fit this game. It should be ${size / 1024} KB.`; return; } g.setSavedata(await f.arrayBuffer()); g.storeSavedata(); g.seenSave = false; g.mmu.flushSave(); menu(false); start(now.d, now.name); };

/* ---- touch buttons: the pad follows a sliding thumb, diagonals included ---- */
const press = (k, on) => { const p = g?.keypad; if (!p) return; const b = 1 << p[k]; p.currentDown = on ? p.currentDown & ~b : p.currentDown | b; };
document.querySelectorAll('[data-k]').forEach(b => { const up = () => { press(b.dataset.k, false); b.classList.remove('on'); }; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(b.dataset.k, true); b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = up; b.oncontextmenu = e => e.preventDefault(); });
{ const d = $('d'), go = (x, y) => { press('LEFT', x < 0); press('RIGHT', x > 0); press('UP', y < 0); press('DOWN', y > 0); d.toggleAttribute('data-on', !!(x || y)); }, at = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.x) / r.width - .5, y = (e.clientY - r.y) / r.height - .5, m = Math.hypot(x, y); if (m < .1) return go(0, 0); go(Math.abs(x) / m > .42 ? Math.sign(x) : 0, Math.abs(y) / m > .42 ? Math.sign(y) : 0); }; d.style.touchAction = 'none'; d.onpointerdown = e => { e.preventDefault(); d.setPointerCapture(e.pointerId); at(e); }; d.onpointermove = e => { if (d.hasPointerCapture(e.pointerId)) at(e); }; d.onpointerup = d.onpointercancel = () => go(0, 0); }
addEventListener('blur', () => { if (g?.keypad) g.keypad.currentDown = 0x3ff; });
setSpeed(+keep.get('gbaspeed') || 1); mute(muted); shelf();
}
