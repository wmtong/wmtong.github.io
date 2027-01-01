/* Sky, mountain, foothills, water and rain. rain = 0 is a clear day, rain = 1 is the wet evening. */
import * as T from 'three';
import { U, ROOMS, NOISE } from './materials';

export const SKY =
  NOISE +
  `
vec3 skyCol(vec3 v,float rain,vec3 sun,float time){
 float y=max(v.y,0.);
 vec3 d=mix(vec3(.60,.76,.90),vec3(.10,.27,.58),pow(smoothstep(0.,.75,y),.55));
 float s=max(dot(v,sun),0.);d+=vec3(1.,.86,.62)*(pow(s,6.)*.16+pow(s,90.)*.5);
 vec2 p=v.xz/(y+.16);float w=fbm(p*vec2(.55,1.5)+time*.004);float c=smoothstep(.5,.86,w)*smoothstep(.03,.3,y);d=mix(d,vec3(1.,.98,.95),c*.75);
 vec3 r=mix(vec3(.30,.345,.375),vec3(.095,.125,.155),smoothstep(0.,.7,y));float k=fbm(p*.9+time*.012);r*=(.62+.85*k)*.62;r+=vec3(.11,.07,.035)*exp(-y*8.);
 return mix(d,r,rain);}`;
const TAIL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export const makeSky = (disc = 1, rain = U.rain) =>
  new T.Mesh(
    new T.SphereGeometry(2600, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { rain, sunDir: U.sunDir, time: U.time, disc: { value: disc } },
      vertexShader:
        'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float rain,time,disc;uniform vec3 sunDir;${SKY}
  void main(){vec3 v=normalize(d);vec3 c=skyCol(v,rain,sunDir,time);if(disc>.5)c+=vec3(9.,8.,6.)*smoothstep(.9994,.9998,dot(v,sunDir))*(1.-rain);
   else{c=mix(c,vec3(dot(c,vec3(.299,.587,.114)))*vec3(1.03,1.,.96),.42);c=mix(c,mix(vec3(.36,.33,.29),vec3(.07,.075,.08),rain),smoothstep(.02,-.06,v.y));}gl_FragColor=vec4(c,1.);${TAIL}}`,
    }),
  );

/* Mt. Rainier */
const n2 = (x: number, y: number) => {
  const f = (a: number, b: number) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const j = Math.floor(y);
  const q = (t: number) => t * t * (3 - 2 * t);
  const u = q(x - i);
  const v = q(y - j);
  return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v;
};
const ridged = (x: number, y: number) => {
  let a = 0.5;
  let s = 0;
  for (let i = 0; i < 5; i++) {
    const n = 1 - Math.abs(n2(x, y) * 2 - 1);
    s += n * n * a;
    a *= 0.5;
    x = x * 2.03 + 11;
    y = y * 2.03 + 5;
  }
  return s;
};
export const makeMountain = (z: number) => {
  const g = new T.PlaneGeometry(2300, 1500, 230, 150);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getZ(i);
    const r = Math.hypot(x * 0.86, y) / 640;
    const a = Math.atan2(y, x);
    const cone = 430 * Math.pow(Math.max(0, 1 - r), 1.42);
    const cap = Math.min(cone, 366 + 13 * Math.sin(x * 0.021 + 1.2) + 7 * Math.sin(x * 0.052));
    const rib = ridged(Math.cos(a) * 3.1 + r * 1.1 + 4, Math.sin(a) * 3.1 + r * 0.7 + 7);
    const f = ridged(x * 0.0065 + 9, y * 0.0065 + 2);
    p.setY(
      i,
      Math.max(
        -40,
        cap +
          (rib - 0.42) * 150 * Math.min(1, r * 2.4) * Math.max(0, 1.1 - r) +
          (f - 0.4) * 62 * Math.min(1, r * 2 + 0.12) +
          60 * Math.exp(-(((x + 330) / 90) ** 2) - (y / 120) ** 2),
      ),
    );
  }
  g.computeVertexNormals();
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { rain: U.rain, sunDir: U.sunDir, time: U.time },
      vertexShader:
        'varying vec3 n,p;void main(){n=normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 n,p;uniform float rain,time;uniform vec3 sunDir;${SKY}
    void main(){vec3 N=normalize(n);float s=fbm(p.xz*.02)*.5+fbm(p.xz*.075)*.5;float line=smoothstep(70.,190.,p.y+(s-.5)*170.);float snow=line*smoothstep(.40,.60,N.y+(s-.5)*.34+smoothstep(190.,370.,p.y)*.16);
     float l=max(dot(N,normalize(sunDir*vec3(1.35,.62,1.))),0.);vec3 rock=mix(vec3(.16,.17,.20),vec3(.25,.23,.23),s),wood=vec3(.07,.12,.13);
     vec3 a=mix(mix(wood,rock,smoothstep(40.,130.,p.y)),vec3(.93,.95,.98),snow);vec3 c=a*(vec3(1.5,1.36,1.18)*l+vec3(.26,.36,.52)*.85);
     vec3 hz=vec3(.60,.76,.90);float k=mix(.9,.27,smoothstep(0.,210.,p.y));c=mix(c,hz,k);gl_FragColor=vec4(c,(1.-smoothstep(0.,.55,rain))*smoothstep(8.,90.,p.y));${TAIL}}`,
    }),
  );
  m.position.set(30, -6, z);
  m.renderOrder = -2;
  return m;
};
export const makeHills = () => {
  const G = new T.Group();
  /* distance, height, colour, roughness, haze */
  const rows: [number, number, string, number, number][] = [
    [1500, 62, '#7ea0b4', 3.1, 0.55],
    [1050, 40, '#587c86', 5.3, 0.3],
  ];
  rows.forEach(([R, H, col, k, hz], q) => {
    const N = 220;
    const v = [];
    const ix = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const back = Math.max(0, Math.sin(a));
      const h = H * (0.35 + ridged(Math.cos(a) * k + 6, Math.sin(a) * k + 8 + q * 5) * (1 + back * (q ? 0.1 : 1.9)));
      v.push(Math.cos(a) * R, -30, Math.sin(a) * R, Math.cos(a) * R, h, Math.sin(a) * R);
      if (i < N) {
        const j = i * 2;
        ix.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setIndex(ix);
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { rain: U.rain, sunDir: U.sunDir, time: U.time, c: { value: new T.Color(col) }, hz: { value: hz } },
        vertexShader:
          'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 p;uniform float rain,time,hz;uniform vec3 c,sunDir;${SKY}void main(){vec3 s=skyCol(normalize(vec3(p.x,18.,p.z)),rain,sunDir,time);vec3 d=mix(c,s,hz*.5+(1.-smoothstep(0.,60.,p.y))*.35);gl_FragColor=vec4(mix(d,mix(c*.12,s,.72+hz*.4),rain),1.);${TAIL}}`,
      }),
    );
    m.renderOrder = q - 4;
    G.add(m);
  });
  return G;
};
export const makeWater = (z: number) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(3000, 1400),
    new T.ShaderMaterial({
      uniforms: { rain: U.rain, sunDir: U.sunDir, time: U.time, haze: U.haze },
      vertexShader:
        'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform float rain,time;uniform vec3 sunDir,haze;${SKY}
    void main(){vec3 V=normalize(w-cameraPosition);float d=length(w-cameraPosition);vec2 p=w.xz;float f=exp(-d*.006);float e=.35;
     #define H(q) (vn((q)*.35+time*.35)+vn((q)*vec2(.9,1.3)-time*.5)*.5+vn((q)*3.1+time*.9)*.16)
     float a=H(p);vec3 N=normalize(vec3((a-H(p+vec2(e,0)))*(.55*f+.06),1.,(a-H(p+vec2(0,e)))*(.55*f+.06)));vec3 R=reflect(V,N);R.y=abs(R.y);
     float fr=.03+.97*pow(clamp(1.-dot(-V,N),0.,1.),5.);vec3 c=mix(mix(vec3(.03,.13,.17),vec3(.03,.05,.06),rain),skyCol(R,rain,sunDir,time),fr);c+=vec3(1.,.9,.7)*pow(max(dot(R,sunDir),0.),240.)*5.*(1.-rain);
     c=mix(c,skyCol(normalize(vec3(V.x,.03,V.z)),rain,sunDir,time),smoothstep(200.,1100.,d)*.7);gl_FragColor=vec4(c,1.);${TAIL}}`,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, -1.5, z + 700);
  return m;
};
export const makeRain = (n: number) => {
  const g = new T.BufferGeometry();
  const a = new Float32Array(n * 6);
  const k = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = Math.random() * 20;
    const y = Math.random() * 11;
    const z = Math.random() * 20;
    a.set([x, y, z, x, y, z], i * 6);
    k[i * 2 + 1] = 1;
  }
  g.setAttribute('position', new T.BufferAttribute(a, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 1));
  const m = new T.LineSegments(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: U.time, rain: U.rain, rMin: U.rMin, rMax: U.rMax },
      vertexShader: `attribute float k;uniform float time,rain;uniform vec3 rMin[${ROOMS}],rMax[${ROOMS}];varying float a;void main(){vec3 p=position;p.y=mod(p.y-time*8.5,11.);p.xz=mod(p.xz-cameraPosition.xz,20.)-10.+cameraPosition.xz;float o=1.;for(int i=0;i<${ROOMS};i++)if(p.x>rMin[i].x-.3&&p.x<rMax[i].x+.3&&p.z>rMin[i].z-.3&&p.z<rMax[i].z+.3)o=0.;p.y+=k*.34;p.x+=k*.02;a=.26*(1.-k)*o*rain;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: 'varying float a;void main(){if(a<.004)discard;gl_FragColor=vec4(.74,.80,.84,a);}',
    }),
  );
  m.frustumCulled = false;
  return m;
};
