// Kaki menara air: layangan naik, Arsy memanjat dua anak tangga, melepas simpul, layangan turun ke June.
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp, clamp } from '../../engine/core/util.js';
import { lantai, pohon, semak, pagar, tangga, injakTangga, tiang, dinding, atapMiring, papan, bohlam } from '../../engine/world/perangkat.js';
import { warga, burung, kucing } from '../../engine/world/kehidupan.js';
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
  // Penjaga menara: tegap lebar dada, bahu/kaki kokoh, kepala besar pendek —
  // lawan siluet pak kebun yang kurus bungkuk.
  penjaga: { dari: 'dewasa', sebutan: 'Tower Keeper', gender: 'laki-laki', umur: 'dewasa', skala: 1.05,
    sosok: { dari: 'jangkung', rambut: 'pendek', badan: { hx: 0.245, hz: 0.155 }, bahu: [0.195, 0.5, 0],
      rLengan: [0.072, 0.058], rKaki: [0.085, 0.062], kepala: { hx: 0.162, hy: 0.178 }, jarak: 0.1 },
    siang: { rambut: '#2a2a3a', jaket: '#5a5e8a', celana: '#3a3f5e', aksen: '#f0b23e', aksen2: '#e8694a', saku: '#454a78' },
    malam: { rambut: '#1a1a2e', jaket: '#3a3f6a', celana: '#262a44', aksen: '#c98a2e', aksen2: '#b84a32', saku: '#2e3358' } },
};
const TANGGA = { p: [0.85, 0, -0.9], arah: Math.PI, anak: 7, naik: 0.17, maju: 0.26, lebar: 0.95 };
// Antrean air di keran umum kiri menara: posisi yang sama dipakai warga (bergerak) dan embernya (set).
const ANTRI = [
  { x: -2.08, z: -1.26, s: 1.58, c: 'koral' }, { x: -2.58, z: -1.44, s: 1.5, c: 'toska' },
  { x: -3.08, z: -1.3, s: 1.62, c: 'mustar' }, { x: -3.52, z: -1.5, s: 1.05, c: 'krem' },
];
const KAYU = { a: '#a8623f', b: '#5a4590' }, GELAP = { a: '#3a2a4a', b: '#241a38' }, BESI = { a: '#8a8f9a', b: '#555a6a' };
// Pipa lurus sejajar sumbu: 'x' mendatar menyamping, 'y' tegak, 'z' mendatar ke kamera.
function pipa(k, { p, panjang, r = 0.07, w, sumbu = 'x' }) {
  const g = new THREE.CylinderGeometry(r, r, panjang, 14);
  if (sumbu === 'x') g.rotateZ(Math.PI / 2); else if (sumbu === 'z') g.rotateX(Math.PI / 2);
  k.tambah(g, w, { p, tebal: 2.4, jenis: 'logam' });
}
// Roda katup menghadap kamera (+z): gelang, tiga jari-jari, poros.
function katup(k, x, y, z, r, w) {
  k.tambah(new THREE.TorusGeometry(r, r * 0.16, 8, 22), w, { p: [x, y, z], tebal: 2.4, jenis: 'logam' });
  for (const a of [0, Math.PI / 3, 2 * Math.PI / 3])
    papan(k, { p: [x, y, z], u: [r * 2, r * 0.16, r * 0.16], r: [0, 0, a], w, jenis: 'logam' });
  k.tambah(new THREE.CylinderGeometry(r * 0.28, r * 0.28, r * 0.7, 10).rotateX(Math.PI / 2), BESI, { p: [x, y, z - r * 0.2], tebal: 2.2, jenis: 'logam' });
}
function ember(k, x, z, w, { penuh = true, terbalik = false, s = 1 } = {}) {
  const h = 0.3 * s, y = terbalik ? h / 2 : h / 2;
  k.tambah(new THREE.CylinderGeometry(0.16 * s, 0.12 * s, h, 14), w, { p: [x, y, z], r: terbalik ? [Math.PI, 0, 0.12] : [0, 0, 0], tebal: 2.6, jenis: 'logam' });
  k.tambah(new THREE.TorusGeometry(0.155 * s, 0.016 * s, 6, 18).rotateX(Math.PI / 2), BESI, { p: [x, terbalik ? 0.02 : h, z], tebal: 2, jenis: 'logam' });
  if (penuh && !terbalik) k.tambah(new THREE.CylinderGeometry(0.14 * s, 0.14 * s, 0.02, 14), { a: '#7fd4c9', b: '#3a7fb0' }, { p: [x, h - 0.035, z], tebal: 1.6, jenis: 'nyala' });
  if (!terbalik) k.tambah(new THREE.TorusGeometry(0.15 * s, 0.014 * s, 6, 16, Math.PI), BESI, { p: [x, h, z], r: [0, 0.5, 0], tebal: 2, jenis: 'logam' });
}
function drum(k, x, z, w, h = 0.72) {
  k.tambah(new THREE.CylinderGeometry(0.26, 0.26, h, 16), w, { p: [x, h / 2, z], tebal: 2.6, jenis: 'logam' });
  for (const f of [0.22, 0.55, 0.88]) k.tambah(new THREE.TorusGeometry(0.265, 0.018, 6, 20).rotateX(Math.PI / 2), BESI, { p: [x, h * f, z], tebal: 2, jenis: 'logam' });
}
function peti(k, x, y, z, u, w, ry = 0) {
  papan(k, { p: [x, y + u[1] / 2, z], u, r: [0, ry, 0], w });
  const c = Math.cos(ry), s = Math.sin(ry), di = (dx, dy, dz) => [x + dx * c + dz * s, y + dy, z - dx * s + dz * c];
  for (const f of [0.12, 0.88]) papan(k, { p: di(0, u[1] * f, u[2] / 2 + 0.012), u: [u[0] * 0.96, 0.055, 0.03], r: [0, ry, 0], w: KAYU });
  papan(k, { p: di(0, u[1] / 2, u[2] / 2 + 0.012), u: [Math.hypot(u[0], u[1]) * 0.9, 0.055, 0.03], r: [0, ry, Math.atan2(u[1], u[0])], w: KAYU });
}
// Rumah kampung satu lantai: dinding depan berlubang pintu+jendela menyala, dinding samping,
// loteng bertingkat papan, atap pelana dua bidang atapMiring beralur. z = muka depan rumah.
function rumahKampung(k, S, { x, z, lebar = 1.9, tinggi = 1.8, w, atap, nyala = true, pintuKiri = true }) {
  const d = 1.1, zb = z - d, zc = z - d / 2, x0 = x - lebar / 2, x1 = x + lebar / 2, bubung = tinggi + 0.55;
  const pintu = pintuKiri ? { dari: 0.2, sampai: 0.68, atas: 1.28 } : { dari: lebar - 0.68, sampai: lebar - 0.2, atas: 1.28 };
  const jend = pintuKiri ? { dari: lebar - 0.78, sampai: lebar - 0.26, bawah: 0.82, atas: 1.34 } : { dari: 0.26, sampai: 0.78, bawah: 0.82, atas: 1.34 };
  dinding(k, { dari: [x0, z], ke: [x1, z], tinggi, w, bingkai: S.pal.krem, bukaan: [pintu, jend] });
  dinding(k, { dari: [x0, z], ke: [x0, zb], tinggi, w });
  dinding(k, { dari: [x1, z], ke: [x1, zb], tinggi, w });
  papan(k, { p: [x, tinggi / 2, zb], u: [lebar, tinggi, 0.1], w });
  for (let i = 0; i < 3; i++) papan(k, { p: [x, tinggi + 0.09 + i * 0.18, z - 0.03], u: [lebar * (0.74 - i * 0.27), 0.19, 0.1], w });
  atapMiring(k, { x0: x0 - 0.24, x1: x1 + 0.24, z0: zc, z1: z + 0.3, y0: bubung, y1: tinggi - 0.04, w: atap, alur: 0.17, w2: GELAP });
  atapMiring(k, { x0: x0 - 0.24, x1: x1 + 0.24, z0: zb - 0.3, z1: zc, y0: tinggi - 0.04, y1: bubung, w: atap, alur: 0.17, w2: GELAP });
  papan(k, { p: [x, bubung + 0.03, zc], u: [lebar + 0.5, 0.07, 0.14], w: KAYU });
  const px = x0 + (pintu.dari + pintu.sampai) / 2, jx = x0 + (jend.dari + jend.sampai) / 2;
  papan(k, { p: [px, 0.64, z - 0.14], u: [0.52, 1.3, 0.05], w: GELAP }); // ruang gelap di balik pintu
  papan(k, { p: [px + (pintuKiri ? 0.3 : -0.3), 0.62, z + 0.1], u: [0.46, 1.24, 0.05], r: [0, pintuKiri ? -0.62 : 0.62, 0], w: KAYU }); // daun pintu terbuka
  papan(k, { p: [px, 0.045, z + 0.22], u: [0.72, 0.09, 0.42], w: { a: '#c9b8a0', b: '#6a5f52' }, jenis: 'batu' }); // undakan
  papan(k, { p: [jx, 1.08, z - 0.09], u: [0.5, 0.52, 0.04], w: nyala ? S.pal.lampu : S.pal.jendela, jenis: nyala ? 'nyala' : 'logam' });
  papan(k, { p: [jx, 1.08, z + 0.02], u: [0.04, 0.52, 0.03], w: KAYU });
  papan(k, { p: [jx, 1.08, z + 0.02], u: [0.52, 0.04, 0.03], w: KAYU });
  papan(k, { p: [jx, 0.76, z + 0.06], u: [0.66, 0.05, 0.16], w: KAYU }); // ambang jendela
  ember(k, jx + 0.42, z + 0.3, S.pal.toska, { penuh: false, s: 0.8 });
}
function menara(S) {
  S.langit();
  S.set((k) => {
    lantai(k, { x0: -6.5, x1: 6.5, z0: -5, z1: 4, w: { a: '#8fc46a', b: '#4a6a4a' } });
    lantai(k, { x0: -1.6, x1: 2.6, z0: -3.4, z1: 0.6, y: 0.015, w: { a: '#c9b8a0', b: '#6a5f52' } });
    // Rangka menara: empat kaki miring, tangki silinder, atap kerucut.
    for (const [lx, lz] of [[-0.9, -2.9], [1.9, -2.9], [-0.9, -1.5], [1.9, -1.5]])
      tiang(k, { p: [lx, 0, lz], tinggi: 3.1, r: 0.07, w: { a: '#8a8f9a', b: '#555a6a' }, jenis: 'logam' });
    for (const y of [1.0, 2.0, 2.95]) {
      k.tambah(new THREE.BoxGeometry(3.0, 0.07, 0.07), { a: '#8a8f9a', b: '#555a6a' }, { p: [0.5, y, -2.9], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(3.0, 0.07, 0.07), { a: '#8a8f9a', b: '#555a6a' }, { p: [0.5, y, -1.5], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.07, 0.07, 1.5), { a: '#8a8f9a', b: '#555a6a' }, { p: [-0.9, y, -2.2], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.07, 0.07, 1.5), { a: '#8a8f9a', b: '#555a6a' }, { p: [1.9, y, -2.2], tebal: 2, jenis: 'logam' });
    }
    k.tambah(new THREE.CylinderGeometry(1.45, 1.45, 1.5, 20), S.pal.toska, { p: [0.5, 3.85, -2.2], tebal: 2.8, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(1.5, 1.5, 0.16, 20), S.pal.koral, { p: [0.5, 3.14, -2.2], tebal: 2.4, jenis: 'logam' });
    k.tambah(new THREE.ConeGeometry(1.65, 0.85, 20), S.pal.koral, { p: [0.5, 5.0, -2.2], tebal: 2.6, jenis: 'logam' });
    tangga(k, { ...TANGGA, w: { a: '#a89880', b: '#5e5548' } });
    pagar(k, { dari: [-2.2, -0.9], ke: [0.3, -0.9], tinggi: 0.95, w: S.pal.krem, w2: S.pal.toska });
    pagar(k, { dari: [1.45, -0.9], ke: [3.4, -0.9], tinggi: 0.95, w: S.pal.krem, w2: S.pal.toska });
    pohon(k, { p: [-3.9, 0, -3.2], tinggi: 3.0, w: S.pal.tembok, daun: S.pal.daun, benih: 23 });
    semak(k, { p: [3.6, 0, -1.9], s: 0.42, daun: S.pal.daun, benih: 27 });
    semak(k, { p: [-2.9, 0, -0.4], s: 0.34, daun: S.pal.daun, benih: 29 });

    // ===== LAPIS BELAKANG: kampung yang dilayani menara ini =====
    lantai(k, { x0: -7, x1: 7, z0: -7.2, z1: -4.6, y: -0.012, w: { a: '#7ab35e', b: '#3f5f4a' } });
    lantai(k, { x0: -5.8, x1: 5.8, z0: -4.05, z1: -3.3, y: 0.006, w: { a: '#d9c39a', b: '#77644e' } }); // jalan kampung
    rumahKampung(k, S, { x: -3.35, z: -4.05, lebar: 2.0, tinggi: 1.85, w: S.pal.rumah[0], atap: KAYU });
    rumahKampung(k, S, { x: -1.45, z: -4.6, lebar: 1.7, tinggi: 1.6, w: S.pal.rumah[3], atap: S.pal.koral, pintuKiri: false });
    rumahKampung(k, S, { x: 0.35, z: -4.95, lebar: 2.1, tinggi: 2.05, w: S.pal.rumah[2], atap: S.pal.toska });
    rumahKampung(k, S, { x: 2.4, z: -4.55, lebar: 1.8, tinggi: 1.7, w: S.pal.rumah[1], atap: KAYU, pintuKiri: false });
    rumahKampung(k, S, { x: 4.1, z: -4.0, lebar: 1.9, tinggi: 1.9, w: S.pal.rumah[4], atap: S.pal.koral, nyala: false });
    // Baris kedua: atap dan dinding atas saja mengintip di sela baris pertama.
    rumahKampung(k, S, { x: -2.5, z: -6.0, lebar: 1.9, tinggi: 2.25, w: S.pal.rumah[5], atap: KAYU, pintuKiri: false });
    rumahKampung(k, S, { x: 1.55, z: -6.2, lebar: 2.0, tinggi: 2.4, w: S.pal.rumah[6], atap: S.pal.koral });
    rumahKampung(k, S, { x: 3.7, z: -5.9, lebar: 1.7, tinggi: 2.15, w: S.pal.rumah[3], atap: S.pal.toska, pintuKiri: false });
    // Cerobong dapur berasap dan antena televisi di atap belakang.
    papan(k, { p: [-1.95, 2.32, -5.15], u: [0.2, 0.5, 0.2], w: { a: '#b56d47', b: '#63509a' }, jenis: 'batu' });
    for (let i = 0; i < 3; i++) k.tambah(new THREE.SphereGeometry(0.11 + i * 0.05, 10, 8), S.pal.krem, { p: [-1.95 + i * 0.14, 2.68 + i * 0.22, -5.15], s: [1.25, 0.75, 1], tebal: 1.6 });
    tiang(k, { p: [2.85, 2.2, -5.05], tinggi: 0.85, r: 0.018, w: GELAP, jenis: 'logam' });
    papan(k, { p: [2.85, 2.98, -5.05], u: [0.62, 0.03, 0.03], w: GELAP, jenis: 'logam' });
    papan(k, { p: [2.85, 2.78, -5.05], u: [0.44, 0.03, 0.03], w: GELAP, jenis: 'logam' });
    // Jemuran di depan rumah kiri: tali dan kain warna-warni.
    papan(k, { p: [-1.95, 1.78, -3.72], u: [1.7, 0.02, 0.02], w: GELAP });
    [[-2.55, S.pal.mustar, 0.05], [-2.08, S.pal.krem, -0.04], [-1.62, S.pal.koral, 0.07], [-1.22, S.pal.toska, -0.05]].forEach(([x, w, rz]) =>
      papan(k, { p: [x, 1.54, -3.72], u: [0.36, 0.46, 0.03], r: [0.06, 0, rz], w, jenis: 'kain' }));
    tiang(k, { p: [-2.82, 0, -3.72], tinggi: 1.8, r: 0.03, w: KAYU });
    tiang(k, { p: [-1.08, 0, -3.72], tinggi: 1.8, r: 0.03, w: KAYU });
    pohon(k, { p: [4.7, 0, -3.0], tinggi: 3.5, w: S.pal.tembok, daun: S.pal.daun, benih: 41 });
    pohon(k, { p: [-4.6, 0, -1.7], tinggi: 2.8, w: S.pal.tembok, daun: S.pal.daun, benih: 43, condong: -0.08 });
    pohon(k, { p: [2.1, 0, -3.62], tinggi: 2.15, w: S.pal.tembok, daun: S.pal.daun, benih: 47 });
    semak(k, { p: [-2.25, 0, -3.78], s: 0.36, daun: S.pal.daun, benih: 51 });
    semak(k, { p: [1.4, 0, -4.2], s: 0.4, daun: S.pal.daun, benih: 53 });
    semak(k, { p: [3.35, 0, -3.85], s: 0.34, daun: S.pal.daun, benih: 57 });

    // ===== LAPIS TENGAH: rumah pompa, pipa, keran umum, dan perabot kerja menara =====
    lantai(k, { x0: -3.85, x1: -1.45, z0: -2.3, z1: -0.95, y: 0.012, w: { a: '#c9b8a0', b: '#6a5f52' } }); // halaman pompa
    // Rumah pompa kecil di kiri kaki menara.
    dinding(k, { dari: [-3.3, -2.05], ke: [-2.0, -2.05], tinggi: 1.3, w: S.pal.toska, bingkai: S.pal.krem,
      bukaan: [{ dari: 0.22, sampai: 0.82, atas: 1.12 }, { dari: 0.95, sampai: 1.2, bawah: 0.68, atas: 1.06 }] });
    dinding(k, { dari: [-3.3, -2.05], ke: [-3.3, -3.0], tinggi: 1.3, w: S.pal.toska });
    dinding(k, { dari: [-2.0, -2.05], ke: [-2.0, -3.0], tinggi: 1.3, w: S.pal.toska });
    papan(k, { p: [-2.65, 0.65, -3.0], u: [1.3, 1.3, 0.1], w: S.pal.toska });
    atapMiring(k, { x0: -3.52, x1: -1.78, z0: -3.18, z1: -1.86, y0: 1.64, y1: 1.34, w: S.pal.koral, alur: 0.15, w2: GELAP });
    papan(k, { p: [-2.99, 0.56, -2.18], u: [0.56, 1.12, 0.05], w: GELAP });
    papan(k, { p: [-2.62, 0.55, -1.94], u: [0.54, 1.1, 0.05], r: [0, -0.85, 0], w: KAYU }); // pintu pompa terbuka
    papan(k, { p: [-2.22, 0.87, -2.12], u: [0.25, 0.38, 0.04], w: S.pal.lampu, jenis: 'nyala' });
    // Mesin pompa mengintip dari pintu: badan, motor, dan pipa lengkungnya.
    k.tambah(new THREE.CylinderGeometry(0.2, 0.23, 0.42, 14), S.pal.mustar, { p: [-3.02, 0.21, -2.32], tebal: 2.6, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.17, 12, 10), S.pal.koral, { p: [-3.02, 0.52, -2.32], s: [1, 0.85, 1], tebal: 2.6, jenis: 'logam' });
    pipa(k, { p: [-2.78, 0.55, -2.32], panjang: 0.5, r: 0.055, w: BESI });
    katup(k, -2.52, 0.55, -2.2, 0.13, S.pal.koral);
    // Papan nama rumah pompa di tiang, bergaris seperti tulisan.
    tiang(k, { p: [-1.8, 0, -1.92], tinggi: 1.15, r: 0.032, w: KAYU });
    papan(k, { p: [-1.8, 1.02, -1.9], u: [0.78, 0.3, 0.05], r: [0, -0.22, 0], w: S.pal.mustar });
    papan(k, { p: [-1.8, 1.08, -1.86], u: [0.58, 0.055, 0.02], r: [0, -0.22, 0], w: GELAP });
    papan(k, { p: [-1.86, 0.96, -1.86], u: [0.42, 0.04, 0.02], r: [0, -0.22, 0], w: GELAP });
    // Pipa utama: turun dari tangki di kanan, lalu menyusur di tanah ke rumah pompa.
    pipa(k, { p: [2.18, 1.72, -2.2], panjang: 2.9, r: 0.11, w: S.pal.toska, sumbu: 'y' });
    k.tambah(new THREE.SphereGeometry(0.14, 12, 10), S.pal.toska, { p: [2.18, 3.12, -2.2], tebal: 2.6, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.14, 12, 10), S.pal.toska, { p: [2.18, 0.3, -2.2], tebal: 2.6, jenis: 'logam' });
    pipa(k, { p: [0.1, 0.3, -2.2], panjang: 4.16, r: 0.085, w: S.pal.toska });
    for (const x of [-1.7, -0.5, 0.7, 1.7]) {
      papan(k, { p: [x, 0.11, -2.2], u: [0.24, 0.22, 0.3], w: { a: '#c9b8a0', b: '#6a5f52' }, jenis: 'batu' });
      k.tambah(new THREE.TorusGeometry(0.1, 0.025, 6, 16).rotateY(Math.PI / 2), BESI, { p: [x + 0.45, 0.3, -2.2], tebal: 2.2, jenis: 'logam' });
    }
    katup(k, 2.18, 1.05, -2.02, 0.2, S.pal.koral); // roda katup besar di pipa turun
    k.tambah(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16).rotateX(Math.PI / 2), S.pal.krem, { p: [2.18, 1.62, -2.05], tebal: 2.4, jenis: 'logam' }); // manometer
    papan(k, { p: [2.21, 1.66, -2.01], u: [0.025, 0.1, 0.02], r: [0, 0, -0.7], w: S.pal.koral });
    // Keran umum tempat warga antre: cabang pipa, tiang keran, bak, dan genangan.
    pipa(k, { p: [-1.62, 0.3, -1.8], panjang: 0.85, r: 0.06, w: S.pal.toska, sumbu: 'z' });
    pipa(k, { p: [-1.62, 0.46, -1.38], panjang: 0.92, r: 0.055, w: BESI, sumbu: 'y' });
    pipa(k, { p: [-1.76, 0.88, -1.38], panjang: 0.34, r: 0.04, w: BESI });
    pipa(k, { p: [-1.92, 0.78, -1.38], panjang: 0.2, r: 0.035, w: BESI, sumbu: 'y' });
    katup(k, -1.62, 0.66, -1.27, 0.11, S.pal.koral);
    papan(k, { p: [-1.85, 0.09, -1.38], u: [0.62, 0.18, 0.52], w: { a: '#c9b8a0', b: '#6a5f52' }, jenis: 'batu' });
    k.tambah(new THREE.CylinderGeometry(0.42, 0.46, 0.025, 18), { a: '#7fd4c9', b: '#3a7fb0' }, { p: [-1.78, 0.028, -1.05], s: [1.3, 1, 0.75], tebal: 1.4, jenis: 'nyala' });
    ember(k, -1.92, -1.38, S.pal.mustar, { s: 0.95 }); // ember yang sedang diisi di bawah keran
    for (const [i, a] of ANTRI.entries()) ember(k, a.x + (i % 2 ? -0.34 : 0.34), a.z + 0.12, S.pal[a.c], { penuh: i > 0, s: a.s > 1.2 ? 1 : 0.75 });
    // Selang tergulung dan ember cadangan di samping rumah pompa.
    k.tambah(new THREE.TorusGeometry(0.3, 0.045, 8, 24).rotateX(Math.PI / 2), S.pal.koral, { p: [-3.62, 0.07, -2.15], tebal: 2.6, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.24, 0.04, 8, 24).rotateX(Math.PI / 2), S.pal.koral, { p: [-3.62, 0.15, -2.15], tebal: 2.6, jenis: 'kain' });
    ember(k, -3.55, -1.72, S.pal.toska, { penuh: false });
    ember(k, -3.28, -1.62, S.pal.koral, { terbalik: true });
    // Drum dan peti perkakas di kanan, di luar jalur penjaga.
    drum(k, 3.55, -1.6, S.pal.toska);
    drum(k, 3.08, -1.82, S.pal.koral, 0.62);
    drum(k, -3.72, -2.62, S.pal.mustar, 0.66);
    peti(k, 2.92, 0, -0.72, [0.82, 0.52, 0.6], KAYU, 0.06);
    peti(k, 3.18, 0.52, -0.82, [0.56, 0.42, 0.48], { a: '#c98a5a', b: '#7a5a8a' }, 0.24);
    peti(k, -3.62, 0, -0.98, [0.62, 0.44, 0.5], KAYU, -0.15);
    pagar(k, { dari: [3.4, -0.9], ke: [3.4, -2.15], tinggi: 0.95, w: S.pal.krem, w2: S.pal.toska });
    // Papan pengumuman kampung di ujung pagar kanan, beratap kecil dan penuh kertas.
    tiang(k, { p: [3.62, 0, -0.82], tinggi: 1.55, r: 0.04, w: KAYU });
    tiang(k, { p: [4.42, 0, -0.82], tinggi: 1.55, r: 0.04, w: KAYU });
    papan(k, { p: [4.02, 1.18, -0.84], u: [0.98, 0.72, 0.06], w: KAYU });
    papan(k, { p: [4.02, 1.18, -0.8], u: [0.86, 0.6, 0.03], w: { a: '#8a6a4a', b: '#4a3a5e' } });
    papan(k, { p: [4.02, 1.66, -0.78], u: [1.14, 0.05, 0.34], r: [0.32, 0, 0], w: S.pal.koral, jenis: 'logam' });
    [[3.78, 1.32, S.pal.krem, 0.06], [4.06, 1.36, S.pal.mustar, -0.05], [4.3, 1.28, S.pal.krem, 0.1],
     [3.84, 1.02, S.pal.koral, -0.08], [4.14, 1.0, S.pal.krem, 0.04]].forEach(([x, y, w, rz]) => {
      papan(k, { p: [x, y, -0.77], u: [0.2, 0.26, 0.015], r: [0, 0, rz], w, jenis: 'kain' });
      papan(k, { p: [x, y + 0.05, -0.76], u: [0.14, 0.03, 0.01], r: [0, 0, rz], w: GELAP });
    });
    // Tiang lampu kampung kiri dan kanan, bohlam menyala sore.
    for (const [x, z, arah] of [[-3.38, -0.42, 1], [4.5, -2.35, -1]]) {
      tiang(k, { p: [x, 0, z], tinggi: 2.65, r: 0.045, w: GELAP, jenis: 'logam' });
      pipa(k, { p: [x + arah * 0.28, 2.62, z], panjang: 0.6, r: 0.03, w: GELAP });
      bohlam(k, { p: [x + arah * 0.55, 2.34, z], r: 0.1, tali: 0.2, w: GELAP, nyala: S.pal.lampu });
      papan(k, { p: [x, 0.14, z], u: [0.3, 0.28, 0.3], w: { a: '#c9b8a0', b: '#6a5f52' }, jenis: 'batu' });
    }
    semak(k, { p: [-1.78, 0, -0.66], s: 0.3, daun: S.pal.daun, benih: 59 });
    semak(k, { p: [2.62, 0, -2.62], s: 0.38, daun: S.pal.daun, benih: 61 });

    // ===== LAPIS DEPAN: pipa dan pot rendah di tepi bingkai, jauh dari lakon dan tangga =====
    pipa(k, { p: [-2.78, 0.18, 2.42], panjang: 1.75, r: 0.14, w: S.pal.toska });
    for (const x of [-3.55, -2.78, -2.02]) k.tambah(new THREE.TorusGeometry(0.155, 0.03, 6, 18).rotateY(Math.PI / 2), BESI, { p: [x, 0.18, 2.42], tebal: 2.2, jenis: 'logam' });
    papan(k, { p: [-3.3, 0.06, 2.42], u: [0.3, 0.12, 0.36], w: { a: '#c9b8a0', b: '#6a5f52' }, jenis: 'batu' });
    papan(k, { p: [-2.25, 0.06, 2.42], u: [0.3, 0.12, 0.36], w: { a: '#c9b8a0', b: '#6a5f52' }, jenis: 'batu' });
    pipa(k, { p: [-2.38, 0.42, 2.42], panjang: 0.26, r: 0.04, w: BESI, sumbu: 'y' });
    katup(k, -2.38, 0.58, 2.5, 0.13, S.pal.koral);
    k.tambah(new THREE.CylinderGeometry(0.3, 0.22, 0.46, 14), S.pal.koral, { p: [-3.62, 0.23, 2.12], tebal: 2.8, jenis: 'batu' });
    semak(k, { p: [-3.62, 0.42, 2.12], s: 0.34, daun: S.pal.daun, benih: 67 });
    ember(k, -1.82, 2.68, S.pal.mustar, { terbalik: true, s: 1.1 });
    k.tambah(new THREE.CylinderGeometry(0.34, 0.25, 0.52, 14), S.pal.toska, { p: [3.05, 0.26, 2.32], tebal: 2.8, jenis: 'batu' });
    semak(k, { p: [3.05, 0.48, 2.32], s: 0.4, daun: S.pal.daun, benih: 71 });
    for (const [x, z, rz] of [[2.88, 2.3, 0.35], [3.08, 2.42, -0.1], [3.24, 2.28, -0.4]])
      k.tambah(new THREE.ConeGeometry(0.09, 0.55, 8), S.pal.daun[1], { p: [x, 0.78, z], r: [0, 0, rz], tebal: 2.6, jenis: 'daun' });
    pipa(k, { p: [3.68, 0.3, 1.92], panjang: 0.6, r: 0.11, w: BESI, sumbu: 'y' });
    k.tambah(new THREE.SphereGeometry(0.13, 12, 10), BESI, { p: [3.68, 0.6, 1.92], tebal: 2.6, jenis: 'logam' });
    pipa(k, { p: [3.68, 0.6, 2.18], panjang: 0.55, r: 0.1, w: BESI, sumbu: 'z' });
    peti(k, 2.42, 0, 2.78, [0.66, 0.38, 0.5], KAYU, -0.28);
    // Batu pijakan dan rumpun rumput rendah di tepi jalan depan.
    for (const [x, z] of [[-1.55, 1.72], [1.95, 1.8], [-2.1, 1.15], [2.5, 1.2]])
      k.tambah(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 10), { a: '#c9b8a0', b: '#6a5f52' }, { p: [x, 0.025, z], s: [1.25, 1, 0.85], tebal: 2.2, jenis: 'batu' });
    for (const [x, z] of [[-1.95, 1.95], [1.7, 2.05], [-4.15, 0.6], [4.3, 0.4], [-4.3, -0.6], [4.65, -1.1]])
      for (let i = 0; i < 3; i++) k.tambah(new THREE.ConeGeometry(0.055, 0.3, 7), S.pal.daun[i % 3], { p: [x + (i - 1) * 0.09, 0.14, z + (i % 2) * 0.06], r: [0, 0, (i - 1) * 0.3], tebal: 2.4, jenis: 'daun' });
  });
  // Warga antre air dan tetangga yang menonton, burung melintas, kucing di atas peti.
  const antre = warga(S.T, [
    ...ANTRI.map((a) => ({ p: V(a.x, 0, a.z), s: a.s, c: S.pal[a.c] })),
    { p: V(-2.18, 0, -1.86), s: 1.55, c: S.pal.mustar },
    { p: V(-4.0, 0, -3.62), s: 1.45, c: S.pal.koral },
    { p: V(3.05, 0, -3.55), s: 1.5, c: S.pal.toska },
  ], S.pal);
  S.tambah({ root: antre.root });
  S.tiap((t) => antre.set(t));
  const flock = burung(S.T, GELAP, 6, 7);
  S.tambah({ root: flock.root });
  S.tiap((t) => flock.set(t, V(-4.1, 4.5, -4.8), 1));
  const flock2 = burung(S.T, { a: '#5a3a5e', b: '#3b2f78' }, 4, 13);
  S.tambah({ root: flock2.root });
  S.tiap((t) => flock2.set(t, V(4.3, 3.75, -5.4), -1));
  const kc = kucing(S.T);
  S.tambah({ root: kc.g });
  S.tiap((t) => kc.set({ p: V(2.66, 0.52, -0.62), hadap: -0.55, duduk: 1, t, kepala: [0.35 * Math.sin(t * 0.7), 0.12 * Math.sin(t * 1.1)] }));
  // Gerbang terkunci di depan tangga.
  const gerbang = S.benda((k) => {
    for (let i = 0; i < 5; i++)
      k.tambah(new THREE.BoxGeometry(0.045, 0.95, 0.045), { a: '#5a5e8a', b: '#3a3f6a' }, { p: [-0.42 + i * 0.21, 0.48, 0], tebal: 2.2, jenis: 'logam' });
    k.tambah(new THREE.BoxGeometry(1.05, 0.06, 0.06), { a: '#5a5e8a', b: '#3a3f6a' }, { p: [0, 0.92, 0], tebal: 2.4, jenis: 'logam' });
    k.tambah(new THREE.BoxGeometry(0.16, 0.2, 0.07), S.pal.mustar, { p: [0.32, 0.62, 0.05], tebal: 2.4, jenis: 'logam' });
  }, { jari: 0.55 });
  gerbang.position.set(0.85, 0, -0.72);
  return gerbang;
}
const kiteAt = (t, a, b, lama) => V(lerp(a[0], b[0], clamp(t / lama)) + Math.sin(t * 2.1) * 0.11,
  lerp(a[1], b[1], clamp(t / lama)) + Math.sin(t * 3.0) * 0.06, lerp(a[2], b[2], clamp(t / lama)));
