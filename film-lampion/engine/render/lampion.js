// Bahan gaya lampion: kertas yang disinari dari dalam, atau tanah liat berglasir. Muka dilukis tinta langsung di permukaan kepala.
import * as THREE from 'three'; import { GLSL_DERAU, uDerau } from './derau.js';
export const NOISE = GLSL_DERAU + `varying vec3 vP; varying vec2 vK;
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
uniform float uDasar,uNyala,uJari,uRusuk,uCincin,uTembus; uniform vec3 uApi,uPanas,uSurya; uniform vec3 uWarnaB; uniform vec4 uPita;
float gH,gR,gInk,gTipis;`;
// Koordinat muka: x = sudut keliling kepala x jari-jari acuan, y = tinggi. Karena mengikuti keliling, muka tetap benar dari samping.
export const MUKA = `uniform vec4 uMata; uniform vec2 uTatap; uniform vec4 uAlis; uniform vec4 uMulut; uniform vec4 uLetak; uniform vec3 uIris; uniform float uPipi,uKeriput; uniform vec3 uAlisW;
float el(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);}
void muka(inout vec3 col){ if(vP.z<0.) return; float px=.0016; vec2 f=vec2(atan(vP.x,vP.z/.92)*uLetak.x,vP.y-uLetak.y);
  vec3 tinta=vec3(.022,.012,.045);
  for(int s=0;s<2;s++){ float k=s==0?-1.:1.; float buka=s==0?uMata.x:uMata.y; vec2 e=vec2((f.x-k*uLetak.z)*k,f.y); // e.x positif = ke luar
    vec2 R=vec2(.066,.082)*uLetak.w; float o=clamp(buka,0.,1.35); float atas=R.y*(o*1.0)*sqrt(max(0.,1.-pow(abs(e.x)/(R.x*1.08),2.3))), bawah=-R.y*(.35+.55*min(o,1.))*min(1.,o*3.)*sqrt(max(0.,1.-pow(abs(e.x)/(R.x*1.02),2.2)));
    float dalam=smoothstep(-px,px,atas-e.y)*smoothstep(-px,px,e.y-bawah)*step(abs(e.x),R.x*1.03)*smoothstep(.02,.1,o);
    col=mix(col,vec3(1.,.88,.66)*mix(1.,.62,smoothstep(.35,1.,e.y/R.y)),dalam*.95); gTipis=max(gTipis,dalam);
    vec2 g=vec2((f.x-k*uLetak.z)-uTatap.x*R.x*.42,f.y-uTatap.y*R.y*.4); vec2 ri=vec2(.0455,.0575)*uLetak.w*uMata.z; float di=length(g/ri);
    float iris=smoothstep(1.03,.97,di)*dalam; vec3 ci=mix(tinta,uIris*mix(.45,1.75,smoothstep(.7,-.9,g.y/ri.y)),smoothstep(.5,.58,di)*smoothstep(1.02,.86,di));
    float kb=smoothstep(.25,.85,o), ky=min(.42*ri.y,atas-uTatap.y*R.y*.4-ri.y*.3); float kil=smoothstep(1.06,.94,length((g-vec2(-.35*ri.x,ky))/(ri*mix(.12,.27,kb))))+.7*smoothstep(1.1,.9,length((g-vec2(.34,-.36)*ri)/(ri*.12)));
    col=mix(col,ci,iris); col=mix(col,vec3(1.),clamp(kil,0.,1.)*iris); gInk=max(gInk,iris*(1.-.85*clamp(kil,0.,1.)));
    // kelopak: satu sapuan yang menebal ke luar
    float yl=o>.06?atas:-R.y*.18+R.y*.5*pow(abs(e.x)/R.x,2.)*(-uMata.w)+R.y*.0; float tl=mix(.0045,.0125,smoothstep(-R.x,R.x*1.1,e.x))*uLetak.w; float lk=smoothstep(tl,tl-.003,abs(e.y-yl))*step(abs(e.x),R.x*1.06);
    vec2 bt=e-vec2(R.x*1.03,R.y*.12*min(o,1.)); float bulu=smoothstep(.0075,.0045,abs(bt.y-bt.x*.75)*1.1+max(0.,bt.x)*.16)*step(-.012,bt.x)*step(bt.x,.03*uLetak.w); lk=max(lk,bulu);
    col=mix(col,tinta,lk); gInk=max(gInk,lk);
    // alis: sapuan kering
    float ax=e.x-.004, ty=R.y*1.42+(s==0?uAlis.x:uAlis.y)+ax*(s==0?uAlis.z:uAlis.w)-ax*ax*5.; float ta=.0125*uLetak.w*smoothstep(-.07,-.02,ax)*smoothstep(.085,.03,ax); float al=smoothstep(ta,ta-.004,abs(e.y-ty))*step(.001,ta); col=mix(col,uAlisW,al*.94); gInk=max(gInk,al*.9);
    // pipi
    float pp=exp(-dot(vec2(e.x-.045,(e.y+.115)*1.35),vec2(e.x-.045,(e.y+.115)*1.35))/.0022)*uPipi; col=mix(col,vec3(.93,.23,.16),pp*.62);
    if(uKeriput>0.){ for(int q=0;q<2;q++){ float yk=-R.y*(1.18+.26*float(q)); float kr=smoothstep(.004,.0015,abs(e.y-yk-e.x*e.x*6.))*smoothstep(.05,.03,abs(e.x)); col*=1.-.4*kr*uKeriput; } } }
  // mulut: garis bila tertutup, rongga bila terbuka
  vec2 m=vec2(f.x-uTatap.x*.004,f.y-uMulut.w); float u=m.x/max(uMulut.x,.004); if(abs(u)<1.12){ float c=uMulut.z*u*u, a=sqrt(max(0.,1.-u*u)), at=c+uMulut.y*.32*a, bw=c-uMulut.y*a; float r=smoothstep(-px,px,at-m.y)*smoothstep(-px,px,m.y-bw)*step(abs(u),1.);
    vec3 cm=mix(vec3(.16,.012,.03),vec3(.78,.17,.17),smoothstep(.0,.35,(-(m.y-bw)+uMulut.y*.5)/max(uMulut.y,.01))*step(.012,uMulut.y)); float t=.0052*smoothstep(1.12,.75,abs(u)); float ln=max(smoothstep(t,t-.002,abs(m.y-at)),smoothstep(t,t-.002,abs(m.y-bw)))*step(.0005,t); col=mix(col,cm,r); col=mix(col,tinta,ln); gInk=max(gInk,max(r*.72,ln)); } }`;
