import * as THREE from 'three';
// Atmosfer bersama: kabut jarak, kabut rendah di atas air, halo lentera di dalam kabut, dan permukaan basah.
// Dipasang dengan membungkus material yang sudah ada, jadi tokoh dan properti lama ikut tanpa diubah. Semua fungsi murni dari uT.
export const MAKS_LAMPU = 7, MAKS_ATAP = 4, MAKS_KOTAK = 5;
export function seragam() {
  return { uT: { value: 0 }, uTs: { value: 0 }, uSampel: { value: 0 }, uKb: { value: new THREE.Vector4(0, 0.5, -0.55, 0.02) }, uKbW: { value: new THREE.Color('#8fa8d8') }, uKbN: { value: new THREE.Color('#22386a') },
    uLp: { value: Array.from({ length: MAKS_LAMPU }, () => new THREE.Vector4(0, -99, 0, 0)) }, uLpW: { value: new THREE.Color('#ffa040') }, uTepi: { value: new THREE.Vector3(0, 1, 0) }, uBasah: { value: 0 }, uHujan: { value: 0 },
    uKotak: { value: Array.from({ length: MAKS_KOTAK }, () => new THREE.Vector4(0, 0, -1, -1)) }, uKotakR: { value: Array.from({ length: MAKS_KOTAK }, () => new THREE.Vector4(0, 1, 0, 0)) },
    uAtap: { value: Array.from({ length: MAKS_ATAP }, () => new THREE.Vector4(0, 0, -1, -1)) }, uAtapR: { value: Array.from({ length: MAKS_ATAP }, () => new THREE.Vector4(0, 1, 0, 0)) } };
}
export const DERAU = `float aH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float aN(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(aH(i),aH(i+vec2(1,0)),f.x),mix(aH(i+vec2(0,1)),aH(i+vec2(1,1)),f.x),f.y);}`;
// 1 bila titik terlindung atap: atap = persegi panjang berputar + tinggi tritisan
export const ATAP = `uniform vec4 uAtap[${MAKS_ATAP}],uAtapR[${MAKS_ATAP}];
float teduh(vec3 P){float a=0.;for(int i=0;i<${MAKS_ATAP};i++){vec2 d=P.xz-uAtap[i].xy;d=vec2(d.x*uAtapR[i].y-d.y*uAtapR[i].x,d.x*uAtapR[i].x+d.y*uAtapR[i].y);if(abs(d.x)<uAtap[i].z&&abs(d.y)<uAtap[i].w&&P.y<uAtapR[i].z)a=1.;}return a;}
// Versi lantai: batas basah berombak dan lembut, karena angin membawa tetes ke bawah tritisan
float teduhLantai(vec3 P){float a=0.,n=(aN(P.xz*3.1)-.5)*.34+(aN(P.xz*11.)-.5)*.12;for(int i=0;i<${MAKS_ATAP};i++){vec2 d=P.xz-uAtap[i].xy;d=abs(vec2(d.x*uAtapR[i].y-d.y*uAtapR[i].x,d.x*uAtapR[i].x+d.y*uAtapR[i].y))+n+.12;vec2 e=smoothstep(uAtap[i].zw+.12,uAtap[i].zw-.2,d);if(P.y<uAtapR[i].z)a=max(a,e.x*e.y);}return a;}
// Bayangan bangunan untuk lampu tepi yang tidak punya peta bayangan: telusuri arah lampu ke kotak badan dan atap bangunan
uniform vec4 uKotak[${MAKS_KOTAK}],uKotakR[${MAKS_KOTAK}];
float teduhArah(vec3 P,vec3 D){float a=0.;for(int i=0;i<${MAKS_KOTAK};i++){vec4 k=uKotak[i],r=uKotakR[i];if(k.z<=0.)continue;vec2 o=P.xz-k.xy;vec3 p=vec3(o.x*r.y-o.y*r.x,P.y-(r.z+r.w)*.5,o.x*r.x+o.y*r.y),d=vec3(D.x*r.y-D.z*r.x,D.y,D.x*r.x+D.z*r.y),h=vec3(k.z,(r.w-r.z)*.5,k.w);
d=vec3(abs(d.x)<1e-4?1e-4:d.x,d.y,abs(d.z)<1e-4?1e-4:d.z);vec3 m=-p/d,n=h/abs(d),u=m-n,v=m+n;float A=max(max(u.x,u.y),u.z),B=min(min(v.x,v.y),v.z);a=max(a,smoothstep(0.,.18,B-max(A,.04)));}return a;}`;
// Cincin riak tetes hujan: tiap sel punya jadwal sendiri; menghasilkan kemiringan permukaan
export const RIAK = `vec2 riak(vec2 p,float t,float sel){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 q=p/sel+float(k)*vec2(.5,.37);vec2 c=floor(q);float r=aH(c+float(k)*17.),w=t/(.75+.5*r)+r*9.,n=floor(w),a=w-n;vec2 o=vec2(.5)+.36*(vec2(aH(c+n*3.1),aH(c+n*5.7+9.))-.5);vec2 d=(q-c-o)*sel;float L=length(d)+1e-4,R=a*.3*sel,b=(L-R)/(.045*sel);s+=d/L*sin(b*2.2)*exp(-b*b)*(1.-a)*(1.-a);}return s;}`;
export const KABUT = `uniform vec4 uKb; uniform vec3 uKbW,uKbN,uLpW; uniform vec4 uLp[${MAKS_LAMPU}];
vec3 kabut(vec3 c,vec3 P){vec3 r=P-cameraPosition;float L=max(length(r),1e-3);vec3 d=r/L;c=mix(c,uKbN,1.-exp(-uKb.w*uKb.w*L*L));
if(uKb.x>0.){float a=max(cameraPosition.y-uKb.z,0.)/uKb.y,b=max(P.y-uKb.z,0.)/uKb.y,e=b-a,m=abs(e)<1e-3?exp(-a):(exp(-a)-exp(-b))/e;vec2 g=vec2(.16,.05)*uT;vec3 h=cameraPosition+r*min(1.,7./L);
float n=.15+1.1*aN(P.xz*vec2(.22,.5)+g)*aN(P.xz*vec2(.6,1.3)-g*1.7)*2.+.35*aN(h.xz*.7+g*2.);c=mix(c,uKbW,min(.9,1.-exp(-uKb.x*m*L*n)));
for(int i=0;i<${MAKS_LAMPU};i++){vec3 q=uLp[i].xyz-cameraPosition;float t=dot(q,d),k=max(dot(q,q)-t*t,0.)+.055,z=sqrt(k),e=L-t;c+=uLpW*uLp[i].w*uKb.x*.11*((e/(k+e*e)+t/(k+t*t))/k+(atan(e/z)+atan(t/z))/(k*z));}}return c;}`;
const TEPI = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight );
		#if UNROLLED_LOOP_INDEX == NUM_DIR_LIGHTS - 1
		directLight.color*=1.-.92*teduhArah(vWk,uTepi);
		#endif`);
