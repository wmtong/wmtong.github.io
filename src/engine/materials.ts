/* Surfaces. Every material shares one set of uniforms, so weather and haze change everywhere at once. */
import * as T from 'three';
import { asset } from '../dom';
import type { Triple } from '../types';

type Ink = CanvasRenderingContext2D;
/** draws one tile; `bump` asks for the height version instead of the colours */
type Draw = (c: Ink, w: number, h: number, bump: boolean) => void;
type Shader = T.WebGLProgramParametersWithUniforms;
/** a change to the shader, with a key so copies can share one program */
export type Extra = ((s: Shader) => void) & { key?: string };
type StdOptions = T.MeshStandardMaterialParameters;

export const ROOMS = 8;
export const U = {
  time: { value: 0 },
  rain: { value: 0 },
  sunDir: { value: new T.Vector3(0.42, 0.78, 0.3).normalize() },
  haze: { value: new T.Color() },
  density: { value: 0.002 },
  rMin: { value: Array.from({ length: ROOMS }, () => new T.Vector3(1e5, 1e5, 1e5)) },
  rMax: { value: Array.from({ length: ROOMS }, () => new T.Vector3(1e5, 1e5, 1e5)) },
};
let rooms = 0;
export const clearRooms = () => {
  rooms = 0;
  for (const a of [U.rMin, U.rMax]) {
    a.value.forEach((v) => v.setScalar(1e5));
  }
};
export const addRoom = (a: T.Vector3, b: T.Vector3) => {
  if (rooms < ROOMS) {
    U.rMin.value[rooms].copy(a);
    U.rMax.value[rooms].copy(b);
    rooms++;
  }
};

const all = new Set<T.Material>();
const isStandard = (m: T.Material): m is T.MeshStandardMaterial => 'isMeshStandardMaterial' in m;
export const applyMood = (night: number, env: number) =>
  all.forEach((m) => {
    if (m.userData.glow && isStandard(m)) {
      m.emissiveIntensity = m.userData.glow[0] + (m.userData.glow[1] - m.userData.glow[0]) * night;
    }
    if (isStandard(m)) {
      m.envMapIntensity = env * (m.userData.env ?? 1);
    }
    if (m.userData.fade) {
      m.opacity = m.userData.fade[0] + (m.userData.fade[1] - m.userData.fade[0]) * night;
    }
  });

