import * as THREE from 'three';
import { V, rng } from '../../engine/core/util.js';
import { pengukur } from '../../engine/camera/bingkai.js';
import { Accum } from '../../engine/render/accum.js';
import { RANA, FPS } from '../../engine/core/waktu.js';
import { seragam, pasangSemua } from '../../engine/fx/atmosfer.js';
import { laut, permukaanLaut, BADAI, REDA } from '../../engine/fx/ombak.js';
import { LANGIT_BADAI, seragamLangit, langitBadai, kilat, petir, cipratan } from '../../engine/fx/badai.js';
import { hujan } from '../../engine/fx/hujan.js';
import { lambungIkut } from '../../engine/motion/perahu.js';
import { hidup, pegas } from '../../engine/motion/pegas.js';
import { JUKUNG, lebarDi } from '../../engine/world/jukung.js';
import { awak } from './awak.js';
import { campuran } from './shot.js';
const col = (c) => new THREE.Color(c);
// Pilihan shot menjadi laut. Dipakai juga oleh uji, jadi ombak yang diukur adalah ombak yang digambar.
export const lautShot = (s) => { const W = s.cuaca === 'reda' ? REDA : BADAI, q = s.ombakK ?? 1; return laut({ ombak: W.map((o) => ({ ...o, A: o.A * q })), laju: s.laju, raja: s.raja && { ...s.raja, tiba: s.raja.tiba + s.t0 } }); };
// Kamera di ruang perahu -> dunia. `naik`: ikut naik-turun; `ikut`: ikut oleng. Bila air akan menutupi lensa, kamera naik lebih dulu dan pelan, bukan melompat.
export function kameraShot(s, S, t, T, J, sudut) { const O = mentah(s, t, T, J(T), sudut), angkat = (Q) => { const u = Q - s.t0, p = mentah(s, u, Q, J(Q), sudut).pos, d = S.tinggi(p.x, p.z, Q) + 0.95 - p.y; return d < -0.4 ? 0 : (d + 0.4) ** 2 / (d > 0.4 ? (d + 0.4) ** 2 / d : 1.6); }; O.pos.y += pegas(angkat, T + 0.34, { hz: 0.75, redam: 0.92, n: 14 }); return O; }
function mentah(s, t, T, k, sudut) { const c = s.kam, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(k.rx, k.ry, k.rz, 'YXZ')), a = new THREE.Quaternion().slerp(q, c.ikut), y = campurY(k.cam * c.naik, k.y, c.ikut), pos = V(...c.pos(t)), lihat = V(...c.lihat(t)); if (sudut !== undefined) { const r = (sudut * Math.PI) / 180; pos.set(3.9 * Math.sin(r), 1.5, 3.9 * Math.cos(r) - 0.2); lihat.set(0, 0.95, -0.2); }
  for (const v of [pos, lihat]) { v.applyQuaternion(a); v.y += y; } const gy = c.goyang * 0.022, d = pos.distanceTo(lihat); lihat.add(V(gy * d * 0.45 * hidup(T, 21, 2.3), gy * d * 0.45 * hidup(T, 22, 2.7), 0)); pos.add(V(gy * hidup(T, 23, 1.9), gy * hidup(T, 24, 2.1), gy * hidup(T, 25, 1.7)));
  const up = V(0, 1, 0).applyQuaternion(a), f = V(...(typeof c.fokus === 'function' ? c.fokus(t) : c.fokus)).applyQuaternion(q); f.y += k.y; return { pos, lihat, up, fov: c.fov, fokus: f, apertur: c.apertur }; }
