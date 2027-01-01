// Sungai kecil berbatu: layangan berbelok, Arsy menyeberangi batu goyang, robekan kecil muncul.
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp, clamp, rng } from '../../engine/core/util.js';
import { lantai, pohon, semak, dinding, atapMiring, papan, tiang, pagar, bohlam } from '../../engine/world/perangkat.js';
import { warga, kucing, burung } from '../../engine/world/kehidupan.js';
import { lintasan } from '../../engine/motion/lintasan.js';
import { buatLayangan, buatBenang } from '../../engine/fx/benang-layangan.js';
import * as THREE from 'three';

const tokoh = {
  arsy: { dari: 'anak', sebutan: 'Arsy' },
  june: { dari: 'anak', sebutan: 'June', gender: 'perempuan', umur: 'anak', skala: 0.72,
    sosok: { dari: 'kacang', kepala: { hx: 0.185, hy: 0.255, hz: 0.185 }, badan: { h: 0.46, hx: 0.155, hz: 0.125 },
      rok: { p: 0.34, w: [0.145, 0.24], d: [0.11, 0.19] }, rambut: 'kepang', syal: false,
      rLengan: [0.052, 0.044], bahu: [0.105, 0.36, 0], muka: { a: 0.056, b: 0.07, ex: 0.075 }, sepatu: [0.06, 0.042, 0.105] },
    siang: { rambut: '#2a2a3a', jaket: '#f6e3c2', saku: '#e3b57f', rok: '#e8694a', celana: '#f6cf86',
      aksen: '#d94f30', aksen2: '#f0a63a', ujung: '#ffc93f' },
    malam: { rambut: '#1a1a2e', jaket: '#d8b98f', saku: '#b98a5e', rok: '#b84a32', celana: '#c9a86a',
      aksen: '#a83e28', aksen2: '#d98a3a', ujung: '#e0a83f' } },
};
const BATU = [[-1.5, 0.16, 0.35], [-0.75, 0.22, 0.1], [0, 0.18, 0.42], [0.78, 0.24, 0.12], [1.55, 0.16, 0.38]];
// Silinder penghubung dua titik: rel jembatan, joran, tali jemuran.
const silinder = (k, a, b, r, w, jenis = 'kayu') => { const A = V(...a), B = V(...b), d = B.clone().sub(A);
  k.tambah(new THREE.CylinderGeometry(r, r, d.length(), 7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())),
    w, { p: A.clone().lerp(B, 0.5).toArray(), tebal: 2.2, jenis }); };
// Rumpun ilalang/rerumputan: bilah kerucut miring, sebagian berujung cokelat seperti cattail.
function ilalang(k, pal, R, x, z, n, tinggi) { for (let i = 0; i < n; i++) { const h = tinggi * (0.65 + R() * 0.6), px = x + (R() - 0.5) * 0.38, pz = z + (R() - 0.5) * 0.2;
    k.tambah(new THREE.ConeGeometry(0.02, h, 5), pal.daun[i % 3], { p: [px, h / 2, pz], r: [(R() - 0.5) * 0.35, 0, (R() - 0.5) * 0.5], tebal: 1.5, jenis: 'daun' });
    if (tinggi > 0.4 && R() < 0.22) k.tambah(new THREE.SphereGeometry(0.035, 7, 6), { a: '#8a5a3a', b: '#5a3a5e' }, { p: [px, h * 0.92, pz], s: [1, 2.4, 1], tebal: 1.8, jenis: 'kayu' }); } }