export const NYALA = () => ({ value: 1 });
export function bahan(warna, o = {}) {
  const tanah = o.tanah, m = new THREE.MeshPhysicalMaterial({ color: warna, roughness: o.kasar ?? (tanah ? 0.5 : 0.82), metalness: 0, side: o.sisi ?? THREE.DoubleSide, envMapIntensity: tanah ? 0.75 : 0.45, clearcoat: tanah ? o.glasir ?? 0.55 : 0, clearcoatRoughness: 0.28 });
  const U = { uDerau, uDasar: { value: 0.15 }, uNyala: o.nyala ?? { value: 0 }, uJari: { value: o.jari ?? 0.4 }, uRusuk: { value: o.rusuk ?? 0 }, uCincin: { value: o.cincin ?? 0 }, uTembus: { value: o.tembus ?? 0 }, uApi: { value: new THREE.Vector3(...(o.api ?? [0, 0.2, 0])) }, uPanas: { value: new THREE.Color(o.panas ?? '#ffdcae') }, uSurya: { value: new THREE.Vector3(...(o.surya ?? [0, 1, 0])).normalize() }, uWarnaB: { value: new THREE.Color(o.pita?.warna ?? '#fff') }, uPita: { value: new THREE.Vector4(...(o.pita?.di ?? [2, 2, 2, 2])) }, ...(o.muka ?? {}) };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec2 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vK=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + (o.muka ? MUKA.replace('vec3(1.,.88,.66)', 'vec3(1.,.93,.8)') : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
      gInk=0.; gTipis=0.; { vec3 col=diffuseColor.rgb; vec3 q=vP;
        float pt=smoothstep(uPita.x-.004,uPita.x,vK.y)*smoothstep(uPita.y+.004,uPita.y,vK.y)+smoothstep(uPita.z-.004,uPita.z,vK.y)*smoothstep(uPita.w+.004,uPita.w,vK.y); col=mix(col,uWarnaB,clamp(pt,0.,1.));
        ${o.motif ? `{ float bx=min(vK.x,1.-vK.x)*1.35, by=vK.y; vec3 kc=uWarnaB; float ada=smoothstep(.52,.56,by); float lis=smoothstep(.034,.030,bx)*ada; col=mix(col,col*.72,lis); col=mix(col,kc,smoothstep(.004,.002,abs(bx-.034))*ada*.8); float ky=(fract(by*7.)-.5)*.072; float d=length(vec2(bx,ky)); col=mix(col,vec3(.09,.05,.04),smoothstep(.0185,.0165,d)*ada); col=mix(col,kc,smoothstep(.0145,.0125,d)*ada); float mo=length(vec2(fract(vK.x*22.+.5*floor(by*14.))-.5,(fract(by*14.)-.5)*.62)); col=mix(col,mix(col,kc,.55),smoothstep(.17,.13,mo)*(1.-ada)*step(.06,by)); }` : ''}
        float serat=vn(vec3(q.x*150.+fbm(q*14.)*9.,q.y*26.,q.z*150.)); float awan=fbm(q*11.+3.);
        ${tanah ? 'float jari=vn(q*vec3(24.,60.,24.)); gH=.004*fbm(q*13.)+.0009*sin(q.y*330.+awan*7.)*smoothstep(.3,.6,awan)+.0006*jari; float bintik=smoothstep(.8,.86,vn(q*150.)); col*=.8+.36*awan; col=mix(col,col*.45,bintik*.5); gR=.45+.25*awan;' : 'gH=.0006*serat+.0032*awan+.0008*vn(q*60.); col*=.86+.2*awan+.07*serat; gR=roughness;' + (o.helai ? 'float hs=vn(vec3(vK.x*17.+q.x*7.,vK.y*1.6,q.y*2.)); gH=.0007*hs; col*=.72+.56*hs; col+=.05*smoothstep(.55,1.,vK.y);' : '')}
        ${o.muka ? 'muka(col);' : ''} gR=mix(gR,.6,gInk); diffuseColor.rgb=col; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.05,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 R1=cross(sy,normal), R2=cross(normal,sx); float det=dot(sx,R1)*faceDirection; vec3 gr=sign(det)*(dFdx(gH)*R1+dFdy(gH)*R2); normal=normalize(abs(det)*normal-gr); }`)
      .replace('#include <emissivemap_fragment>', tanah ? '' : `{ // cahaya menembus kertas: terang dekat nyala, pekat di tepi, rangka bambu membayang
        float ndv=abs(dot(normalize(normal),normalize(vViewPosition))); float dd=length((vP-uApi)/uJari); float f=uNyala*(.88*exp(-dd*dd*1.15)+uDasar); float tebal=.72+.42*fbm(vP*11.+3.)+.16*vn(vec3(vP.x*150.,vP.y*26.,vP.z*150.));
        float ra=uRusuk>0.?abs(fract(vK.x*uRusuk)-.5)*2.:0.; float rb=uCincin>0.?abs(fract(vK.y*uCincin)-.5)*2.:0.; float bayang=max(smoothstep(.93,.985,ra),smoothstep(.80,.95,rb));
        vec3 k=diffuseColor.rgb; k=mix(k*k*1.25,k,.45)*mix(vec3(1.,.64,.38),uPanas,clamp(f*1.1,0.,1.)); k+=uPanas*.16*smoothstep(2.2,5.,f);
        totalEmissiveRadiance+=k*f*tebal*(.3+.7*pow(ndv,.7))*(1.-.62*bayang)*(1.-gInk*.96)*(1.+.35*gTipis);
        vec3 ws=normalize((viewMatrix*vec4(uSurya,0.)).xyz); totalEmissiveRadiance+=diffuseColor.rgb*uTembus*max(0.,dot(-normalize(normal),ws))*(1.-gInk)*(1.-.4*bayang); }`); };
  m.customProgramCacheKey = () => ['lampion', !!tanah, !!o.muka, !!o.motif, !!o.helai].join('|'); m.userData.U = U; return m; }
