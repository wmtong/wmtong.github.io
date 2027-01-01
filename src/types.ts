/* The shapes everything agrees on. If you add a place, `Place` is the one to read. */
import type * as T from 'three';
import type { makeKit } from './engine/kit';

export type Mood = 'sun' | 'rain';
/** 1 is the right side of the street, -1 the left. */
export type Side = 1 | -1;

/** Everything a place can use to build itself: see engine/kit.ts. */
export type Kit = ReturnType<typeof makeKit>;

export interface Point {
  x: number;
  y: number;
  z: number;
}
export type Triple = [number, number, number];

/* ---- words: what content.ts holds ---- */
export interface Item {
  title: string;
  note?: string;
  link?: string;
}
export interface Card {
  title: string;
  text?: string[];
  items?: Item[];
  link?: string;
}
export interface Named {
  name: string;
  line: string;
}

/* ---- places on the street ---- */
export interface Place extends Named {
  id: string;
  /** metres of street it takes up */
  width: number;
  /** how close you are before its name shows */
  radius?: number;
  /** where the menu drops you, and what you look at, in the place's own space */
  visit?: { from: [number, number]; look: Triple };
  build(k: Kit): void;
}
/** A run of ordinary houses in a gap. */
export interface Homes {
  homes: number;
}
/** A run of ordinary shopfronts. Not used at the moment. */
export interface Shops {
  shops: number;
}
export type Plot = Place | Homes | Shops;
export interface Spot extends Named {
  id: string;
  /** the middle of its front, in the world */
  c: T.Vector3;
  p: T.Vector3;
  l: T.Vector3;
  r: number;
}
export type Spots = Record<string, Spot>;
export interface Climb {
  name: string;
  /** `s` holds every place by id, and `end` is how far the street goes */
  at(s: Spots, end: number): { x: number; z: number; face: Side };
}
export interface StreetPlan {
  start: Place;
  left: Plot[];
  right: Plot[];
  end: Place;
  /** people strolling the pavement */
  walkers: number;
  climbs: Climb[];
  /** parked cars: [side, metres down the street] */
  cars: [Side, number][];
}

/* ---- how things are placed ---- */
export interface Turn {
  rx?: number;
  ry?: number;
  rz?: number;
}
export interface BoxOptions extends Turn {
  /** also stop people walking through it */
  solid?: boolean;
}
export interface CylOptions extends BoxOptions {
  /** width of the top compared with the bottom */
  top?: number;
  /** number of sides */
  n?: number;
}
export interface MeshOptions extends Turn {
  cast?: boolean;
  parent?: T.Object3D;
}
export interface ModelOptions extends Turn {
  scale?: number;
  sx?: number;
  sy?: number;
  sz?: number;
}
export interface SignLine {
  t: string;
  size: number;
  x?: number;
  y?: number;
  font?: 'serif' | 'sans' | 'han';
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  max?: number;
}
export interface SignOptions {
  bg?: string;
  fg?: string;
  day?: number;
  night?: number;
  px?: number;
  border?: string;
}
export interface PersonOptions {
  ry?: number;
  y?: number;
  sit?: boolean;
  shirt?: string;
  pants?: string;
  hair?: string;
  skin?: string;
  style?: string;
  tall?: number;
  look?: number;
  lean?: number;
}

