// Perender: bayangan satu lampu utama, lampu titik, bayangan kontak dari kedalaman, fokus lensa, bloom, warna akhir, iris, subtitle.
import * as THREE from 'three';
import { fibreTexture } from './craft.js';
export const MAXP = 8;
const DEPTH = /* glsl */ `precision highp float; precision highp int; in vec2 vUv; in float vShow; layout(location=0) out vec4 o; uniform sampler2D uMap; uniform int uPass; uniform float uAlpha;
void main(){ if(vShow<.5) discard; float al=1.;
#ifndef TILES
  al=texture(uMap,vUv).a*uAlpha;
#endif
  if(uPass==1){ if(al<.5) discard; } else { al=clamp((al-.5)/max(fwidth(al),1e-3)+.5,0.,1.); if(al<.02) discard; } o=vec4(1.,1.,1.,al); }`;
const v3 = (c) => new THREE.Color(c); // sRGB hex ke linear
const VERT = /* glsl */ `
in vec3 position; in vec2 uv; 
#ifdef TILES
in vec4 aHinge; in float aDelay; in float aRnd; uniform float uGrow; uniform float uGrowW; uniform vec4 uWorldRect;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec2 vUv; out vec2 vP; out vec3 vW, vT, vB, vN; out float vShow; out vec2 vQ; out float vQ2;
void main(){ vQ=uv; vQ2=0.; vec3 p=position; vec3 T=vec3(1,0,0),B=vec3(0,1,0),N=vec3(0,0,1); vUv=uv; vShow=1.;
#ifdef TILES
  float k=clamp((uGrow-aDelay)/uGrowW,0.,1.); vShow=step(1e-4,k);
  float e=1.-pow(1.-k,2.2); float ang=(1.-e)*3.05*(1.) - sin(k*3.14159)*0.12*(1.-k);
  vec2 d=normalize(aHinge.zw); float s=dot(p.xy-aHinge.xy,d); vec2 perp=p.xy-aHinge.xy-d*s;
  float c=cos(ang), sn=sin(ang); float curl=sin(k*3.14159)*0.22*s*s*0.3;
  p=vec3(aHinge.xy+perp+d*s*c, s*sn+curl+0.004+aRnd*0.006); vec3 dn=vec3(d*c,sn); N=normalize(vec3(-d*sn,c)); T=normalize(vec3(1,0,0)-N*N.x); B=cross(N,T);
  vQ2=aRnd; vUv=(position.xy-uWorldRect.xy)/uWorldRect.zw;
#endif
  vP=position.xy; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; mat3 m=mat3(modelMatrix); vT=m*T; vB=m*B; vN=cross(vT,vB);
#ifdef CERMIN
  if(determinant(m)<0.) vN=-vN; // benda yang dicerminkan (scale.x negatif) tetap disinari dari depan
#endif
  gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = /* glsl */ `precision highp float; precision highp int;
in vec2 vUv; in vec2 vP; in vec3 vW, vT, vB, vN; in float vShow; in vec2 vQ; in float vQ2; layout(location=0) out vec4 o;
uniform sampler2D uMap, uRelief, uFibre, uShadow, uBack; uniform float uAlpha,uSeed,uFibS,uFibN,uFibV,uReliefK,uGlow,uFlat,uHasBack; uniform vec3 uTint, uBackC; uniform mat4 uSM; uniform vec2 uSMs;
uniform vec3 uFill,uRim; uniform float uEven,uExpK; uniform vec3 uKeyD,uKeyC,uLeak,uSky,uGnd,uHaze,cameraPosition; uniform vec3 uHazeP; uniform vec4 uPP[${MAXP}]; uniform vec3 uPC[${MAXP}];
#ifdef GOBO
uniform sampler2D uGobo; uniform vec4 uGoX,uGoY; uniform vec3 uGoP;
#endif
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shadow(vec3 P){ vec3 c=(uSM*vec4(P,1.)).xyz*.5+.5; if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.) return 1.;
  float a=ign(gl_FragCoord.xy)*6.2831, R=uSMs.y, bl=0., bn=0.; float bias=.035/R;
  for(int i=0;i<6;i++){ float r=sqrt((float(i)+.5)/6.)*.55/uSMs.x, t=a+float(i)*2.4; float z=texture(uShadow,c.xy+vec2(cos(t),sin(t))*r*.5).r; if(z<c.z-bias){bl+=z;bn+=1.;} }
  if(bn<.5) return 1.; float gap=(c.z-bl/bn)*R; float pen=clamp(gap*.24,.03,.9)/uSMs.x*.5, s=0.;
  for(int i=0;i<16;i++){ float r=sqrt((float(i)+.5)/16.)*pen, t=a+float(i)*2.39996; s+=step(c.z-bias-r*.15,texture(uShadow,c.xy+vec2(cos(t),sin(t))*r).r); } return s/16.; }
