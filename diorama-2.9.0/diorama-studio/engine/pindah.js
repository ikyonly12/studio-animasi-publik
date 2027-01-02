// Pindah tempat. Shot = satu gambar (baris ADEGAN). Take = shot berturut-turut di tempat yang sama, direkam tanpa potongan, kameranya yang bergerak.
// Antartake bawaannya dissolve pendek yang berpusat di detik pindah, jadi panjang film dan bunyi tidak bergeser.
// Jenis berbahan (kain, sobek, bentuk) dipakai seperlunya; kapan dan kenapa ada di references/cahaya.md.
import * as THREE from 'three';
import { peredam } from './redam.js';
import { hex } from './util.js';
export const LAMA_LEBUR = 0.5;
/** Semua jenis pindah: lama bawaan (detik) dan opsi yang dikenal di kolom kelima PINDAH. */
export const JENIS_PINDAH = {
  lebur: { lama: LAMA_LEBUR, opsi: [] },
  potong: { lama: 0, opsi: [] },
  kain: { lama: 0.7, opsi: ['arah', 'warna', 'aksen', 'seed'] }, // selembar kain lewat dan menutup layar penuh di detik pindah
  sobek: { lama: 0.7, opsi: ['arah', 'miring', 'seed'] }, // gambar lama tersobek jadi dua, tempat baru sudah ada di baliknya
  bentuk: { lama: 0.7, opsi: ['dari', 'ke', 'rupa', 'warna', 'seed'] },
}; // lubang kertas berlapis yang mengikuti bentuk serupa di dua gambar
export const ARAH_KAIN = { kanan: [1, 0], kiri: [-1, 0], atas: [0, 1], bawah: [0, -1] },
  ARAH_SOBEK = ['tegak', 'datar'],
  RUPA = ['bulat', 'kotak', 'nyala'];
const pilih = (x, ada, apa, t) => {
  if (x !== undefined && !ada.includes(x)) throw new Error(`PINDAH detik ${t}: ${apa} "${x}" tidak dikenal, pakai ${ada.join(', ')}`);
};
function periksaOpsi([t, jenis, , lama, o = {}]) {
  if (!JENIS_PINDAH[jenis])
    throw new Error(`PINDAH detik ${t}: "${jenis}" tidak dikenal, pakai lebur atau potong, atau yang berbahan: kain, sobek, bentuk`);
  for (const k of Object.keys(o))
    if (!JENIS_PINDAH[jenis].opsi.includes(k))
      throw new Error(
        `PINDAH detik ${t}: opsi "${k}" tidak dikenal untuk ${jenis}. Ada: ${JENIS_PINDAH[jenis].opsi.join(', ') || '(tidak ada)'}`,
      );
  if (['kain', 'sobek', 'bentuk'].includes(jenis) && lama !== undefined && !(lama >= 0.5 && lama <= 0.8))
    throw new Error(`PINDAH detik ${t}: lama ${jenis} harus 0,5 sampai 0,8 detik, bukan ${lama}`);
  if (jenis === 'kain') pilih(o.arah, Object.keys(ARAH_KAIN), 'arah', t);
  if (jenis === 'sobek') pilih(o.arah, ARAH_SOBEK, 'arah', t);
  if (jenis === 'bentuk') {
    pilih(o.rupa, RUPA, 'rupa', t);
    for (const k of ['dari', 'ke'])
      if (typeof o[k] !== 'function' && !(Array.isArray(o[k]) && o[k].length === 3 && o[k].every(Number.isFinite)))
        throw new Error(
          `PINDAH detik ${t}: bentuk butuh ${k}: [x, y, jari] di layar (0 sampai 1, y dari bawah, jari dalam bagian tinggi layar) atau fungsi detik => [x, y, jari]. Lihat lingkar()`,
        );
  }
}
/** PINDAH = [[detik, 'lebur' | 'potong' | 'kain' | 'sobek' | 'bentuk', apa yang menjembatani, lama?, opsi?], ...]. Mengembalikan daftar take; `dari` dan `sampai` nomor frame termasuk ekor yang ikut melebur. */
export function susunTake({ meta, ADEGAN, PINDAH = [] }) {
  const f = (t) => Math.round(t * meta.fps),
    cari = (t) => PINDAH.find((p) => Math.abs(p[0] - t) < 1e-3),
    awal = ADEGAN.filter(([t, tempat], i) => !i || ADEGAN[i - 1][1] !== tempat || cari(t));
  for (const [t] of PINDAH) if (!awal.some((a) => Math.abs(a[0] - t) < 1e-3)) throw new Error(`PINDAH detik ${t} tidak ada di ADEGAN`);
  const T = awal.map(([a, tempat], i) => {
    const b = awal[i + 1]?.[0] ?? meta.duration,
      p = i ? (cari(a) ?? [a, 'lebur', '']) : null;
    if (p) periksaOpsi(p);
    const masuk = p?.[1] ?? null;
    return {
      no: i,
      nama: `${i + 1}-${tempat}`,
      tempat,
      a,
      b,
      masuk,
      setengah: masuk && masuk !== 'potong' ? Math.max(1, f((p[3] ?? JENIS_PINDAH[masuk].lama) / 2)) : 0,
      isi: ADEGAN.filter(([t]) => t >= a - 1e-6 && t < b - 1e-6).map(([t]) => t),
      ...(p?.[4] ? { opsi: p[4] } : {}),
    };
  });
  T.forEach((k, i) => {
    k.dari = f(k.a) - k.setengah;
    k.sampai = f(k.b) + (T[i + 1]?.setengah ?? 0);
  });
  return T;
}
/** Take mana yang terlihat di frame n: [take, null, 0] atau, di tengah dissolve, [take lama, take baru, 0..1]. */
export function takeDi(TAKE, fps, n) {
  let i = TAKE.length - 1;
  while (i > 0 && n < TAKE[i].dari) i--;
  const h = TAKE[i].setengah,
    x = n - TAKE[i].dari;
  if (!h || x >= 2 * h) return [i, null, 0];
  const k = (x + 0.5) / (2 * h);
  return [i - 1, i, k * k * (3 - 2 * k)];
}
/** Letak titik dunia di layar untuk opsi bentuk: [x, y, jari]. view = camera(t, take); aspek = lebar / tinggi; jari dalam satuan dunia. */
export function lingkar({ pos, at, fov, roll = 0 }, titik, jari, aspek) {
  const c = new THREE.PerspectiveCamera(fov, aspek, 0.1, 200);
  c.up.set(Math.sin(roll), Math.cos(roll), 0);
  c.position.set(...pos);
  c.lookAt(...at);
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(...titik),
    z = -v.clone().applyMatrix4(c.matrixWorldInverse).z;
  if (z <= 0) throw new Error('lingkar: titik ada di belakang kamera');
  v.project(c);
  return [v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, jari / (2 * z * Math.tan((fov * Math.PI) / 360))];
}

