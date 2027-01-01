// Lapangan sore: layangan lepas, Arsy mengikat benang ke kaki, lalu terseret. Kamera dari selatan terbuka.
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp, clamp } from '../../engine/core/util.js';
import { lantai, pohon, semak, pagar, dinding, atapMiring, papan, tiang, bangku, bohlam } from '../../engine/world/perangkat.js';
import { warga, burung, kucing } from '../../engine/world/kehidupan.js';
import { lintasan } from '../../engine/motion/lintasan.js';
import { buatLayangan, buatBenang, buatGulungan } from '../../engine/fx/benang-layangan.js';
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
// --- Pembantu set: rumah kampung, gerobak, sepeda, lampu, rumput. Semua dibangun dari perangkat, bukan tempat jadi.
const TANAH = { a: '#d9a86c', b: '#7a6a8a' }, KACA = { a: '#d8efe8', b: '#8fb8d8' }, KAYU = { a: '#a8623f', b: '#5a4590' };
function rumahKampung(k, pal, { x, z, lebar = 2.5, tinggi = 2.2, w, atap, pintuKiri = true, jendela2 = false, antena = false, sangkar = false }) {
  const x0 = x - lebar / 2, x1 = x + lebar / 2, s = pintuKiri ? 1 : -1;
  const pintu = pintuKiri ? [0.28, 0.88] : [lebar - 0.88, lebar - 0.28];
  const jend = jendela2 ? [[1.15, 1.72], [lebar - 0.62, lebar - 0.18]] : [pintuKiri ? [1.3, 2.05] : [0.45, 1.2]];
  if (jendela2 && !pintuKiri) jend.reverse();
  const bukaan = [{ dari: pintu[0], sampai: pintu[1], bawah: 0, atas: 1.58 },
    ...jend.map(([a, b]) => ({ dari: a, sampai: b, bawah: 0.88, atas: 1.62 }))].sort((a, b) => a.dari - b.dari);
  dinding(k, { dari: [x0, z], ke: [x1, z], tinggi, w, bingkai: pal.krem, bukaan });
  dinding(k, { dari: [x0, z], ke: [x0, z - 1.3], tinggi, w });
  dinding(k, { dari: [x1, z], ke: [x1, z - 1.3], tinggi, w });
  dinding(k, { dari: [x1, z - 1.3], ke: [x0, z - 1.3], tinggi, w });
  // panel pintu + jendela menyala di balik bukaan, palang dan daun jendela di muka
  papan(k, { p: [x0 + (pintu[0] + pintu[1]) / 2, 0.79, z - 0.09], u: [0.56, 1.56, 0.05], w: s > 0 ? pal.toska : pal.koral });
  k.tambah(new THREE.SphereGeometry(0.032, 10, 8), pal.mustar, { p: [x0 + pintu[1] - 0.1, 0.82, z - 0.03], tebal: 2, jenis: 'logam' });
  for (const [a, b] of jend) {
    const cx = x0 + (a + b) / 2, lw = b - a;
    papan(k, { p: [cx, 1.25, z - 0.08], u: [lw, 0.74, 0.04], w: { a: pal.jendela.a, b: pal.lampu.b }, jenis: 'nyala' });
    papan(k, { p: [cx, 1.25, z + 0.02], u: [0.035, 0.74, 0.03], w: pal.krem });
    papan(k, { p: [cx, 1.25, z + 0.02], u: [lw, 0.035, 0.03], w: pal.krem });
    for (const e of [-1, 1]) papan(k, { p: [cx + e * (lw / 2 + 0.11), 1.25, z + 0.05], u: [0.2, 0.78, 0.03], r: [0, e * -0.32, 0], w: atap });
    papan(k, { p: [cx, 0.83, z + 0.07], u: [lw + 0.16, 0.05, 0.14], w: pal.krem }); // ambang + pot bunga
    for (let i = 0; i < 3; i++) k.tambah(new THREE.SphereGeometry(0.055, 8, 7), [pal.koral, pal.mustar, pal.daun[1]][i],
      { p: [cx - lw / 3 + i * lw / 3, 0.92, z + 0.08], tebal: 2, jenis: 'daun' });
  }
  // frieze penutup segitiga atap, dua bidang atap miring, lisplang, bubungan
  papan(k, { p: [x, tinggi + 0.13, z - 0.03], u: [lebar, 0.3, 0.09], w });
  atapMiring(k, { x0: x0 - 0.3, x1: x1 + 0.3, z0: z - 0.65, z1: z + 0.4, y0: tinggi + 0.74, y1: tinggi + 0.02, w: atap, alur: 0.3, w2: pal.krem });
  atapMiring(k, { x0: x0 - 0.3, x1: x1 + 0.3, z0: z - 1.6, z1: z - 0.65, y0: tinggi + 0.02, y1: tinggi + 0.74, w: atap, alur: 0.3, w2: pal.krem });
  papan(k, { p: [x, tinggi + 0.76, z - 0.65], u: [lebar + 0.64, 0.07, 0.12], w: pal.krem });
  papan(k, { p: [x, tinggi - 0.02, z + 0.36], u: [lebar + 0.6, 0.09, 0.05], w: pal.krem });
  // teras: lantai, anak tangga, tiang, kanopi, bangku kecil, pot
  papan(k, { p: [x, 0.05, z + 0.32], u: [lebar * 0.86, 0.1, 0.64], w: pal.ubin[1] });
  papan(k, { p: [x0 + (pintu[0] + pintu[1]) / 2, 0.025, z + 0.72], u: [0.7, 0.05, 0.22], w: pal.ubin[0] });
  for (const e of [-1, 1]) tiang(k, { p: [x + e * lebar * 0.4, 0, z + 0.56], tinggi: 1.82, r: 0.04, w: KAYU });
  atapMiring(k, { x0: x - lebar * 0.46, x1: x + lebar * 0.46, z0: z - 0.04, z1: z + 0.68, y0: 1.98, y1: 1.8, w: atap, tebal: 0.05 });
  bangku(k, { p: [x - s * lebar * 0.3, 0.1, z + 0.34], panjang: 0.72, tinggi: 0.34, lebar: 0.28, w: KAYU });
  for (const e of [-1, 1]) {
    k.tambah(new THREE.CylinderGeometry(0.11, 0.08, 0.18, 12), e < 0 ? pal.koral : pal.toska, { p: [x + e * lebar * 0.42, 0.19, z + 0.5], tebal: 2.6, jenis: 'batu' });
    semak(k, { p: [x + e * lebar * 0.42, 0.26, z + 0.5], s: 0.17, daun: pal.daun, benih: x * 3 + e });
  }
  if (antena) { // antena TV kampung di bubungan
    tiang(k, { p: [x + lebar * 0.28, tinggi + 0.7, z - 0.65], tinggi: 0.85, r: 0.016, w: pal.jendela, jenis: 'logam' });
    for (let i = 0; i < 3; i++) papan(k, { p: [x + lebar * 0.28, tinggi + 1.18 + i * 0.16, z - 0.65], u: [0.62 - i * 0.14, 0.025, 0.025], w: pal.jendela, jenis: 'logam' });
  }
  if (sangkar) { // sangkar burung tergantung di kanopi teras
    const sx = x + s * lebar * 0.34;
    k.tambah(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 6), pal.jendela, { p: [sx, 1.66, z + 0.5], tebal: 1.4 });
    k.tambah(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 12, 1, true), pal.krem, { p: [sx, 1.4, z + 0.5], tebal: 1.8, jenis: 'kayu' });
    k.tambah(new THREE.ConeGeometry(0.12, 0.1, 12), pal.koral, { p: [sx, 1.55, z + 0.5], tebal: 2.4, jenis: 'kayu' });
    k.tambah(new THREE.SphereGeometry(0.045, 9, 8), pal.mustar, { p: [sx, 1.38, z + 0.52], s: [1, 1.15, 1], tebal: 2 });
  }
}
function rumahJauh(k, pal, x, z, lebar, tinggi, w, atap) { // baris kedua, mengintip di atas atap baris depan
  dinding(k, { dari: [x - lebar / 2, z], ke: [x + lebar / 2, z], tinggi, w });
  papan(k, { p: [x, tinggi + 0.14, z - 0.03], u: [lebar, 0.32, 0.09], w });
  atapMiring(k, { x0: x - lebar / 2 - 0.3, x1: x + lebar / 2 + 0.3, z0: z - 0.7, z1: z + 0.42, y0: tinggi + 0.8, y1: tinggi + 0.02, w: atap });
  atapMiring(k, { x0: x - lebar / 2 - 0.3, x1: x + lebar / 2 + 0.3, z0: z - 1.7, z1: z - 0.7, y0: tinggi + 0.02, y1: tinggi + 0.8, w: atap });
  for (const e of [-0.28, 0.24]) papan(k, { p: [x + e * lebar, tinggi * 0.58, z + 0.04], u: [0.42, 0.56, 0.04], w: { a: pal.jendela.a, b: pal.lampu.b }, jenis: 'nyala' });
}
function lampuJalan(k, pal, x, z) {
  tiang(k, { p: [x, 0, z], tinggi: 2.35, r: 0.045, w: pal.jendela, jenis: 'logam' });
  papan(k, { p: [x, 2.32, z + 0.18], u: [0.05, 0.05, 0.42], w: pal.jendela, jenis: 'logam' });
  bohlam(k, { p: [x, 2.14, z + 0.36], r: 0.07, tali: 0.1, w: pal.koral, nyala: pal.lampu });
  k.tambah(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 14), pal.ubin[1], { p: [x, 0.06, z], tebal: 2.4, jenis: 'batu' });
}
function gerobakWarung(k, pal, gx, gz) {
  papan(k, { p: [gx, 0.56, gz], u: [1.3, 0.64, 0.64], w: pal.toska });                       // badan gerobak
  papan(k, { p: [gx, 0.91, gz], u: [1.42, 0.06, 0.76], w: KAYU });                            // meja layan
  papan(k, { p: [gx, 0.42, gz + 0.34], u: [0.86, 0.4, 0.03], w: pal.mustar });                // papan menu muka
  for (let i = 0; i < 3; i++) papan(k, { p: [gx - 0.22, 0.52 - i * 0.11, gz + 0.36], u: [0.4 - i * 0.07, 0.035, 0.02], w: pal.jendela });
  // etalase kaca berisi gorengan
  papan(k, { p: [gx - 0.28, 1.42, gz + 0.05], u: [0.72, 0.05, 0.5], w: KAYU });
  for (const e of [-1, 1]) papan(k, { p: [gx - 0.28 + e * 0.35, 1.17, gz + 0.05], u: [0.04, 0.5, 0.5], w: KAYU });
  papan(k, { p: [gx - 0.28, 1.17, gz + 0.29], u: [0.68, 0.46, 0.03], w: KACA, jenis: 'logam' });
  for (let i = 0; i < 8; i++) k.tambah(new THREE.SphereGeometry(0.055, 8, 7), i % 2 ? pal.mustar : pal.koral,
    { p: [gx - 0.52 + (i % 4) * 0.16, 0.99 + Math.floor(i / 4) * 0.09, gz + 0.12], s: [1.25, 0.75, 1], tebal: 2 });
  // toples, panci, botol di meja layan
  [pal.koral, pal.mustar, pal.toska].forEach((c, i) => {
    k.tambah(new THREE.CylinderGeometry(0.07, 0.07, 0.19, 14), KACA, { p: [gx + 0.34 + i * 0.17, 1.04, gz + 0.14], tebal: 2.2, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 14), c, { p: [gx + 0.34 + i * 0.17, 1.15, gz + 0.14], tebal: 2.2, jenis: 'logam' });
  });
  k.tambah(new THREE.CylinderGeometry(0.14, 0.12, 0.16, 16), pal.jendela, { p: [gx + 0.48, 1.02, gz - 0.18], tebal: 2.6, jenis: 'logam' });
  k.tambah(new THREE.SphereGeometry(0.13, 14, 8), pal.krem, { p: [gx + 0.48, 1.1, gz - 0.18], s: [1, 0.45, 1], tebal: 2.4, jenis: 'logam' });
  // payung warung + bohlam gantung
  tiang(k, { p: [gx + 0.1, 0.9, gz - 0.22], tinggi: 1.25, r: 0.028, w: KAYU });
  k.tambah(new THREE.ConeGeometry(1.02, 0.4, 14, 1, true), pal.koral, { p: [gx + 0.1, 2.22, gz - 0.1], tebal: 2.8, jenis: 'kain' });
  k.tambah(new THREE.TorusGeometry(1.0, 0.025, 8, 28), pal.mustar, { p: [gx + 0.1, 2.03, gz - 0.1], r: [Math.PI / 2, 0, 0], tebal: 2, jenis: 'kain' });
  bohlam(k, { p: [gx - 0.35, 1.72, gz + 0.25], r: 0.055, tali: 0.22, w: pal.jendela, nyala: pal.lampu });
  // roda samping, kaki penyangga, gagang dorong, bangku pembeli, ember
  for (const e of [-1, 1]) {
    k.tambah(new THREE.TorusGeometry(0.3, 0.035, 10, 24), pal.jendela, { p: [gx + e * 0.68, 0.3, gz], r: [0, Math.PI / 2, 0], tebal: 2.6, jenis: 'kayu' });
    papan(k, { p: [gx + e * 0.52, 0.2, gz + 0.28], u: [0.05, 0.44, 0.05], r: [0.25, 0, e * 0.15], w: KAYU });
    papan(k, { p: [gx + e * 0.6, 0.78, gz - 0.55], u: [0.045, 0.045, 0.5], r: [0.5, 0, 0], w: KAYU });
  }
  bangku(k, { p: [gx - 0.1, 0, gz + 0.92], panjang: 1.15, tinggi: 0.4, lebar: 0.3, w: KAYU });
  k.tambah(new THREE.CylinderGeometry(0.15, 0.11, 0.26, 14), pal.koral, { p: [gx + 0.92, 0.13, gz + 0.55], tebal: 2.6, jenis: 'logam' });
}
function sepeda(k, pal, x, z) { // sepeda sandar pagar, keranjang belanjaan di depan
  for (const e of [-1, 1]) {
    k.tambah(new THREE.TorusGeometry(0.31, 0.028, 10, 26), pal.jendela, { p: [x + e * 0.44, 0.31, z], tebal: 2.6, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(0.045, 10, 8), pal.mustar, { p: [x + e * 0.44, 0.31, z], tebal: 2, jenis: 'logam' });
    for (let i = 0; i < 3; i++) papan(k, { p: [x + e * 0.44, 0.31, z], u: [0.02, 0.58, 0.02], r: [0, 0, i * Math.PI / 3], w: pal.krem, jenis: 'logam' });
  }
  papan(k, { p: [x, 0.66, z], u: [0.78, 0.04, 0.04], w: pal.koral, jenis: 'logam' });                       // palang atas
  papan(k, { p: [x + 0.12, 0.48, z], u: [0.72, 0.04, 0.04], r: [0, 0, -0.62], w: pal.koral, jenis: 'logam' }); // palang miring
  papan(k, { p: [x - 0.3, 0.52, z], u: [0.04, 0.52, 0.04], r: [0, 0, 0.28], w: pal.koral, jenis: 'logam' });
  papan(k, { p: [x + 0.42, 0.56, z], u: [0.04, 0.62, 0.04], r: [0, 0, -0.3], w: pal.jendela, jenis: 'logam' }); // garpu depan
  papan(k, { p: [x - 0.38, 0.8, z], u: [0.3, 0.06, 0.16], w: KAYU });                                          // sadel
  papan(k, { p: [x + 0.52, 0.9, z], u: [0.04, 0.04, 0.4], w: pal.jendela, jenis: 'logam' });                   // stang
  k.tambah(new THREE.SphereGeometry(0.035, 10, 8), pal.mustar, { p: [x + 0.52, 0.95, z + 0.12], tebal: 2, jenis: 'logam' });
  papan(k, { p: [x + 0.66, 0.62, z], u: [0.3, 0.26, 0.32], w: pal.mustar });                                    // keranjang
  [[-0.07, 0, pal.daun[1]], [0.07, 0.05, pal.koral], [0, -0.08, pal.daun[0]]].forEach(([dx, dz, c]) =>
    k.tambah(new THREE.SphereGeometry(0.085, 9, 8), c, { p: [x + 0.66 + dx, 0.79, z + dz], tebal: 2.2, jenis: 'daun' }));
  papan(k, { p: [x - 0.05, 0.16, z + 0.1], u: [0.035, 0.36, 0.035], r: [0.5, 0, 0.2], w: pal.jendela, jenis: 'logam' }); // standar
}
function rumpun(k, pal, x, z, s = 1, bunga = true) { // rumput + bunga rendah
  for (let i = 0; i < 5; i++) {
    const a = i * 1.35 + x, dx = Math.cos(a) * 0.09 * s, dz = Math.sin(a) * 0.07 * s, h = (0.16 + 0.05 * ((i * 37) % 3)) * s;
    k.tambah(new THREE.ConeGeometry(0.045 * s, h, 6), pal.daun[i % 3], { p: [x + dx, h / 2, z + dz], r: [Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25], tebal: 1.6, jenis: 'daun' });
  }
  if (bunga) for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * 0.13 * s, h = 0.2 * s;
    k.tambah(new THREE.CylinderGeometry(0.012, 0.016, h, 6), pal.daun[2], { p: [x + dx, h / 2, z + 0.05 * s], tebal: 1.4, jenis: 'daun' });
    k.tambah(new THREE.SphereGeometry(0.045 * s, 9, 8), [pal.koral, pal.mustar, { a: '#e87ab0', b: '#b85a8a' }][i],
      { p: [x + dx, h + 0.03, z + 0.05 * s], s: [1, 0.8, 1], tebal: 2, jenis: 'daun' });
  }
}
function lapangan(S) {
  S.langit();
  const pal = S.pal;
  S.set((k) => {
    // tanah: lapangan, jalur tanah ke gerbang, petak rumput beda nada
    lantai(k, { x0: -9, x1: 9, z0: -8.5, z1: 4.2, w: { a: '#8fc46a', b: '#4a6a4a' } });
    lantai(k, { x0: -9, x1: 9, z0: -8.5, z1: -3.4, y: 0.01, w: { a: '#6fb06a', b: '#3a5a3f' } });
    lantai(k, { x0: -3.75, x1: -2.75, z0: -3.4, z1: -0.2, y: 0.015, w: TANAH });       // jalan tanah gerbang-gerobak
    lantai(k, { x0: -5.2, x1: 5.2, z0: -3.55, z1: -3.15, y: 0.012, w: TANAH });        // strip depan pagar
    for (const [x, z, r] of [[-2.6, -1.9, 1.1], [2.2, -2.0, 1.3], [-4.3, 0.6, 1.2], [4.1, 0.9, 1.4], [0.4, 2.2, 1.6], [-1.8, 1.4, 0.9]])
      k.tambah(new THREE.CylinderGeometry(r, r, 0.018, 22), { a: '#7ab45e', b: '#40604a' }, { p: [x, 0.009, z], s: [1, 1, 0.62], tebal: 0, jenis: 'daun' });
    for (let i = 0; i < 6; i++) // batu loncatan dari gerbang ke tengah
      k.tambah(new THREE.CylinderGeometry(0.24, 0.28, 0.035, 12), pal.ubin[i % 2], { p: [-2.5 + i * 0.55, 0.018, -2.55 + Math.sin(i * 1.4) * 0.16], s: [1.2, 1, 0.8], tebal: 2, jenis: 'batu' });

    // BELAKANG: deretan rumah kampung di balik pagar + baris kedua yang mengintip
    rumahKampung(k, pal, { x: -5.6, z: -4.35, lebar: 2.7, tinggi: 2.35, w: pal.rumah[3], atap: pal.koral, pintuKiri: false, antena: true });
    rumahKampung(k, pal, { x: -2.75, z: -4.15, lebar: 2.45, tinggi: 2.1, w: pal.rumah[1], atap: pal.toska, sangkar: true });
    rumahKampung(k, pal, { x: -0.05, z: -4.45, lebar: 2.8, tinggi: 2.5, w: pal.rumah[2], atap: pal.koral, jendela2: true, antena: true });
    rumahKampung(k, pal, { x: 2.75, z: -4.2, lebar: 2.5, tinggi: 2.2, w: pal.rumah[4], atap: pal.mustar, pintuKiri: false, sangkar: true });
    rumahKampung(k, pal, { x: 5.55, z: -4.4, lebar: 2.7, tinggi: 2.4, w: pal.rumah[0], atap: pal.jendela, antena: true });
    rumahJauh(k, pal, -4.4, -7.0, 3.2, 3.1, pal.rumah[5], pal.koral);
    rumahJauh(k, pal, -0.9, -7.3, 3.6, 3.4, pal.rumah[3], pal.mustar);
    rumahJauh(k, pal, 2.9, -7.0, 3.1, 3.0, pal.rumah[1], pal.toska);
    rumahJauh(k, pal, 6.2, -7.2, 3.0, 3.3, pal.rumah[2], pal.koral);
    // jemuran antar-rumah + tandon air: tanda kampung yang ditinggali
    k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 1.7, 6), pal.jendela, { p: [1.38, 1.95, -3.95], r: [0, 0, Math.PI / 2], tebal: 1.2 });
    [[0.85, pal.koral, 0.42], [1.3, pal.krem, 0.36], [1.75, pal.toska, 0.48]].forEach(([x, c, h]) =>
      papan(k, { p: [x, 1.95 - h / 2, -3.95], u: [0.34, h, 0.025], r: [0.06, 0.12, 0.04], w: c, jenis: 'kain' }));
    k.tambah(new THREE.CylinderGeometry(0.34, 0.34, 0.72, 18), pal.toska, { p: [-4.15, 0.36, -3.8], tebal: 2.8, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 18), pal.krem, { p: [-4.15, 0.75, -3.8], tebal: 2.4, jenis: 'logam' });

    // pagar dengan gerbang terbuka di jalur tanah
    pagar(k, { dari: [-5.4, -3.1], ke: [-3.62, -3.1], tinggi: 0.75, w: pal.krem, w2: pal.mustar });
    pagar(k, { dari: [-2.78, -3.1], ke: [5.4, -3.1], tinggi: 0.75, w: pal.krem, w2: pal.mustar });
    for (const gx of [-3.62, -2.78]) { tiang(k, { p: [gx, 0, -3.1], tinggi: 1.05, r: 0.055, w: KAYU }); bohlam(k, { p: [gx, 1.16, -3.1], r: 0.05, tali: 0, w: pal.koral, nyala: pal.lampu }); }
    papan(k, { p: [-3.32, 0.42, -2.82], u: [0.78, 0.68, 0.04], r: [0, 0.72, 0], w: pal.toska }); // daun gerbang menganga
    papan(k, { p: [-3.32, 0.66, -2.82], u: [0.78, 0.07, 0.055], r: [0, 0.72, 0], w: pal.krem });

    // TENGAH: pohon berlapis, lampu jalan, bangku, gerobak warung, sepeda, properti bercerita
    pohon(k, { p: [-3.4, 0, -3.2], tinggi: 3.2, w: pal.tembok, daun: pal.daun, benih: 7 });
    pohon(k, { p: [3.8, 0, -3.6], tinggi: 2.7, w: pal.tembok, daun: pal.daun, benih: 11, condong: -0.14 });
    pohon(k, { p: [-4.9, 0, -1.7], tinggi: 2.5, w: pal.tembok, daun: pal.daun, benih: 23, condong: 0.16 });
    pohon(k, { p: [5.0, 0, -1.9], tinggi: 3.0, w: pal.tembok, daun: pal.daun, benih: 29, condong: -0.1 });
    pohon(k, { p: [-1.6, 0, -3.45], tinggi: 2.1, w: pal.tembok, daun: pal.daun, benih: 31 });
    semak(k, { p: [-2.2, 0, -2.6], s: 0.42, daun: pal.daun, benih: 3 });
    semak(k, { p: [2.6, 0, -2.4], s: 0.36, daun: pal.daun, benih: 5 });
    for (const [x, z, s] of [[-4.6, -2.85, 0.4], [-0.7, -2.85, 0.34], [1.1, -2.9, 0.38], [4.5, -2.8, 0.44], [-4.2, -0.5, 0.36], [4.35, -0.6, 0.4]])
      semak(k, { p: [x, 0, z], s, daun: pal.daun, benih: x * 7 });
    lampuJalan(k, pal, -2.05, -2.35);
    lampuJalan(k, pal, 3.35, -2.2);
    bangku(k, { p: [-2.95, 0, -1.75], panjang: 1.35, tinggi: 0.44, lebar: 0.36, w: KAYU, sandaran: true });
    bangku(k, { p: [3.0, 0, -1.55], panjang: 1.35, tinggi: 0.44, lebar: 0.36, w: KAYU, sandaran: true });
    gerobakWarung(k, pal, -3.85, -1.05);
    sepeda(k, pal, 2.15, -2.72);
    // peti kayu, ban bekas, kerucut lalu lintas di sisi kanan
    papan(k, { p: [4.35, 0.26, -1.95], u: [0.62, 0.52, 0.55], r: [0, 0.18, 0], w: KAYU });
    papan(k, { p: [4.3, 0.72, -1.9], u: [0.5, 0.42, 0.46], r: [0, -0.22, 0], w: pal.mustar });
    for (let i = 0; i < 3; i++) k.tambah(new THREE.TorusGeometry(0.27, 0.1, 10, 22), pal.jendela,
      { p: [4.55, 0.11 + i * 0.2, -1.15], r: [Math.PI / 2, 0, i * 0.4], tebal: 2.6, jenis: 'kayu' });
    k.tambah(new THREE.ConeGeometry(0.17, 0.46, 14), pal.koral, { p: [3.85, 0.23, -0.55], tebal: 2.6, jenis: 'logam' });
    k.tambah(new THREE.CylinderGeometry(0.13, 0.15, 0.09, 14), pal.krem, { p: [3.85, 0.26, -0.55], tebal: 2.2, jenis: 'logam' });
    // tas sekolah, botol minum, layangan cadangan bersandar bangku kiri
    papan(k, { p: [-2.45, 0.21, -1.5], u: [0.34, 0.42, 0.2], r: [0, 0.4, 0], w: pal.koral, jenis: 'kain' });
    papan(k, { p: [-2.45, 0.36, -1.42], u: [0.3, 0.16, 0.05], r: [-0.3, 0.4, 0], w: pal.mustar, jenis: 'kain' });
    k.tambah(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12), pal.toska, { p: [-2.18, 0.1, -1.62], tebal: 2.2, jenis: 'logam' });
    papan(k, { p: [-3.62, 0.42, -1.62], u: [0.52, 0.52, 0.025], r: [-0.28, 0.35, Math.PI / 4], w: pal.mustar, jenis: 'kain' });
    papan(k, { p: [-3.62, 0.42, -1.6], u: [0.7, 0.035, 0.03], r: [-0.28, 0.35, 0], w: KAYU });
    // bola sepak + bola karet + hulahoop di tepi jalur aktor
    k.tambah(new THREE.SphereGeometry(0.19, 18, 14), pal.krem, { p: [-2.05, 0.19, 0.95], tebal: 2.8, jenis: 'kain' });
    [[0.1, 0.13, 0.09, pal.koral], [-0.13, 0.08, 0.08, pal.toska], [0.02, -0.05, 0.17, pal.jendela]].forEach(([dx, dy, dz, c]) =>
      k.tambah(new THREE.SphereGeometry(0.075, 10, 8), c, { p: [-2.05 + dx, 0.19 + dy, 0.95 + dz], s: [1, 1, 0.45], tebal: 1.6, jenis: 'kain' }));
    k.tambah(new THREE.SphereGeometry(0.11, 14, 11), pal.koral, { p: [2.05, 0.11, 1.05], tebal: 2.6, jenis: 'kain' });
    k.tambah(new THREE.TorusGeometry(0.34, 0.028, 10, 30), pal.toska, { p: [2.65, 0.035, 0.55], r: [Math.PI / 2, 0, 0], tebal: 2.4, jenis: 'logam' });
    // deret pot bunga sepanjang pagar
    for (let i = 0; i < 7; i++) {
      const x = -1.5 + i * 0.95; if (Math.abs(x - 2.15) < 0.5) continue;
      k.tambah(new THREE.CylinderGeometry(0.13, 0.095, 0.2, 12), [pal.koral, pal.toska, pal.mustar][i % 3], { p: [x, 0.1, -2.82], tebal: 2.6, jenis: 'batu' });
      rumpun(k, pal, x, -2.82, 0.85);
    }
    for (let i = 0; i < 11; i++) // rumput tengah, menjauhi jalur aktor z 0..0.6
      rumpun(k, pal, -4.4 + i * 0.88, i % 2 ? -1.35 : -2.15, 0.9, i % 3 === 0);

    // DEPAN: foreground rendah di tepi, tidak menutupi Arsy/June
    semak(k, { p: [-3.55, 0, 2.05], s: 0.34, daun: pal.daun, benih: 41 });
    semak(k, { p: [3.65, 0, 2.15], s: 0.38, daun: pal.daun, benih: 43 });
    for (let i = 0; i < 13; i++) {
      const x = -4.2 + i * 0.7, tengah = Math.abs(x) < 1.9;
      rumpun(k, pal, x, tengah ? 2.55 : 2.0 + (i % 3) * 0.28, tengah ? 0.55 : 0.95, !tengah);
    }
    // tikar piknik + keranjang + buku di kiri depan
    papan(k, { p: [-2.85, 0.02, 1.45], u: [1.25, 0.035, 0.85], r: [0, 0.22, 0], w: pal.koral, jenis: 'kain' });
    papan(k, { p: [-2.85, 0.045, 1.45], u: [1.05, 0.02, 0.65], r: [0, 0.22, 0], w: pal.krem, jenis: 'kain' });
    papan(k, { p: [-3.2, 0.16, 1.3], u: [0.42, 0.26, 0.3], r: [0, 0.22, 0], w: KAYU });
    k.tambah(new THREE.TorusGeometry(0.17, 0.025, 8, 20, Math.PI), KAYU, { p: [-3.2, 0.29, 1.3], r: [0, 0.22, 0], tebal: 2.2, jenis: 'kayu' });
    papan(k, { p: [-2.55, 0.07, 1.6], u: [0.3, 0.045, 0.22], r: [0, -0.4, 0], w: pal.toska });
    k.tambah(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 12), pal.mustar, { p: [-2.78, 0.13, 1.68], tebal: 2.2, jenis: 'logam' });
    // ember + sekop mainan, mobil-mobilan, kelereng, daun gugur
    k.tambah(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 14), pal.mustar, { p: [-1.95, 0.12, 1.75], tebal: 2.6, jenis: 'logam' });
    papan(k, { p: [-1.68, 0.1, 1.88], u: [0.035, 0.3, 0.035], r: [0.9, 0, 0.5], w: pal.koral, jenis: 'logam' });
    papan(k, { p: [-1.6, 0.04, 2.02], u: [0.13, 0.03, 0.16], r: [0.3, 0.5, 0], w: pal.koral, jenis: 'logam' });
    papan(k, { p: [2.45, 0.13, 1.75], u: [0.52, 0.14, 0.26], r: [0, -0.35, 0], w: pal.koral, jenis: 'logam' });
    papan(k, { p: [2.42, 0.25, 1.73], u: [0.28, 0.13, 0.24], r: [0, -0.35, 0], w: KACA, jenis: 'logam' });
    for (const [dx, dz] of [[-0.17, 0.13], [0.17, 0.13], [-0.17, -0.13], [0.17, -0.13]])
      k.tambah(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), pal.jendela, { p: [2.45 + dx, 0.07, 1.75 + dz], r: [Math.PI / 2, 0, 0], tebal: 2.2, jenis: 'logam' });
    for (let i = 0; i < 6; i++) k.tambah(new THREE.SphereGeometry(0.032, 10, 8), [pal.koral, pal.toska, pal.mustar][i % 3],
      { p: [-2.3 + (i % 3) * 0.14, 0.032, 1.15 + Math.floor(i / 3) * 0.13], tebal: 1.8, jenis: 'logam' });
    for (let i = 0; i < 10; i++) k.tambah(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 10), i % 2 ? pal.koral : pal.mustar,
      { p: [-3.6 + i * 0.78, 0.012, 1.5 + ((i * 53) % 5) * 0.22], s: [1.3, 1, 0.8], tebal: 0, jenis: 'daun' });
  });

  // KEHIDUPAN: warga beraktivitas, burung menyeberang, kucing duduk
  const orang = warga(S.T, [
    { p: V(-3.75, 0, -1.72), s: 1.58, c: pal.toska },      // penjual di balik gerobak
    { p: V(-4.55, 0, -0.35), s: 1.05, c: pal.mustar },    // anak menunggu di gerobak
    { p: V(-2.9, 0, -2.55), s: 1.66, c: pal.koral },       // bapak di gerbang
    { p: V(-2.3, 0, -1.95), s: 1.5, c: pal.mustar },      // ibu di samping bangku kiri
    { p: V(2.75, 0, -0.95), s: 1.08, c: pal.koral },      // anak melambai ke layangan
    { p: V(3.65, 0, -1.95), s: 1.55, c: pal.toska },      // warga dekat peti/ban
    { p: V(1.95, 0, -3.72), s: 1.38, c: pal.krem },       // nenek di teras rumah
    { p: V(-0.02, 0.62, -4.48), s: 1.05, c: pal.koral },  // warga di jendela rumah tengah
  ], pal);
  S.tambah({ root: orang.root });
  const kawanan = burung(S.T, pal.jendela, 5, 7), kawanan2 = burung(S.T, pal.jendela, 4, 13);
  S.tambah({ root: kawanan.root }); S.tambah({ root: kawanan2.root });
  const kucingBangku = kucing(S.T), kucingWarung = kucing(S.T, { a: '#f6cf86', b: '#aebcff' }, { a: '#2a2a3a', b: '#7a63b8' });
  S.tambah({ root: kucingBangku.g }); S.tambah({ root: kucingWarung.g });
  S.tiap((t) => {
    orang.set(t);
    kawanan.set(t, V(-5.4, 3.9, -4.9), 1);
    kawanan2.set(t, V(5.6, 4.5, -6.2), -1);
    kucingBangku.set({ p: V(3.0, 0.46, -1.55), hadap: 0.35, duduk: 1, kepala: [0.35 * Math.sin(t * 0.8), 0], t });
    kucingWarung.set({ p: V(-2.85, 0, -0.55), hadap: -0.7, duduk: 1, kepala: [0.45 * Math.sin(t * 0.6 + 2), 0.08 * Math.sin(t * 1.7)], t });
  });
}
const layangDi = (t, a, b, lama) => {
  const u = clamp(t / lama);
  return V(lerp(a[0], b[0], u) + Math.sin(t * 2.1) * 0.14, lerp(a[1], b[1], u) + Math.sin(t * 3.3) * 0.07, lerp(a[2], b[2], u));
};
function pasang(kite, benang, t, dari, ke, lama, kaki = V(0, 0.16, 0.3)) {
  const p = layangDi(t, dari, ke, lama);
  kite.position.copy(p);
  kite.rotation.set(Math.sin(t * 2.4) * 0.18, 0.4 + Math.sin(t * 1.7) * 0.22, Math.sin(t * 2.9) * 0.3);
  benang.regang(kaki, p.clone().add(V(0, -0.3, 0)));
  return p;
}