void main(){ if(vShow<.5) discard; vec4 A=texture(uMap,vUv); float al=A.a*uAlpha;
#ifdef TILES
  al=1.;
#endif
  al=clamp((al-.5)/max(fwidth(al),1e-3)+.5,0.,1.); if(al<.02) discard;
  bool front=gl_FrontFacing; vec3 alb=A.rgb*uTint; if(!front){ if(uHasBack>.5) alb=texture(uBack,vUv).rgb; else alb=mix(uBackC,alb,.12); }
  vec4 rl=texture(uRelief,vUv); vec2 fu=vP*uFibS+uSeed*vec2(.37,.71); 
#ifdef TILES
  float ed=min(min(vQ.x,1.-vQ.x),min(vQ.y,1.-vQ.y)); float ew=.016+.016*texture(uFibre,vP*.21).z; alb=mix(alb*.42,alb,smoothstep(ew*.4,ew,ed+fwidth(ed)*.3)); alb*=1.+.1*(fract(vQ2*7.13)-.5);
#endif
  vec3 f=texture(uFibre,fu).xyz, f2=texture(uFibre,fu*.31+.5).xyz;
  vec2 n2=(rl.xy*2.-1.)*uReliefK*(front?1.:.2)+((f.xy+f2.xy)-1.)*uFibN; vec3 T=normalize(vT),B=normalize(vB),N0=normalize(vN); if(!front) N0=-N0;
  vec3 N=normalize(T*n2.x+B*n2.y+N0*sqrt(max(.05,1.-dot(n2,n2))));
  alb*=1.+((f.z-.5)*1.1+(f2.z-.5)*.9)*uFibV;
  float nl=dot(N,uKeyD), sh=shadow(vW+N0*.045); float key=clamp((nl+.25)/1.25,0.,1.); key*=key*.5+.5; key*=mix(1.,smoothstep(-.12,.12,dot(N0,uKeyD)),.85);
#ifdef GOBO
  float gk=1.; { vec2 gu=vec2(dot(vW,uGoX.xyz)+uGoX.w,dot(vW,uGoY.xyz)+uGoY.w); float gm=texture(uGobo,gu).r; if(uGoP.z<.5&&(any(lessThan(gu,vec2(0.)))||any(greaterThan(gu,vec2(1.))))) gm=0.; gk=1.-(1.-gm)*uGoP.x*(1.-uEven*uGoP.y)*(1.-uFlat); sh*=gk; }
#endif
  vec3 L=uKeyC*mix(uLeak,vec3(1.),sh)*key + mix(uGnd,uSky,N.y*.5+.5) + uFill*pow(clamp(dot(N,normalize(cameraPosition-vW))*.9+.1,0.,1.),1.5);
#ifdef GOBO
  L*=.55+.45*gk; // benda yang membayangi juga menutup sebagian langit
#endif
  for(int i=0;i<${MAXP};i++){ vec3 d=uPP[i].xyz-vW; float D=length(d), R=uPP[i].w; if(D<R){ float at=1.-D/R; at*=at; vec3 q=d/D; L+=uPC[i]*at/(.35+D*.6)*clamp((dot(N,q)+.55)/1.55,0.,1.); } }
  // tokoh: warna kulit dan baju dijaga tetap dikenali saat cahaya berubah, plus cahaya tepi dari belakang atas
  if(uEven>0.){ float l=dot(L,vec3(.3,.59,.11)); vec3 h=mix(L/max(l,1e-3),vec3(1.),.3); L=mix(L,h*(.62*pow(max(l,1e-3)/.62,.34)*uExpK),uEven); vec3 V=normalize(cameraPosition-vW); L+=uRim*pow(clamp(dot(N,normalize(vec3(.35,.85,-.25)))*1.25,0.,1.),3.)*(front?1.:0.); }
  vec3 C=alb*L; float g=rl.z*uGlow; C=mix(C,A.rgb*A.rgb*3.2,clamp(g,0.,1.)*.92);
  float dist=length(vW-cameraPosition); float hz=(1.-exp(-max(0.,dist-uHazeP.x)*uHazeP.y))*uHazeP.z; C=mix(C,uHaze,hz*(1.-uFlat)); 
  o=vec4(C,al); }`;
const FSV = `in vec3 position; out vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);} `;
const COMP = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uC,uD; uniform vec2 uRes,uNF,uLd; uniform vec3 uAoT; uniform vec4 uAo; uniform vec4 uF; 
float lz(vec2 u){ float d=texture(uD,u).r*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-d*(uNF.y-uNF.x)); }
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){ vec3 c=texture(uC,q).rgb; float z=lz(q); float ar=uRes.y/uRes.x; float j=ign(gl_FragCoord.xy); float occ=0.;
 if(z<uNF.y*.9){ float R=uAo.x/z; 
  for(int i=0;i<9;i++){ float k=(float(i)+.3+j)/9.; vec2 u=q+uLd*vec2(ar,1.)*R*k; float dz=z-lz(u); occ+=smoothstep(.006,.05,dz)*(1.-smoothstep(uAo.z*.5,uAo.z,dz))*(1.-k)*uAo.y/3.2; }
  float a=0.; for(int i=0;i<10;i++){ float t=j*6.2831+float(i)*2.4, r=R*1.5*sqrt((float(i)+.5)/10.); float dz=z-lz(q+vec2(cos(t)*ar,sin(t))*r); a+=smoothstep(.02,.16,dz)*(1.-smoothstep(uAo.z,uAo.z*2.,dz)); } occ+=a/10.*uAo.w; }
 c*=mix(vec3(1.),uAoT,clamp(occ,0.,1.));
 float zf=uF.x; float coc=uF.y*(z-zf)/z; coc=sign(coc)*max(0.,abs(coc)-uF.w); coc=clamp(coc,-uF.z,uF.z); o=vec4(c,coc/40.+.5); }`;