// Gambar transisi. Semua bahannya memakai serat, tepi gelap, bibir pucat, dan jahitan yang sama dengan kepingan di craft.js.
const VS = 'in vec3 position; out vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const UMUM = /* glsl */ `precision highp float; in vec2 q; layout(location=0) out vec4 o; uniform sampler2D uA,uB,uFibre,uO; uniform vec2 uRes; uniform float uU,uSeed,uExp; uniform vec3 uCah;
float h1(float n){ return fract(sin(n*127.1+uSeed*3.7)*43758.5453); }
float n1(float x){ float i=floor(x), f=x-i; f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f)*2.-1.; }
vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
vec3 jadi(vec3 alb,float l){ vec3 x=lin(alb)*uCah*l*uExp; x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=clamp(x,0.,1.); return mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x)); }
vec3 serat(vec2 p){ vec3 a=texture(uFibre,p).xyz, b=texture(uFibre,p*.31+.5).xyz; return vec3(a.xy+b.xy-1.,(a.z-.5)*1.1+(b.z-.5)*.9); }
void teks(inout vec3 x,float m){ vec4 t=texture(uO,q); x=mix(x,mix(x,t.rgb/max(t.a,1e-3),t.a),m); } `;
// Kain: s searah gerak, c melintang, satuan tinggi layar. uE = letak tepi depan, uL = panjang kain.
const KAIN =
  UMUM +
  /* glsl */ `uniform vec2 uArah; uniform float uE,uL; uniform vec3 uW,uAk;
