// Pustaka bahan dunia. Tekstur dihitung padat (3D) dalam ukuran fisik benda, jadi serat dan butir tidak meregang mengikuti UV.
// Semua geometri lewat Kit (world/kit.js) yang menitipkan: aP = letak lokal dalam meter dengan sumbu y searah serat, aB = acak tetap per potong, color = warna dasar.
import * as THREE from 'three'; import { GLSL_DERAU, uDerau } from './derau.js';
const DERAU = GLSL_DERAU + `
float fb(vec3 p){return .53*vn(p)+.29*vn(p*2.07+7.1)+.18*vn(p*4.3+3.7);}
float gPx,gH,gR,gM; // gPx = lebar satu piksel dalam meter; detail yang lebih halus dari piksel dipudarkan supaya tidak berkedip saat kamera bergerak
float ada(float f){return 1.-smoothstep(.22,.7,gPx*f);}`;
// Tiap bahan mengubah col (warna), gH (tinggi relief, meter), gR (kekasaran), gM (logam). q = letak lokal, b = acak per potong, aus = tepi yang sering tersentuh.
const RUMUS = {
  kayu: `float rg=length(q.xz+vec2(.13+b*.22,.05+b*.1))+.018*vn(q*vec3(7.,1.3,7.)+b*31.); float ci=fract(rg*34.); float gr=smoothstep(0.,.45,ci)*smoothstep(1.,.62,ci); float hl=vn(vec3(q.x*170.,q.y*6.5,q.z*170.)+b*50.); float mt=smoothstep(.77,.9,vn(q*vec3(9.,2.4,9.)+b*70.));
    col*=.74+.24*(b-.5)+.2*mix(.5,gr,ada(34.))+.22*mix(.5,hl,ada(120.))+.12*fb(q*3.+b*9.); col=mix(col,col*vec3(.45,.36,.32),mt*.7); col=mix(col,col*1.25+.05,aus*.75); gH=.0011*gr*ada(34.)+.0007*hl*ada(120.)-.0014*mt; gR=.44+.24*hl-.12*aus;`,
  kayucat: `float hl=vn(vec3(q.x*120.,q.y*5.,q.z*120.)+b*50.); float kp=smoothstep(.62,.72,fb(q*vec3(13.,5.,13.)+b*20.)+aus*.42); col*=.86+.14*(b-.5)+.1*mix(.5,hl,ada(90.))+.16*fb(q*2.5+b*7.); col=mix(col,vec3(.36,.22,.13)*(.8+.5*hl),kp*.85); gH=.0004*hl*ada(90.)-.0009*kp; gR=mix(.5,.85,kp);`,
  plester: `float a1=fb(q*2.2+b*5.),a2=fb(q*11.+b*3.),a3=vn(q*90.); float nd=smoothstep(.55,.0,q.y+.28*(a1-.5))*(.45+.55*a2); float rt=abs(fb(q*3.1+b*11.)-.5); float rk=0.;
    col*=.8+.2*a1+.13*a2+.07*mix(.5,a3,ada(90.)); col=mix(col,col*vec3(.6,.6,.5),nd*.62); col*=1.-.45*rk; gH=.0035*a2+.0008*a3*ada(90.)-.002*rk; gR=.93;`,
  genteng: `float a1=fb(q*7.+b*40.),a3=vn(q*110.+b*9.); col*=.7+.5*b*.8+.24*a1; col=mix(col,vec3(.24,.29,.16),smoothstep(.62,.85,a1+.25*(b-.5))*.5); col=mix(col,col*1.22,aus*.5); gH=.0012*a1+.0004*a3*ada(110.); gR=.52+.3*a1;`,
  batu: `float a1=fb(q*4.+b*30.),a2=fb(q*17.+b*8.),a3=vn(q*150.); col*=.66+.34*b+.28*a1+.14*mix(.5,a3,ada(150.)); col=mix(col,vec3(.27,.33,.17),smoothstep(.6,.86,a1)*.42); col=mix(col,col*1.18+.02,aus*.6); gH=.006*a2+.0009*a3*ada(150.); gR=.86+.1*a2-.12*aus;`,
  bambu: `float ru=fract(q.y*3.4+b); float bk=smoothstep(.045,.0,abs(ru-.5)); float hl=vn(vec3(q.x*210.,q.y*5.,q.z*210.)+b*20.); col*=.78+.22*(b-.5)+.2*mix(.5,hl,ada(150.))+.14*fb(q*5.+b*9.); col=mix(col,col*vec3(.52,.42,.34),bk*.75); gH=.0035*bk+.0004*hl*ada(150.); gR=.42+.25*hl;`,
  kain: `float tn=sin(q.x*900.)*sin(q.y*900.); float a1=fb(q*6.+b*9.); col*=.86+.18*a1+.09*tn*ada(420.); gH=.0004*tn*ada(420.)+.0022*a1; gR=.95;`,
  logam: `float a1=fb(q*8.+b*9.),gs=vn(vec3(q.x*40.,q.y*420.,q.z*40.)); col*=.78+.34*a1; float kr=smoothstep(.6,.8,a1)*(1.-aus); col=mix(col,vec3(.23,.17,.12),kr*.55); gH=.0002*gs*ada(300.)+.0006*a1; gR=.3+.3*a1+.35*kr; gM=.85*(1.-kr*.8);`,
  keramik: `float a1=fb(q*9.+b*9.); col*=.88+.18*a1; col=mix(col,col*.72,smoothstep(.72,.85,vn(q*120.))*.35*ada(120.)); gH=.0004*sin(q.y*420.)*ada(80.)+.001*a1; gR=.24+.14*a1;`,
  tanah: `float a1=fb(q*.9),a2=fb(q*5.3),a3=vn(q*70.); col*=.7+.34*a1+.2*a2+.12*mix(.5,a3,ada(70.)); gH=.012*a2+.002*a3*ada(70.); gR=.95;`,
  rumput: `float a1=fb(q*.7),a2=fb(q*6.),a3=vn(vec3(q.x*60.,q.y*20.,q.z*60.)); col*=.6+.5*a1+.24*a2+.16*mix(.5,a3,ada(60.)); gH=.01*a2+.004*a3*ada(60.); gR=.96;`,
  polos: `col*=.95+.08*fb(q*8.); gH=.0005*fb(q*20.); gR=.62;`,
  kertas: `float se=vn(vec3(q.x*130.+fb(q*14.)*9.,q.y*24.,q.z*130.)),aw=fb(q*8.+b*4.); col*=.85+.18*aw+.09*mix(.5,se,ada(100.)); gH=.0005*se*ada(100.)+.002*aw; gR=.85;` };