export default adegan({
  id: 'lapangan-layangan', untuk: 'runaway-kite',
  keterangan: 'Lapangan rumput sore tempat layangan June lepas dan Arsy mengikat benangnya ke kaki.',
  tokoh,
  lakon: {
    lepas: { lama: 4, set: 'lapangan-sore', pelaku: 'june', benda: 'layangan',
      aset: ['arsy', 'june', 'layangan', 'gulungan'], titik: { puncak: 1.6 },
      bangun(S) {
        lapangan(S);
        const kite = buatLayangan(S), benang = buatBenang(S), gul = buatGulungan(S);
        const june = S.aktor('june', { tempat: V(-0.55, 0, 0), hadap: 0.5, emosi: [[0, 'senang'], [1.2, 'kaget'], [2.4, 'takut']],
          fokus: (t) => layangDi(t, [-0.4, 1.5, -0.4], [1.7, 3.1, -1.6], 4) });
        S.aktor('arsy', { tempat: V(0.75, 0, 0.35), hadap: -0.5, emosi: [[0, 'netral'], [1.6, 'kaget'], [3, 'bangga']], fokus: 'june' });
        june.tangan = [(t) => june.bebas(t, -1, { tangan: 'tunjuk', lengan: [-1.9, 0.3, 0.5] }), (t) => june.bebas(t, 1)];
        return (t) => {
          pasang(kite, benang, t, [-0.4, 1.5, -0.4], [1.7, 3.1, -1.6], 4, V(-0.45, 0.8, 0.1));
          const u = clamp((t - 0.8) / 2.4);
          gul.position.set(lerp(-0.45, 0.55, u), 0.1, lerp(0.15, 0.5, u));
          gul.rotation.z = -u * 6;
        };
      },
      kamera: { utama: { ukuran: 'luas', di: () => ({ pos: V(0.3, 1.75, 5.6), lihat: V(0.2, 1.25, -0.4), fov: 38 }) } } },
    ikat: { lama: 5, set: 'lapangan-sore', pelaku: 'arsy', benda: 'benang',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 2.6 },
      bangun(S) {
        lapangan(S);
        const kite = buatLayangan(S), benang = buatBenang(S);
        const arsy = S.aktor('arsy', { tempat: V(0, 0, 0.2), hadap: 0.25, emosi: [[0, 'bangga'], [3.4, 'senang']],
          kunci: [[0.4, 2.2, { jong: 0.55, pitch: 0.5, gy: -0.5 }], [3.2, 1.2, { jong: 0, pitch: -0.25, gy: 0.45 }]] });
        S.aktor('june', { tempat: V(-1.05, 0, -0.15), hadap: 0.85, emosi: [[0, 'curiga'], [3.6, 'kaget']], fokus: 'arsy' });
        arsy.tangan = [-1, 1].map((s) => (t) => S.campurTangan(arsy.bebas(t, s),
          S.pegang(arsy, t, s, { p: V(s * 0.13, 0.14, 0.42), r: 0.03, dari: [-s, 0.2, 0.1], arah: [0, -0.4, 1], lekuk: 0.8 }),
          clamp(t / 0.8) * (1 - clamp((t - 3.1) / 0.7))));
        return (t) => { pasang(kite, benang, t, [1.5, 2.9, -1.5], [2.1, 3.3, -1.8], 5, V(0.1, 0.14, 0.35)); };
      },
      kamera: { utama: { ukuran: 'sedang', di: () => ({ pos: V(1.55, 1.15, 3.1), lihat: V(-0.15, 0.75, 0), fov: 36 }) } } },
    seret: { lama: 4, set: 'lapangan-sore', pelaku: 'arsy', benda: 'benang',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 1.8 },
      bangun(S) {
        lapangan(S);
        const kite = buatLayangan(S), benang = buatBenang(S);
        const r = lintasan([-1.6, 0, 0.3], [
          { move: 'diam', lama: 0.7 }, { move: 'sprint', to: [0.9, 0, -0.1], laju: 1.15 },
          { move: 'rem' }], { hadap: Math.PI / 2 });
        S.aktor('arsy', { aksi: r, emosi: [[0, 'bangga'], [0.8, 'kaget'], [2.2, 'takut'], [3.4, 'bangga']],
          fokus: (t) => layangDi(t, [0.6, 3.2, -1.7], [2.6, 3.5, -1.9], 4) });
        S.aktor('june', { tempat: V(-2.1, 0, -0.4), hadap: 1.1, emosi: [[0, 'kaget'], [2, 'takut']], fokus: 'arsy' });
        return (t) => {
          const p = layangDi(t, [0.6, 3.2, -1.7], [2.6, 3.5, -1.9], 4);
          kite.position.copy(p); kite.rotation.set(0.15, 0.5, Math.sin(t * 3) * 0.35);
          const akar = r.akar(Math.min(t, r.lama));
          benang.regang(V(akar.x, 0.16, akar.z + 0.1), p.clone().add(V(0, -0.3, 0)));
          S.info.hentak = r.contacts.filter((c) => c.kuat > 0.55);
        };
      },
      kamera: { utama: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(-0.6, 0.9, clamp(t / 4)), 1.7, 5.4), lihat: V(lerp(-0.7, 0.8, clamp(t / 4)), 1.15, -0.3), fov: 38 }) } } },
  },
});
