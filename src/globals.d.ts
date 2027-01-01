/* Things shared between the page and the game windows, and the emulators loaded as plain scripts. */
interface Window {
  /* set by the page inside a game window, and called by the other side */
  setFull?(): void;
  isFull?(on: boolean): void;
  keepSave?(): void | Promise<unknown>;
  /** shows a plain message when the 3D can't start: see index.html */
  trouble(why: string): void;
  /* handy in the browser console, and used by tests */
  __w?: unknown;
  __audit?: unknown;
  gba?: unknown;
  tv?: unknown;
  ds?: unknown;
}

/* ---- gbajs: Game Boy Advance ---- */
type GbaButton = 'A' | 'B' | 'L' | 'R' | 'START' | 'SELECT' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
interface GbaKeypad extends Record<GbaButton, number> {
  eatInput: boolean;
  KEYCODE_SELECT: number;
  /** one bit per button; 0 means held down */
  currentDown: number;
}
declare class GameBoyAdvance {
  LOG_ERROR: number;
  logLevel: number;
  paused: boolean;
  seenSave: boolean;
  keypad: GbaKeypad;
  audio: { masterEnable: boolean; pause(on: boolean): void };
  mmu: { save: { buffer: ArrayBuffer } | null; saveNeedsFlush(): boolean; flushSave(): void };
  setLogger(log: (level: number, message: string) => void): void;
  setCanvasDirect(canvas: HTMLElement): void;
  setBios(bios: ArrayBufferLike): void;
  setRom(rom: ArrayBuffer): boolean;
  setSavedata(save: ArrayBuffer): void;
  storeSavedata(): void;
  advanceFrame(): void;
  pause(): void;
}

/* ---- melonDS: Nintendo DS ---- */
interface DsModule {
  FS: {
    mkdir(path: string): void;
    readFile(path: string): Uint8Array;
    writeFile(path: string, data: string | Uint8Array): void;
    unlink(path: string): void;
  };
  HEAPU8: Uint8Array;
  AL?: { currentCtx?: { audioCtx: AudioContext; sources: { gain: GainNode }[] } };
  callbacks: { setupCoreSettingFile?(path: string): void };
  callMain(args: string[]): void;
  setCanvasSize(width: number, height: number): void;
  cwrap(name: string, returns: string, args: string[]): (...args: (string | number)[]) => unknown;
  _cmd_savefiles(): void;
  _ejs_set_keyboard_enabled(on: number): void;
  _set_ff_ratio(times: number): void;
  _toggle_fastforward(on: number): void;
  _toggleMainLoop(on: number): void;
  _simulate_input(player: number, button: number, on: number): void;
}
declare function EJS_Runtime(options: Record<string, unknown>): Promise<DsModule>;
