// Lorong jemuran: Arsy berlari mundur, benang menyapu seprai, ia melompati keranjang cucian.
// Lorongnya dunia kampung berlapis: jemuran depan, jemuran belakang, rumah-rumah
// berpintu/jendela menyala beratap, rumah jauh di atas atap, warga, kucing, burung.
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp, clamp } from '../../engine/core/util.js';
import { lantai, dinding, tiang, papan, bangku, pagar, atapMiring, pohon, semak, bohlam } from '../../engine/world/perangkat.js';
import { warga, burung, kucing } from '../../engine/world/kehidupan.js';
import { lintasan, ikuti } from '../../engine/motion/lintasan.js';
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
  // Ibu jemuran: sosok ibu sungguhan (rok lebar + selendang celemek krem), bukan jangkung —
  // siluet lonceng pendek-sanggul, beda nyata dari dua laki-laki dewasa lain.
  'ibu-jemuran': { dari: 'ibu', sebutan: 'Laundry Lady', gender: 'perempuan', umur: 'dewasa', skala: 0.92,
    sosok: { dari: 'ibu', rambut: 'sanggul', kuncir: false, badan: { hx: 0.195, hz: 0.14 },
      rok: { p: 0.52, w: [0.17, 0.33], d: [0.13, 0.27] }, kepala: { hx: 0.152, hy: 0.172 }, selendang: true },
    siang: { rambut: '#5a3a2a', jaket: '#f0b23e', celana: '#2a8c8a', rok: '#2a8c8a', aksen: '#fff3d6' },
    malam: { rambut: '#3a2a3a', jaket: '#b8842e', celana: '#1f5a58', rok: '#1f5a58', aksen: '#e8d9b8' } },
};

// Lintasan di modul supaya bangun() dan kamera memakai jalur yang sama persis:
// kamera mengikuti Arsy, bukan mengejar lerp yang baru sampai setelah ia berhenti.
const rMundur = lintasan([1.7, 0, 0.55], [{ move: 'sprint', to: [-1.15, 0, 0.25], laju: 1.05 }, { move: 'rem' }], { hadap: -Math.PI / 2 });
// June mengejar di belakang Arsy: geser +1,2 di x dan -0,25 di z dari lintasan Arsy.
const rJuneMundur = lintasan([2.9, 0, 0.3], [{ move: 'sprint', to: [0.05, 0, 0], laju: 1.05 }, { move: 'rem' }], { hadap: -Math.PI / 2 });
const rSeprai = lintasan([-1.75, 0, 0.5], [
  { move: 'sprint', to: [-0.55, 0, 0.45], laju: 1.05 },
  { move: 'hurdle', to: [1.15, 0, 0.4], top: 0.48, tinggi: 0.78 },
  // Mendarat langsung tancap gas melewati seprai sebelum angin menyeretnya lagi.
  { move: 'sprint', to: [2.55, 0, 0.35], laju: 3.0 },
  { move: 'rem' }], { hadap: Math.PI / 2 });

// --- Perabot lorong, dibangun dari perangkat.js ---

