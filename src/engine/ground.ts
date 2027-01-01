/* Road and pavement: dry in the sun, and a true mirror of the street when it rains. */
import * as T from 'three';
import type { Extra } from './materials';
import { patch, U } from './materials';
export const G = {
  mirror: { value: null as T.Texture | null },
  res: { value: new T.Vector2(1, 1) },
  amount: { value: 0 },
  end: { value: -80 },
};
export const makeGround = (z0: number, z1: number) => {
  const extra: Extra = (s) => {
    Object.assign(s.uniforms, { gMirror: G.mirror, gRes: G.res, gAmt: G.amount, gEnd: G.end });
    s.fragmentShader =
      `uniform sampler2D gMirror;uniform vec2 gRes;uniform float gAmt,gEnd,time;float gPud,gFar,gG;\n` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
       {vec2 p=vW.xz;float z=length(vW-cameraPosition);gFar=exp(-z*.07);float st=step(p.y,6.)*step(gEnd,p.y);float road=step(abs(p.x),4.)*st;
        gG=mix(.5,vn(p*26.)*.55+vn(p*71.)*.45,gFar);float big=vn(p*.32)*.6+vn(p*.9+7.)*.4;gPud=smoothstep(.45,.6,big+(road>.5?smoothstep(3.2,3.9,abs(p.x))*.12:0.));
        vec3 a;if(road>.5){a=mix(vec3(.105,.108,.112),vec3(.155,.155,.155),vn(p*.6))*(.72+gG*.56);a*=mix(1.,.8,smoothstep(.5,0.,abs(abs(abs(p.x)-1.75)-.75)-.12)*.5);float cr=abs(vn(p*.9+vn(p*3.)*.8)-.5);a*=1.-.5*smoothstep(.012,.0,cr)*gFar*step(.45,vn(p*.23+5.));vec2 pt=abs(fract(p/vec2(5.3,11.7)+vec2(.31,.17))-.5);float pp=step(pt.x,.16)*step(pt.y,.1)*step(.55,h21(floor(p/vec2(5.3,11.7)+vec2(.31,.17))));a*=1.-.24*pp;vec2 mh=vec2(p.x-1.3,mod(p.y,23.)-11.);float ml=length(mh);a=mix(a,vec3(.07)*(.7+.6*step(.5,fract(ml*11.))),smoothstep(.34,.33,ml));float pk=smoothstep(.05,.035,abs(abs(p.x)-2.05))*step(.5,vn(p*4.));pk=max(pk*0.,smoothstep(.05,.035,abs(mod(p.y,6.2)-3.1))*step(2.1,abs(p.x)));a=mix(a,vec3(.5),pk*.55*smoothstep(.15,.5,vn(p*5.)));float ln=smoothstep(.075,.055,abs(p.x))*step(.4,fract(p.y/5.));a=mix(a,vec3(.62,.46,.16)*(.6+gG*.6),ln*smoothstep(.18,.5,vn(p*3.)));
          float zb=step(abs(p.y-gEnd-3.5),1.5)*step(.45,fract(p.x/1.));a=mix(a,vec3(.6),zb*smoothstep(.2,.55,vn(p*4.)));}
        else{vec2 q=p/vec2(1.6);vec2 e=abs(fract(q)-.5);a=vec3(.42,.41,.39)*(.8+.22*h21(floor(q)))*(.82+gG*.34);a*=1.-.5*smoothstep(.488,.496,max(e.x,e.y))*gFar;a*=.86+.2*vn(p*1.3);}
        diffuseColor.rgb=a*mix(1.,.42,rain);}`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor=mix(.94,mix(.72,.58,gPud),rain); /* lamps glint through the mirror, which never pops, so their own glare stays broad and soft */',
        )
        .replace(
          '#include <opaque_fragment>',
          `
       if(gAmt>.003){vec2 p=vW.xz;float z=length(vW-cameraPosition);vec2 uv=gl_FragCoord.xy/gRes;float ru=mix(.02,.003,gPud);
        /* ripples finer than a pixel would sparkle as you walk, so they fade out with distance */
        float fw=max(length(dFdx(p)),length(dFdy(p)));float f1=1.-smoothstep(.12,.45,fw*5.),f2=1.-smoothstep(.12,.45,fw*1.6);
        vec2 di=((vec2(vn(p*5.),vn(p*5.+31.))-.5)*f1+(vec2(vn(p*1.6+3.),vn(p*1.6+47.))-.5)*f2)*ru;
        float rp=0.;for(int i=0;i<2;i++){float fi=float(i);vec2 c=floor(p*1.9+fi*.5);float s=h21(c+fi*9.),ph=fract(time*(.7+s*.5)+s*7.),r=length(fract(p*1.9+fi*.5)-.3-.4*vec2(s,fract(s*13.)));rp+=sin((r-ph*.45)*64.)*exp(-abs(r-ph*.45)*30.)*(1.-ph);}
        di+=rp*.006*exp(-z*.12)*(1.-smoothstep(.004,.014,fw));vec3 r=vec3(0.);float sm=0.,sp=mix(.045,.008,gPud)*(.35+.65*smoothstep(0.,14.,z));
        /* read a softer copy of the mirror, matched to the gap between samples, so nothing doubles up or crawls */
        float ld=log2(max(1.,sp*.3333*float(textureSize(gMirror,0).y)))+.35;
        for(int i=-3;i<=3;i++){float k=float(i)/3.,wt=exp(-k*k*2.);r+=min(textureLod(gMirror,clamp(uv+di+vec2(k*sp*.12,k*sp),.002,.998),ld).rgb,vec3(4.))*wt;sm+=wt;}
        float cv=clamp(normalize(cameraPosition-vW).y,0.,1.);outgoingLight+=r/sm*mix(.5,1.,gPud)*clamp((.04+.96*pow(1.-cv,4.))*1.2+.05,0.,.9)*gAmt;}
       #include <opaque_fragment>`,
        );
  };
  extra.key = 'ground';
  const m = patch(new T.MeshStandardMaterial({ roughness: 1 }), { extra });
  m.userData.env = 0.55;
  const g = new T.Mesh(new T.PlaneGeometry(260, z0 - z1), m);
  g.rotation.x = -Math.PI / 2;
  g.position.set(0, 0, (z0 + z1) / 2);
  g.receiveShadow = true;
  return g;
};