// Rumah kampung seberang sungai: dinding berlubang pintu/jendela, atap miring dua bidang, jendela menyala, serambi kecil.
function rumah(k, pal, { x, z, w, h, warna, atap, pintu, asap = false }) {
  const dDari = w * 0.14, dSampai = dDari + 0.44, dAtas = h * 0.72, jDari = w * 0.56, jSampai = jDari + 0.52, jBawah = h * 0.42, jAtas = h * 0.8;
  const dX = x - w / 2 + (dDari + dSampai) / 2, jX = x - w / 2 + (jDari + jSampai) / 2, jY = 0.1 + (jBawah + jAtas) / 2;
  papan(k, { p: [x, 0.06, z - 0.58], u: [w + 0.24, 0.12, 1.4], w: { a: '#9a8a7a', b: '#5a4f5e' }, jenis: 'batu' });
  dinding(k, { dari: [x - w / 2, z], ke: [x + w / 2, z], y: 0.1, tinggi: h, w: warna, bingkai: pal.krem,
    bukaan: [{ dari: dDari, sampai: dSampai, bawah: 0, atas: dAtas }, { dari: jDari, sampai: jSampai, bawah: jBawah, atas: jAtas }] });
  dinding(k, { dari: [x - w / 2, z], ke: [x - w / 2, z - 1.15], y: 0.1, tinggi: h, w: warna });
  dinding(k, { dari: [x + w / 2, z], ke: [x + w / 2, z - 1.15], y: 0.1, tinggi: h, w: warna });
  dinding(k, { dari: [x - w / 2, z - 1.15], ke: [x + w / 2, z - 1.15], y: 0.1, tinggi: h, w: warna });
  for (const gx of [x - w / 2, x + w / 2 - 0.08]) { const segitiga = new THREE.Shape([new THREE.Vector2(-0.62, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0, 0.58)]);
    k.tambah(new THREE.ExtrudeGeometry(segitiga, { depth: 0.08, bevelEnabled: false }).rotateY(Math.PI / 2), warna, { p: [gx, 0.1 + h, z - 0.58], tebal: 2.4, jenis: 'batu' }); }
  atapMiring(k, { x0: x - w / 2 - 0.2, x1: x + w / 2 + 0.2, z0: z + 0.3, z1: z - 0.58, y0: 0.08 + h, y1: 0.68 + h, w: atap, alur: 0.24, w2: pal.krem });
  atapMiring(k, { x0: x - w / 2 - 0.2, x1: x + w / 2 + 0.2, z0: z - 0.58, z1: z - 1.45, y0: 0.68 + h, y1: 0.08 + h, w: atap, alur: 0.24, w2: pal.krem });
  papan(k, { p: [dX, 0.1 + dAtas / 2, z + 0.02], u: [0.44, dAtas, 0.05], w: pintu }); // daun pintu + kenop
  k.tambah(new THREE.SphereGeometry(0.035, 8, 7), pal.mustar, { p: [dX + 0.15, 0.1 + dAtas * 0.52, z + 0.07], tebal: 2, jenis: 'logam' });
  papan(k, { p: [jX, jY, z + 0.01], u: [0.52, jAtas - jBawah, 0.04], w: { a: '#ffe9a8', b: '#ffca5f' }, jenis: 'nyala' }); // kaca jendela menyala
  papan(k, { p: [jX, jY, z + 0.05], u: [0.035, jAtas - jBawah, 0.03], w: pal.krem });
  papan(k, { p: [jX, jY, z + 0.05], u: [0.52, 0.035, 0.03], w: pal.krem });
  for (const s of [-1, 1]) papan(k, { p: [jX + s * 0.4, jY, z + 0.07], u: [0.2, jAtas - jBawah, 0.03], r: [0, s * -0.32, 0], w: pintu }); // daun jendela
  papan(k, { p: [jX, 0.1 + jBawah - 0.04, z + 0.08], u: [0.66, 0.05, 0.14], w: pal.krem }); // ambang jendela
  atapMiring(k, { x0: dX - 0.38, x1: dX + 0.38, z0: z + 0.46, z1: z + 0.02, y0: 0.1 + h * 0.76, y1: 0.1 + h * 0.88, w: atap }); // atap serambi
  for (const s of [-1, 1]) tiang(k, { p: [dX + s * 0.32, 0, z + 0.42], tinggi: 0.1 + h * 0.76, r: 0.035, w: pal.tembok });
  papan(k, { p: [dX, 0.045, z + 0.26], u: [0.62, 0.09, 0.34], w: { a: '#b8a88e', b: '#6a5f72' }, jenis: 'batu' }); // undakan
  for (const s of [-1, 1]) { k.tambah(new THREE.CylinderGeometry(0.11, 0.085, 0.18, 10), pal.koral, { p: [dX + s * 0.42, 0.09, z + 0.3], tebal: 2.2, jenis: 'batu' });
    semak(k, { p: [dX + s * 0.42, 0.16, z + 0.3], s: 0.15, daun: pal.daun, benih: 71 + s }); }
  if (asap) { papan(k, { p: [x + w * 0.28, 0.1 + h + 0.62, z - 0.78], u: [0.22, 0.55, 0.22], w: { a: '#b87a62', b: '#6a4a72' }, jenis: 'batu' });
    for (let i = 0; i < 3; i++) k.tambah(new THREE.SphereGeometry(0.11 + i * 0.045, 9, 7), { a: '#fdf3e0', b: '#a8b4e0' },
      { p: [x + w * 0.28 + i * 0.13, 0.1 + h + 1.02 + i * 0.17, z - 0.78], s: [1.25, 0.8, 1], tebal: 1.6 }); }
}
// Bebek sederhana menghadap +x; dianimasikan berenang bolak-balik di jalurnya.
function bebek(S, { warna, paruh, skala = 1 }) { const g = S.benda((k) => {
    k.tambah(new THREE.SphereGeometry(1, 12, 9), warna, { p: [0, 0.08, 0], s: [0.23, 0.14, 0.16], tebal: 2.6 });
    k.tambah(new THREE.SphereGeometry(0.095, 11, 9), warna, { p: [0.17, 0.23, 0], tebal: 2.6 });
    k.tambah(new THREE.ConeGeometry(0.05, 0.14, 8), paruh, { p: [0.29, 0.21, 0], r: [0, 0, -Math.PI / 2], tebal: 2.2 });
    k.tambah(new THREE.ConeGeometry(0.07, 0.18, 8), warna, { p: [-0.22, 0.16, 0], r: [0, 0, 1.15], tebal: 2.2, jenis: 'daun' });
    for (const s of [-1, 1]) { k.tambah(new THREE.SphereGeometry(1, 10, 8), warna, { p: [-0.02, 0.12, s * 0.14], s: [0.15, 0.07, 0.045], tebal: 2, jenis: 'daun' });
      k.tambah(new THREE.SphereGeometry(0.016, 7, 6), '#2b1636', { p: [0.21, 0.26, s * 0.075], tebal: 0 }); }
  }, { jari: 0.25, penting: false }); g.scale.setScalar(skala); return g; }