export function pasang(m, U, { basah = false } = {}) {
  if (m.userData.atmosfer || m.isShaderMaterial) return; m.userData.atmosfer = true; const f0 = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = function (s, r) { f0.call(m, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWk;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 wk=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wk=instanceMatrix*wk;
      #endif
      vWk=(modelMatrix*wk).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWk; uniform float uT; ${DERAU} ${KABUT} ${ATAP} uniform vec3 uTepi; ${basah ? `uniform float uBasah,uHujan; ${RIAK}` : ''}`).replace('#include <lights_fragment_begin>', TEPI).replace('#include <fog_fragment>', 'gl_FragColor.rgb=kabut(gl_FragColor.rgb,vWk);');
    // Basah: hanya bidang yang menghadap ke atas dan tidak terlindung atap; warna menggelap, kilap naik, genangan meratakan serat
    if (basah) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `if(uBasah>0.){ vec3 nw=inverseTransformDirection(normal,viewMatrix); float at=smoothstep(.6,.92,nw.y), bs=uBasah*(.35+.65*at)*(1.-.93*teduhLantai(vWk)),lt=smoothstep(1.,.7,vWk.y); float gn=lt*at*bs*smoothstep(.42,.62,aN(vWk.xz*vec2(1.7,2.6))*.7+.3*aN(vWk.xz*6.));
      diffuseColor.rgb*=mix(1.,.5,bs); roughnessFactor=mix(roughnessFactor,mix(.3,.05,gn),bs); vec2 rk=uHujan>0.&&at*lt>0.?riak(vWk.xz,uT,.2)*.5*uHujan*bs*lt:vec2(0.); vec3 dt=normalize(vec3(-rk.x,1.,-rk.y)); normal=normalize(mix(normal,(viewMatrix*vec4(dt,0.)).xyz,max(gn,.35*at*bs*step(.0001,abs(rk.x)+abs(rk.y))))); }
      #include <lights_physical_fragment>`); };
  m.customProgramCacheKey = () => k + '|atm' + (basah ? 'b' : ''); m.needsUpdate = true;
}
export function pasangSemua(root, U, basah = () => false) { root.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) pasang(m, U, { basah: basah(o) }); }); }
