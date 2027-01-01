/* The page around the world: title, buttons, reading cards, menu. */
import plan from './street.js';
import { me, street } from './content.js';
import { createWorld } from './engine/world.js';
import { Sound } from './engine/sound.js';
const $ = i => document.getElementById(i), root = document.documentElement, keep = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
let W, mood, chosen = keep.get('mood'), sayT, promptNow = '';
const system = () => { const t = root.dataset.theme; return (t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches) ? 'rain' : 'sun'; };
const setMood = (m, save) => { mood = m; root.dataset.mood = m; for (const b of document.querySelectorAll('[data-set]')) b.setAttribute('aria-pressed', b.dataset.set === m); W?.mood(m); if (save) keep.set('mood', chosen = m); };
setMood(chosen === 'sun' || chosen === 'rain' ? chosen : system());
const follow = () => { if (!chosen) setMood(system()); }; matchMedia('(prefers-color-scheme:dark)').addEventListener('change', follow); const seen = new MutationObserver(follow); seen.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => setMood(b.dataset.set, true));

const ui = {
  prompt(t) { if (t === promptNow) return; promptNow = t; $('do').hidden = !t; if (t) $('dot').textContent = t; },
  here(s) { $('here').classList.toggle('off', !s); if (s) { $('hn').textContent = s.name; $('hl').textContent = s.line; } },
  say(t) { $('say').textContent = t; $('say').classList.remove('off'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.add('off'), 4200); },
  card({ title, text = [], items = [], link }) { const b = $('cb'); b.replaceChildren(); $('ct').textContent = title; for (const t of text) { const p = document.createElement('p'); p.textContent = t; b.append(p); } if (items.length) { const l = document.createElement('dl'); for (const i of items) { const a = document.createElement('dt'), d = document.createElement('dd'); if (i.link) { const h = document.createElement('a'); h.href = i.link; h.textContent = i.title; a.append(h); } else a.textContent = i.title; d.textContent = i.note || ''; l.append(a, d); } b.append(l); } if (link) { const p = document.createElement('p'), h = document.createElement('a'); h.href = link; h.textContent = 'Visit ' + title; p.append(h); b.append(p); } $('card').hidden = false; $('cx').focus({ preventScroll: true }); },
  meter(v, at) { $('meter').hidden = v === null; $('mt').hidden = at === undefined; if (at !== undefined) $('mt').style.left = `calc(5px + ${at * 100}% - ${at * 10}px)`; if (v !== null) $('mv').style.transform = `scaleX(${v})`; },
  async play(load, with_) { W.player.on = false; W.player.stop(); const g = await load(); $('pt').textContent = g.title; $('play').hidden = false; quit = g.default($('ph'), with_); W.rest(true); $('pc').focus({ preventScroll: true }); },
  quality() { },
};
let quit = null; const endGame = () => { if (!quit) return; const q = quit(), old = [...$('ph').childNodes]; quit = null; $('play').hidden = true; W.rest(false); W.player.on = true; Promise.race([q, new Promise(r => setTimeout(r, 2500))]).catch(() => { }).then(() => old.forEach(n => n.remove())); }; $('pc').onclick = endGame;
const closeCard = () => { $('card').hidden = true; }, menu = o => { $('menu').hidden = !o; $('mb').setAttribute('aria-expanded', o); $('mb').textContent = o ? 'Close' : 'Menu'; };
$('cx').onclick = closeCard; $('mb').onclick = () => menu($('menu').hidden); $('do').onclick = () => W.use();
const snd = v => { Sound.set(v); $('snd').textContent = Sound.on ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', Sound.on); }; $('snd').onclick = () => snd(!Sound.on);
addEventListener('keydown', e => { if (e.code === 'Escape') { if (quit) endGame(); else if (!$('card').hidden) closeCard(); else menu(false); } if ((e.code === 'KeyE') && W?.player.on && promptNow && !e.repeat) { if (!$('card').hidden) closeCard(); else W.use(); } });
const enter = s => { if (!W) return; $('title').classList.add('off'); W.player.on = true; document.body.classList.add('in'); if (s !== undefined) snd(s); const t = matchMedia('(pointer:coarse)').matches; ui.say(t ? 'Use the stick to walk. Drag anywhere to look.' : 'W A S D to walk, drag to look, E to use things.'); };
$('in').onclick = () => enter(true); $('inq').onclick = () => enter(false);
$('gfx').onchange = e => W?.quality(e.target.value);

/* start the street; if the graphics give out, start again by itself with a lighter version */
const PLAIN = { 'no-graphics': 'This browser has 3D graphics turned off or in use elsewhere. Closing other tabs, or restarting the browser, usually brings it back.', 'graphics-stopped': 'The graphics on this device ran out of room. Closing other tabs usually helps.' };
const build = async light => {
  let cv = $('view'); if (W || cv.dataset.used) { const n = cv.cloneNode(false); cv.replaceWith(n); cv = n; } cv.dataset.used = 1; W?.stop(); W = null; document.body.classList.remove('ready'); $('load').hidden = $('prog').hidden = false;
  W = await createWorld({ canvas: cv, stick: $('stick'), plan, ui, mood, light, progress: p => { $('prog').firstElementChild.style.width = Math.round(4 + p * 96) + '%'; $('load').textContent = light ? 'Starting a lighter version' : p < .6 ? 'Building the street' : 'Turning on the lights'; } });
  W.mood(mood); $('load').hidden = $('prog').hidden = $('fix').hidden = $('plainl').hidden = true; $('go').hidden = false; document.body.classList.add('ready'); root.classList.add('ready-root');
  const order = Object.values(W.spots); $('list').replaceChildren(...order.map(s => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = s.name; b.onclick = () => { menu(false); closeCard(); if (!W.player.on) enter(); document.body.classList.add('cut'); setTimeout(() => { W.teleport(s.id); document.body.classList.remove('cut'); }, 260); }; li.append(b); return li; }));
  window.__w = W;
};
const begin = async light => {
  let why; for (const l of light ? [true] : [false, true]) { try { await build(l); return; } catch (e) { console.error(e); why = e; await new Promise(r => setTimeout(r, 700)); } }
  const t = String(why?.message || why); $('load').hidden = false; $('prog').hidden = true; $('load').textContent = PLAIN[t] || 'The 3D street didn’t start on this device. (' + t.slice(0, 160) + ')'; $('fix').hidden = $('plainl').hidden = false; $('go').hidden = true;
};
let lostOnce = false; ui.lost = async () => { const at = W && { x: W.player.x, z: W.player.z, on: W.player.on }; if (lostOnce) { $('title').classList.remove('off'); window.trouble('graphics-stopped'); return; } lostOnce = true; ui.say('One moment, switching to a lighter version.'); await new Promise(r => setTimeout(r, 900)); await begin(true); if (W && at?.on) { W.player.x = at.x; W.player.z = at.z; W.player.on = true; } };
$('fix').onclick = () => { $('fix').hidden = true; begin(true); };
await Promise.race([Promise.all(['40px "Young Serif"', '600 40px Figtree', '700 40px Figtree'].map(f => document.fonts.load(f)).concat(document.fonts.load('700 40px "Noto Serif TC"', '童'))), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
$('sn').textContent = street.name; $('sl').textContent = street.line;
for (const id of ['links', 'plainl']) $(id).replaceChildren(...me.links.map(l => { const a = document.createElement('a'); a.href = l.href; a.textContent = l.label; return a; }));
await begin(false);