function sungai(S) {
  S.langit();
  const R = rng(41), pal = S.pal;
  const air = S.benda((k) => {
    k.tambah(new THREE.BoxGeometry(14, 0.06, 2.5), { a: '#4aa8c9', b: '#2a5a8a' }, { p: [0, -0.04, 0.25], tebal: 1.6, jenis: 'biasa' });
    k.tambah(new THREE.BoxGeometry(14, 0.04, 0.75), { a: '#35779e', b: '#1f4470' }, { p: [0, -0.02, -0.55], tebal: 0 }); // alur dalam di sisi seberang
    for (let i = 0; i < 15; i++)
      k.tambah(new THREE.BoxGeometry(0.45 + (i % 3) * 0.2, 0.02, 0.07), { a: '#dff4ff', b: '#a8c9e8' },
        { p: [-4.9 + i * 0.7, 0.005, -0.78 + (i % 4) * 0.52], tebal: 1.2 });
  }, { jari: 1, penting: false });
  S.tiap((t) => { air.position.x = Math.sin(t * 0.9) * 0.08; });
  S.set((k) => {
    lantai(k, { x0: -7, x1: 7, z0: 1.45, z1: 4.6, w: { a: '#8fc46a', b: '#4a6a4a' } });
    lantai(k, { x0: -7, x1: 7, z0: -7.5, z1: -1.0, w: { a: '#7ab85e', b: '#40603f' } });
    // ---- Lapisan belakang: bukit, rumah kampung seberang sungai, pohon rindang ----
    for (const [x, y, z, sx, sy, w] of [[-2.9, 0.05, -6.3, 2.7, 1.15, '#6a9a5e'], [2.5, 0, -6.7, 3.1, 1.35, '#5e8f58'], [0, 0.15, -7.3, 3.6, 1.6, '#7aa868']])
      k.tambah(new THREE.SphereGeometry(1, 14, 10), { a: w, b: '#3a4a6a' }, { p: [x, y, z], s: [sx, sy, 1.1], tebal: 1.8, jenis: 'daun' });
    rumah(k, pal, { x: -2.05, z: -3.95, w: 1.7, h: 1.5, warna: { a: '#f2d8a7', b: '#8a7ab8' }, atap: pal.koral, pintu: pal.toska, asap: true });
    rumah(k, pal, { x: 0.1, z: -4.45, w: 2.0, h: 1.75, warna: { a: '#f0b98a', b: '#7a68a8' }, atap: pal.toska, pintu: pal.koral, asap: true });
    rumah(k, pal, { x: 2.2, z: -3.9, w: 1.6, h: 1.4, warna: { a: '#cfe0b0', b: '#5f7a8a' }, atap: pal.mustar, pintu: pal.toska });
    papan(k, { p: [0.1, 0.015, -3.05], u: [0.55, 0.03, 2.1], w: { a: '#e0c898', b: '#8a7a72' }, jenis: 'batu' }); // jalan tanah ke rumah tengah
    papan(k, { p: [-1.15, 0.015, -2.35], u: [1.9, 0.03, 0.45], r: [0, 0.32, 0], w: { a: '#e0c898', b: '#8a7a72' }, jenis: 'batu' }); // jalan dari jembatan
    pagar(k, { dari: [-3.6, -2.1], ke: [-0.55, -2.1], tinggi: 0.55, w: pal.krem, w2: pal.mustar });
    pagar(k, { dari: [0.75, -2.1], ke: [3.6, -2.1], tinggi: 0.55, w: pal.krem, w2: pal.mustar });
    tiang(k, { p: [1.15, 0, -3.18], tinggi: 1.6, r: 0.035, w: pal.tembok }); // jemuran warga
    silinder(k, [1.15, 1.55, -3.18], [2.4, 1.45, -3.35], 0.012, pal.jendela, 'logam');
    [[1.45, pal.koral], [1.85, pal.krem], [2.22, pal.toska]].forEach(([x, w], i) =>
      papan(k, { p: [x, 1.28, -3.24 - i * 0.05], u: [0.32, 0.44, 0.02], r: [0.07, 0.14, 0.05 * (i - 1)], w, jenis: 'kain' }));
    for (const [x, z, tinggi, benih, condong] of [[-3.6, -2.8, 3.1, 13, 0.1], [3.9, -3.1, 2.6, 17, -0.12], [-1.55, -2.6, 3.4, 31, 0.08],
      [1.82, -2.8, 3.05, 37, -0.1], [-3.2, -2.35, 2.7, 41, 0.12], [3.3, -2.5, 2.85, 43, -0.08], [-1.9, -5.7, 2.3, 59, 0.06], [1.75, -5.95, 2.5, 61, -0.06]])
      pohon(k, { p: [x, 0, z], tinggi, w: pal.tembok, daun: pal.daun, benih, condong });
    // ---- Lapisan tengah: jembatan kecil di hulu (kiri, diagonal masuk frame) ----
    const A = [-3.4, 1.8], B = [-1.7, -1.7], yawJ = Math.atan2(B[0] - A[0], B[1] - A[1]), perp = [0.899, 0.437];
    const titikJ = (u, geser = 0) => [lerp(A[0], B[0], u) + perp[0] * geser, 0.16 + Math.sin(Math.PI * u) * 0.52, lerp(A[1], B[1], u) + perp[1] * geser];
    for (let i = 0; i <= 10; i++) { const u = i / 10, p = titikJ(u);
      papan(k, { p, u: [0.78, 0.07, 0.36], r: [0, yawJ, 0], w: i % 2 ? pal.mustar : { a: '#c98d54', b: '#7a5a72' } }); }
    for (const s of [-1, 1]) { let atas = null, tengah = null;
      for (let i = 0; i <= 10; i += 2) { const p = titikJ(i / 10, s * 0.36);
        tiang(k, { p, tinggi: 0.55, r: 0.035, w: pal.tembok });
        const a2 = [p[0], p[1] + 0.55, p[2]], t2 = [p[0], p[1] + 0.3, p[2]];
        if (atas) { silinder(k, atas, a2, 0.03, { a: '#a8623f', b: '#5a4590' }); silinder(k, tengah, t2, 0.02, { a: '#a8623f', b: '#5a4590' }); }
        atas = a2; tengah = t2; }
      for (const u of [0.35, 0.65]) { const p = titikJ(u, s * 0.3); tiang(k, { p: [p[0], -0.12, p[2]], tinggi: p[1] + 0.1, r: 0.055, w: pal.tembok }); } }
    for (const u of [0, 1]) { const p = titikJ(u);
      k.tambah(new THREE.SphereGeometry(0.42, 11, 8), { a: '#9a8a7a', b: '#5a4f5e' }, { p: [p[0], 0.02, p[2]], s: [1.3, 0.55, 1.1], tebal: 2.4, jenis: 'batu' }); }
    papan(k, { p: [-2.75, 0.015, 2.0], u: [1.5, 0.03, 0.48], r: [0, -0.14, 0], w: { a: '#e0c898', b: '#8a7a72' }, jenis: 'batu' }); // jalan tanah tepi dekat
    tiang(k, { p: [-1.5, 0, -1.95], tinggi: 1.5, r: 0.04, w: pal.tembok }); // lentera di ujung jembatan
    bohlam(k, { p: [-1.5, 1.38, -1.95], r: 0.07, tali: 0.16, w: pal.tembok, nyala: pal.lampu });
    // ---- Tepi air: semak berlapis, ilalang, kerikil, batu, teratai ----
    for (const [x, z, s, benih] of [[-2.7, -1.75, 0.4, 6], [2.9, 1.9, 0.34, 9], [-2.45, -1.5, 0.34, 15], [-0.85, -1.7, 0.3, 19], [0.75, -1.62, 0.36, 23],
      [2.55, -1.55, 0.42, 27], [-2.25, 1.8, 0.38, 33], [2.35, 1.72, 0.34, 39], [-3.15, -3.3, 0.46, 45], [3.2, -3.25, 0.44, 49], [1.05, -3.55, 0.3, 51]])
      semak(k, { p: [x, 0, z], s, daun: pal.daun, benih });
    for (let x = -2.95; x <= 2.95; x += 0.55) { if (Math.abs(x + 1.18) < 0.4 || Math.abs(x - 1.38) < 0.42) continue; // celah untuk pemancing & kucing
      ilalang(k, pal, R, x + (R() - 0.5) * 0.2, -1.12, 5, 0.52); }
    for (const x of [-2.65, -2.15, 1.4, 1.95, 2.55]) ilalang(k, pal, R, x, 1.34, 6, 0.55);
    for (const x of [-0.95, 0.15, 0.95]) ilalang(k, pal, R, x, 1.42, 4, 0.27); // pendek di depan tokoh, tidak menutupi kaki
    for (let x = -3.1; x <= 3.1; x += 0.37) for (const z of [1.46, -1.04])
      k.tambah(new THREE.SphereGeometry(0.05 + R() * 0.045, 8, 6), R() < 0.5 ? { a: '#b8a88e', b: '#6a5f72' } : { a: '#9a8a7a', b: '#5a4f5e' },
        { p: [x + (R() - 0.5) * 0.16, 0.015, z + (R() - 0.5) * 0.1], s: [1.2, 0.55, 1], tebal: 1.8, jenis: 'batu' });
    for (const [x, y, z] of BATU) {
      k.tambah(new THREE.SphereGeometry(0.42, 12, 9), { a: '#9a8a7a', b: '#5a4f5e' },
        { p: [x, y - 0.18, z], s: [1.15, 0.62, 0.95], tebal: 2.6, jenis: 'batu' });
      k.tambah(new THREE.TorusGeometry(0.46, 0.016, 6, 26), { a: '#eaf7ff', b: '#b8d4f0' }, { p: [x, 0.012, z], r: [Math.PI / 2, 0, 0], s: [1.15, 0.95, 1], tebal: 1.2 }); }
    for (const [x, z, s] of [[-2.55, -0.55, 0.3], [-2.05, 0.95, 0.24], [2.15, -0.7, 0.34], [2.7, 0.75, 0.26], [-2.9, 0.35, 0.38], [3.05, -0.15, 0.3]])
      k.tambah(new THREE.SphereGeometry(s, 11, 8), { a: '#9a8a7a', b: '#5a4f5e' }, { p: [x, s * 0.28, z], s: [1.2, 0.62, 1], tebal: 2.4, jenis: 'batu' });
    k.tambah(new THREE.SphereGeometry(0.42, 11, 8), { a: '#a89a86', b: '#655a6e' }, { p: [1.38, 0.04, -1.3], s: [1.05, 0.62, 0.9], tebal: 2.6, jenis: 'batu' }); // batu kucing
    for (const [x, z] of [[-2.3, -0.78], [-2.05, -0.55], [2.35, 0.95], [2.62, 0.72]]) {
      k.tambah(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 12), pal.daun[1], { p: [x, 0.012, z], tebal: 1.8, jenis: 'daun' });
      k.tambah(new THREE.SphereGeometry(0.045, 8, 7), { a: '#f2a0c0', b: '#c96a9a' }, { p: [x + 0.06, 0.05, z], s: [1, 0.85, 1], tebal: 1.8 }); }
    for (const [x, z, r] of [[-2.5, 2.45, 0.55], [2.45, 2.55, 0.6], [-1.95, 3.25, 0.45], [1.85, 3.35, 0.5], [-2.6, -1.85, 0.5], [2.7, -1.8, 0.55], [0.95, -1.6, 0.4]])
      k.tambah(new THREE.CylinderGeometry(r, r, 0.025, 14), { a: '#a5d47e', b: '#55754f' }, { p: [x, 0.012, z], s: [1.3, 1, 0.85], tebal: 0, jenis: 'daun' });
    for (let i = 0; i < 26; i++) { const jauh = i % 2, x = (R() - 0.5) * 5.6, z = jauh ? -1.55 - R() * 0.9 : 1.65 + R() * 1.1;
      k.tambah(new THREE.SphereGeometry(0.038, 7, 6), [pal.koral, pal.mustar, { a: '#f2a0c0', b: '#c96a9a' }][i % 3], { p: [x, 0.07, z], tebal: 1.4 }); }
    // Perlengkapan warga: joran + pelampung, ember-ember, peti, papan penunjuk
    silinder(k, [-1.38, 0.84, -1.4], [-1.85, 1.34, -0.55], 0.016, { a: '#8a5a3a', b: '#5a3a5e' });
    silinder(k, [-1.85, 1.34, -0.55], [-1.85, 0.04, -0.55], 0.005, pal.krem, 'logam');
    k.tambah(new THREE.SphereGeometry(0.045, 8, 7), pal.koral, { p: [-1.85, 0.03, -0.55], tebal: 1.8 });
    const ember = (x, y, z, w) => { k.tambah(new THREE.CylinderGeometry(0.14, 0.11, 0.26, 12), w, { p: [x, y, z], tebal: 2.4, jenis: 'logam' });
      k.tambah(new THREE.TorusGeometry(0.13, 0.014, 6, 16, Math.PI), pal.jendela, { p: [x, y + 0.13, z], tebal: 1.8, jenis: 'logam' }); };
    ember(-0.8, 0.13, -1.52, pal.toska); ember(-1.9, 0.9, -0.58, pal.koral); ember(1.28, 0.13, -2.5, pal.mustar);
    papan(k, { p: [-2.38, 0.24, 2.1], u: [0.52, 0.48, 0.52], r: [0, 0.3, 0], w: { a: '#c98d54', b: '#7a5a72' } });
    papan(k, { p: [-2.34, 0.62, 2.08], u: [0.4, 0.28, 0.4], r: [0, -0.15, 0], w: pal.toska });
    tiang(k, { p: [1.58, 0, 2.18], tinggi: 0.98, r: 0.04, w: pal.tembok });
    papan(k, { p: [1.44, 0.86, 2.18], u: [0.56, 0.14, 0.04], r: [0, 0.22, 0.05], w: pal.krem });
    papan(k, { p: [1.7, 0.66, 2.18], u: [0.48, 0.13, 0.04], r: [0, -0.18, -0.04], w: pal.mustar });
    // ---- Lapisan depan: daun/batu rendah di tepi bawah frame, jauh dari jalur batu ----
    pohon(k, { p: [-2.95, 0, 2.5], tinggi: 2.9, w: pal.tembok, daun: pal.daun, benih: 47, condong: 0.14 });
    pohon(k, { p: [3.0, 0, 2.35], tinggi: 2.65, w: pal.tembok, daun: pal.daun, benih: 53, condong: -0.14 });
    semak(k, { p: [-1.1, 0, 3.08], s: 0.3, daun: pal.daun, benih: 67 });
    semak(k, { p: [1.14, 0, 3.14], s: 0.27, daun: pal.daun, benih: 73 });
    k.tambah(new THREE.SphereGeometry(0.34, 11, 8), { a: '#9a8a7a', b: '#5a4f5e' }, { p: [1.28, 0.05, 2.95], s: [1.25, 0.55, 1], tebal: 2.4, jenis: 'batu' });
    silinder(k, [-1.88, 0.13, 2.92], [-0.98, 0.13, 2.62], 0.13, { a: '#a8623f', b: '#5a4590' }); // batang tumbang
    for (const [x, z] of [[-1.55, 2.82], [-1.38, 2.76]])
      k.tambah(new THREE.ConeGeometry(0.07, 0.07, 9), pal.koral, { p: [x, 0.29, z], tebal: 2 }); // jamur di batang
    ilalang(k, pal, R, -0.74, 3.3, 6, 0.34); ilalang(k, pal, R, 0.8, 3.34, 6, 0.3);
    ilalang(k, pal, R, -1.28, 2.98, 7, 0.42); ilalang(k, pal, R, 1.34, 3.02, 7, 0.4);
  });
  // ---- Kehidupan bergerak: warga beraktivitas, kucing di batu, bebek, burung, riak ----
  const w = warga(S.T, [
    { p: V(-1.18, 0, -1.48), s: 1.5, c: pal.mustar },        // memancing di seberang
    { p: V(-2.18, 0.56, -0.72), s: 1.45, c: pal.koral },     // membawa ember menyeberangi jembatan
    { p: V(-0.98, 0, -3.82), s: 1.35, c: pal.toska },        // di depan rumah tengah
    { p: V(1.62, 0, -2.42), s: 0.95, c: pal.koral },         // anak dekat jemuran
  ], pal);
  S.tambah({ root: w.root }); S.tiap((t) => w.set(t));
  const kuc = kucing(S.T); kuc.g.scale.setScalar(1.45); S.tambah({ root: kuc.g });
  S.tiap((t) => kuc.set({ p: V(1.38, 0.28, -1.3), hadap: 0.35, duduk: 1, t, kepala: [Math.sin(t * 0.7) * 0.45, 0.18] }));
  const bebekL = [
    { g: bebek(S, { warna: { a: '#fdf6e3', b: '#b8c4e8' }, paruh: { a: '#f2994a', b: '#c96a4a' } }), x: -0.85, z: -0.62, amp: 0.6, laju: 0.32, fase: 0 },
    { g: bebek(S, { warna: { a: '#ffe9a8', b: '#d8b878' }, paruh: { a: '#f2994a', b: '#c96a4a' }, skala: 0.55 }), x: -1.38, z: -0.48, amp: 0.6, laju: 0.32, fase: -0.6 },
    { g: bebek(S, { warna: { a: '#f6cf86', b: '#a88ab8' }, paruh: pal.koral, skala: 0.9 }), x: 2.05, z: 0.92, amp: 0.45, laju: 0.27, fase: 2.1 },
  ];
  S.tiap((t) => { for (const b of bebekL) { const u = t * b.laju + b.fase;
    const dx = Math.cos(u) * b.amp * b.laju, dz = Math.cos(u * 0.7) * 0.056 * b.laju;
    b.g.position.set(b.x + Math.sin(u) * b.amp, 0.02 + Math.sin(t * 3 + b.fase) * 0.015, b.z + Math.sin(u * 0.7) * 0.08);
    b.g.rotation.set(0, Math.atan2(-dz, dx), Math.sin(t * 2.4 + b.fase) * 0.05); } });
  const riak = BATU.map(([x, , z]) => { const g = S.benda((k) =>
    k.tambah(new THREE.TorusGeometry(0.52, 0.012, 6, 28), { a: '#dff4ff', b: '#a8c9e8' }, { r: [Math.PI / 2, 0, 0], tebal: 1 }), { jari: 0.5, penting: false });
    g.position.set(x, 0.014, z); return g; });
  S.tiap((t) => riak.forEach((g, i) => { const s = 1 + 0.16 * Math.sin(t * 2.2 + i * 1.3); g.scale.set(s * 1.15, 1, s * 0.95); }));
  const kawanan = burung(S.T, pal.jendela, 5, 7); S.tambah({ root: kawanan.root });
  S.tiap((t) => kawanan.set(t, V(-2.4, 3.65, -3.9), 1));
}
const kiteAt = (t, a, b, lama) => V(lerp(a[0], b[0], clamp(t / lama)) + Math.sin(t * 2.4) * 0.13,
  lerp(a[1], b[1], clamp(t / lama)) + Math.sin(t * 3.4) * 0.07, lerp(a[2], b[2], clamp(t / lama)));
