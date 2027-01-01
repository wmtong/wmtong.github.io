/* The DS, run by melonDS. Opened from the handheld shelf as ds.html#filename, and reads that game from the same shelf. Runs inside ds.html. */
{
const $ = i => document.getElementById(i), body = document.body, keep = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
const name = decodeURIComponent(location.hash.slice(1)), SAV = '/data/saves/melonDS/game.sav', LAY = [['Top/Bottom', 'stacked'], ['Left/Right', 'side by side'], ['Hybrid Top', 'big top screen']];
/* the shelf's storage, without the shelf */
const box = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('cartridge', 1); r.onupgradeneeded = () => r.result.createObjectStore('slot'); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction('slot', mode), q = fn(t.objectStore('slot')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
const get = k => box('readonly', s => s.get(k)).catch(() => null), set = (k, v) => box('readwrite', s => s.put(v, k)).catch(e => console.warn('save', e));
let M = null, speed = 1, fast = false, muted = keep.get('gbamute') === '1', held = false, lay = Math.min(2, Math.max(0, +keep.get('dslay') || 0)), last = '', leaving = false;
const write = (p, d) => { let c = ''; for (const q of p.split('/').slice(1, -1)) { c += '/' + q; try { M.FS.mkdir(c); } catch { /* already there */ } } M.FS.writeFile(p, d); };
const size = () => { const c = $('glass').querySelector('canvas'); if (!M || !c) return; try { const f = M.cwrap('get_video_dimensions', 'number', ['string']), a = f('width') / f('height'); if (a > .2 && a < 6) c.style.setProperty('--a', a); } catch { /* not drawing yet */ } const r = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (r.width > 20) M.setCanvasSize(Math.round(r.width * q), Math.round(r.height * q)); };
/* saves: the cartridge's own save, and the exact spot you left at */
const cart = () => { try { M._cmd_savefiles(); return M.FS.readFile(SAV).slice(); } catch { return null; } };
const mark = b => { let h = b.length; for (let i = 0; i < b.length; i += 7) h = (h * 31 + b[i]) | 0; return String(h); };
const spot = () => { const s = M.cwrap('save_state_info', 'string', [])().split('|'); if (s[2] !== '1') throw Error(s[0]); return M.HEAPU8.slice(+s[1], +s[1] + +s[0]); };
const keepCart = async () => { const b = M && cart(); if (!b) return; const m = mark(b); if (m === last) return; last = m; await set('c:' + name, { sav: b }); };
const keepSpot = async () => { if (!M || leaving === 'fresh') return; const jobs = [keepCart()]; try { jobs.push(set('s:' + name, { state: spot() })); } catch (e) { console.warn('spot', e); } await Promise.all(jobs); };
window.keepSave = () => keepSpot();
const back = async () => { await keepSpot(); location.replace('cartridge.html'); }, fail = t => { $('wait').hidden = false; $('wait').textContent = t; };
const start = async () => {
  const game = await get('g:' + name); if (!game) return fail('That game isn\u2019t on the shelf any more.');
  const rom = new Uint8Array(game.data instanceof Blob ? await game.data.arrayBuffer() : game.data), c = document.createElement('canvas'); c.id = 'canvas'; c.tabIndex = -1; c.setAttribute('aria-label', 'DS screens'); c.width = 256; c.height = 384; $('glass').prepend(c);
  try {
    M = await EJS_Runtime({ noInitialRun: true, onRuntimeInitialized: null, arguments: [], preRun: [], postRun: [], canvas: c, callbacks: {}, parent: body, print() { }, printErr() { }, totalDependencies: 0, locateFile: f => '../vendor/retro/' + f, getSavExt: () => '.sav' }); window.ds = M;
    write('/home/web_user/.config/retroarch/retroarch.cfg', 'screenshot_directory = "/"\nvideo_vsync = true\naudio_latency = 64\nfastforward_ratio = 3.0\naudio_fastforward_mute = true\nsavefile_directory = "/data/saves"\nvideo_font_enable = false\ninput_joypad_driver = "null"\n');
    M.callbacks.setupCoreSettingFile = p => write(p, `melonds_touch_mode = "Touch"\nmelonds_screen_layout = "${LAY[lay][0]}"\n`);
    const own = await get('c:' + name), old = await get('s:' + name); write('/data/saves/x', ''); if (own?.sav) write(SAV, own.sav); write('/game.nds', rom); M.callMain(['/game.nds']); M._ejs_set_keyboard_enabled(0); $('wait').hidden = true; size(); for (const t of [300, 900, 2000]) setTimeout(size, t);
    if (old?.state) setTimeout(() => { M.FS.writeFile('/spot.state', old.state); M.cwrap('load_state', 'number', ['string', 'number'])('spot.state', 0); setTimeout(() => { try { M.FS.unlink('/spot.state'); } catch { } }, 3000); }, 500);
    setSpeed(speed); mute(muted); setInterval(() => { if (!held && !document.hidden) keepCart(); }, 8000); setInterval(() => { if (!held && !document.hidden) keepSpot(); }, 60000);
  } catch (e) { console.error(e); fail('That game couldn\u2019t be started.'); }
};
const setSpeed = v => { speed = Math.min(10, Math.max(1, Math.round(v * 2) / 2 || 1)); $('sp').value = speed; $('sv').textContent = speed + 'x'; keep.set('dsspeed', speed); if (!M) return; M._set_ff_ratio(speed); if (fast !== speed > 1) M._toggle_fastforward((fast = speed > 1) ? 1 : 0); };
const mute = on => { muted = on; $('mute').setAttribute('aria-pressed', on); keep.set('gbamute', on ? '1' : '0'); hush(); }, hush = () => { try { M?.AL?.currentCtx?.sources.forEach(s => { s.gain.gain.value = muted ? 0 : 1; }); } catch { /* no sound yet */ } }; setInterval(hush, 1000);
const hold = on => { held = on; $('pause').setAttribute('aria-pressed', on); $('paused').hidden = !on; if (on) keepSpot(); M?._toggleMainLoop(on ? 0 : 1); };
const menu = on => { $('menu').hidden = !on; $('more').setAttribute('aria-expanded', on); $('smsg').textContent = ''; };
const layout = n => { lay = n; keep.set('dslay', n); $('lay').textContent = 'Screens: ' + LAY[n][1]; M?.cwrap('ejs_set_variable', 'null', ['string', 'string'])('melonds_screen_layout', LAY[n][0]); for (const t of [120, 400, 900]) setTimeout(size, t); };
const tap = (id, f) => { $(id).onclick = e => { f(); e.currentTarget.blur(); }; };
tap('back', back); tap('pause', () => hold(!held)); tap('paused', () => hold(false)); tap('mute', () => mute(!muted)); tap('more', () => menu($('menu').hidden)); tap('sv', () => setSpeed(1)); tap('fs', () => window.setFull?.()); tap('lay', () => layout((lay + 1) % 3));
const fresh = async () => { leaving = 'fresh'; await box('readwrite', s => s.delete('s:' + name)).catch(() => { }); location.reload(); };
tap('again', async () => { await keepCart(); fresh(); });
$('dl').onclick = () => { const b = M && cart(); if (!b) { $('smsg').textContent = 'This game hasn\u2019t saved anything yet.'; return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b])); a.download = name.replace(/\.[^.]+$/, '') + '.sav'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$('sf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size < 256 || f.size > 9e6) { $('smsg').textContent = 'That doesn\u2019t look like a DS save.'; return; } leaving = 'fresh'; await set('c:' + name, { sav: new Uint8Array(await f.arrayBuffer()) }); fresh(); };
let wait; $('sp').oninput = e => { $('sv').textContent = (+e.target.value) + 'x'; clearTimeout(wait); wait = setTimeout(() => setSpeed(+e.target.value), 120); }; $('sp').onchange = e => e.target.blur(); $('glass').addEventListener('pointerdown', () => menu(false));
window.isFull = on => { body.classList.toggle('full', on); $('fs').setAttribute('aria-pressed', on); $('fs').title = on ? 'Exit full screen' : 'Full screen'; $('fs').setAttribute('aria-label', $('fs').title); setTimeout(size, 100); };
new ResizeObserver(size).observe($('glass')); document.addEventListener('visibilitychange', () => { if (M && !held) M._toggleMainLoop(document.hidden ? 0 : 1); });
/* browsers keep sound off until the page is touched */
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { const a = M?.AL?.currentCtx?.audioCtx; if (a?.state === 'suspended') a.resume(); }, true);

/* ---- buttons: on screen, keyboard and controller all go through the same pad ---- */
const ID = { b: 0, y: 1, select: 2, start: 3, up: 4, down: 5, left: 6, right: 7, a: 8, x: 9, l: 10, r: 11 }, from = {}, press = (k, on, who = 'screen') => { const was = Object.values(from).some(s => s.has(k)); (from[who] ??= new Set())[on ? 'add' : 'delete'](k); const now = Object.values(from).some(s => s.has(k)); if (now !== was) M?._simulate_input(0, ID[k], now ? 1 : 0); };
const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyZ: 'a', KeyX: 'b', KeyS: 'x', KeyA: 'y', KeyQ: 'l', KeyW: 'r', Enter: 'start', Backspace: 'select' };
$('keys').replaceChildren(...[['Arrows', 'Move'], ['Z, X', 'A, B'], ['S, A', 'X, Y'], ['Q, W', 'L, R'], ['Enter', 'Start'], ['Backspace', 'Select'], ['- and =', 'Slower, faster'], ['P', 'Pause']].flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; }));
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = KEY[e.code]; if (k) { e.preventDefault(); press(k, true, 'keys'); } if (e.code === 'Minus') setSpeed(speed - .5); if (e.code === 'Equal') setSpeed(speed + .5); if (e.code === 'KeyP' && !e.repeat) hold(!held); });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) { e.preventDefault(); press(k, false, 'keys'); } }); addEventListener('blur', () => { for (const w in from) for (const k of [...from[w]]) press(k, false, w); });
const PAD = ['b', 'a', 'y', 'x', 'l', 'r', , , 'select', 'start', , , 'up', 'down', 'left', 'right'], pads = () => { requestAnimationFrame(pads); const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p) return; PAD.forEach((k, i) => press(k, !!p.buttons[i]?.pressed, 'pad' + i)); press('left', p.axes[0] < -.45, 'sl'); press('right', p.axes[0] > .45, 'sr'); press('up', p.axes[1] < -.45, 'su'); press('down', p.axes[1] > .45, 'sd'); }; pads();
document.querySelectorAll('[data-k]').forEach(b => { const up = () => { press(b.dataset.k, false); b.classList.remove('on'); }; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(b.dataset.k, true); b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = up; b.oncontextmenu = e => e.preventDefault(); });
{ const d = $('d'), go = (x, y) => { press('left', x < 0); press('right', x > 0); press('up', y < 0); press('down', y > 0); d.toggleAttribute('data-on', !!(x || y)); }, at = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.x) / r.width - .5, y = (e.clientY - r.y) / r.height - .5, m = Math.hypot(x, y); if (m < .1) return go(0, 0); go(Math.abs(x) / m > .42 ? Math.sign(x) : 0, Math.abs(y) / m > .42 ? Math.sign(y) : 0); }; d.style.touchAction = 'none'; d.onpointerdown = e => { e.preventDefault(); d.setPointerCapture(e.pointerId); at(e); }; d.onpointermove = e => { if (d.hasPointerCapture(e.pointerId)) at(e); }; d.onpointerup = d.onpointercancel = () => go(0, 0); }
setSpeed(+keep.get('dsspeed') || 1); mute(muted); layout(lay); start();
}