function terbang(kite, benang, t, a, b, lama, kaki) {
  const p = kiteAt(t, a, b, lama);
  kite.position.copy(p);
  kite.rotation.set(Math.sin(t * 2.4) * 0.14, 0.45, Math.sin(t * 2.9) * 0.3);
  benang.regang(kaki, p.clone().add(V(0, -0.3, 0)));
  return p;
}

export default adegan({
  id: 'menara-air', untuk: 'runaway-kite',
  keterangan: 'Kaki menara air sore di tengah kampung hidup: rumah-rumah beratap dan jendela menyala, rumah pompa, warga antre ember di keran umum, gerbang terkunci, tangga, dan tangki toska di atas.',
  tokoh,
  lakon: {
    naik: { lama: 4, set: 'menara-sore', pelaku: 'june', benda: 'menara',
      aset: ['arsy', 'june', 'layangan', 'menara'], titik: { puncak: 2.0 },
      bangun(S) {
        menara(S);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        // Keduanya memutar badan ke menara mengikuti layangan naik; tatapan ke
        // belakang badan tidak terbaca dan memang bukan cara orang melihatnya.
        const june = S.aktor('june', { tempat: V(-0.85, 0, 0.85), hadap: 2.45, emosi: [[0, 'kaget'], [1.6, 'teriak'], [3.2, 'takut']],
          fokus: (t) => kiteAt(t, [0.2, 3.1, -1.2], [0.75, 4.15, -1.9], 4) });
        S.aktor('arsy', { tempat: V(0.35, 0, 0.95), hadap: 2.65, emosi: [[0, 'curiga'], [2, 'kaget'], [3.4, 'geram']],
          fokus: (t) => kiteAt(t, [0.2, 3.1, -1.2], [0.75, 4.15, -1.9], 4) });
        june.tangan = [(t) => june.bebas(t, -1, { tangan: 'tunjuk', lengan: [-2.0, 0.25, 0.45] }), (t) => june.bebas(t, 1)];
        return (t) => { terbang(kite, benang, t, [0.2, 3.1, -1.2], [0.75, 4.15, -1.9], 4, V(0.45, 0.16, 0.9)); };
      },
      kamera: { utama: { ukuran: 'luas', di: () => ({ pos: V(0.4, 2.1, 7.2), lihat: V(0.4, 1.9, -1.2), fov: 40 }) } } },
    tangga: { lama: 5, set: 'menara-sore', pelaku: 'arsy', benda: 'gerbang',
      aset: ['arsy', 'june', 'penjaga', 'layangan', 'gerbang'], titik: { puncak: 2.8 },
      bangun(S) {
        menara(S);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        const anak1 = injakTangga(TANGGA, 0), anak2 = injakTangga(TANGGA, 1);
        const r = lintasan([0.1, 0, 0.55], [
          { move: 'step', to: anak1 }, { move: 'step', to: anak2 },
          { move: 'diam', lama: 1.6 }], { hadap: Math.PI });
        const arsy = S.aktor('arsy', { aksi: r, emosi: [[0, 'geram'], [2.8, 'kaget'], [4.2, 'curiga']],
          fokus: (t) => kiteAt(t, [0.75, 4.0, -1.85], [0.95, 3.7, -1.6], 5) });
        S.aktor('june', { tempat: V(-0.75, 0, 0.8), hadap: 0.8, emosi: [[0, 'takut'], [3.4, 'kaget']], fokus: 'arsy' });
        const penjaga = S.aktor('penjaga', { tempat: V(1.95, 0, 0.15), hadap: -0.95, emosi: [[0, 'curiga'], [3.6, 'netral']], fokus: 'arsy' });
        // Gestur khas penjaga: bertolak pinggang dua sisi, siku membuka lebar —
        // sedekap lewat bebas akan menembus torso selebar ini, jadi akimbo yang terbaca.
        penjaga.tangan = [-1, 1].map((s) => (t) => penjaga.bebas(t, s, { tangan: 'kepal', lengan: [-0.42, 1.55, 0.6] }));
        arsy.tangan = [-1, 1].map((s) => (t) => S.campurTangan(arsy.bebas(t, s),
          arsy.bebas(t, s, { tangan: 'genggam', lengan: [-2.15, 0.35, 0.45] }), clamp((t - 2.2) / 0.8)));
        return (t) => {
          const a = r.akar(Math.min(t, r.lama));
          terbang(kite, benang, t, [0.75, 4.0, -1.85], [0.95, 3.7, -1.6], 5, V(a.x, a.y + 0.16, a.z));
        };
      },
      kamera: { utama: { ukuran: 'sedang', di: () => ({ pos: V(2.5, 1.6, 4.4), lihat: V(0.45, 1.25, -0.6), fov: 38 }) } } },
    'lepas-simpul': { lama: 4, set: 'menara-sore', pelaku: 'arsy', benda: 'benang',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 2.0 },
      bangun(S) {
        menara(S);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        const anak2 = injakTangga(TANGGA, 1), anak3 = injakTangga(TANGGA, 2);
        // Arsy melompat naik satu anak tangga untuk menjangkau simpul yang melilit,
        // lalu mengerem dan melepasnya tepat saat angin berbalik.
        const r = lintasan(anak2, [{ move: 'gap', to: anak3 }, { move: 'rem' }], { hadap: 2.7 });
        const arsy = S.aktor('arsy', { aksi: r, emosi: [[0, 'curiga'], [2, 'kaget'], [3.3, 'lega']],
          fokus: (t) => kiteAt(t, [0.95, 3.7, -1.6], [0.1, 2.15, 0.35], 4),
          kunci: [[1.5, 1.0, { jong: 0.4, pitch: 0.45, gy: -0.45 }], [2.8, 1.0, { jong: 0, pitch: -0.2, gy: 0.3 }]] });
        const june = S.aktor('june', { tempat: V(-0.55, 0, 0.95), hadap: 0.65, emosi: [[0, 'takut'], [2.6, 'kaget'], [3.6, 'senang']],
          fokus: (t) => kiteAt(t, [0.95, 3.7, -1.6], [0.1, 2.15, 0.35], 4) });
        june.tangan = [-1, 1].map((s) => (t) => june.bebas(t, s, { tangan: 'terbuka', lengan: [-1.35, 0.55, 0.65] }));
        arsy.tangan = [-1, 1].map((s) => (t) => arsy.bebas(t, s, { tangan: 'genggam', lengan: [-0.7, 0.8, 0.5] }));
        return (t) => {
          // Sesudah simpul lepas (t=2), benang ikut layangan turun, bukan lagi ke kaki.
          const p = kiteAt(t, [0.95, 3.7, -1.6], [0.1, 2.15, 0.35], 4);
          kite.position.copy(p);
          kite.rotation.set(Math.sin(t * 2.2) * 0.2, 0.5, Math.sin(t * 2.7) * 0.42);
          const a = r.akar(Math.min(t, r.lama)), kaki = V(a.x, a.y + 0.16, a.z);
          const ujung = t < 2 ? kaki : kaki.clone().lerp(p.clone().add(V(0, -0.85, 0.25)), clamp((t - 2) / 1.4));
          benang.regang(ujung, p.clone().add(V(0, -0.3, 0)));
        };
      },
      kamera: { utama: { ukuran: 'luas', di: () => ({ pos: V(0.5, 1.95, 6.6), lihat: V(0.35, 1.7, -0.7), fov: 39 }) } } },
    tangkap: { lama: 4, set: 'menara-sore', pelaku: 'june', benda: 'layangan',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 1.9 },
      bangun(S) {
        menara(S);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        // June mengikuti layangan turun ke tangannya, lalu menoleh ke Arsy saat
        // berseru "You caught it!" — tatapan timbal balik penutup rute.
        const june = S.aktor('june', { tempat: V(-0.35, 0, 0.95), hadap: 0.45, emosi: [[0, 'kaget'], [1.9, 'senang'], [3.2, 'tertawa']],
          fokus: (t) => t < 1.9 ? kiteAt(t, [0.1, 2.15, 0.35], [-0.3, 1.05, 0.95], 4) : 'arsy' });
        S.aktor('arsy', { tempat: V(0.95, 0, 0.75), hadap: -0.75, emosi: [[0, 'kaget'], [2.2, 'bangga'], [3.5, 'malu']], fokus: 'june',
          kunci: [[2.0, 1.2, { jong: 0.35, pitch: 0.2 }]] });
        june.tangan = [-1, 1].map((s) => (t) => S.campurTangan(
          june.bebas(t, s, { tangan: 'terbuka', lengan: [-1.45, 0.5, 0.6] }),
          S.pegang(june, t, s, { p: V(-0.3 + s * 0.16, 1.02, 1.12), r: 0.035, dari: [-s, 0.25, 0.1], arah: [0, 0.3, 1], lekuk: 0.7 }),
          clamp((t - 1.7) / 0.7)));
        return (t) => {
          const p = kiteAt(t, [0.1, 2.15, 0.35], [-0.3, 1.05, 0.95], 4);
          kite.position.copy(p);
          kite.rotation.set(lerp(0.25, 0.05, clamp(t / 4)), 0.45, Math.sin(t * 2.6) * 0.3 * (1 - clamp(t / 4)));
          benang.regang(V(0.95, 0.5, 0.8), p.clone().add(V(0, -0.3, 0)));
        };
      },
      kamera: { utama: { ukuran: 'sedang', di: () => ({ pos: V(1.9, 1.5, 4.5), lihat: V(0.15, 1.05, 0.45), fov: 37 }) } } },
    kertas: { lama: 4, set: 'menara-sore', pelaku: 'arsy', benda: 'kertas',
      aset: ['arsy', 'june', 'layangan', 'kertas'], titik: { puncak: 2.1 },
      bangun(S) {
        menara(S);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        const kertas = S.benda((k) => {
          k.tambah(new THREE.BoxGeometry(0.24, 0.32, 0.012), { a: '#fffaf0', b: '#e8e0d0' }, { tebal: 2, jenis: 'kain' });
          k.tambah(new THREE.BoxGeometry(0.17, 0.035, 0.014), S.pal.koral, { p: [0, 0.09, 0.004], tebal: 1.6 });
          k.tambah(new THREE.BoxGeometry(0.17, 0.025, 0.014), { a: '#3a2a4a', b: '#3a2a4a' }, { p: [0, 0.0, 0.004], tebal: 1.4 });
          k.tambah(new THREE.BoxGeometry(0.13, 0.025, 0.014), { a: '#3a2a4a', b: '#3a2a4a' }, { p: [-0.02, -0.08, 0.004], tebal: 1.4 });
        }, { jari: 0.17 });
        S.aktor('arsy', { tempat: V(0.45, 0, 0.95), hadap: 0.2, emosi: [[0, 'bangga'], [2.1, 'kaget'], [3.2, 'malu']],
          kunci: [[0.2, 1.6, { pitch: -0.22, gy: 0.35 }], [2.4, 1.2, { pitch: 0.12, roll: 0.14 }]] });
        const june = S.aktor('june', { tempat: V(-0.65, 0, 0.85), hadap: 0.85, emosi: [[0, 'senang'], [2.4, 'tertawa']], fokus: 'arsy' });
        june.tangan = [-1, 1].map((s) => (t) => S.pegang(june, t, s, { p: V(-0.62 + s * 0.15, 0.88, 1.02), r: 0.035, dari: [-s, 0.25, 0.1], arah: [0, 0.3, 1], lekuk: 0.7 }));
        kite.position.set(-0.62, 0.95, 1.05);
        kite.rotation.set(0.08, 0.45, 0.12);
        return (t) => {
          const u = clamp((t - 1.3) / 0.9);
          kertas.position.set(lerp(-1.5, 0.45, u) + Math.sin(t * 4) * 0.05 * (1 - u),
            lerp(1.7, 1.18, u) + Math.sin(t * 5.2) * 0.06 * (1 - u), lerp(0.2, 1.18, u));
          kertas.rotation.set(Math.sin(t * 3.6) * (1 - u), 0.15, Math.sin(t * 4.4) * (1 - u));
          benang.regang(V(0.8, 0.45, 0.85), V(-0.62, 0.68, 1.05));
        };
      },
      kamera: { utama: { ukuran: 'sedang', di: () => ({ pos: V(1.75, 1.45, 4.3), lihat: V(0.05, 1.0, 0.5), fov: 37 }) } } },
  },
});
