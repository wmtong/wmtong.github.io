/* Puts a player page in the game window, with full screen and Esc. Closing it waits for the save, if there is one. */
export const frame = (host, page, name) => {
  host.innerHTML = `<style>#play.wide>.chip{width:min(980px,100%)}#play.full{padding:0}#play.full>.chip{width:100%;height:100%;padding:0;border-radius:0;background:#232844}#play.full header{display:none}#play.full iframe{height:100dvh!important;border-radius:0!important}</style><iframe title="${name}" style="display:block;width:100%;height:min(calc(100dvh - 110px),600px);border:0;border-radius:14px;background:#232844" allow="autoplay; gamepad; fullscreen"></iframe>`;
  const f = host.querySelector('iframe'), box = host.closest('#play') || host; let full = false; box.classList.add('wide');
  /* fill the window, and the whole screen where the browser allows it */
  const show = on => { full = on; box.classList.toggle('full', on); try { f.contentWindow.isFull?.(on); f.contentWindow.focus(); } catch { /* still loading */ } };
  const set = on => { show(on); if (on) box.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => { }); else if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); };
  const left = () => { if (!document.fullscreenElement && full) show(false); }; document.addEventListener('fullscreenchange', left);
  f.onload = () => { try { const w = f.contentWindow; w.setFull = () => set(!full); if (full) w.isFull?.(true); w.focus(); w.addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (full) set(false); else dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); }); } catch { /* the close button still works */ } };
  f.src = new URL(page, import.meta.url);
  return () => { document.removeEventListener('fullscreenchange', left); if (full) set(false); box.classList.remove('wide'); try { return f.contentWindow.keepSave?.(); } catch { /* nothing to save */ } };
};