float tepi(float c,float g){ return .032*sin(c*5.+g+uU*7.)+.016*sin(c*11.-g*1.7-uU*9.); }
void main(){ vec3 g=texture(uB,q).rgb; vec2 p=(q-.5)*vec2(uRes.x/uRes.y,1.); float s=dot(p,uArah), c=dot(p,vec2(-uArah.y,uArah.x));
  float a=uE+tepi(c,uSeed), b=uE-uL+tepi(c,uSeed+2.6), d=min(a-s,s-b), e=1.5/uRes.y;
  if(d<0.){ g*=1.-.5*smoothstep(-.075,0.,d); teks(g,1.); o=vec4(g,1.); return; }
  float x=s-uE; // koordinat yang menempel di kain
  float f=x*17.+1.3*sin(c*3.1+uSeed)+.8*sin(c*7.3+x*4.+uU*3.); float lip=sin(f)*.65+.35*sin(f*2.3+c*4.), kem=cos(f)*.8+.3*cos(f*2.3+c*4.);
  vec2 kp=vec2(x,c); vec3 sr=serat(kp*3.4+uSeed*.13); vec3 alb=uW*(1.+.13*n1(c*4.+x*3.));
  float zg=abs(fract(c*13.)-.5)*.05; float zig=smoothstep(e,-e,abs(d-.06-zg)-.006); alb=mix(alb,uAk,zig);
  float jh=smoothstep(.0035,.0015,abs(d-.032))*smoothstep(.62,.5,fract(c*26.)); float jh2=smoothstep(.0035,.0015,abs(d-.115))*smoothstep(.62,.5,fract(c*26.+.3)); alb=mix(alb,uAk*.95,max(jh,jh2)*.85);
  alb*=1.+sr.z*.75; alb*=mix(.62,1.,smoothstep(0.,.05,d)); float n=.72+.3*lip+.2*kem*sign(uArah.x+uArah.y*.6+.01)+(sr.x*.55-sr.y*.6)*.5; n*=mix(.78,1.,smoothstep(.115,.135,d)+smoothstep(.1,.02,d));
  vec3 k=jadi(clamp(alb,0.,1.),max(.12,n)); float lp=smoothstep(.0045,.002,abs(d-.0075)); k=mix(k,jadi(vec3(.95,.86,.68),1.),lp*.6); k=mix(k,vec3(.13,.07,.05),smoothstep(.0045+e,.0045-e,d));
  teks(k,1.); o=vec4(k,1.); }`;
// Sobek: gambar lama dibelah garis bergerigi. x = melintang garis sobek, y = searah garis, 1 di ujung yang mulai robek.
const SOBEK =
  UMUM +
  /* glsl */ `uniform float uDatar,uMiring,uUjung,uBuka,uGeser;
float garis(float y){ return uMiring*(y-.5)+.030*n1(y*5.)+.016*n1(y*13.+7.)+.0075*n1(y*37.+3.)+.003*n1(y*110.); }
void main(){ float ar=uRes.x/uRes.y; vec2 p=uDatar>.5?vec2(q.y-.5,1.-q.x):vec2((q.x-.5)*ar,q.y); float skY=uDatar>.5?ar:1., e=1.3/uRes.y;
  float y=p.y, lepas=max(0.,y-uUjung), D=lepas*uBuka+uGeser*smoothstep(0.,.25,lepas+uGeser*2.); float hid=smoothstep(0.,.012,D);
  float gl=garis(y); vec3 b=texture(uB,q).rgb; float kiri=p.x+D-gl, kanan=p.x-D-gl; // negatif = di lembar kiri; positif = di lembar kanan
  float w1=(.010+.013*(n1(y*19.+40.)*.5+.5)+.006*n1(y*71.))*hid, w2=(.003+.005*(n1(y*23.+80.)*.5+.5))*hid; // inti kertas putih: lebar di satu sisi, tipis di sisi lain
  float gh=uMiring*(y-.5)+.030*n1(y*5.), bay=.7*exp(-max(0.,min(p.x+D-gh,gh-p.x+D))*11.)*hid; // bayangan memakai garis yang sudah dihaluskan, kalau tidak dia ikut bergerigi b*=1.-bay; 
  vec3 x=b; float mk=smoothstep(-e,e,kiri)*smoothstep(e,-e,kanan)*smoothstep(0.,.004,D); // 1 = celah
  float off=kiri<0.?D:-D; vec2 src=uDatar>.5?vec2(q.x,q.y+off):vec2(q.x+off/ar,q.y); vec3 a=texture(uA,src).rgb;
  float dt=kiri<0.?-kiri:kanan, w=kiri<0.?w1:w2; vec3 sr=serat(vec2(p.x+off,y)*4.2);
  float bulu=(sr.z*.010+n1((y+p.x*.4)*230.)*.0012)*hid; float inti=smoothstep(w+bulu+e,w+bulu-e,dt)*step(1e-5,w);
  a*=1.+.16*exp(-max(0.,dt-w)*26.)*hid*(kiri<0.?1.:-1.); vec3 kr=jadi(vec3(.96,.92,.82)*(1.+sr.z*.35),1.02+sr.x*.35-sr.y*.3-.28*smoothstep(w*.4,0.,dt)); a=mix(a,kr,inti); a*=1.-.35*smoothstep(.004,0.,abs(dt-w-bulu))*hid*step(w,dt);
  x=mix(a,b,mk); teks(x,1.); o=vec4(x,1.); }`;
// Bentuk: lubang di tumpukan kertas. Isi lubang (gambar baru) digeser dan diskalakan supaya bentuknya menempel di bentuk lama, lalu kembali ke tempatnya.
const BENTUK =
  UMUM +
  /* glsl */ `uniform vec2 uPus,uPB; uniform float uR,uSk,uTb,uRupa; uniform vec3 uK0,uK1,uK2;