function terbang(kite, benang, t, a, b, lama, kaki) {
  const p = kiteAt(t, a, b, lama);
  kite.position.copy(p);
  kite.rotation.set(Math.sin(t * 2.6) * 0.16, 0.45, Math.sin(t * 3.1) * 0.34);
  benang.regang(kaki, p.clone().add(V(0, -0.3, 0)));
  return p;
}

export default adegan({
  id: 'sungai-batu', untuk: 'runaway-kite',
  keterangan: 'Sungai kecil berbatu sore tempat Arsy menyeberang tanpa merobek layangan.',
  tokoh,
  lakon: {
    belok: { lama: 4, set: 'sungai-sore', pelaku: 'arsy', benda: 'layangan',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 1.9 },
      bangun(S) {
        sungai(S);
        const kite = buatLayangan(S), benang = buatBenang(S);
        const arsy = S.aktor('arsy', { tempat: V(-0.7, 0, 1.85), hadap: 0.9, emosi: [[0, 'bangga'], [1.9, 'kaget'], [3.2, 'curiga']],
          kunci: [[0.3, 1.4, { yaw: -0.7, pitch: -0.3, gy: 0.4 }], [2.0, 1.4, { yaw: 0.8, pitch: -0.35, gy: 0.45 }]] });
        S.aktor('june', { tempat: V(-1.75, 0, 1.7), hadap: 1.0, emosi: [[0, 'curiga'], [2, 'kaget']], fokus: 'arsy' });
        arsy.tangan = [-1, 1].map((s) => (t) => arsy.bebas(t, s, { tangan: 'genggam', lengan: [-1.7, 0.45, 0.5] }));
        return (t) => { terbang(kite, benang, t, [-1.6, 3.1, -1.3], [1.9, 3.25, -1.5], 4, V(-0.55, 0.16, 1.8)); };
      },
      kamera: { utama: { ukuran: 'luas', di: () => ({ pos: V(-0.15, 1.8, 5.8), lihat: V(-0.25, 1.2, -0.2), fov: 38 }) } } },
    batu: { lama: 5, set: 'sungai-sore', pelaku: 'arsy', benda: 'batu',
      aset: ['arsy', 'june', 'layangan', 'batu'], titik: { puncak: 2.5 },
      bangun(S) {
        sungai(S);
        const kite = buatLayangan(S), benang = buatBenang(S);
        const r = lintasan([-2.15, 0, 0.4], [
          { move: 'gap', to: BATU[0] }, { move: 'gap', to: BATU[1] }, { move: 'gap', to: BATU[2] },
          { move: 'gap', to: BATU[3] }, { move: 'gap', to: BATU[4] },
          { move: 'gap', to: [2.2, 0, 0.45] }, { move: 'rem' }], { hadap: Math.PI / 2 });
        S.aktor('arsy', { aksi: r, emosi: [[0, 'takut'], [2.5, 'kaget'], [4.2, 'lega']],
          fokus: (t) => kiteAt(t, [-1.2, 3.15, -1.4], [2.4, 3.3, -1.6], 5) });
        S.aktor('june', { tempat: V(-2.7, 0, 1.75), hadap: 1.15, emosi: [[0, 'takut'], [3.6, 'senang']], fokus: 'arsy' });
        return (t) => {
          const a = r.akar(Math.min(t, r.lama));
          terbang(kite, benang, t, [-1.2, 3.15, -1.4], [2.4, 3.3, -1.6], 5, V(a.x, a.y + 0.16, a.z));
          S.info.hentak = r.contacts.filter((c) => c.kuat > 0.55);
        };
      },
      kamera: { utama: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(-0.9, 0.9, clamp(t / 5)), 1.75, 5.6), lihat: V(lerp(-0.8, 0.9, clamp(t / 5)), 1.1, -0.2), fov: 38 }) } } },
    robek: { lama: 4, set: 'sungai-sore', pelaku: 'arsy', benda: 'layangan',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 1.8 },
      bangun(S) {
        sungai(S);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        // Reaksi robekan dibaca dari benang yang mengendur di tangan Arsy sendiri:
        // layangan ada di belakang badannya, jadi tatapan ke sana tidak akan terbaca.
        const arsy = S.aktor('arsy', { tempat: V(0.55, 0, 1.8), hadap: 0.35, emosi: [[0, 'geram'], [1.8, 'kaget'], [3, 'lega']],
          fokus: (t) => V(0.95, 0.78 - 0.12 * clamp((t - 1.8) / 0.9), 2.95) });
        S.aktor('june', { tempat: V(-0.65, 0, 1.65), hadap: 0.8, emosi: [[0, 'teriak'], [2.6, 'lega']], fokus: 'arsy' });
        arsy.tangan = [-1, 1].map((s) => (t) => {
          const u = clamp((t - 1.8) / 0.9);
          return arsy.bebas(t, s, { tangan: u > 0.5 ? 'terbuka' : 'genggam', lengan: [lerp(-1.9, -0.5, u), lerp(0.35, 0.9, u), 0.5] });
        });
        return (t) => { terbang(kite, benang, t, [1.5, 2.75, -0.9], [1.85, 2.95, -1.1], 4, V(0.65, 0.16, 1.75)); };
      },
      kamera: { utama: { ukuran: 'sedang', di: () => ({ pos: V(1.7, 1.45, 4.1), lihat: V(0.55, 1.15, 0.6), fov: 37 }) } } },
  },
});