const BLUR = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uC; uniform vec2 uRes; float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){ vec4 c=texture(uC,q); float cc=(c.a-.5)*40.; vec3 s=c.rgb; float w=1., mx=abs(cc); float a=ign(gl_FragCoord.xy)*6.2831; float near=0.;
 float Rm=max(abs(cc),4.); for(int i=0;i<30;i++){ float r=sqrt((float(i)+.5)/30.)*max(Rm,uRes.y/720.*14.), t=a+float(i)*2.39996; vec2 u=q+vec2(cos(t),sin(t))*r/uRes; vec4 x=texture(uC,u); float xc=(x.a-.5)*40.; float k=smoothstep(r-1.5,r+1.5,abs(xc)); if(xc>cc+.5) k=min(k,smoothstep(r-1.5,r+1.5,abs(cc))); s+=x.rgb*k; w+=k; if(xc<0.) near+=k; }
 o=vec4(s/w, max(abs(cc)/20.,near/30.*1.2)); }`;
const SOFT = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uC; uniform vec2 uPx; void main(){ vec4 c=texture(uC,q)*4.; for(int i=0;i<4;i++){ vec2 a=vec2(i<2?1.:-1.,(i%2)==0?1.:-1.); c+=texture(uC,q+a*uPx*1.0)*1.; c+=texture(uC,q+vec2(i<2?a.x:0.,i<2?0.:a.y)*uPx*1.6)*1.5; } o=c/14.; }`;
const BRT = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uC; uniform vec2 uDir; uniform float uTh; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/22.); vec3 c=texture(uC,q+uDir*float(i)).rgb; if(uTh>0.) c=max(vec3(0.),c-uTh); s+=c*k; w+=k; } o=vec4(s/w,1.); }`;
const FIN = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uC,uB,uG,uO,uFibre; uniform vec2 uRes; uniform float uBloom,uExp,uCon,uSat,uVig,uGrain,uFr; uniform vec3 uHi,uLo; uniform vec4 uIris; uniform vec4 uIrisR; uniform vec3 uIc0,uIc1,uIc2; uniform float uFade;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float wav(float a,float s){ return sin(a*3.+s)*.055+sin(a*5.-s*1.7)*.035+sin(a*2.+s*2.3)*.045; }
void main(){ vec4 c=texture(uC,q); vec4 b=texture(uB,q); float k=smoothstep(.02,.14,b.a); vec3 x=mix(c.rgb,b.rgb,k); x+=texture(uG,q).rgb*uBloom; x*=uExp;
 x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=clamp(x,0.,1.); x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
 float l=dot(x,vec3(.299,.587,.114)); x=mix(vec3(l),x,uSat); x=mix(x,x*x*(3.-2.*x),uCon); l=dot(x,vec3(.299,.587,.114)); x*=mix(uLo,uHi,smoothstep(.05,.75,l));
 vec2 p=(q-.5)*vec2(uRes.x/uRes.y,1.); x*=1.-uVig*smoothstep(.35,1.05,length(p*vec2(.82,1.)));
 if(uIris.z>.5){ vec2 d=(q-uIris.xy)*vec2(uRes.x/uRes.y,1.)*vec2(uIris.z>1.5?.82:1.,1.); float r=length(d), a=atan(d.y,d.x); float s=uIris.w; float W=uIris.z>1.5?1.:0.; float e=1.5/uRes.y;
  float f=texture(uFibre,q*vec2(3.2,1.8)).z*.12-.06; float r0=uIrisR.x*(1.+W*wav(a,s)), r1=uIrisR.y*(1.+W*wav(a,s+1.9)), r2=uIrisR.z*(1.+W*wav(a,s+4.1));
  float sh=1.-.45*W*smoothstep(r0-.05,r0,r); x*=mix(1.,sh,step(r,r0)); x=mix(x,uIc0+f,smoothstep(r0-e,r0+e,r)); x=mix(x,uIc1+f,smoothstep(max(r0,r1)-e,max(r0,r1)+e,r)); float rr=max(max(r0,r1),r2); x=mix(x,uIc2+f*.5,smoothstep(rr-e,rr+e,r)); }
 x+=(h(q*uRes+uFr*17.)-.5)*uGrain; vec4 t=texture(uO,vec2(q.x,q.y)); x=mix(x,t.rgb/max(t.a,1e-3),t.a); x*=1.-uFade; o=vec4(clamp(x,0.,1.),1.); }`;