// Jendela menyala di muka rumah (z = bidang dinding): kaca lampu, palang, daun jendela, ambang.
function jendelaNyala(k, S, x, y, z, w = 0.78, h = 0.92, daun = S.pal.toska) {
  papan(k, { p: [x, y, z + 0.01], u: [w + 0.16, h + 0.16, 0.07], w: S.pal.krem, jenis: 'kayu' });
  papan(k, { p: [x, y, z + 0.03], u: [w, h, 0.04], w: S.pal.lampu, jenis: 'nyala' });
  papan(k, { p: [x, y, z + 0.06], u: [0.035, h, 0.03], w: S.pal.jendela });
  papan(k, { p: [x, y + 0.04, z + 0.06], u: [w, 0.035, 0.03], w: S.pal.jendela });
  for (const s of [-1, 1])
    papan(k, { p: [x + s * (w / 2 + 0.17), y, z + 0.07], u: [0.3, h + 0.04, 0.035], r: [0, s * -0.38, 0], w: daun, jenis: 'kayu' });
  papan(k, { p: [x, y - h / 2 - 0.1, z + 0.09], u: [w + 0.34, 0.07, 0.2], w: S.pal.krem, jenis: 'batu' });
}
// Pintu berwarna dengan kaca menyala, kenop, undakan, dan tenda kecil.
function pintuNyala(k, S, x, z, warna, tenda) {
  papan(k, { p: [x, 0.96, z + 0.01], u: [0.86, 1.92, 0.07], w: warna, jenis: 'kayu' });
  papan(k, { p: [x, 1.44, z + 0.055], u: [0.46, 0.54, 0.03], w: S.pal.lampu, jenis: 'nyala' });
  papan(k, { p: [x, 1.44, z + 0.075], u: [0.03, 0.54, 0.025], w: S.pal.jendela });
  papan(k, { p: [x, 0.62, z + 0.055], u: [0.58, 0.66, 0.025], w: S.pal.krem, jenis: 'kayu' });
  k.tambah(new THREE.SphereGeometry(0.035, 10, 8), S.pal.mustar, { p: [x + 0.31, 0.98, z + 0.08], tebal: 2, jenis: 'logam' });
  papan(k, { p: [x, 0.05, z + 0.3], u: [1.1, 0.1, 0.52], w: S.pal.ubin[1], jenis: 'batu' });
  papan(k, { p: [x, 2.1, z + 0.24], u: [1.2, 0.05, 0.58], r: [0.42, 0, 0], w: tenda, jenis: 'kain' });
}
// Satu rumah muka lorong: dinding berlubang pintu/jendela sungguhan, atap miring beralur.
function rumah(k, S, { x0, x1, tinggi, warna, atap, pintu, jendela, atas, hias }) {
  const bukaan = [{ dari: pintu - 0.43 - x0, sampai: pintu + 0.43 - x0, bawah: 0, atas: 1.92 },
    ...jendela.map((x) => ({ dari: x - 0.39 - x0, sampai: x + 0.39 - x0, bawah: 1.18, atas: 2.1 }))];
  dinding(k, { dari: [x0, -3.2], ke: [x1, -3.2], tinggi, w: warna, bingkai: S.pal.krem, bukaan });
  pintuNyala(k, S, pintu, -3.2, S.pal.toska, atap);
  for (const x of jendela) jendelaNyala(k, S, x, 1.64, -3.2, 0.78, 0.92, atap);
  if (atas) jendelaNyala(k, S, atas, tinggi - 0.62, -3.2, 0.6, 0.62, S.pal.koral);
  atapMiring(k, { x0: x0 - 0.18, x1: x1 + 0.18, z0: -4.05, z1: -2.86, y0: tinggi + 0.62, y1: tinggi + 0.08, w: atap, alur: 0.34, w2: S.pal.jendela });
  papan(k, { p: [(x0 + x1) / 2, tinggi + 0.65, -4.02], u: [x1 - x0 + 0.3, 0.09, 0.14], w: S.pal.krem, jenis: 'batu' });
  const mx = (x0 + x1) / 2;
  if (hias === 'cerobong') {
    papan(k, { p: [mx - 0.7, tinggi + 0.72, -3.7], u: [0.34, 0.85, 0.34], w: S.pal.tembok, jenis: 'batu' });
    papan(k, { p: [mx - 0.7, tinggi + 1.18, -3.7], u: [0.46, 0.09, 0.46], w: S.pal.krem, jenis: 'batu' });
  } else if (hias === 'tandon') {
    k.tambah(new THREE.CylinderGeometry(0.34, 0.34, 0.62, 18), S.pal.toska, { p: [mx + 0.65, tinggi + 0.85, -3.75], tebal: 3, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 18), S.pal.krem, { p: [mx + 0.65, tinggi + 1.19, -3.75], tebal: 2.6 });
    for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]])
      papan(k, { p: [mx + 0.65 + dx, tinggi + 0.42, -3.75 + dz], u: [0.06, 0.3, 0.06], w: S.pal.jendela });
  } else if (hias === 'antena') {
    tiang(k, { p: [mx + 0.8, tinggi + 0.4, -3.8], tinggi: 1.15, r: 0.022, w: S.pal.jendela, jenis: 'logam' });
    for (const [dy, l] of [[0.95, 0.85], [0.68, 0.62], [0.42, 0.42]])
      papan(k, { p: [mx + 0.8, tinggi + 0.4 + dy, -3.8], u: [l, 0.03, 0.03], w: S.pal.jendela, jenis: 'logam' });
  }
}
// Rumah jauh yang menyembul di atas atap rumah muka, jendelanya menyala kecil-kecil.
function rumahJauh(k, S, x, lebar, tinggi, warna, atap) {
  papan(k, { p: [x, tinggi / 2, -5.7], u: [lebar, tinggi, 1.1], w: warna, jenis: 'batu' });
  atapMiring(k, { x0: x - lebar / 2 - 0.15, x1: x + lebar / 2 + 0.15, z0: -6.4, z1: -5.0, y0: tinggi + 0.55, y1: tinggi + 0.05, w: atap, alur: 0.4, w2: S.pal.jendela });
  for (const y of [tinggi - 0.75, tinggi - 1.55])
    for (let i = -1; i <= 1; i++)
      if ((i + Math.round(y * 10)) % 2 === 0)
        papan(k, { p: [x + i * lebar * 0.3, y, -5.12], u: [0.34, 0.44, 0.05], w: S.pal.lampu, jenis: 'nyala' });
}
// Rumah samping yang menutup ujung lorong; pintu/jendela menyala di sisi dalam dan muka depan.
function rumahSamping(k, S, sisi, warna, atap) {
  const cx = sisi * 5.45;
  papan(k, { p: [cx, 1.55, -1.7], u: [2.0, 3.1, 3.1], w: warna, jenis: 'batu' });
  papan(k, { p: [cx, 3.3, -1.7], u: [2.55, 0.09, 3.55], r: [0, 0, sisi * -0.2], w: atap, jenis: 'logam' });
  papan(k, { p: [sisi * 4.43, 0.92, -2.4], u: [0.06, 1.84, 0.82], w: S.pal.toska, jenis: 'kayu' });
  papan(k, { p: [sisi * 4.41, 1.45, -2.4], u: [0.05, 0.5, 0.44], w: S.pal.lampu, jenis: 'nyala' });
  papan(k, { p: [sisi * 4.42, 1.78, -1.05], u: [0.06, 0.95, 0.8], w: S.pal.krem, jenis: 'kayu' });
  papan(k, { p: [sisi * 4.4, 1.78, -1.05], u: [0.05, 0.8, 0.65], w: S.pal.lampu, jenis: 'nyala' });
  papan(k, { p: [cx - sisi * 0.38, 1.82, -0.12], u: [0.86, 1.0, 0.06], w: S.pal.krem, jenis: 'kayu' });
  papan(k, { p: [cx - sisi * 0.38, 1.82, -0.1], u: [0.7, 0.85, 0.05], w: S.pal.lampu, jenis: 'nyala' });
  papan(k, { p: [cx + sisi * 0.48, 0.92, -0.12], u: [0.78, 1.84, 0.06], w: atap, jenis: 'kayu' });
}
function potTanaman(k, S, x, z, s = 1, warna = S.pal.koral, y = 0) {
  k.tambah(new THREE.CylinderGeometry(0.17 * s, 0.125 * s, 0.3 * s, 14), warna, { p: [x, y + 0.15 * s, z], tebal: 3, jenis: 'batu' });
  k.tambah(new THREE.CylinderGeometry(0.19 * s, 0.19 * s, 0.07 * s, 14), warna, { p: [x, y + 0.31 * s, z], tebal: 2.8, jenis: 'batu' });
  semak(k, { p: [x, y + 0.3 * s, z], s: 0.36 * s, daun: S.pal.daun, benih: Math.round((x + 12) * 7 + (z + 6) * 3) });
}
function ember(k, S, x, z, warna) {
  k.tambah(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 16), warna, { p: [x, 0.17, z], tebal: 3, jenis: 'logam' });
  k.tambah(new THREE.CylinderGeometry(0.175, 0.175, 0.03, 16), { a: '#9fd8d2', b: '#4a7ab8' }, { p: [x, 0.325, z], tebal: 1.6, jenis: 'nyala' });
  k.tambah(new THREE.TorusGeometry(0.19, 0.018, 8, 20, Math.PI), S.pal.jendela, { p: [x, 0.34, z], tebal: 2, jenis: 'logam' });
}
function sapu(k, S, x, z, miring) {
  papan(k, { p: [x, 0.78, z], u: [0.045, 1.55, 0.045], r: [0.2, 0, miring], w: S.pal.mustar, jenis: 'kayu' });
  papan(k, { p: [x - miring * 0.55, 0.17, z + 0.16], u: [0.36, 0.36, 0.1], r: [0.2, 0, miring], w: S.pal.daun[1], jenis: 'daun' });
  papan(k, { p: [x - miring * 0.38, 0.38, z + 0.12], u: [0.2, 0.09, 0.12], r: [0.2, 0, miring], w: S.pal.koral, jenis: 'kain' });
}
function peti(k, S, x, z, warna, putar = 0) {
  papan(k, { p: [x, 0.28, z], u: [0.78, 0.56, 0.6], r: [0, putar, 0], w: warna, jenis: 'kayu' });
  papan(k, { p: [x + 0.06, 0.78, z - 0.04], u: [0.64, 0.44, 0.52], r: [0, putar + 0.22, 0], w: S.pal.krem, jenis: 'kayu' });
  k.tambah(new THREE.SphereGeometry(0.24, 10, 8), S.pal.toska, { p: [x - 0.05, 1.06, z], s: [1.2, 0.5, 0.9], tebal: 2, jenis: 'kain' });
}

