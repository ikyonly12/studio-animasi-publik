import * as THREE from 'three';
import { rng, V } from '../core/util.js';
import { DERAU, KABUT, MAKS_LAMPU } from './atmosfer.js';
// Cuaca badai: langit bergulung, kilat, dan cipratan. Semuanya fungsi murni dari waktu.
// Awan memakai undakan tipis yang dilembutkan, seperti lapisan awan mega mendung.
export const LANGIT_BADAI = `uniform vec3 uLz,uLh,uLg,uKilatD,uBulanD;uniform float uKilat,uAwan,uBulan,uLT;
float gumpal(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*aN(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
vec3 langitWarna(vec3 d,float rinci){float y=max(d.y,0.);vec3 c=mix(uLh,uLz,pow(smoothstep(0.,.5,y),.7));vec2 p=d.xz/max(length(d.xz),.05)*(4.2+4.6*d.y);float k,t=0.;
if(rinci>0.){vec2 w=vec2(gumpal(p*.7+uLT*.02),gumpal(p*.7+5.2-uLT*.015));t=gumpal(p*.85+w*1.7+uLT*vec2(.03,-.05));float u=t*7.;t=mix(t,(floor(u)+smoothstep(.55,1.,fract(u)))/7.,.7);k=smoothstep(.34,.72,t);}else k=.5;
float tb=k*uAwan;c=mix(c*1.25,mix(uLz*.55,uLg,smoothstep(.75,.25,t+.12*y)*.55),tb);float g=max(dot(d,uKilatD),0.);c+=vec3(.62,.74,1.)*uKilat*(.06+.5*pow(g,5.)+1.6*pow(g,40.))*(rinci>0.?.35+1.1*smoothstep(.75,.3,t):.8);
float b=max(dot(d,uBulanD),0.);c+=vec3(.8,.88,1.)*uBulan*(1.-.85*tb)*(smoothstep(.99935,.9996,b)*2.6+.35*pow(b,350.)+.12*pow(b,30.));return c;}`;
export const seragamLangit = (L) => ({ uLz: { value: new THREE.Color(L.zenith) }, uLh: { value: new THREE.Color(L.horizon) }, uLg: { value: new THREE.Color(L.glow) }, uKilatD: { value: V(...(L.kilatArah ?? [0.3, 0.35, -1])).normalize() }, uBulanD: { value: V(...(L.bulan?.arah ?? [0.3, 0.4, -1])).normalize() }, uBulan: { value: L.bulan?.kuat ?? 0 }, uKilat: { value: 0 }, uAwan: { value: L.awan ?? 1 }, uLT: { value: 0 } });
export function langitBadai(U, SL, { bintang = 0 } = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...SL, st: { value: bintang }, env: { value: 0 } }, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;}', fragmentShader: `varying vec3 vD;uniform float st,env,uT;${DERAU}${KABUT}${LANGIT_BADAI}
    void main(){vec3 d=normalize(vD);vec3 c=langitWarna(d,1.);if(st>0.){vec3 p=d*150.;vec3 i=floor(p);float r=aH(i.xy+i.z*7.3);float aw=smoothstep(.3,.5,gumpal(d.xz/max(length(d.xz),.05)*(4.2+4.6*d.y)*.85));c+=st*step(.9945,r)*smoothstep(.42,.1,length(fract(p)-.5))*(1.-aw*uAwan)*smoothstep(.02,.2,d.y);}
    if(env<=0.){float a=atan(d.x,abs(d.z)+.001),tr=aN(vec2(a*7.+uLT*.05,d.y*2.))*.6+.4*aN(vec2(a*19.-uLT*.08,d.y*3.+4.));c=mix(c,mix(uKbN,uKbW,.35)*(.8+.3*uKilat),exp(-max(d.y,0.)*(5.+7.*tr))*.72);}gl_FragColor=vec4(c,1.);}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 32), m); o.name = 'langit'; o.frustumCulled = false; return o;
}
// Kilat: [[waktu, kuat], ...]. Tiap sambaran berkedip dua-tiga kali lalu padam
export const kilat = (daftar) => (t) => { let k = 0; for (const [w, a = 1] of daftar) { const u = t - w; if (u < 0 || u > 1.3) continue; k += a * (Math.exp(-u * 26) + 0.85 * Math.exp(-(((u - 0.12) / 0.03) ** 2)) + 0.55 * Math.exp(-(((u - 0.27) / 0.05) ** 2)) + 0.16 * Math.exp(-u * 4)); } return Math.min(1.5, k); };
export function petir(arah, seed, jauh = 80) { // jalur bercabang di langit jauh
  const R = rng(seed), d = V(...arah).normalize(), akar = d.clone().multiplyScalar(jauh / Math.hypot(d.x, d.z)), sisi = V(-d.z, 0, d.x).normalize(), g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#cfe0ff' }); mat.color.multiplyScalar(4);
  const cabang = (x, y, ujung, r, dalam) => { const P = []; let px = x, py = y; while (py > ujung) { P.push(V(akar.x, 0, akar.z).addScaledVector(sisi, px).setY(py)); if (dalam < 2 && R() < 0.2) cabang(px, py, py - 5 - R() * 9, r * 0.5, dalam + 1); py -= 1 + R() * 2.4; px += (R() - 0.5) * 3.2 + (dalam ? (R() - 0.3) * 1.6 : 0); } if (P.length > 2) { const c = new THREE.CurvePath(); for (let i = 1; i < P.length; i++) c.add(new THREE.LineCurve3(P[i - 1], P[i])); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, P.length * 3, r, 4), mat)); } };
  cabang(0, 34, -1, 0.2, 0); g.name = 'petir'; g.visible = false; return g; }
