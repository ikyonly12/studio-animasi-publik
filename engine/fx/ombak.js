import * as THREE from 'three';
import { DERAU, KABUT } from './atmosfer.js';
// Laut lepas. Bentuk ombak ditulis sekali sebagai data lalu dihitung dua kali dengan rumus yang sama: GLSL untuk gambar, JS untuk perahu, kamera, dan cipratan.
// Ombak = jumlah gelombang Gerstner (puncak meruncing) + satu ombak raja yang datang pada waktu yang ditentukan cerita.
// Perahu diam di x = z = 0; airnya yang mengalir ke -z sebesar laju perahu, jadi lampu dan bayangan tidak perlu ikut berpindah.
export const MAKS_OMBAK = 6, G = 9.81;
// a: arah (rad, 0 = datang dari haluan), A: tinggi (m), L: panjang (m), Q: keruncingan
export const BADAI = [{ A: 0.92, L: 23, a: 0.12, Q: 0.8 }, { A: 0.5, L: 13.5, a: -0.42, Q: 0.85, f: 1.7 }, { A: 0.27, L: 7.6, a: 0.7, Q: 0.85, f: 4.1 }, { A: 0.14, L: 4.3, a: -0.95, Q: 0.8, f: 0.6 }, { A: 0.065, L: 2.3, a: 0.4, Q: 0.7, f: 2.9 }];
export const REDA = [{ A: 0.2, L: 19, a: 0.15, Q: 0.4 }, { A: 0.085, L: 8.5, a: -0.5, Q: 0.5, f: 1.7 }, { A: 0.04, L: 4.1, a: 0.8, Q: 0.5, f: 4.1 }, { A: 0.018, L: 2.2, a: -0.9, Q: 0.5, f: 0.6 }];
const KOSONG = { H: 0, tiba: 0, laju: 7, lebar: 4 };
export function laut({ ombak = BADAI, raja, laju = 1.3 } = {}) {
  const W = ombak.map((o) => { const k = (2 * Math.PI) / o.L; return { k, w: Math.sqrt(G * k), A: o.A, dx: Math.sin(o.a), dz: Math.cos(o.a), q: o.Q * o.A, f: o.f ?? 0 }; }), R = { ...KOSONG, ...raja };
  // Pergeseran titik air yang semula di (x, z); menulis ke keluaran o
  const geser = (x, z, t, o) => { const zw = z + laju * t; let X = 0, Y = 0, Z = 0; for (const g of W) { const h = g.k * (g.dx * x + g.dz * zw) + g.w * t + g.f, c = Math.cos(h) * g.q; X += g.dx * c; Z += g.dz * c; Y += g.A * Math.sin(h); }
    if (R.H) { const s = (z + R.laju * (t - R.tiba) + 0.012 * x * x + 0.35 * Math.sin(x * 0.5)) / R.lebar, u = s < 0 ? s / 0.7 : s / 1.25, e = Math.exp(-u * u), l = 0.72 + 0.28 * Math.exp(-(x * x) / 160); Y += R.H * l * e; Z -= R.H * 0.32 * e * e * l; } o[0] = X; o[1] = Y; o[2] = Z; return o; };
  const o = [0, 0, 0]; // tinggi air tepat di atas titik dunia (x, z): cari dulu asal titiknya
  const tinggi = (x, z, t) => { let a = x, b = z; for (let i = 0; i < (R.H ? 14 : 5); i++) { geser(a, b, t, o); a = x - o[0]; b = z - o[2]; } return geser(a, b, t, o)[1]; };
  return { W, R, laju, geser, tinggi, seragam: { uW: { value: Array.from({ length: MAKS_OMBAK }, (_, i) => { const g = W[i]; return g ? new THREE.Vector4(g.k * g.dx, g.k * g.dz, g.w, g.f) : new THREE.Vector4(); }) }, uA: { value: Array.from({ length: MAKS_OMBAK }, (_, i) => { const g = W[i]; return g ? new THREE.Vector3(g.A, g.q * g.dx, g.q * g.dz) : new THREE.Vector3(); }) }, uR: { value: new THREE.Vector4(R.H, R.tiba, R.laju, R.lebar) }, uLaju: { value: laju } } };
}
const GELOMBANG = `uniform vec4 uW[${MAKS_OMBAK}];uniform vec3 uA[${MAKS_OMBAK}];uniform vec4 uR;uniform float uLaju,uTs;
vec3 geser(vec2 p){float zw=p.y+uLaju*uTs;vec3 o=vec3(0.);for(int i=0;i<${MAKS_OMBAK};i++){float h=uW[i].x*p.x+uW[i].y*zw+uW[i].z*uTs+uW[i].w,c=cos(h);o+=vec3(uA[i].y*c,uA[i].x*sin(h),uA[i].z*c);}
if(uR.x>0.){float s=(p.y+uR.z*(uTs-uR.y)+.012*p.x*p.x+.35*sin(p.x*.5))/uR.w,u=s<0.?s/.7:s/1.25,e=exp(-u*u),l=.72+.28*exp(-p.x*p.x/160.);o.y+=uR.x*l*e;o.z-=uR.x*.32*e*e*l;}return o;}`;
// Kisi rapat di dekat perahu dan renggang di kejauhan
function kisi(n = 230, R = 120) { const P = new Float32Array(n * n * 3), X = [], f = (i) => { const u = (i / (n - 1)) * 2 - 1, a = Math.abs(u); return Math.sign(u) * R * (0.072 * a + 0.928 * a ** 3.4); }; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++) { P[k++] = f(i); P[k++] = 0; P[k++] = f(j); if (i < n - 1 && j < n - 1) { const a = j * n + i; X.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(X), 1)); return g; }
// S: laut(). U: seragam atmosfer. lambung: { pj, lb } setengah panjang dan lebar perahu; airnya dipotong di dalam lambung.
export function permukaanLaut({ S, U, L, langitGlsl, langitU, lambung }) {
  const c = (x) => ({ value: new THREE.Color(x) }), u = { ...U, ...S.seragam, ...langitU, uBalik: { value: new THREE.Matrix4() }, uLam: { value: new THREE.Vector2(lambung.pj, lambung.lb) }, uDalam: c(L.air), uTembus: c(L.airTembus), uBuih: { value: L.buih ?? 1 }, uLampuP: { value: new THREE.Vector3() }, uLampuW: c(L.key), uLampuK: { value: 1 }, uTerjang: { value: 0 }, uTepiW: c(L.rim), uTepiD: { value: new THREE.Vector3(...L.rimDir).normalize() } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `${GELOMBANG} varying vec3 vW,vN;varying vec2 vB;varying float vJ,vH;
    void main(){vec2 p=position.xz;float e=max(.06,length(p)*.012);vec3 a=geser(p),b=geser(p+vec2(e,0.)),d=geser(p+vec2(0.,e));vec3 px=vec3(e,0.,0.)+b-a,pz=vec3(0.,0.,e)+d-a;vN=normalize(cross(pz,px));vJ=(px.x*pz.z-px.z*pz.x)/(e*e);
    vW=vec3(p.x,0.,p.y)+a;vB=vec2(p.x,p.y+uLaju*uTs);vH=a.y;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `varying vec3 vW,vN;varying vec2 vB;varying float vJ,vH;uniform float uT,uSampel,uBuih,uLampuK,uTerjang;uniform mat4 uBalik;uniform vec2 uLam;uniform vec3 uDalam,uTembus,uLampuP,uLampuW,uTepiW,uTepiD;${DERAU}${KABUT}${langitGlsl}
    float dg(vec2 p){return aN(p*vec2(.9,1.5)+uT*vec2(.3,.8))+.55*aN(p*vec2(2.6,3.9)-uT*vec2(.7,-1.1))+.3*aN(p*vec2(7.,9.5)+uT*vec2(1.2,2.));}
    // Renda buih: jarak ke tepi sel acak, seperti jaring yang robek oleh angin
    float renda(vec2 p){p+=.35*vec2(aN(p*1.7),aN(p*1.7+9.));vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(aH(i+g),aH(i+g+37.));o=.5+.42*sin(uT*.7+6.28*o);vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return 1.-smoothstep(.0,.42,sqrt(b)-sqrt(a));}
    void main(){vec3 q=(uBalik*vec4(vW,1.)).xyz;float uz=clamp(abs(q.z)/uLam.x,0.,1.),lb=uLam.y*pow(max(0.,1.-pow(uz,2.6)),.75);
    // Potong air hanya di rongga lambung: rumus penampang yang sama dengan jukung.js, jadi tidak ada lubang di bawah lunas
    float un=max(q.z/uLam.x,0.),ds=-.27+.5*uz*uz*uz*uz,at=.42+.34*pow(uz,2.6)+.3*pow(un,3.2),hl=clamp((q.y-ds)/(at-ds),0.,1.);if(uz<.98&&q.y>ds+.03&&q.y<1.4&&abs(q.x)<lb*pow(hl,.343)-.012)discard;
    vec3 r0=cameraPosition-vW;float D=length(r0);vec3 V=r0/D;float e=.05,w0=dg(vB),am=.13/(1.+D*.05);vec2 g=vec2(dg(vB+vec2(e,0.))-w0,dg(vB+vec2(0.,e))-w0)/e*am;vec3 n=normalize(normalize(vN)+vec3(-g.x,0.,-g.y));if(dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.05);
    float c=clamp(dot(n,V),0.,1.),F=.03+.97*pow(1.-c,4.5);vec3 R=reflect(-V,n);R.y=abs(R.y)+.02;vec3 lg=langitWarna(normalize(R),0.);
    // Tubuh air: gelap di lembah, hijau tembus di puncak yang tipis
    float pc=smoothstep(.25,2.2,vH)*(.35+.65*pow(1.-max(n.y,0.),.6));vec3 col=mix(uDalam*(.7+.5*aN(vB*.3)),uTembus,pc*.75);col+=uTembus*uKilat*(.25+.9*pc);col=mix(col,lg,F*.9);
    float tepi=pow(max(dot(normalize(V+uTepiD),n),0.),70.);col+=uTepiW*tepi*.28;col+=vec3(.75,.85,1.)*uKilat*pow(max(dot(normalize(V+uKilatD),n),0.),24.)*1.1;
    // Buih: puncak yang melipat, sisa yang hanyut, goresan angin, dan cincin di lambung
    float lipat=smoothstep(.62,.12,vJ),sisa=smoothstep(1.02,.42,vJ)*.62+smoothstep(.9,2.4,vH)*.25,gor=smoothstep(.62,.86,aN(vB*vec2(2.6,.3))*.7+.3*aN(vB*vec2(7.,.9)));float dl=max(abs(q.x)-lb,0.),ring=exp(-dl*dl*9.)*step(abs(q.z),uLam.x+.6)*smoothstep(.95,.2,abs(q.y));
    float tutup=clamp((lipat*1.1+sisa*(.35+.65*aN(vB*.55))+gor*.22)*uBuih+ring*(.55+.8*uTerjang),0.,1.25);float ln=max(renda(vB*1.15),.8*renda(vB*2.9+4.)),bh=smoothstep(1.02-tutup*.95,1.2-tutup*.6,ln*.75+.35*aN(vB*8.));float but=aN(vB*3.1)*.6+.4*aN(vB*9.);bh=max(bh,smoothstep(.62,1.12,lipat*uBuih*.72+.62*but));bh*=exp(-D*.012);
    vec3 am0=langitWarna(vec3(0.,1.,0.),0.)*1.4+uKbN*.25;vec3 bc=vec3(.86,.93,1.)*(.5+.75*but)*(am0*(.55+.45*n.y)+uTepiW*.1*max(dot(n,uTepiD),0.)+vec3(.7,.82,1.)*uKilat*.8);
    vec3 l=uLampuP-vW;float d2=dot(l,l);l/=sqrt(d2);float nl=max(dot(n,l),0.),jt=uLampuK/(.35+d2*.42);vec3 hv=normalize(l+V);col+=uLampuW*jt*(uTembus*1.5*nl+.02+pow(max(dot(n,hv),0.),70.)*2.6+pow(max(dot(n,hv),0.),14.)*.16);bc+=uLampuW*jt*(.1+.62*nl)*(.4+.9*but);
    col=mix(col,bc,clamp(bh,0.,1.)*.92);gl_FragColor=vec4(kabut(col,vW),1.);}` });
  const o = new THREE.Mesh(kisi(), m); o.frustumCulled = false; o.name = 'laut'; return o;
}