// Kabur gerak kamera: tiap piksel dicari letaknya di kamera sebelumnya lewat kedalaman, lalu diusap sepanjang jarak itu. Hanya dipakai saat render({ motion }).
const USAP = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uC,uD; uniform mat4 uInv,uDulu; uniform vec2 uRes; uniform vec2 uK; float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){ vec4 c=texture(uC,q); vec4 w=uInv*vec4(vec3(q,texture(uD,q).r)*2.-1.,1.); vec4 p=uDulu*vec4(w.xyz/w.w,1.); vec2 v=(q-(p.xy/max(p.w,1e-3)*.5+.5))*uK.x; float L=length(v*uRes); if(p.w<=0.||L<.75){ o=c; return; } v*=min(1.,uK.y/L);
 float j=ign(gl_FragCoord.xy)-.5; vec3 s=vec3(0.); for(int i=0;i<8;i++) s+=texture(uC,q+v*((float(i)+.5+j)/8.-.5)).rgb; o=vec4(s/8.,c.a); }`;
const LEBUR = `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uA,uB; uniform float uK; void main(){ o=vec4(mix(texture(uA,q).rgb,texture(uB,q).rgb,uK),1.); }`;
export const LOOK = {
  // bawaan siang; gaya menimpa sebagian
  key: ['#ffe2b8', 1.9],
  dir: [-0.55, 0.75, 0.6],
  leak: '#8a5a48',
  sky: ['#d9dcd8', 0.95],
  ground: ['#c79a63', 0.55],
  fill: ['#fff0d8', 0.55],
  rim: ['#fff0c8', 0.5],
  haze: '#e9d9b4',
  hazeP: [16, 0.02, 0.6],
  fibN: 1.05,
  fibV: 0.62,
  fibS: 1.05,
  relief: 1.1,
  ao: [0.26, 0.62, 0.7, 0.35],
  aoTint: '#4a2413',
  bloom: 0.35,
  bloomTh: 0.95,
  exp: 0.8,
  con: 0.22,
  sat: 0.94,
  vig: 0.32,
  grain: 0.022,
  hi: [1.03, 1.0, 0.95],
  lo: [1.0, 0.95, 0.95],
};
/** Matriks kamera di waktu lain, untuk motion.dulu. view = { pos, at, fov, roll } yang sama dengan kembalian camera(t). */
export function jejakKamera(cam, { pos, at, fov, roll = 0 }) {
  const c = cam.clone();
  if (fov) c.fov = fov;
  c.up.set(Math.sin(roll), Math.cos(roll), 0);
  c.position.set(...pos);
  c.lookAt(...at);
  c.updateProjectionMatrix();
  c.updateMatrixWorld(true);
  return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
}
export class Studio {
  constructor({ canvas, width = 1280, height = 720, samples = 4, shadow = 2048 }) {
    this.W = width;
    this.H = height;
    const r = (this.r = new THREE.WebGLRenderer({
      canvas,
      context: canvas.getContext('webgl2', { antialias: false, alpha: false }),
      antialias: false,
    }));
    r.setPixelRatio(1);
    r.setSize(width, height, false);
    r.autoClear = true;
    r.toneMapping = THREE.NoToneMapping;
    const hf = THREE.HalfFloatType,
      rt = (w, h, t = hf, o = {}) =>
        new THREE.WebGLRenderTarget(w, h, {
          type: t,
          depthBuffer: false,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          ...o,
        });
    this.main = rt(width, height, hf, {
      depthBuffer: true,
      samples,
      depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType),
    });
    this.sm = rt(shadow, shadow, THREE.UnsignedByteType, {
      depthBuffer: true,
      depthTexture: new THREE.DepthTexture(shadow, shadow, THREE.UnsignedIntType),
    });
    this.comp = rt(width, height);
    this.blur = rt(width >> 1, height >> 1);
    this.blur2 = rt(width >> 1, height >> 1);
    this.g1 = rt(width >> 2, height >> 2);
    this.g2 = rt(width >> 2, height >> 2);
    this.out = rt(width, height, THREE.UnsignedByteType);
    this.fibre = fibreTexture();
    const px = (d) => {
      const t = new THREE.DataTexture(new Uint8Array(d), 1, 1);
      t.needsUpdate = true;
      return t;
    };
    this.empty = px([0, 0, 0, 0]);
    this.flat = px([128, 128, 0, 255]);
    this.white = px([255, 255, 255, 255]);
    this.sun = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 60);
    const u = (this.u = {
      uPass: { value: 0 },
      uFibre: { value: this.fibre },
      uShadow: { value: this.sm.depthTexture },
      uSM: { value: new THREE.Matrix4() },
      uSMs: { value: new THREE.Vector2(20, 60) },
      uKeyD: { value: new THREE.Vector3() },
      uKeyC: { value: new THREE.Color() },
      uLeak: { value: new THREE.Color() },
      uFill: { value: new THREE.Color() },
      uRim: { value: new THREE.Color() },
      uExpK: { value: 1 },
      uSky: { value: new THREE.Color() },
      uGnd: { value: new THREE.Color() },
      uHaze: { value: new THREE.Color() },
      uHazeP: { value: new THREE.Vector3() },
      uFibS: { value: 1 },
      uFibN: { value: 1 },
      uFibV: { value: 1 },
      uReliefK: { value: 1 },
      uPP: { value: Array.from({ length: MAXP }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uPC: { value: Array.from({ length: MAXP }, () => new THREE.Color(0, 0, 0)) },
      uGobo: { value: this.white },
      uGoX: { value: new THREE.Vector4() },
      uGoY: { value: new THREE.Vector4() },
      uGoP: { value: new THREE.Vector3() },
    });
    const raw = (f, un) =>
      new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: FSV,
        fragmentShader: f,
        uniforms: un,
        depthTest: false,
        depthWrite: false,
      });
    const V = (x) => ({ value: x }),
      res = new THREE.Vector2(width, height);
    this.mC = raw(COMP, {
      uC: V(this.main.texture),
      uD: V(this.main.depthTexture),
      uRes: V(res),
      uNF: V(new THREE.Vector2()),
      uLd: V(new THREE.Vector2(-0.6, 0.8)),
      uAoT: V(new THREE.Color()),
      uAo: V(new THREE.Vector4()),
      uF: V(new THREE.Vector4()),
    });
    this.mB = raw(BLUR, { uC: V(this.comp.texture), uRes: V(res) });
    this.mS = raw(SOFT, { uC: V(this.blur.texture), uPx: V(new THREE.Vector2(2 / width, 2 / height)) });
    this.mG = raw(BRT, { uC: V(null), uDir: V(new THREE.Vector2()), uTh: V(0) });
    this.mF = raw(FIN, {
      uC: V(this.comp.texture),
      uB: V(this.blur2.texture),
      uG: V(this.g1.texture),
      uO: V(this.empty),
      uFibre: V(this.fibre),
      uRes: V(res),
      uBloom: V(0),
      uExp: V(1),
      uCon: V(0),
      uSat: V(1),
      uVig: V(0),
      uGrain: V(0),
      uFr: V(0),
      uHi: V(new THREE.Vector3(1, 1, 1)),
      uLo: V(new THREE.Vector3(1, 1, 1)),
      uIris: V(new THREE.Vector4()),
      uIrisR: V(new THREE.Vector4()),
      uIc0: V(new THREE.Vector3(0.5, 0.4, 0.52)),
      uIc1: V(new THREE.Vector3(0.27, 0.2, 0.3)),
      uIc2: V(new THREE.Vector3(0.1, 0.07, 0.13)),
      uFade: V(0),
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.q = new THREE.Mesh(g, this.mC);
    this.q.frustumCulled = false;
    this.qs = new THREE.Scene();
    this.qs.add(this.q);
    this.qc = new THREE.Camera();
    this.buf = new Uint8Array(width * height * 4);
    this.setLook({});
  }
  setLook(l) {
    this.look = { ...LOOK, ...l };
  }
  material(o = {}) {
    const V = (x) => ({ value: x });
    const m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
      alphaToCoverage: true,
      depthWrite: false,
      defines: { ...(o.tiles ? { TILES: 1 } : {}), ...(o.cermin ? { CERMIN: 1 } : {}) },
      uniforms: {
        ...this.u,
        uMap: V(o.map ?? this.white),
        uRelief: V(o.relief ?? this.flat),
        uBack: V(o.back ?? this.white),
        uHasBack: V(o.back ? 1 : 0),
        uBackC: V(v3(o.backC ?? '#d9c39a')),
        uAlpha: V(1),
        uSeed: V(o.seed ?? 0),
        uGlow: V(o.glow ?? 1),
        uTint: V(v3(o.tint ?? '#ffffff')),
        uFlat: V(o.flat ?? 0),
        uEven: V(o.even ?? 0),
        uGrow: V(99),
        uGrowW: V(0.5),
        uWorldRect: V(new THREE.Vector4(...(o.rect ?? [0, 0, 1, 1]))),
      },
    });
    // Bahan kedalaman murah: dipakai peta bayangan dan prapass, supaya cahaya mahal hanya dihitung untuk piksel yang benar-benar terlihat.
    m.userData.depth = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: DEPTH,
      side: THREE.DoubleSide,
      alphaToCoverage: true,
      defines: m.defines,
      uniforms: m.uniforms,
    });
    return m;
  }
  _pass(m, t) {
    this.q.material = m;
    this.r.setRenderTarget(t);
    this.r.render(this.qs, this.qc);
  }
  /** f: { scene, camera, focus, aperture, maxBlur, sharp, sun:{at,size}, lamps:[{p,c,i,r}], look, iris, overlay, fade, frame,
   *  gobo?: hasil gobo() di cahaya.js (bayangan daun atau kisi di cahaya utama), motion?: { dulu: jejakKamera(cam, camera(t - 1 / 30)), kuat: 0.5, maks: 16 } (kabur gerak kamera, maks dalam piksel di tinggi 720) }
   *  gobo dan motion bawaannya mati. Shader gobo adalah varian terpisah, jadi film tanpa gobo memakai program yang sama seperti dulu. */
  render(f) {
    const { r, u } = this,
      K = { ...this.look, ...(f.look ?? {}) },
      C = (h, i = 1) => v3(h).multiplyScalar(i);
    const cam = f.camera,
      s = f.sun ?? { at: [0, 0, 0], size: 12 };
    this.K = K;
    this.teks = f.overlay ?? null;
    if (this.intip) return this; // transisi kadang hanya perlu tahu suasana sisi seberang
    const d = new THREE.Vector3(...K.dir).normalize();
    u.uKeyD.value.copy(d);
    u.uKeyC.value.copy(C(...K.key));
    u.uLeak.value.copy(C(K.leak));
    u.uSky.value.copy(C(...K.sky));
    u.uFill.value.copy(C(...K.fill));
    u.uRim.value.copy(C(...K.rim));
    u.uExpK.value = 1.0 / K.exp;
    u.uGnd.value.copy(C(...K.ground));
    u.uHaze.value.copy(C(K.haze));
    u.uHazeP.value.set(...K.hazeP);
    u.uFibS.value = K.fibS;
    u.uFibN.value = K.fibN;
    u.uFibV.value = K.fibV;
    u.uReliefK.value = K.relief;
    for (let i = 0; i < MAXP; i++) {
      const l = f.lamps?.[i];
      u.uPP.value[i].set(...(l ? l.p : [0, 0, 0]), l ? l.r : 0);
      u.uPC.value[i].copy(l ? C(l.c, l.i) : C('#000000'));
    }
    const S = this.sun,
      z = s.size;
    S.left = S.bottom = -z;
    S.right = S.top = z;
    S.far = z * 5;
    S.position.set(...s.at).addScaledVector(d, z * 2.5);
    S.lookAt(...s.at);
    S.updateProjectionMatrix();
    S.updateMatrixWorld();
    u.uSM.value.multiplyMatrices(S.projectionMatrix, S.matrixWorldInverse);
    u.uSMs.value.set(z, z * 5 - 0.1);
    f.scene.updateMatrixWorld();
    r.setClearColor(v3(K.haze), 1);
    const ms = [];
    f.scene.traverseVisible((o) => {
      if (o.isMesh && o.material.userData.depth) ms.push(o);
    });
    if (f.gobo) this._gobo(f.gobo, d);
    for (const o of ms) {
      const m = o.material;
      if (!!m.defines.GOBO !== !!f.gobo) {
        if (f.gobo) m.defines.GOBO = 1;
        else delete m.defines.GOBO;
        m.needsUpdate = true;
      }
    }
    const use = (d) =>
      ms.forEach((o) => {
        if (d) {
          o.userData.main = o.material;
          o.material = o.material.userData.depth;
        } else o.material = o.userData.main;
      });
    use(true);
    u.uPass.value = 1;
    S.layers.set(0);
    r.setRenderTarget(this.sm);
    r.render(f.scene, S);
    u.uPass.value = 0;
    cam.layers.enable(1);
    cam.updateMatrixWorld();
    r.setRenderTarget(this.main);
    r.render(f.scene, cam);
    use(false);
    r.autoClear = false;
    r.clearColor();
    r.render(f.scene, cam);
    r.autoClear = true;
    const c = this.mC.uniforms;
    c.uNF.value.set(cam.near, cam.far);
    c.uAoT.value.copy(C(K.aoTint));
    c.uAo.value.set(K.ao[0] / (2 * Math.tan((cam.fov * Math.PI) / 360)), K.ao[1], K.ao[2], K.ao[3]);
    const ld = d.clone().transformDirection(cam.matrixWorldInverse);
    c.uLd.value.set(ld.x, ld.y).normalize();
    const px = this.H / 720;
    c.uF.value.set(f.focus ?? 10, (f.aperture ?? 22) * px, (f.maxBlur ?? 14) * px, (f.sharp ?? 0.6) * px);
    this._pass(this.mC, this.comp);
    const isi = f.motion ? this._usap(f.motion, cam) : this.comp;
    this.mB.uniforms.uC.value = this.mF.uniforms.uC.value = isi.texture;
    this._pass(this.mB, this.blur);
    this._pass(this.mS, this.blur2);
    const g = this.mG.uniforms;
    g.uC.value = this.blur2.texture;
    g.uTh.value = K.bloomTh;
    g.uDir.value.set(2.2 / (this.W / 2), 0);
    this._pass(this.mG, this.g2);
    g.uC.value = this.g2.texture;
    g.uTh.value = 0;
    g.uDir.value.set(0, 1.4 / (this.H / 4));
    this._pass(this.mG, this.g1);
    const m = this.mF.uniforms;
    m.uBloom.value = K.bloom;
    m.uExp.value = K.exp;
    m.uCon.value = K.con;
    m.uSat.value = K.sat;
    m.uVig.value = K.vig;
    m.uGrain.value = K.grain;
    m.uFr.value = (f.frame ?? 0) % 997;
    m.uHi.value.set(...K.hi);
    m.uLo.value.set(...K.lo);
    m.uO.value = (this.tanpaTeks ? null : f.overlay) ?? this.empty;
    m.uFade.value = f.fade ?? 0;
    const I = f.iris;
    m.uIris.value.set(...(I ? I.at : [0.5, 0.5]), I ? (I.wavy ? 2 : 1) : 0, I?.seed ?? 0);
    m.uIrisR.value.set(...(I ? I.r : [9, 9, 9]), 0);
    this._pass(this.mF, f.toScreen ? null : this.out);
    return this;
  }
  /** Bayangan gobo dipaku ke dunia (bukan ke kamera): titik `pusat` jatuh di tengah pola, dilihat searah cahaya utama. */
  _gobo({ tex, skala = 4, kuat = 0.8, wajah = 0.6, pusat = [0, 0, 0], putar = 0, geser = [0, 0], ulang = true }, d) {
    const u = this.u,
      x = new THREE.Vector3(0, 1, 0).cross(d);
    if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
    x.normalize();
    const y = d.clone().cross(x),
      c = Math.cos(putar),
      s = Math.sin(putar),
      X = x.clone().multiplyScalar(c).addScaledVector(y, s).divideScalar(skala),
      Y = y.multiplyScalar(c).addScaledVector(x, -s).divideScalar(skala),
      P = new THREE.Vector3(...pusat);
    u.uGobo.value = tex;
    u.uGoX.value.set(X.x, X.y, X.z, 0.5 - X.dot(P) + geser[0]);
    u.uGoY.value.set(Y.x, Y.y, Y.z, 0.5 - Y.dot(P) + geser[1]);
    u.uGoP.value.set(kuat, wajah, ulang ? 1 : 0);
  }
  _usap({ dulu, kuat = 0.5, maks = 16 }, cam) {
    if (!dulu?.isMatrix4) throw new Error('motion.dulu harus hasil jejakKamera(cam, camera(t - 1 / fps))');
    const V = (x) => ({ value: x });
    if (!this.mU) {
      this.comp2 = this.comp.clone();
      this.mU = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: FSV,
        fragmentShader: USAP,
        uniforms: {
          uC: V(this.comp.texture),
          uD: V(this.main.depthTexture),
          uInv: V(new THREE.Matrix4()),
          uDulu: V(null),
          uRes: V(new THREE.Vector2(this.W, this.H)),
          uK: V(new THREE.Vector2()),
        },
        depthTest: false,
        depthWrite: false,
      });
    }
    const u = this.mU.uniforms;
    u.uInv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    u.uDulu.value = dulu;
    u.uK.value.set(kuat, (maks * this.H) / 720);
    this._pass(this.mU, this.comp2);
    return this.comp2;
  }
  /** Seperti lebur, tapi pencampurnya bahan sendiri (lihat pindah.js) yang punya uniform uA dan uB. a atau b boleh null kalau sisi itu tertutup penuh. */
  padu(a, b, bahan) {
    this.lama ??= this.out.clone();
    this.campur ??= this.out.clone();
    if (a) {
      a();
      [this.out, this.lama] = [this.lama, this.out];
    }
    if (b) b();
    const u = bahan.uniforms;
    u.uA.value = this.lama.texture;
    u.uB.value = this.out.texture;
    this._pass(bahan, this.campur);
    [this.out, this.campur] = [this.campur, this.out];
    return this;
  }
  /** Rata-rata beberapa gambar jadi satu frame: kabur gerak yang juga mengenai tokoh. Biayanya kali jumlah gambar, jadi hanya untuk benturan. Hindari dipakai di dalam lebur atau padu. */
  kumpul(gambar) {
    gambar.forEach((g, i) => (i ? this.lebur(() => {}, g, 1 / (i + 1)) : g()));
    return this;
  }
  /** Dissolve: a() lalu b() masing-masing memanggil render() untuk gambarnya sendiri, lalu keduanya dicampur. k = 0 gambar a, 1 gambar b. Subtitle yang sama di keduanya tetap utuh. */
  lebur(a, b, k) {
    this.lama ??= this.out.clone();
    this.campur ??= this.out.clone();
    if (!this.mL) {
      this.mL = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: FSV,
        fragmentShader: LEBUR,
        uniforms: { uA: { value: null }, uB: { value: null }, uK: { value: 0 } },
        depthTest: false,
        depthWrite: false,
      });
    }
    a();
    [this.out, this.lama] = [this.lama, this.out];
    b();
    const u = this.mL.uniforms;
    u.uA.value = this.lama.texture;
    u.uB.value = this.out.texture;
    u.uK.value = k;
    this._pass(this.mL, this.campur);
    [this.out, this.campur] = [this.campur, this.out];
    return this;
  }
  /** RGBA baris atas dulu. */
  read() {
    const { W, H, buf } = this,
      o = Buffer.allocUnsafe(W * H * 4);
    this.r.readRenderTargetPixels(this.out, 0, 0, W, H, buf);
    for (let y = 0; y < H; y++) o.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    return o;
  }
}