export const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h21(i),h21(i+vec2(1,0)),q.x),mix(h21(i+vec2(0,1)),h21(i+1.),q.x),q.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.26+vn(p*4.3+9.)*.14+vn(p*8.7+1.)*.1;}`;
const VPARS =
  'attribute float bv;varying float vId;varying vec3 vW;varying vec3 vWN;varying vec3 vBP;varying vec3 vBH;uniform float uTile;\n';
const FPARS = `varying float vId;varying vec3 vW;varying vec3 vWN;varying vec3 vBP;varying vec3 vBH;uniform vec3 haze;uniform float density,rain;uniform vec3 rMin[${ROOMS}];uniform vec3 rMax[${ROOMS}];
${NOISE}
/* daylight that has bounced around: darker in corners, softer and warmer indoors, brighter near the shop window */
float gRoom=0.;
float corner(vec3 p,vec3 n){p.y=abs(p.y);n=abs(n);float o=mix(.55,1.,smoothstep(0.,1.4,p.y+n.y*2.));
 for(int i=0;i<${ROOMS};i++){vec3 d=min(p-rMin[i],rMax[i]-p);if(d.x>-.03&&d.y>-.03&&d.z>-.03){vec3 k=mix(smoothstep(vec3(-.25),vec3(1.1),d),vec3(1.),n);float w=abs(p.x)>7.?exp(-max(abs(p.x)-8.,0.)*.2):.6;gRoom=1.;o=mix(mix(.62,1.55,w),1.05,rain)*(.3+.7*k.x)*(.4+.6*k.y)*(.3+.7*k.z);}}return o;}\n`;
const SOFT = `
/* box edges are softened in the shading, so corners catch light like real ones */
vec3 soften(vec3 n,float h){vec3 P=-vViewPosition,sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);d*=float(gl_FrontFacing)*2.-1.;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);vec3 q=abs(d)*n-g;float l=length(q);return l>1e-9?q/l:n;}\n`;
/* tile: texture is laid on in real metres. grain: it runs along the longest side, like timber */
export const patch = <X extends T.Material>(
  m: X,
  { tile = 0, grain, extra }: { tile?: number; grain?: boolean; extra?: Extra } = {},
): X => {
  if (tile) {
    m.defines = { ...m.defines, BOXUV: 1, ...(grain ? { GRAIN: 1 } : {}) };
  }
  const std = isStandard(m);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uTile: { value: 1 / (tile || 1) } });
    s.vertexShader =
      VPARS +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        `
      mat4 wMx=modelMatrix;
      #ifdef USE_INSTANCING
        wMx=modelMatrix*instanceMatrix;
      #endif
      vW=(wMx*vec4(position,1.)).xyz;vWN=normalize(mat3(wMx)*normal);
      vec3 bs=vec3(length(wMx[0].xyz),length(wMx[1].xyz),length(wMx[2].xyz));vBP=position*bs;vBH=bv>.5?bs*.5:vec3(-1.);vId=fract(sin(dot(wMx[3].xyz,vec3(12.99,78.23,37.72)))*4375.85);
      #ifdef BOXUV
        vec3 an=abs(vWN);vec2 buv=(an.y>.6?vW.xz:an.x>an.z?vec2(vW.z,vW.y):vW.xy)*uTile;
        #ifdef GRAIN
          vec3 ex=abs(wMx[0].xyz)+abs(wMx[1].xyz)+abs(wMx[2].xyz);vec2 el=an.y>.6?ex.xz:an.x>an.z?ex.zy:ex.xy;if(el.y>el.x)buv=buv.yx;buv+=fract(wMx[3].xz*3.7);
        #endif
        #ifdef USE_MAP
          vMapUv=buv;
        #endif
        #ifdef USE_BUMPMAP
          vBumpMapUv=buv;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv=buv;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv=buv;
        #endif
        #ifdef USE_EMISSIVEMAP
          vEmissiveMapUv=buv;
        #endif
      #else
        #include <uv_vertex>
      #endif`,
      );
    if (std) {
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
        #ifdef BOXUV
          {float mv=vn(vW.xz*.55+vW.y*.6)*.55+vn(vec2(vW.x+vW.z,vW.y)*2.3)*.45;diffuseColor.rgb*=.84+.32*mv;}
        #endif`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
        {vec3 q=vBH-abs(vBP);float a=min(q.x,min(q.y,q.z)),c=max(q.x,max(q.y,q.z)),e=q.x+q.y+q.z-a-c,mh=min(vBH.x,min(vBH.y,vBH.z)),fw=fwidth(e),r=max(min(.014,mh*.55),fw*1.3),k=clamp(1.-e/r,0.,1.);if(vBH.x<0.||fw>.03)k=0.;float hh=-r*(1.-sqrt(1.-.86*k*k));normal=soften(normal,hh);}`,
        )
        .replace(
          '#include <aomap_fragment>',
          `{float occ=corner(vW,vWN);vec3 dl=vec3(.299,.587,.114);vec3 id=reflectedLight.indirectDiffuse,is=reflectedLight.indirectSpecular;id*=mix(vec3(1.),mix(vec3(1.34,1.06,.82),vec3(1.42,1.05,.72),rain),gRoom);is=mix(is,dot(is,dl)*vec3(1.08,1.,.9),gRoom*.8);reflectedLight.indirectDiffuse=id*occ;reflectedLight.indirectSpecular=is*occ*mix(1.,.55,gRoom);}`,
        );
    }
    s.fragmentShader =
      FPARS +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'float hz=1.-exp(-pow(length(vW-cameraPosition)*density,1.35));outgoingLight=mix(outgoingLight,haze,hz);if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=haze;outgoingLight=clamp(outgoingLight,0.,40.);\n#include <opaque_fragment>',
      );
    if (std) {
      s.fragmentShader = s.fragmentShader.replace('void main() {', SOFT + 'void main() {');
    }
    extra?.(s);
  };
  m.customProgramCacheKey = () => (tile ? 'b' : 'u') + (grain ? 'g' : '') + (extra?.key ?? '');
  all.add(m);
  return m;
};

/* ---- photographed surfaces (Poly Haven, public domain) ---- */
const shots: Record<string, StdOptions> = {};
export const loadPhotos = (small: boolean) =>
  Promise.all(
    ['parquet', 'planks', 'veneer', 'plaster', 'panel', 'tiles', 'concrete'].map(async (n) => {
      try {
        const L = new T.TextureLoader();
        const [map, normalMap, roughnessMap] = await Promise.all(
          (small ? [''] : ['', '_n', '_r']).map((q) => L.loadAsync(asset(`tex/${n}${q}.webp`))),
        );
        map.colorSpace = T.SRGBColorSpace;
        for (const t of [map, normalMap, roughnessMap].filter(Boolean)) {
          t.wrapS = t.wrapT = T.RepeatWrapping;
          t.anisotropy = 8;
        }
        shots[n] = small ? { map } : { map, normalMap, roughnessMap };
      } catch {
        /* the painted version is used instead */
      }
    }),
  );
/* photo(name, metres across, tint, roughness, relief, painted fallback) */
const photo = (
  n: string,
  tile: number,
  tint: Triple,
  r: number,
  relief: number,
  back: () => T.MeshStandardMaterial,
  o: { grain?: boolean } = {},
) =>
  shots[n]
    ? patch(
        new T.MeshStandardMaterial({
          ...shots[n],
          color: new T.Color(...tint),
          roughness: r,
          normalScale: new T.Vector2(relief, relief),
        }),
        { tile, ...o },
      )
    : back();

/* ---- painted textures ---- */
let seed = 4;
export const rnd = (a = 1, b = 0) => {
  seed = (seed * 16807) % 2147483647;
  return b + (a - b) * (seed / 2147483647);
};
export const reseed = (s: number) => {
  seed = (s * 7919) % 2147483647 || 1;
};
export const paint = (
  w: number,
  h: number,
  f: (c: Ink, w: number, h: number) => void,
  { srgb = true, wrap = false } = {},
) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d')!, w, h);
  const t = new T.CanvasTexture(c);
  if (srgb) {
    t.colorSpace = T.SRGBColorSpace;
  }
  if (wrap) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
  }
  t.anisotropy = 8;
  return t;
};
const specks = (c: Ink, w: number, h: number, n: number, a: number, s = 3) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd(a)})`;
    c.fillRect(rnd(w), rnd(h), rnd(s, 1), rnd(s, 1));
  }
};
const surface = (px: number, tile: number, draw: Draw, o: { bump?: number; rough?: number; metal?: number } = {}) => {
  const S = seed;
  const map = paint(px, px, (c, w, h) => draw(c, w, h, false), { wrap: true });
  seed = S;
  const bump = paint(px, px, (c, w, h) => draw(c, w, h, true), { wrap: true, srgb: false });
  return patch(
    new T.MeshStandardMaterial({
      map,
      bumpMap: bump,
      bumpScale: o.bump ?? 2,
      roughness: o.rough ?? 0.9,
      metalness: o.metal ?? 0,
    }),
    { tile },
  );
};
const hsl = (h: number, s: number, l: number) => `hsl(${h} ${s}% ${l}%)`;
const brick = (h: number, s: number, l: number, mortar: string, vary = 7) =>
  surface(1024, 2.2, (c, w, hh, b) => {
    c.fillStyle = b ? '#555' : mortar;
    c.fillRect(0, 0, w, hh);
    const R = 28;
    const C = 10;
    const bw = w / C;
    const bh = hh / R;
    for (let j = 0; j < R; j++) {
      for (let i = 0; i < C; i++) {
        const x = ((i + (j % 2) / 2) * bw) % w;
        const k = rnd(vary, -vary);
        const q = rnd(200, 165);
        c.fillStyle = b ? `rgb(${q},${q},${q})` : hsl(h + rnd(4, -4), s + rnd(6, -6), l + k * 0.8);
        for (const xx of [x, x - w]) {
          c.fillRect(xx + 2.5, j * bh + 2.5, bw - 5, bh - 5);
        }
      }
    }
    specks(c, w, hh, b ? 9000 : 7000, 0.13);
  });
