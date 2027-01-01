/* Finishing for the best quality: soft contact shadows where things meet, then a gentle film grade. */
import * as T from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = `uniform sampler2D tD;uniform vec2 px;uniform mat4 iP;varying vec2 u;
 vec3 pos(vec2 q){float d=texture2D(tD,q).x;vec4 p=iP*vec4(vec3(q,d)*2.-1.,1.);return p.xyz/p.w;}`;
interface Shared {
  tD: T.IUniform<T.Texture>;
  px: T.IUniform<T.Vector2>;
  iP: T.IUniform<T.Matrix4>;
}
type Uniforms = Record<string, T.IUniform>;

export class ScenePass extends Pass {
  private rt: T.WebGLRenderTarget;
  private a: T.WebGLRenderTarget;
  private b: T.WebGLRenderTarget;
  private S: Shared;
  private ao: FullScreenQuad;
  private blur: FullScreenQuad;
  private mix: FullScreenQuad;
  private aoU: Uniforms;
  private blurU: Uniforms;
  private mixU: Uniforms;

  constructor(
    private scene: T.Scene,
    private cam: T.PerspectiveCamera,
  ) {
    super();
    const h = { type: T.HalfFloatType };
    this.rt = new T.WebGLRenderTarget(4, 4, { ...h, samples: 4 });
    this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    this.a = new T.WebGLRenderTarget(4, 4);
    this.b = new T.WebGLRenderTarget(4, 4);
    const S: Shared = {
      tD: { value: this.rt.depthTexture },
      px: { value: new T.Vector2() },
      iP: { value: new T.Matrix4() },
    };
    this.S = S;
    this.aoU = { ...S, P: { value: 1 } };
    this.blurU = { ...S, tA: { value: null }, dir: { value: new T.Vector2() } };
    this.mixU = { ...S, tC: { value: this.rt.texture }, tA: { value: null } };
    this.ao = new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms: this.aoU,
        vertexShader: V,
        fragmentShader:
          DEPTH +
          `uniform float P;
      void main(){float d=texture2D(tD,u).x;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=pos(u);
       vec3 l=pos(u-vec2(px.x,0.)),r=pos(u+vec2(px.x,0.)),t=pos(u+vec2(0.,px.y)),b=pos(u-vec2(0.,px.y));vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;vec3 n=normalize(cross(dx,dy));
       float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.,w=0.;float R=.55,s=R*P/max(-p.z,.2);s=min(s,.18);
       for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float q=a+float(i)*2.399;vec2 uv2=u+vec2(cos(q),sin(q))*vec2(px.x/px.y,1.)*s*sqrt(f)*f*1.0;vec3 v=pos(uv2)-p;float L=length(v);float k=max(dot(v/max(L,1e-4),n)-.12,0.)*smoothstep(R*1.6,0.,L);o+=k;w+=1.;}
       gl_FragColor=vec4(vec3(clamp(1.-o/w*2.6,0.,1.)),1.);}`,
      }),
    );
    this.blur = new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms: this.blurU,
        vertexShader: V,
        fragmentShader:
          DEPTH +
          `uniform sampler2D tA;uniform vec2 dir;
      void main(){float z=pos(u).z,s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=u+dir*px*float(i);float k=exp(-float(i*i)*.12)*max(0.,1.-abs(pos(q).z-z)*4./max(1.,-z*.25));s+=texture2D(tA,q).x*k;w+=k;}gl_FragColor=vec4(vec3(w>0.?s/w:1.),1.);}`,
      }),
    );
    this.mix = new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms: this.mixU,
        vertexShader: V,
        fragmentShader:
          DEPTH +
          `uniform sampler2D tC,tA;
      void main(){vec4 c=texture2D(tC,u);float a=texture2D(tA,u).x,z=-pos(u).z,l=dot(c.rgb,vec3(.299,.587,.114));a=mix(a,1.,smoothstep(.55,1.6,l)*.7);a=mix(a,1.,smoothstep(35.,75.,z));c.rgb*=a;
       c.rgb=mix(vec3(l*a),c.rgb,1.12);gl_FragColor=vec4(clamp(c.rgb,0.,40.),1.);}`,
      }),
    );
  }
  setSize(w: number, h: number) {
    this.rt.setSize(w, h);
    const a = Math.max(2, w >> 1);
    const b = Math.max(2, h >> 1);
    this.a.setSize(a, b);
    this.b.setSize(a, b);
    this.S.px.value.set(1 / a, 1 / b);
  }
  render(r: T.WebGLRenderer, write: T.WebGLRenderTarget) {
    r.setRenderTarget(this.rt);
    r.clear();
    r.render(this.scene, this.cam);
    this.S.iP.value.copy(this.cam.projectionMatrixInverse);
    this.aoU.P.value = this.cam.projectionMatrix.elements[5] * 0.5;
    const go = (q: FullScreenQuad, t: T.WebGLRenderTarget | null) => {
      r.setRenderTarget(t);
      q.render(r);
    };
    go(this.ao, this.a);
    const B = this.blurU;
    B.tA.value = this.a.texture;
    B.dir.value.set(1, 0);
    go(this.blur, this.b);
    B.tA.value = this.b.texture;
    B.dir.value.set(0, 1);
    go(this.blur, this.a);
    this.mixU.tA.value = this.a.texture;
    go(this.mix, this.renderToScreen ? null : write);
  }
}