// Cipratan: tetes balistik. Tiap celah waktu punya tetesnya sendiri, dihitung ulang dari t; tidak ada yang disimpan antar-frame.
// sumber(tk, R) -> { kuat 0..1, p: Vector3, v: Vector3 } atau null
export function cipratan({ U, L, seed, n = 3600, laju = 90, per = 28, umur = 1.4, sumber }) {
  const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4), b = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); const A = new THREE.InstancedBufferAttribute(a, 4), B = new THREE.InstancedBufferAttribute(b, 4); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', A); g.setAttribute('aV', B); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, uniforms: { ...U, uKilat: { value: 0 }, uWA: { value: new THREE.Color(L.domeHigh).multiplyScalar(L.cipratTerang ?? 0.8) } }, vertexShader: `attribute vec4 aP,aV;uniform float uTs,uKilat;uniform vec3 uWA,uLpW;uniform vec4 uLp[${MAKS_LAMPU}];varying vec2 vQ;varying vec4 vC;
    void main(){float u=uTs-aP.w;float h=fract(aV.w*91.7),besar=step(.86,h);vec3 v=aV.xyz+vec3(0.,-8.6,0.)*u;vec3 p=aP.xyz+aV.xyz*u+vec3(0.,-4.3,0.)*u*u;float r=mix(.006+.013*fract(aV.w*37.),.05+.11*fract(aV.w*53.),besar)*(1.+besar*u*2.2);
    vec3 vd=cameraPosition-p;float D=length(vd);vec3 k=normalize(v),s=normalize(cross(k,vd)),uu=normalize(cross(vd,s));float pj=mix(1.+length(v)*.42,1.,besar);vec3 q=p+s*position.x*r+(besar>0.?uu:k)*position.y*r*pj;
    vec3 c=uWA+vec3(.7,.82,1.)*uKilat*1.4;for(int i=0;i<${MAKS_LAMPU};i++){vec3 d=uLp[i].xyz-p;c+=uLpW*min(uLp[i].w*.6/(dot(d,d)+.2),3.);}
    float al=mix(.75,.11,besar)*step(0.,u)*smoothstep(${umur.toFixed(2)},${(umur * 0.55).toFixed(2)},u)*smoothstep(.35,.9,D);vC=vec4(c*al,al);vQ=position.xy;gl_Position=al<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`, fragmentShader: 'varying vec2 vQ;varying vec4 vC;void main(){float a=smoothstep(1.,.2,length(vQ));gl_FragColor=vC*a;}' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.name = 'cipratan'; o.renderOrder = 5;
  return { mesh: o, set(t) { let k = 0; const akhir = Math.floor(t * laju); for (let s = Math.ceil((t - umur) * laju); s <= akhir && k < n; s++) { const tk = s / laju, R = rng(seed * 7919 + s * 31), S = sumber(tk); if (!S) continue; for (const E of S) { const jml = Math.round(per * E.kuat * (0.6 + 0.8 * R())); for (let i = 0; i < jml && k < n; i++, k++) { const p = E.p(R), v = E.v(R); a.set([p.x, p.y, p.z, tk + R() / laju], k * 4); b.set([v.x, v.y, v.z, R()], k * 4); } } } g.instanceCount = k; A.needsUpdate = B.needsUpdate = true; return k; } };
}