function lorong(S, sepraiGerak) {
  S.langit();
  const kain = [];
  S.set((k) => {
    // Tanah: ubin lorong, jalur lari terang di z sekitar 0,4, selokan dan batu pijakan.
    lantai(k, { x0: -7, x1: 7, z0: -4.4, z1: 3.9, w: { a: '#d9b98a', b: '#7a6a52' }, garis: 0.95, w2: { a: '#b89468', b: '#5f5040' } });
    lantai(k, { x0: -6.4, x1: 6.4, z0: -0.72, z1: 1.18, y: 0.015, w: S.pal.ubin[0], garis: 0.8, w2: S.pal.ubin[1] });
    lantai(k, { x0: -6.4, x1: 6.4, z0: -1.04, z1: -0.8, y: 0.02, w: { a: '#5f8a86', b: '#33506e' } });
    for (let i = 0; i < 9; i++)
      papan(k, { p: [-4.4 + i * 1.1, 0.025, -1.92 + (i % 2) * 0.16], u: [0.58, 0.05, 0.4], r: [0, (i % 3 - 1) * 0.14, 0], w: S.pal.ubin[i % 2], jenis: 'batu' });
    for (const [x, z, s] of [[-3.15, 1.0, 0.5], [3.2, 1.25, 0.62], [-1.35, -1.55, 0.4]])
      k.tambah(new THREE.CylinderGeometry(s, s, 0.02, 20), { a: '#bfe3e0', b: '#5a7ab8' }, { p: [x, 0.025, z], s: [1.25, 1, 0.7], tebal: 1.2, jenis: 'nyala' });

    // Lapisan terjauh dan penutup samping, lalu deret rumah muka lorong.
    rumahJauh(k, S, -4.7, 2.7, 4.25, S.pal.rumah[4], S.pal.toska);
    rumahJauh(k, S, -1.1, 3.1, 4.6, S.pal.rumah[5], S.pal.koral);
    rumahJauh(k, S, 2.7, 2.9, 4.3, S.pal.rumah[3], S.pal.mustar);
    rumahJauh(k, S, 5.9, 2.4, 4.5, S.pal.rumah[1], S.pal.toska);
    rumahSamping(k, S, -1, S.pal.rumah[4], S.pal.mustar);
    rumahSamping(k, S, 1, S.pal.rumah[5], S.pal.koral);
    rumah(k, S, { x0: -6.2, x1: -3.2, tinggi: 2.9, warna: S.pal.rumah[3], atap: S.pal.koral, pintu: -5.15, jendela: [-3.95], atas: -5.15, hias: 'cerobong' });
    rumah(k, S, { x0: -3.2, x1: -0.4, tinggi: 3.35, warna: S.pal.rumah[1], atap: S.pal.toska, pintu: -2.5, jendela: [-1.25], atas: -2.5, hias: 'antena' });
    rumah(k, S, { x0: -0.4, x1: 2.4, tinggi: 3.05, warna: S.pal.rumah[2], atap: S.pal.mustar, pintu: 1.55, jendela: [0.35], atas: 1.55, hias: 'tandon' });
    rumah(k, S, { x0: 2.4, x1: 6.2, tinggi: 3.5, warna: S.pal.rumah[0], atap: S.pal.toska, pintu: 4.65, jendela: [3.3], atas: 5.35, hias: 'cerobong' });

    // Kawat lampu festoon di muka rumah dan pohon di sudut-sudut lorong.
    papan(k, { p: [0, 2.94, -2.9], u: [9.8, 0.025, 0.025], w: S.pal.jendela, jenis: 'logam' });
    for (let i = 0; i < 9; i++)
      bohlam(k, { p: [-4.4 + i * 1.1, 2.68, -2.9], r: 0.045, tali: 0.22, w: i % 2 ? S.pal.toska : S.pal.koral, nyala: S.pal.lampu });
    pohon(k, { p: [-4.3, 0, -2.8], tinggi: 3.6, w: S.pal.tembok, daun: S.pal.daun, benih: 7 });
    pohon(k, { p: [4.18, 0, -2.78], tinggi: 3.2, w: S.pal.tembok, daun: S.pal.daun, benih: 11, condong: -0.13 });
    for (const [x, s] of [[-5.75, 0.34], [-1.85, 0.3], [0.95, 0.32], [2.85, 0.3], [5.85, 0.36]])
      semak(k, { p: [x, 0, -2.88], s, daun: S.pal.daun, benih: Math.round(x * 5 + 40) });

    // Tembok rendah tempat kucing duduk, pagar ujung lorong.
    dinding(k, { dari: [-4.25, -2.62], ke: [-3.15, -2.62], tinggi: 0.92, w: S.pal.tembok, bingkai: S.pal.krem });
    papan(k, { p: [-3.7, 0.96, -2.62], u: [1.28, 0.09, 0.32], w: S.pal.krem, jenis: 'batu' });
    for (const x of [-4.25, -3.15]) {
      papan(k, { p: [x, 0.55, -2.62], u: [0.2, 1.1, 0.24], w: S.pal.tembok, jenis: 'batu' });
      k.tambah(new THREE.SphereGeometry(0.11, 12, 10), S.pal.mustar, { p: [x, 1.18, -2.62], tebal: 2.4, jenis: 'batu' });
    }
    pagar(k, { dari: [-4.4, -0.95], ke: [-3.3, -0.95], tinggi: 0.72, w: S.pal.krem, w2: S.pal.mustar });
    pagar(k, { dari: [3.3, -0.95], ke: [4.4, -0.95], tinggi: 0.72, w: S.pal.krem, w2: S.pal.toska });

    // Baris jemuran depan (seprai putih di tengah) dan baris kedua yang lebih jauh.
    for (const x of [-2.6, 0, 2.6]) tiang(k, { p: [x, 0, -1.15], tinggi: 2.15, r: 0.045, w: S.pal.krem });
    papan(k, { p: [0, 2.12, -1.15], u: [5.6, 0.035, 0.035], w: { a: '#3a2a4a', b: '#3a2a4a' } });
    for (const x of [-4.4, -1.5, 1.4, 4.4]) tiang(k, { p: [x, 0, -2.35], tinggi: 2.55, r: 0.04, w: S.pal.krem });
    papan(k, { p: [0, 2.52, -2.35], u: [9.2, 0.03, 0.03], w: { a: '#3a2a4a', b: '#3a2a4a' } });
    for (let i = 0; i < 13; i++) {
      papan(k, { p: [-2.7 + i * 0.45, 2.16, -1.15], u: [0.035, 0.09, 0.05], w: i % 2 ? S.pal.mustar : S.pal.koral, jenis: 'kayu' });
      papan(k, { p: [-4.4 + i * 0.73, 2.56, -2.35], u: [0.035, 0.09, 0.05], w: i % 2 ? S.pal.toska : S.pal.mustar, jenis: 'kayu' });
    }

    // Perabot hidup lorong, semuanya di belakang jalur Arsy (z <= -0,8).
    bangku(k, { p: [-2.72, 0, -2.02], panjang: 1.3, w: S.pal.toska, sandaran: true });
    bangku(k, { p: [3.38, 0, -2.05], panjang: 1.15, w: S.pal.mustar, r: -0.16, sandaran: true });
    papan(k, { p: [-3.05, 0.47, -2.02], u: [0.42, 0.09, 0.3], w: S.pal.koral, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.045, 0.035, 0.09, 12), S.pal.krem, { p: [-2.35, 0.47, -2.0], tebal: 2.4 });
    ember(k, S, -0.95, -0.92, S.pal.toska);
    ember(k, S, 2.48, -1.82, S.pal.koral);
    k.tambah(new THREE.CylinderGeometry(0.14, 0.11, 0.26, 14), S.pal.mustar, { p: [-0.62, 0.12, -0.98], r: [0, 0, 1.25], tebal: 2.6, jenis: 'logam' });
    sapu(k, S, -0.12, -2.98, 0.24);
    sapu(k, S, 2.78, -2.98, -0.2);
    peti(k, S, -4.62, -2.28, S.pal.toska, 0.1);
    peti(k, S, 4.78, -2.32, S.pal.mustar, -0.12);
    for (const [x, z, s, w] of [[-5.55, -2.78, 1.1, S.pal.koral], [-3.55, -2.82, 0.9, S.pal.mustar], [-1.72, -2.8, 1.0, S.pal.toska],
      [0.82, -2.82, 0.9, S.pal.koral], [2.18, -2.8, 1.05, S.pal.mustar], [3.95, -2.82, 0.9, S.pal.toska], [5.55, -2.78, 1.15, S.pal.koral],
      [-3.05, -1.55, 0.8, S.pal.mustar], [2.95, -1.5, 0.8, S.pal.koral]])
      potTanaman(k, S, x, z, s, w);
    // Pot kecil di ambang jendela muka.
    potTanaman(k, S, -1.5, -3.02, 0.55, S.pal.koral, 1.08);
    potTanaman(k, S, 0.6, -3.02, 0.55, S.pal.toska, 1.08);
    potTanaman(k, S, 3.05, -3.02, 0.55, S.pal.mustar, 1.08);

    // Foreground di tepi ekstrem saja (x sekitar +-3,4, z depan): membingkai, tak menutupi jalur.
    tiang(k, { p: [-3.35, 0, 1.85], tinggi: 2.7, r: 0.05, w: S.pal.krem });
    papan(k, { p: [-3.35, 2.66, 1.85], u: [1.05, 0.04, 0.04], w: { a: '#3a2a4a', b: '#3a2a4a' } });
    tiang(k, { p: [3.6, 0, 2.0], tinggi: 2.5, r: 0.05, w: S.pal.krem });
    papan(k, { p: [3.6, 2.47, 2.0], u: [0.9, 0.04, 0.04], w: { a: '#3a2a4a', b: '#3a2a4a' } });
    potTanaman(k, S, 3.35, 1.78, 1.7, S.pal.mustar);
    potTanaman(k, S, -3.15, 2.1, 1.25, S.pal.toska);
  });
  // Seprai dan kain warna sebagai benda agar bisa berkibar tertiup angin.
  const buatKain = (x, lebar, tinggi, warna, y = 2.1, z = -1.15) => {
    const g = S.benda((k) => {
      k.tambah(new THREE.BoxGeometry(lebar, tinggi, 0.025), warna, { p: [0, -tinggi / 2, 0], tebal: 2.2, jenis: 'kain' });
      k.tambah(new THREE.BoxGeometry(lebar, 0.07, 0.03), S.pal.koral, { p: [0, -tinggi + 0.05, 0.005], tebal: 1.8, jenis: 'kain' });
    }, { jari: lebar / 2, penting: false });
    g.position.set(x, y, z);
    kain.push(g);
    return g;
  };
  const seprai = buatKain(0.55, 1.55, 1.25, { a: '#fffaf0', b: '#e8e0d0' });
  buatKain(-1.75, 0.95, 0.95, S.pal.toska);
  buatKain(2.15, 0.85, 0.8, S.pal.mustar);
  buatKain(-0.88, 0.52, 0.62, S.pal.koral);
  buatKain(1.45, 0.56, 0.7, S.pal.krem);
  buatKain(-2.48, 0.44, 0.54, S.pal.mustar);
  // Baris kedua, lebih jauh dan lebih tinggi: lapisan kedalaman di depan rumah.
  buatKain(-3.95, 0.68, 0.78, S.pal.toska, 2.5, -2.35);
  buatKain(-2.0, 0.72, 0.85, S.pal.krem, 2.5, -2.35);
  buatKain(-0.62, 0.62, 0.72, S.pal.koral, 2.5, -2.35);
  buatKain(0.88, 0.7, 0.8, S.pal.mustar, 2.5, -2.35);
  buatKain(2.62, 0.66, 0.76, S.pal.toska, 2.5, -2.35);
  buatKain(4.0, 0.72, 0.84, S.pal.koral, 2.5, -2.35);
  // Kain foreground di tepi ekstrem kiri/kanan.
  buatKain(-3.35, 0.85, 1.05, S.pal.koral, 2.64, 1.85);
  buatKain(3.6, 0.7, 0.9, S.pal.toska, 2.45, 2.0);

  // Warga tetangga beraktivitas: di pintu rumah, di pintu seberang, dekat bangku kanan.
  const tetangga = warga(S.T, [
    { p: V(-2.5, 0, -2.86), s: 1.5, c: S.pal.toska },
    { p: V(1.55, 0, -2.86), s: 1.42, c: S.pal.koral },
    { p: V(4.08, 0, -1.72), s: 1.55, c: S.pal.mustar },
  ], S.pal);
  S.tambah({ root: tetangga.root });
  // Kucing duduk di tembok rendah, menoleh mengikuti keramaian.
  const kucingTembok = kucing(S.T);
  S.tambah({ root: kucingTembok.g });
  // Burung menyeberangi langit di atas atap.
  const burungLangit = burung(S.T, S.pal.jendela, 7, 5);
  S.tambah({ root: burungLangit.root });

  S.tiap((t) => {
    kain.forEach((g, i) => { g.rotation.x = Math.sin(t * 2.2 + i * 1.7) * 0.13 + (sepraiGerak && i === 0 ? Math.sin(t * 5) * 0.1 : 0); });
    tetangga.set(t);
    kucingTembok.set({ p: V(-3.7, 1.0, -2.62), hadap: 0.4, duduk: 1, kepala: [Math.sin(t * 0.7) * 0.5, 0.08], t });
    burungLangit.set(t, V(-5.2, 3.35, -4.6), 1);
  });
  return seprai;
}
function keranjangCucian(S, x, z) {
  const g = S.benda((k) => {
    for (let i = 0; i < 4; i++)
      k.tambah(new THREE.BoxGeometry(0.72, 0.09, 0.5), S.pal.mustar, { p: [0, 0.08 + i * 0.13, 0], tebal: 2, jenis: 'kayu' });
    k.tambah(new THREE.SphereGeometry(0.24, 10, 8), S.pal.krem, { p: [-0.12, 0.52, 0], s: [1.25, 0.55, 0.9], tebal: 2, jenis: 'kain' });
    k.tambah(new THREE.SphereGeometry(0.2, 10, 8), S.pal.toska, { p: [0.18, 0.5, 0.05], s: [1.1, 0.5, 0.85], tebal: 2, jenis: 'kain' });
  }, { jari: 0.4 });
  g.position.set(x, 0, z);
  return g;
}
const kiteAt = (t, a, b, lama) => V(lerp(a[0], b[0], clamp(t / lama)) + Math.sin(t * 2.3) * 0.12,
  lerp(a[1], b[1], clamp(t / lama)) + Math.sin(t * 3.1) * 0.06, lerp(a[2], b[2], clamp(t / lama)));