export const JENIS = Object.keys(RUMUS);
// Keadaan bersama yang dipakai semua bahan dunia; diisi panggung tiap pose.
export const dunia = { uDerau, uNyala: { value: 0 }, uSurya: { value: new THREE.Vector3(0, 1, 0) }, uTembus: { value: 0.2 }, uT: { value: 0 }, uAngin: { value: new THREE.Vector3(1, 0, 0.2) }, uBasah: { value: 0 } };
const AWAL = 'attribute vec3 aP; attribute float aB; varying vec3 vMp; varying float vMb; varying vec3 vMw;', gudang = new Map();
export function materi(jenis, o = {}) {
  if (!RUMUS[jenis]) throw new Error(`bahan "${jenis}" tidak dikenal. Yang ada: ${JENIS.join(', ')}`);
  const kunci = jenis + JSON.stringify(o); if (gudang.has(kunci)) return gudang.get(kunci);
  const tipis = jenis === 'kain' || jenis === 'kertas', m = new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, side: tipis || o.dua ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: jenis === 'logam' ? 1.6 : jenis === 'keramik' ? 1.2 : 0.6 });
  const uPijar = (m.userData.uPijar = { value: o.pijar ? o.pijar / (1 + 0.35 * o.pijar) : 0 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, dunia, { uPijar });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${AWAL}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp=aP; vMb=aB; vMw=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMp; varying float vMb; varying vec3 vMw; uniform float uNyala,uPijar,uTembus,uBasah; uniform vec3 uSurya;\n${DERAU}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q=vMp+vMb*3.7*vec3(1.,0.,1.),col=diffuseColor.rgb; float b=vMb; gPx=length(fwidth(vMw))*.7; gM=0.; vec3 dn=fwidth(normalize(vNormal)); float aus=smoothstep(14.,60.,length(dn)/(length(fwidth(vMw))+1e-5))*(.35+.65*vn(vMp*23.+b*5.))*ada(30.); ${RUMUS[jenis]}
        ${['batu', 'tanah', 'kayu', 'genteng', 'plester'].includes(jenis) ? 'float bs=uBasah*smoothstep(.2,.9,normalize(vNormal).y*.5+.5)*(.55+.45*vn(vMw*2.3)); col*=1.-.42*bs; gR=mix(gR,' + (jenis === 'tanah' ? '.5' : '.26') + '+.24*vn(vMw*5.),bs*.8);' : ''} diffuseColor.rgb=col; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.06,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
      .replace('#include <normal_fragment_maps>', `{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 R1=cross(sy,normal), R2=cross(normal,sx); float det=dot(sx,R1)*faceDirection; vec3 g=sign(det)*(dFdx(gH)*R1+dFdy(gH)*R2); normal=normalize(abs(det)*normal-g); }`)
      .replace('#include <emissivemap_fragment>', tipis ? `{ vec3 ws=normalize((viewMatrix*vec4(uSurya,0.)).xyz); float lw=max(0.,dot(-normalize(normal),ws)); totalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*uTembus*lw; totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(1.,.6,.3),vec3(1.,.8,.5),vMb)*uPijar*uNyala*(.4+.5*vn(vMp*3.+vMb*7.))*(.35+.95*pow(abs(dot(normalize(normal),normalize(vViewPosition))),1.5)); }` : `totalEmissiveRadiance+=diffuseColor.rgb*uPijar*uNyala;`); };
  m.customProgramCacheKey = () => 'materi|' + jenis; m.userData.jenis = jenis; gudang.set(kunci, m); return m;
}
export const kosongkanMateri = () => { for (const m of gudang.values()) m.dispose(); gudang.clear(); };
// Daun: kartu berlipat di InstancedMesh. Goyang menurut satu arah angin; aB lama = kelenturan. Bayangannya ikut bergerak.
const GOYANG = `vec3 oM=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float fs=dot(oM.xz,normalize(uAngin.xz+1e-4))*1.35-uT*2.6; float kc=length(uAngin.xz); vec3 gy=uAngin*(.035+.05*(.5+.5*sin(fs))+.022*sin(fs*2.7+oM.y*9.)); vec4 mvW=vec4(transformed,1.);`;
export function daun(o = {}) { const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.62, envMapIntensity: 0.5 }), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), lentur = o.lentur ?? 1;
  const tambal = (s) => { Object.assign(s.uniforms, dunia); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform vec3 uAngin; varying float vL; varying vec3 vO;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${GOYANG} vL=position.y; vO=oM; transformed+=(inverse(mat3(instanceMatrix))*gy)*${lentur.toFixed(2)}*${o.batang ? 'position.y*position.y' : '1.'};`); };
  m.onBeforeCompile = (s) => { tambal(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL; varying vec3 vO; uniform vec3 uSurya; uniform float uTembus;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.78+.4*vL;').replace('#include <emissivemap_fragment>', `{ vec3 ws=normalize((viewMatrix*vec4(uSurya,0.)).xyz); float lw=max(0.,dot(-normalize(normal),ws)); totalEmissiveRadiance+=diffuseColor.rgb*vec3(.95,1.,.45)*lw*uTembus*1.5; }`); };
  d.onBeforeCompile = tambal; m.customProgramCacheKey = () => 'daun' + lentur + !!o.batang; d.customProgramCacheKey = () => 'daunD' + lentur + !!o.batang; m.userData.bayang = d; return m; }
// Air: riak dari beberapa arah, pantulan langit menurut sudut pandang, pita kilau di arah matahari.
export function air(warna = '#2f6f78') { const m = new THREE.MeshStandardMaterial({ color: warna, roughness: 0.09, metalness: 0, envMapIntensity: 1.5, transparent: true, opacity: 0.93 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, dunia); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMw=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMw; uniform float uT; uniform vec3 uAngin;\n${DERAU}\nfloat riak(vec2 p){vec2 w=normalize(uAngin.xz+1e-4); return .5*vn(vec3(p*3.1-w*uT*.5,uT*.35))+.3*vn(vec3(p.yx*7.3+w*uT*.7,uT*.6))+.2*vn(vec3(p*17.-w*uT*1.1,uT*.9));}`)
      .replace('#include <normal_fragment_maps>', `{ vec2 p=vMw.xz; float e=.03,jr=1.-smoothstep(.01,.12,length(fwidth(p))); float a=riak(p),bx=riak(p+vec2(e,0.)),bz=riak(p+vec2(0.,e)); vec3 nw=normalize(vec3((a-bx)/e*.05*jr,1.,(a-bz)/e*.05*jr)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float k=pow(1.-max(0.,dot(normalize(vViewPosition),normalize(vNormal))),3.); diffuseColor.rgb*=.75+.5*fb(vec3(vMw.xz*.7,uT*.05)); diffuseColor.a=mix(.86,.98,k); }`); };
  m.customProgramCacheKey = () => 'air'; return m; }