/* ---- what the kit collects while building ---- */
export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export interface Solid extends Rect {
  /** set to false to open it */
  on: boolean;
}
export interface Roof extends Rect {
  h: number;
}
export interface Light {
  p: T.Vector3;
  c: T.Color;
  power: number;
  range: number;
  day: number;
  night: number;
  level: number;
  /** worked out each moment: how bright now, and how much it matters from here */
  now?: number;
  score?: number;
}
export interface LightOptions {
  range?: number;
  day?: number;
  night?: number;
  halo?: number;
}
export interface Room {
  lo: T.Vector3;
  hi: T.Vector3;
  wood?: boolean;
}
export interface Seat {
  p: T.Vector3;
  l: T.Vector3;
}
export interface Person extends Omit<PersonOptions, 'y'>, Point {
  yaw: number;
}
export type Label = string | ((c: Ctx) => string);
export interface Action extends Point {
  /** how close you must be */
  r: number;
  label: Label;
  run(c: Ctx): void;
}
export type TickFn = (dt: number, time: number, c: Ctx) => void;
export interface Tick {
  f: TickFn;
  x: number;
  z: number;
  /** only runs while you are this close */
  near: number;
}
/** material -> shape -> where each copy goes */
export type Bins = Map<T.Material, Map<T.BufferGeometry, T.Matrix4[]>>;
export interface Store {
  world: T.Group;
  bins: Bins;
  parts?: Bins;
  solids: Solid[];
  lights: Light[];
  actions: Action[];
  ticks: Tick[];
  halos: [T.Sprite, Light][];
  rooms: Room[];
  people: Person[];
  /** x, z, and which way it faces */
  cars: Triple[];
  roofs: Roof[];
  tops: Roof[];
}

/* ---- the visitor ---- */
export interface Hop {
  a: Triple;
  b: Triple;
  t: number;
  d: number;
}
/** A quick swipe, for throwing things. */
export interface Flick {
  /** speed right and up, in screen heights a second */
  vx: number;
  vy: number;
  /** where you see from, and the way the swipe is headed, in the world */
  eye: T.Vector3;
  dir: T.Vector3;
}
export interface Player {
  x: number;
  z: number;
  /** height of the floor you stand on, and the smoothed height you see from */
  y: number;
  yy: number;
  vx: number;
  vy: number;
  vz: number;
  /** which way you look: left and right, then up and down */
  yaw: number;
  pit: number;
  eye: number;
  on: boolean;
  touch: boolean;
  calm: boolean;
  moved: number;
  zMin: number;
  zMax: number;
  seat: Seat | null;
  last?: Seat;
  stand: { x: number; z: number };
  sp?: T.Vector3;
  hop: Hop | null;
  climb: object | null;
  /** set this while seated and swipes throw things instead of looking around */
  flick: ((f: Flick) => void) | null;
  keys: Record<string, number>;
  face(l: Point): void;
  look(dx: number, dz: number, up: number): void;
  put(s: { p: { x: number; z: number }; l: Point }): void;
  sit(s: Seat): void;
  stop(): void;
  land(x: number, y: number, z: number): void;
  ledge(): Point | null;
  mantle(t: Point): void;
  free(x: number, z: number): boolean;
  step(dt: number): void;
}

/* ---- the page ---- */
/** closes a game; may return a promise while it saves */
export type Quit = () => void | Promise<unknown>;
export interface GameModule {
  title: string;
  default(host: HTMLElement, options?: object): Quit;
}
/** The score at the top of the screen while you play something on the street. */
export interface Hud {
  big: string;
  small: string;
  /** what the X does */
  leave(): void;
}
export interface UI {
  prompt(t: string): void;
  here(s: Named | null): void;
  say(t: string): void;
  card(c: Card): void;
  /** a bar from 0 to 1, with a mark at `at`; null hides it */
  meter(v: number | null, at?: number): void;
  hud(h: Hud | null): void;
  play(load: () => Promise<GameModule>, options?: object): Promise<void>;
  quality(level: string): void;
  lost?(): void | Promise<void>;
}
export interface SoundKit {
  on: boolean;
  set(v: boolean): void;
  hit(type: BiquadFilterType, freq: number, q: number, volume: number, seconds: number, when?: number): void;
  foot(wood: boolean | undefined, wet: boolean): void;
  mood(rain: number, inside: boolean): void;
}
export interface Ctx {
  ui: UI;
  player: Player;
  sound: SoundKit;
  px: number;
}