const planks = (h: number, s: number, l: number, n: number, tile: number, vary = 5) =>
  surface(
    1024,
    tile,
    (c, w, hh, b) => {
      const ph = hh / n;
      for (let j = 0; j < n; j++) {
        const cut = rnd(w);
        const k = rnd(vary, -vary);
        for (const [x0, x1, d] of [
          [0, cut, 0],
          [cut, w, rnd(3, -3)],
        ]) {
          c.fillStyle = b ? '#b5b5b5' : hsl(h, s, l + k + d);
          c.fillRect(x0, j * ph, x1 - x0, ph);
        }
        for (let i = 0; i < 26; i++) {
          c.fillStyle = `rgba(${b ? '0,0,0' : '40,20,5'},${rnd(0.13)})`;
          c.fillRect(rnd(w), j * ph + rnd(ph), rnd(400, 60), rnd(2.2, 0.6));
        }
        c.fillStyle = b ? '#333' : 'rgba(20,10,4,.6)';
        c.fillRect(0, j * ph, w, 2.5);
        c.fillRect(cut, j * ph, 2.5, ph);
      }
    },
    { rough: 0.62, bump: 1 },
  );
const rough = (
  h: number,
  s: number,
  l: number,
  o: { tile?: number; speck?: number; rough?: number; bump?: number } = {},
) =>
  surface(
    512,
    o.tile ?? 2.4,
    (c, w, hh, b) => {
      c.fillStyle = b ? '#999' : hsl(h, s, l);
      c.fillRect(0, 0, w, hh);
      if (!b) {
        for (let i = 0; i < 40; i++) {
          const x = rnd(w);
          const y = rnd(hh);
          const r = rnd(120, 30);
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},.045)`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g;
          c.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
      specks(c, w, hh, 6000, o.speck ?? 0.08);
    },
    { rough: o.rough ?? 0.95, bump: o.bump ?? 1 },
  );

const cache = new Map<string, T.MeshStandardMaterial>();
/* plain painted colour: color('#hex', roughness, metalness) */
export const color = (hex: string, r = 0.7, m = 0, o: StdOptions = {}) => {
  const k = hex + r + m + JSON.stringify(o);
  if (!cache.has(k)) {
    cache.set(k, patch(new T.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...o })));
  }
  return cache.get(k)!;
};
/* light-giving surface: glow('#hex', by day, by night) */
export const glow = (hex: string, day: number, night: number) => {
  const k = 'g' + hex + day + night;
  if (!cache.has(k)) {
    const m = patch(new T.MeshStandardMaterial({ color: '#8d877c', emissive: hex, roughness: 0.6 }));
    m.userData.glow = [day, night];
    cache.set(k, m);
  }
  return cache.get(k)!;
};
/* printed surface: print(texture, by day, by night) */
export const print = (map: T.Texture, day = 0, night = 0.5, o: StdOptions = {}) => {
  const m = patch(new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#fff', roughness: 0.75, ...o }));
  m.userData.glow = [day, night];
  return m;
};

/* the palette, made once on first use */
const recipes = {
  brick: () => brick(13, 42, 34, '#8d8177'),
  brickTan: () => brick(30, 28, 52, '#a79e90'),
  brickDark: () => brick(215, 9, 24, '#33383c', 3),
  brickWhite: () => brick(42, 14, 78, '#b9b3a6', 3),
  plaster: () => photo('plaster', 2.2, [2.1, 2.45, 2.9], 1, 0.7, () => rough(40, 24, 82)),
  plasterSage: () => photo('plaster', 2.2, [0.72, 1.12, 1.3], 1, 0.7, () => rough(120, 9, 56)),
  concrete: () => photo('panel', 2.6, [1.35, 1.4, 1.48], 1, 0.6, () => rough(200, 4, 58, { speck: 0.12 })),
  slab: () => photo('concrete', 3.4, [1.7, 1.85, 2.3], 0.85, 0.5, () => rough(200, 4, 58)),
  wallPanel: () => photo('panel', 2.4, [2.2, 1.75, 1.2], 1, 0.8, () => color('#c9b08a', 0.8)),
  wallGrey: () => photo('panel', 2.4, [1.15, 1.25, 1.4], 1, 0.8, () => color('#7f8a8c', 0.9)),
  parquet: () => photo('parquet', 2, [0.72, 0.86, 1.15], 0.95, 0.5, () => planks(30, 38, 46, 12, 1.7)),
  planks: () => photo('planks', 2.2, [1.5, 1.12, 0.82], 0.8, 0.8, () => planks(22, 36, 24, 10, 1.5, 3)),
  stone: () => rough(38, 9, 66, { speck: 0.16 }),
  roof: () => rough(210, 8, 24),
  terrazzo: () =>
    surface(
      1024,
      2,
      (c, w, h, b) => {
        c.fillStyle = b ? '#aaa' : '#d8d2c6';
        c.fillRect(0, 0, w, h);
        if (!b) {
          for (let i = 0; i < 2600; i++) {
            c.fillStyle = ['#8d8478', '#b9836a', '#50585a', '#efe9dd'][rnd(4) | 0];
            c.beginPath();
            c.ellipse(rnd(w), rnd(h), rnd(7, 1.5), rnd(5, 1.5), rnd(3), 0, 7);
            c.fill();
          }
        }
      },
      { rough: 0.35, bump: 0.2 },
    ),
  oak: () => photo('veneer', 1.1, [0.92, 0.72, 0.5], 0.8, 0.5, () => planks(30, 38, 46, 12, 1.7), { grain: true }),
  walnut: () =>
    photo('veneer', 1.1, [0.27, 0.17, 0.11], 0.75, 0.6, () => planks(22, 36, 24, 10, 1.5, 3), { grain: true }),
  deck: () => planks(32, 12, 42, 9, 1.4),
  siding: () => planks(205, 14, 44, 10, 1.6, 1),
  tile: () =>
    photo('tiles', 1.3, [1.15, 1.25, 1.3], 0.55, 0.8, () =>
      surface(
        512,
        0.8,
        (c, w, h, b) => {
          c.fillStyle = b ? '#444' : '#b9b4a6';
          c.fillRect(0, 0, w, h);
          for (let j = 0; j < 8; j++) {
            for (let i = 0; i < 8; i++) {
              const q = rnd(6, -6);
              c.fillStyle = b ? '#ccc' : hsl(150, 12, 80 + q * 0.7);
              c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
            }
          }
        },
        { rough: 0.22, bump: 1.2 },
      ),
    ),
  grass: () => rough(92, 32, 27, { speck: 0.2, bump: 3 }),
  dirt: () => rough(30, 14, 30, { speck: 0.25, bump: 4 }),
  iron: () => color('#23282a', 0.5, 0.6),
  steel: () => color('#a9afb0', 0.28, 0.95),
  brass: () => color('#b48a4c', 0.3, 0.9),
  cream: () => color('#e9e2d2', 0.6),
  forest: () => color('#22372f', 0.55),
  ink: () => color('#1b2023', 0.7),
  leaf: () => rough(100, 30, 27, { speck: 0.3, bump: 5, tile: 1.1 }),
  pot: () => color('#b26a4b', 0.85),
  glass: () => {
    const m = patch(
      new T.MeshStandardMaterial({
        color: '#8fa3a3',
        roughness: 0.04,
        metalness: 0,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    );
    m.userData.env = 1.5;
    return m;
  },
  pane: () => {
    const drape: Extra = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <color_fragment>',
        `{float t=vId;vec3 q=vBP/max(vBH,vec3(.001));float u=vBH.x>vBH.z?q.x:q.z,v=q.y,k=0.;if(t<.38){k=step(1.-2.*fract(t*7.3),v);k*=.82+.18*step(.35,fract(vW.y*17.));}else if(t<.72)k=smoothstep(.02,0.,.98-abs(u)-.55*fract(t*5.1))*(.8+.2*sin(vW.x*70.+vW.z*70.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.46,.44,.39),vec3(.30,.33,.34),fract(t*13.)),k*.62);}\n#include <color_fragment>`,
      );
    };
    drape.key = 'drape';
    const m = patch(new T.MeshStandardMaterial({ color: '#1a2328', roughness: 0.07, metalness: 0.2 }), {
      extra: drape,
    });
    m.userData.env = 1.3;
    return m;
  },
  paneLit: () => {
    const t = paint(256, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#ffd9a0');
      g.addColorStop(1, '#a8713a');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(90,55,25,.45)';
      c.fillRect(0, 0, w * 0.2, h);
      c.fillRect(w * 0.82, 0, w * 0.18, h);
    });
    const m = patch(new T.MeshStandardMaterial({ color: '#20292d', emissive: '#fff', emissiveMap: t, roughness: 0.1 }));
    m.userData.glow = [0, 1.15];
    m.userData.env = 1.2;
    return m;
  },
  tower: () => {
    const f = (e: number) => (c: Ink, w: number, h: number) => {
      c.fillStyle = e ? '#000' : '#77848b';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 16; j++) {
        for (let i = 0; i < 16; i++) {
          c.fillStyle = e
            ? rnd() > 0.68
              ? ['#ffd59a', '#e9d9b8', '#cfe0e0'][rnd(3) | 0]
              : '#000'
            : hsl(203, 24, rnd(48, 34));
          c.fillRect(i * 32 + 4, j * 32 + 6, 24, 20);
        }
      }
    };
    const m = patch(
      new T.MeshStandardMaterial({
        map: paint(512, 512, f(0), { wrap: true }),
        emissiveMap: paint(512, 512, f(1), { wrap: true }),
        emissive: '#fff',
        roughness: 0.4,
      }),
      { tile: 52 },
    );
    m.userData.glow = [0, 0.8];
    return m;
  },
};
export type Surface = keyof typeof recipes;
const made: Partial<Record<Surface, T.MeshStandardMaterial>> = {};
export const M = new Proxy({} as Record<Surface, T.MeshStandardMaterial>, {
  get: (_, k: Surface) => (made[k] ??= recipes[k]()),
});