float wv(float a,float s){ return sin(a*3.+s)*.030+sin(a*5.-s*1.7)*.022+sin(a*2.+s*2.3)*.026; }
float jarak(vec2 d){ if(uRupa<.5) return length(d); if(uRupa<1.5){ vec2 b=abs(d)*vec2(1.12,.92); vec2 m=b*b; m*=m; return pow(m.x+m.y,.25); } float y=d.y+.08*uR; float k=clamp(y/max(uR,1e-3),0.,1.6); k=1.+.32*k*k; return length(vec2(d.x*k,y*(y>0.?.72:1.))); }
void main(){ float ar=uRes.x/uRes.y, e=1.4/uRes.y; vec2 d=(q-uPus)*vec2(ar,1.); float r=jarak(d), a=atan(d.y,d.x), gl=smoothstep(.03,.2,uR)*(uRupa>1.5?.3:.7); 
  float gv=uRupa>1.5?.25:1., r0=uR*(1.+gl*wv(a,uSeed)), r1=r0+uTb*(1.+.35*gv*sin(a*4.+uSeed)), r2=r1+uTb*(1.05+.4*gv*sin(a*3.-uSeed*2.)), r3=r2+uTb*(.95+.35*gv*sin(a*5.+uSeed*1.3));
  vec3 x; vec3 sr=serat(q*vec2(ar,1.)*3.6+uSeed*.1); float bd;
  if(r<r0){ vec2 u=uPB+(q-uPus)/uSk; x=texture(uB,clamp(u,vec2(.001),vec2(.999))).rgb; bd=r0-r; }
  else if(r<r1){ x=jadi(uK0*(1.+sr.z*.6),1.+sr.x*.5-sr.y*.5); bd=r1-r; }
  else if(r<r2){ x=jadi(uK1*(1.+sr.z*.6),.95+sr.x*.5-sr.y*.5); bd=r2-r; }
  else if(r<r3){ x=jadi(uK2*(1.+sr.z*.6),.9+sr.x*.5-sr.y*.5); bd=r3-r; }
  else { x=texture(uA,q).rgb; bd=1.; }
  vec2 ls=normalize(vec2(-.5,.8)); float sisi=.65+.35*dot(normalize(d+1e-5),ls); x*=1.-.62*sisi*exp(-bd/max(uTb*.42,1e-3));
  float g=min(min(abs(r-r0),abs(r-r1)),min(abs(r-r2),abs(r-r3))); float lb=clamp(uTb*18.,0.,1.); 
  float bib=1e3; if(r>r0) bib=min(bib,r-r0); if(r>r1) bib=min(bib,r-r1); if(r>r2) bib=min(bib,r-r2); if(r>r3) bib=min(bib,r-r3); x=mix(x,jadi(vec3(.95,.86,.68),1.05),smoothstep(.0062+e,.0062-e,bib)*smoothstep(.0022-e,.0022+e,bib)*.7*lb); x=mix(x,vec3(.12,.07,.06),smoothstep(.0022+e,.0022-e,g)*.9*lb);
  teks(x,1.); o=vec4(x,1.); }`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mulus = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  camp = (a, b, k) => a + (b - a) * k,
  srgb = (h) => new THREE.Vector3(...hex(h).map((v) => v / 255));
const KOTOR = new WeakMap(); // bahan per studio, dibuat saat pertama dipakai
function bahan(st, jenis) {
  let m = KOTOR.get(st);
  if (!m) KOTOR.set(st, (m = {}));
  if (m[jenis]) return m[jenis];
  const V = (value) => ({ value }),
    U = {
      uA: V(null),
      uB: V(null),
      uFibre: V(st.fibre),
      uO: V(st.empty),
      uRes: V(new THREE.Vector2(st.W, st.H)),
      uU: V(0),
      uSeed: V(1),
      uExp: V(1),
      uCah: V(new THREE.Vector3()),
    };
  const X = {
    kain: [KAIN, { uArah: V(new THREE.Vector2()), uE: V(0), uL: V(1), uW: V(new THREE.Vector3()), uAk: V(new THREE.Vector3()) }],
    sobek: [SOBEK, { uDatar: V(0), uMiring: V(0), uUjung: V(0), uBuka: V(0), uGeser: V(0) }],
    bentuk: [
      BENTUK,
      {
        uPus: V(new THREE.Vector2()),
        uPB: V(new THREE.Vector2()),
        uR: V(0),
        uSk: V(1),
        uTb: V(0),
        uRupa: V(0),
        uK0: V(new THREE.Vector3()),
        uK1: V(new THREE.Vector3()),
        uK2: V(new THREE.Vector3()),
      },
    ],
  }[jenis];
  return (m[jenis] = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VS,
    fragmentShader: X[0],
    uniforms: { ...U, ...X[1] },
    depthTest: false,
    depthWrite: false,
  }));
}
/** Cahaya rata-rata sebuah look, supaya kain dan kertas transisi ikut gelap di malam dan terang di siang. */
export function cahayaLook(K) {
  const c = ([h, i], k) => new THREE.Color(h).multiplyScalar(i * k),
    s = c(K.key, 0.42).add(c(K.fill, 0.55)).add(c(K.sky, 0.55)).add(c(K.ground, 0.2));
  return [s.r * K.exp, s.g * K.exp, s.b * K.exp];
}
/** Menggambar satu frame transisi berbahan. Subtitle tidak ikut tersobek atau tertutup: kedua sisi digambar tanpa teks, lalu teksnya ditaruh paling atas. siapA() dan siapB() menata sisinya lalu mengembalikan fungsi gambar; u = 0..1 lurus; t = detik film. Kain menutup layar penuh di u = 0,5, jadi sisi yang tidak terlihat tidak digambar. */
export function gambarPindah(st, jenis, siapA, siapB, u, opsi = {}, t = 0) {
  const m = bahan(st, jenis),
    U = m.uniforms,
    ar = st.W / st.H;
  let KA, KB;
  const seed = opsi.seed ?? 1,
    warna = (d) => [opsi.warna ?? d].flat();
  const gambar = (f, simpan) => () => {
      st.tanpaTeks = true;
      try {
        f()();
      } finally {
        st.tanpaTeks = false;
      }
      simpan(st.K);
    },
    intip = (f) => {
      st.intip = true;
      try {
        f()();
        return st.K;
      } finally {
        st.intip = false;
      }
    };
  U.uU.value = u;
  U.uSeed.value = seed;
  U.uRes.value.set(st.W, st.H);
  const lampu = () => {
    const a = cahayaLook(KA),
      b = cahayaLook(KB),
      k = mulus(u);
    U.uExp.value = 1;
    U.uCah.value.set(...a.map((x, i) => camp(x, b[i], k)));
    U.uO.value = st.teks ?? st.empty;
  };
  if (jenis === 'kain') {
    const [dx, dy] = ARAH_KAIN[opsi.arah ?? 'kanan'],
      P = dx ? ar : 1,
      tebal = 0.06,
      L = P + 0.34; // panjang kain = selebar layar + cadangan gelombang dan keliman
    const v = camp(u, mulus(u), 0.25);
    U.uArah.value.set(dx, dy);
    U.uL.value = L;
    U.uE.value = camp(-P / 2 - tebal, P / 2 + L + tebal, v);
    U.uW.value.copy(srgb(warna('#7d3f4a')[0]));
    U.uAk.value.copy(srgb(opsi.aksen ?? '#f3dfb4'));
    const ga = gambar(siapA, (k) => {
        KA = k;
      }),
      gb = gambar(siapB, (k) => {
        KB = k;
      });
    if (u < 0.5) {
      KB = intip(siapB);
      st.padu(
        null,
        () => {
          ga();
          lampu();
        },
        m,
      );
    } else {
      KA = intip(siapA);
      st.padu(
        null,
        () => {
          gb();
          lampu();
        },
        m,
      );
    }
    return st;
  }
  if (jenis === 'sobek') {
    const datar = opsi.arah === 'datar',
      P = datar ? 1 : ar;
    U.uDatar.value = datar ? 1 : 0;
    U.uMiring.value = opsi.miring ?? 0.12;
    U.uUjung.value = 1.02 - 1.35 * Math.pow(clamp(u / 0.5), 1.35);
    U.uBuka.value = 0.03 + 0.2 * mulus(u / 0.7);
    U.uGeser.value = Math.pow(clamp((u - 0.28) / 0.72), 1.9) * (P / 2 + 0.2 + Math.abs(U.uMiring.value) / 2);
  } else {
    const dt = (k) => (typeof opsi[k] === 'function' ? opsi[k](t) : opsi[k]),
      [ax, ay, ra] = dt('dari'),
      [bx, by, rb] = dt('ke'),
      g = mulus((u - 0.22) / 0.42),
      buka = mulus(u / 0.24),
      besar = Math.pow(clamp((u - 0.3) / 0.7), 2.1),
      jauh = Math.hypot(Math.max(bx, 1 - bx) * ar, Math.max(by, 1 - by)) * 1.25;
    U.uPus.value.set(camp(ax, bx, g), camp(ay, by, g));
    U.uPB.value.set(bx, by);
    U.uSk.value = Math.exp(camp(Math.log(clamp(ra / rb, 0.4, 2.5)), 0, g));
    U.uR.value = camp(ra, rb, g) * buka * (1 + 0.1 * Math.sin(Math.PI * clamp(u / 0.3))) + besar * jauh;
    U.uTb.value = 0.034 * mulus(u / 0.3) * (1 + 1.6 * besar);
    U.uRupa.value = RUPA.indexOf(opsi.rupa ?? 'bulat');
    const w = warna(['#e6cf9f', '#b8674a', '#5d3a52']);
    [U.uK0, U.uK1, U.uK2].forEach((x, i) => x.value.copy(srgb(w[i % w.length])));
  }
  // lampu() dipanggil setelah kedua sisi digambar, karena baru saat itu suasananya diketahui.
  return st.padu(
    gambar(siapA, (k) => {
      KA = k;
    }),
    () => {
      gambar(siapB, (k) => {
        KB = k;
      })();
      lampu();
    },
    m,
  );
}
/** atur(nomor take, frame) menata satu take lalu mengembalikan fungsi yang menggambarnya. Take lama digambar dulu sampai jadi, baru boneka dipindah ke take baru, jadi boneka yang sama boleh ada di dua sisi.
 *  motion (opsional, bawaan mati): { kapan: (t) => benar/salah, sub: 3, buka: 0.5 } merata-ratakan `sub` gambar selama `buka` frame. Biaya kali `sub`, jadi nyalakan hanya di sekitar benturan. Tidak berlaku di tengah pindah tempat. */
export function perekat({ studio, TAKE, fps, atur, boneka = [], opsi, motion }) {
  const halus = TAKE.map((k) => peredam(boneka, (m) => atur(k.no, k.dari + m), k.sampai - k.dari, opsi)),
    siap = (i, n) => {
      const g = atur(i, n);
      halus[i](n - TAKE[i].dari);
      return g;
    };
  const satu = (i, n) => {
    if (!motion?.kapan?.(n / fps)) return siap(i, n)();
    const s = motion.sub ?? 3,
      b = motion.buka ?? 0.5;
    return studio.kumpul(Array.from({ length: s }, (_, k) => () => siap(i, Math.max(0, n + ((k + 0.5) / s - 0.5) * b))()));
  };
  return {
    atur: (n) => {
      const [i, j, k] = takeDi(TAKE, fps, n);
      return siap(j !== null && k >= 0.5 ? j : i, n);
    },
    aturTake: (i, n) => siap(i, n),
    frame: (n) => {
      const [i, j, k] = takeDi(TAKE, fps, n);
      if (j === null) return satu(i, n);
      const J = TAKE[j];
      return J.masuk === 'lebur'
        ? studio.lebur(
            () => siap(i, n)(),
            () => siap(j, n)(),
            k,
          )
        : gambarPindah(
            studio,
            J.masuk,
            () => siap(i, n),
            () => siap(j, n),
            (n - J.dari + 0.5) / (2 * J.setengah),
            J.opsi,
            n / fps,
          );
    },
  };
}