const campurY = (a, b, k) => a + (b - a) * k;
export function createStage(canvas, style, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const { pal, light: L, kind, shape, seed } = style, s = campuran(style.shot, style.kamera ?? style.shot), studio = style.studio, badai = s.cuaca === 'badai', scene = new THREE.Scene(), info = {}, W0 = performance.now();
  const S = lautShot(s), jejak = lambungIkut(S, { a: s.t0 - 2, b: s.t0 + s.lama + 0.8 }), kl = kilat(s.kilat); info.tabel = Math.round(performance.now() - W0);
  const U = seragam(); U.uKb.value.set(L.kabutD, L.kabutH, -0.6, L.fogD); U.uKbW.value.set(L.kabut); U.uKbN.value.set(L.fog);
  const SL = seragamLangit(L), langit = langitBadai(U, SL, { bintang: L.bintang ?? 0 }), es = new THREE.Scene(); langit.material.uniforms.env.value = 1; es.add(langit); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0.02).texture; langit.material.uniforms.env.value = 0; scene.add(langit); pm.dispose();
  const A = awak({ ucapan: style.ucapan, pal, kind, shape, seed, basah: badai ? 1 : 0.6, dayung: { tenaga: s.tenaga, periode: badai ? 1.45 : 1.9 } }); scene.add(A.root);
  const air = permukaanLaut({ S, U, L, langitGlsl: LANGIT_BADAI, langitU: SL, lambung: { pj: JUKUNG.pj, lb: JUKUNG.lb } }); scene.add(air); const au = air.material.uniforms;
  const hj = badai ? hujan({ U, L, seed, n: Math.round(3000 * (s.hujanK ?? 1)), kotak: [13, 9, 13], arah: [0.34, -1, -0.42], laju: 10.5, panjang: 0.3, tebal: 0.0017, alas: -4.5, kuat: 0.5 }) : null; if (hj && studio === undefined) scene.add(hj);
  const bolt = petir(L.kilatArah, seed + Math.round(s.t0), 78); if (badai) scene.add(bolt);
  if (!badai) { // Kampung di ufuk: pulau gelap dan beberapa jendela menyala
    const R = rng(seed + 5), g = new THREE.Group(), bk = new THREE.MeshBasicMaterial({ color: '#1f2c4a' }), api = new THREE.MeshBasicMaterial(); api.color.set('#ffb45a').multiplyScalar(5); for (const [x, z, a, b] of [[-15, 74, 26, 7], [6, 82, 34, 5], [-40, 90, 30, 9]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12), bk); m.position.set(x, -1.5, z); m.scale.set(a, b, 5); g.add(m); }
    for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17 + 0.1 * R(), 8, 6), api); m.position.set(-8 + 15 * R(), 0.7 + 1.5 * R(), 60 + 5 * R()); g.add(m); } g.name = 'ufuk'; scene.add(g); }
  // Cahaya: lentera di haluan sebagai kunci yang ikut berayun; kubah langit; tepi dingin; kilat dari arah petir
  const key = new THREE.SpotLight(L.key, L.keyI, 0, 1.35, 0.5, 1.15); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.007; key.shadow.camera.near = 0.12; key.shadow.camera.far = 7; scene.add(key, key.target);
  const dome = new THREE.DirectionalLight('#fff', L.domeI); dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); dome.shadow.bias = -0.0008; dome.shadow.normalBias = 0.014; Object.assign(dome.shadow.camera, { left: -3.1, right: 3.1, top: 3.1, bottom: -3.1, near: 0.3, far: 16 }); scene.add(dome, dome.target);
  const kd = V(...L.kilatArah).normalize(), petirL = new THREE.DirectionalLight('#c4d8ff', 0); petirL.position.copy(kd).multiplyScalar(10); const rim = new THREE.DirectionalLight(L.rim, L.rimI); rim.position.set(...L.rimDir); scene.add(petirL, rim, new THREE.HemisphereLight('#000', L.bounce, L.bounceI)); U.uTepi.value.set(...L.rimDir).normalize();
  const pl = new THREE.PointLight('#ff9a3c', 1, 6, 1.7); scene.add(pl); const lights = { key, dome, keyRadius: L.keyR, low: col(L.domeLow), high: col(L.domeHigh), warm: col(L.domeWarm), sunDir: V(...L.sun).normalize() };
  // Cipratan: haluan menghantam air, buih yang dirobek angin dari puncak ombak raja, dan tirai air saat ombak pecah
  const has = s.hantam === undefined ? Infinity : s.t0 + s.hantam, bow = (k) => k.y - 2.35 * Math.sin(k.rx) + 0.12;
  const sembur = badai ? cipratan({ U, L, seed: seed + Math.round(s.t0), n: 5200, laju: 80, per: 13, umur: 1.35, sumber: (tk) => { const k = jejak(tk), E = [], q = Math.min(2.6, Math.max(0, k.terjang - 0.35)); if (q > 0) for (const sd of [-1, 1]) E.push({ kuat: q, p: (R) => { const z = 1.2 + 1.45 * R(); return V(sd * (lebarDi(z) + 0.05), bow(k) - 0.1 + 0.2 * R(), z); }, v: (R) => V(sd * (0.7 + 2.3 * R()) + 0.5, 1.2 + 2.5 * Math.sqrt(q) * R(), -0.4 - 2.2 * R()) });
    if (S.R.H) { const z = -S.R.laju * (tk - S.R.tiba); if (z > -7 && z < 26) E.push({ kuat: 1.0, p: (R) => { const x = (R() - 0.5) * 20; const zz = z - 0.012 * x * x - 0.35 * Math.sin(x * 0.5) - 0.6; return V(x, S.tinggi(x, zz, tk) + 0.05, zz); }, v: (R) => V(0.8 * R(), 0.6 + 1.6 * R(), -S.R.laju * (0.75 + 0.45 * R())) }); }
    const u = tk - has; if (u > 0 && u < 0.5) E.push({ kuat: 3.4 * Math.sin((Math.PI * u) / 0.5), p: (R) => V((R() - 0.5) * 2.6, k.y + 1.1 + 1.5 * R(), 2.9 + 0.7 * R()), v: (R) => V((R() - 0.5) * 2.6, 0.4 + 2.6 * R(), -4.2 - 4.2 * R()) }); return E.length ? E : null; } }) : null; if (sembur) scene.add(sembur.mesh);
  pasangSemua(scene, U); const cam = new THREE.PerspectiveCamera(s.kam.fov, w / h, 0.1, 260), acc = new Accum(r, w, h), arahK = (d, ke) => d.map(([x, f]) => [x, (q) => ke(f(q))]);
  const oK = { ...s.kakek, tenaga: 1, lihat: arahK(s.kakek.lihat, A.keKakek) }, oC = { ...s.cucu, lihat: arahK(s.cucu.lihat, A.keCucu), arah: s.cucu.arah && A.keCucu(s.cucu.arah).add(V(0, 0, -0.4)) }, Tk = V(0, 0, 0);
  const pose = (t) => { const T = t + s.t0, k = jejak(T), api = s.nyala(t) * (0.93 + 0.07 * hidup(T, 31, 11)), K = kl(t), angin = badai ? 0.75 + 0.35 * hidup(T, 6, 2.1) : 0.2 + 0.1 * hidup(T, 6, 1.1); U.uT.value = U.uTs.value = T; SL.uLT.value = T; SL.uKilat.value = K; if (sembur) sembur.mesh.material.uniforms.uKilat.value = K; bolt.visible = K > 0.28;
    const awk = A.set(t, k, { ...oK, angin }, { ...oC, angin }, { nyala: api }); key.position.copy(A.lampu); key.intensity = L.keyI * api * (s.kam.kunci ?? 1); key.target.position.copy(Tk.set(0, 0.95, -0.35).applyMatrix4(A.root.matrixWorld)); pl.position.copy(A.lampu).y -= 0.1; pl.intensity = 1.5 * api; U.uLp.value[0].set(A.lampu.x, A.lampu.y, A.lampu.z, (s.kam.halo ?? 0.34) * api); au.uLampuP.value.copy(A.lampu); au.uLampuK.value = 1.15 * api; au.uTerjang.value = Math.min(1.5, k.terjang); au.uBalik.value.copy(A.root.matrixWorld).invert();
    petirL.intensity = 5.5 * K; scene.environmentIntensity = L.env * (1 + 1.8 * K); dome.target.position.set(0, k.y + 0.8, -0.2);
    const c = kameraShot(s, S, t, T, jejak, studio); cam.position.copy(c.pos); cam.up.copy(c.up); cam.fov = c.fov; cam.lookAt(c.lihat); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (hj) hj.material.uniforms.uC.value.copy(c.pos).lerp(c.lihat, 0.5); scene.updateMatrixWorld(true); info.kontakIK = { kakek: A.KK.check, cucu: A.KC.check }; return { ...c, awk, k }; }; pose(0);
  const ukurF = pengukur(scene, cam, { keeper: A.KK, pengantar: A.KC }, () => ({ bola: [{ p: A.lampu, r: 0.2 }], air: (x, z) => S.tinggi(x, z, U.uT.value) }));
  return { info, async prepare() { const T = performance.now(); r.setRenderTarget(acc.rt); await r.compileAsync(scene, cam); info.compile = Math.round(performance.now() - T); }, render(t, { samples = 32, ukur } = {}) {
    const T0 = performance.now(), c = pose(t); info.muka = ukurF(); if (ukur) return info.muka; if (sembur) info.tetes = sembur.set(t + s.t0 + RANA); info.kapal = Object.fromEntries(Object.entries(c.k).map(([n, v]) => [n, +v.toFixed(2)]));
    acc.render(scene, cam, lights, { samples, aperture: c.apertur, focus: c.fokus, seed: seed + Math.round(t * FPS), grade: style.grade, onSample: (i) => { U.uSampel.value = i; }, gerak: { t, rana: style.rana ?? RANA, langkah: Math.min(8, samples), pose: (q) => pose(q).fokus } });
    r.getContext().finish(); info.ms = Math.round(performance.now() - T0); info.stat = acc.stat; info.gl = r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937);
  }, dispose() { r.dispose(); r.forceContextLoss(); } };
}