export default adegan({
  id: 'lorong-jemuran', untuk: 'runaway-kite',
  keterangan: 'Lorong jemuran sore dengan seprai putih yang harus tetap bersih dari benang layangan.',
  tokoh,
  lakon: {
    mundur: { lama: 4, set: 'jemuran-sore', pelaku: 'arsy', benda: 'benang',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 1.7 },
      bangun(S) {
        lorong(S, false);
        const kite = buatLayangan(S), benang = buatBenang(S);
        const r = rMundur;
        S.aktor('arsy', { aksi: r, emosi: [[0, 'bangga'], [2.6, 'kaget']],
          fokus: (t) => kiteAt(t, [2.3, 3.1, -1.4], [-0.6, 3.3, -1.6], 4) });
        S.aktor('june', { aksi: rJuneMundur, emosi: [[0, 'takut'], [2.4, 'curiga']], fokus: 'arsy' });
        return (t) => {
          const p = kiteAt(t, [2.3, 3.1, -1.4], [-0.6, 3.3, -1.6], 4);
          kite.position.copy(p); kite.rotation.set(0.1, -0.4, Math.sin(t * 3.2) * 0.3);
          const a = r.akar(Math.min(t, r.lama));
          benang.regang(V(a.x, 0.16, a.z), p.clone().add(V(0, -0.3, 0)));
          // Bayangan layangan meluncur di tanah mendahului Arsy.
          S.info.angin = V(-0.35, 0, 0.08);
        };
      },
      // Kamera di sisi depan arah lari (Arsy lari ke -x, jadi offset x negatif).
      kamera: { utama: ikuti(rMundur, { offset: [-1.2, 1.5, 4.4], aim: [0, 0.8, 0], fov: 42, ukuran: 'luas' }) } },
    seprai: { lama: 5, set: 'jemuran-sore', pelaku: 'arsy', benda: 'seprai',
      aset: ['arsy', 'ibu-jemuran', 'layangan', 'seprai', 'keranjang'], titik: { puncak: 2.2 },
      bangun(S) {
        lorong(S, true);
        keranjangCucian(S, 0.35, 0.45);
        const kite = buatLayangan(S), benang = buatBenang(S);
        const r = rSeprai;
        S.aktor('arsy', { aksi: r, emosi: [[0, 'takut'], [2.2, 'kaget'], [3.8, 'lega']],
          fokus: (t) => kiteAt(t, [-0.8, 3.0, -1.5], [2.2, 3.3, -1.7], 5) });
        const ibu = S.aktor('ibu-jemuran', { tempat: V(1.35, 0, -0.55), hadap: -0.7, emosi: [[0, 'curiga'], [1.6, 'teriak'], [3.8, 'lega']], fokus: 'arsy' });
        ibu.tangan = [-1, 1].map((s) => (t) => ibu.bebas(t, s, { tangan: 'genggam', lengan: [-1.5, 0.5, 0.55] }));
        return (t) => {
          const p = kiteAt(t, [-0.8, 3.0, -1.5], [2.2, 3.3, -1.7], 5);
          kite.position.copy(p); kite.rotation.set(0.12, 0.45, Math.sin(t * 3) * 0.32);
          const a = r.akar(Math.min(t, r.lama));
          benang.regang(V(a.x, 0.16, a.z), p.clone().add(V(0, -0.3, 0)));
          S.info.hentak = r.contacts.filter((c) => c.kuat > 0.55);
        };
      },
      // Kamera di sisi depan arah lari (Arsy lari ke +x, jadi offset x positif).
      kamera: { utama: ikuti(rSeprai, { offset: [1.2, 1.5, 4.4], aim: [0, 0.8, 0], fov: 42, ukuran: 'luas' }) } },
  },
});
