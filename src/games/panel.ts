/* The controls around every emulator: the top bar, the menu, and the buttons for touch screens. */
import { byId } from '../dom';

export type Direction = 'left' | 'right' | 'up' | 'down';

/** Runs something when a button is pressed, then lets go of it so the keyboard goes back to the game. */
export const tap = (id: string, run: () => void): void => {
  const b = byId(id);
  b.onclick = () => {
    run();
    b.blur();
  };
};

export const pressed = (id: string, on: boolean): void => byId(id).setAttribute('aria-pressed', String(on));

export const showMenu = (on: boolean): void => {
  byId('menu').hidden = !on;
  byId('more').setAttribute('aria-expanded', String(on));
  const note = document.getElementById('smsg');
  if (note) {
    note.textContent = '';
  }
};

/** Fills in the list of keys in the menu. */
export const listKeys = (keys: [key: string, does: string][]): void => {
  byId('keys').replaceChildren(
    ...keys.flatMap(([key, does]) => {
      const t = document.createElement('dt');
      const d = document.createElement('dd');
      t.textContent = key;
      d.textContent = does;
      return [t, d];
    }),
  );
};

export const showSpeed = (speed: number): void => {
  byId<HTMLInputElement>('sp').value = String(speed);
  byId('sv').textContent = `${speed}x`;
};

/** Rounds to the half step the slider uses. */
export const halfStep = (v: number, min: number): number => Math.min(10, Math.max(min, Math.round(v * 2) / 2 || 1));

export interface Panel {
  speed(): number;
  setSpeed(v: number): void;
  paused(): boolean;
  setPaused(on: boolean): void;
  muted(): boolean;
  setMuted(on: boolean): void;
  back(): void;
  /** after the window changes size */
  resized?(): void;
  /** wait for the slider to settle before changing speed */
  settle?: number;
}

/** Connects the top bar, full screen, and the speed and pause keys. */
export const wirePanel = (p: Panel): void => {
  const slider = byId<HTMLInputElement>('sp');
  const full = byId('fs');
  let timer = 0;
  tap('back', p.back);
  tap('pause', () => p.setPaused(!p.paused()));
  tap('paused', () => p.setPaused(false));
  tap('mute', () => p.setMuted(!p.muted()));
  tap('more', () => showMenu(byId('menu').hidden));
  tap('sv', () => p.setSpeed(1));
  tap('fs', () => window.setFull?.());
  slider.oninput = () => {
    byId('sv').textContent = `${+slider.value}x`;
    clearTimeout(timer);
    timer = window.setTimeout(() => p.setSpeed(+slider.value), p.settle ?? 0);
  };
  slider.onchange = () => slider.blur();
  byId('glass').addEventListener('pointerdown', () => showMenu(false));
  window.isFull = (on) => {
    document.body.classList.toggle('full', on);
    pressed('fs', on);
    full.title = on ? 'Exit full screen' : 'Full screen';
    full.setAttribute('aria-label', full.title);
    setTimeout(() => p.resized?.(), 100);
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || byId('game').hidden) {
      return;
    }
    if (e.code === 'Minus') {
      p.setSpeed(p.speed() - 0.5);
    } else if (e.code === 'Equal') {
      p.setSpeed(p.speed() + 0.5);
    } else if (e.code === 'KeyP' && !e.repeat) {
      p.setPaused(!p.paused());
    }
  });
};

/** The round buttons on screen: each one's name is in its data-k. */
export const wireButtons = (press: (button: string, on: boolean) => void): void => {
  document.querySelectorAll<HTMLElement>('[data-k]').forEach((b) => {
    const name = b.dataset.k ?? '';
    let on = false;
    const up = () => {
      if (on) {
        on = false;
        press(name, false);
      }
      b.classList.remove('on');
    };
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      on = true;
      press(name, true);
      b.classList.add('on');
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = up;
    b.oncontextmenu = (e) => e.preventDefault();
  });
};

/** The direction pad follows a sliding thumb, diagonals included. */
export const wirePad = (press: (direction: Direction, on: boolean) => void): void => {
  const pad = byId('d');
  const down: Record<Direction, boolean> = { left: false, right: false, up: false, down: false };
  const go = (x: number, y: number) => {
    const want: Record<Direction, boolean> = { left: x < 0, right: x > 0, up: y < 0, down: y > 0 };
    for (const d of Object.keys(want) as Direction[]) {
      if (want[d] !== down[d]) {
        down[d] = want[d];
        press(d, want[d]);
      }
    }
    pad.toggleAttribute('data-on', x !== 0 || y !== 0);
  };
  const at = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect();
    const x = (e.clientX - r.x) / r.width - 0.5;
    const y = (e.clientY - r.y) / r.height - 0.5;
    const m = Math.hypot(x, y);
    if (m < 0.1) {
      go(0, 0);
    } else {
      go(Math.abs(x) / m > 0.42 ? Math.sign(x) : 0, Math.abs(y) / m > 0.42 ? Math.sign(y) : 0);
    }
  };
  pad.style.touchAction = 'none';
  pad.onpointerdown = (e) => {
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    at(e);
  };
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) {
      at(e);
    }
  };
  pad.onpointerup = pad.onpointercancel = () => go(0, 0);
};

export const download = (data: BlobPart, name: string): void => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

/** Calls back with the file a visitor picks. */
export const onFile = (id: string, run: (f: File) => void): void => {
  const input = byId<HTMLInputElement>(id);
  input.onchange = () => {
    const f = input.files?.[0];
    input.value = '';
    if (f) {
      run(f);
    }
  };
};
