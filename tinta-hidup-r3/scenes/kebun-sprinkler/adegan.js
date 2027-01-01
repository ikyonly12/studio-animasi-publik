// Kebun sprinkler: Arsy berlari searah angin, menghindari semprotan, benang melilit pagar.
// Dunia berlapis: foreground bunga rendah, jalur lari, pagar + gerbang, bedeng & bunga matahari,
// lalu gudang kebun dan rumah beratap di belakang, dengan warga, burung, dan kucing yang hidup.
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp, clamp } from '../../engine/core/util.js';
import { lantai, dinding, atapMiring, pohon, semak, pagar, tiang, papan, rak, bangku, meja } from '../../engine/world/perangkat.js';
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
  // Pak kebun: kurus bungkuk lengan panjang, kepala lonjong, pensil di saku —
  // lawan siluet penjaga menara yang tegap lebar dada.
  'pak-kebun': { dari: 'dewasa', sebutan: 'Gardener', gender: 'laki-laki', umur: 'dewasa', skala: 0.93,
    sosok: { dari: 'jangkung', rambut: 'pendek', lengkung: 0.22, badan: { hx: 0.165, hz: 0.105 },
      bahu: [0.135, 0.47, 0], lengan: [0.34, 0.32], kepala: { hx: 0.128, hy: 0.21 }, pensil: true },
    siang: { rambut: '#3a3a3a', jaket: '#4f9a6a', celana: '#6b4a34', aksen: '#f0b23e', aksen2: '#e8694a', saku: '#3f7d55' },
    malam: { rambut: '#22222e', jaket: '#2f6a4a', celana: '#4a3428', aksen: '#c98a2e', aksen2: '#b84a32', saku: '#26573c' } },
};
const KAYU = { a: '#8a5a3b', b: '#4a3a5e' }, KAYU2 = { a: '#a8744a', b: '#5a466e' },
  TANAH = { a: '#6b4a34', b: '#3f2f2e' }, COKLAT = { a: '#6b4a2a', b: '#3f2f4a' },
  AIR = { a: '#bfe6ff', b: '#7ab0d9' }, UNGU = { a: '#7a63b8', b: '#5a4a9a' };

// Bunga matahari tinggi: batang, dua daun, cakram cokelat dikelilingi kelopak mustar menghadap kamera.
function bungaMatahari(k, pal, x, z, h) {
  tiang(k, { p: [x, 0, z], tinggi: h, r: 0.028, w: pal.daun[2] });
  for (const s of [-1, 1]) k.tambah(new THREE.SphereGeometry(1, 9, 7), pal.daun[1],
    { p: [x + s * 0.17, h * (s < 0 ? 0.42 : 0.58), z], s: [0.18, 0.06, 0.09], r: [0, 0, s * 0.55], tebal: 2, jenis: 'daun' });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    k.tambah(new THREE.SphereGeometry(1, 8, 6), pal.mustar,
      { p: [x + Math.cos(a) * 0.21, h + Math.sin(a) * 0.21, z + 0.02], s: [0.095, 0.045, 0.02], r: [0, 0, a], tebal: 2, jenis: 'kain' });
  }
  k.tambah(new THREE.CylinderGeometry(0.155, 0.155, 0.06, 14), COKLAT,
    { p: [x, h, z + 0.04], r: [Math.PI / 2 - 0.22, 0, 0], tebal: 2.4, jenis: 'kayu' });
}
// Pot tanah liat berisi rumpun daun dan bunga kecil.
function potBunga(k, pal, x, z, s, w) {
  k.tambah(new THREE.CylinderGeometry(0.15 * s, 0.105 * s, 0.26 * s, 12), w, { p: [x, 0.13 * s, z], tebal: 2.4, jenis: 'batu' });
  k.tambah(new THREE.CylinderGeometry(0.165 * s, 0.165 * s, 0.055 * s, 12), w, { p: [x, 0.27 * s, z], tebal: 2.4, jenis: 'batu' });
  k.tambah(new THREE.SphereGeometry(1, 9, 7), pal.daun[0], { p: [x, 0.38 * s, z], s: [0.16 * s, 0.13 * s, 0.16 * s], tebal: 2.4, jenis: 'daun' });
  for (let i = 0; i < 3; i++) {
    const a = i * 2.2 + x;
    k.tambah(new THREE.SphereGeometry(0.045 * s, 8, 6), [pal.koral, pal.mustar, pal.krem][i % 3],
      { p: [x + Math.cos(a) * 0.11 * s, 0.5 * s, z + Math.sin(a) * 0.11 * s], tebal: 2, jenis: 'kain' });
  }
}
// Penyiram tanaman: badan, corong miring dengan kepala semprot, gagang melengkung.
function penyiram(k, pal, x, z, s, w, d = 1) {
  k.tambah(new THREE.CylinderGeometry(0.15 * s, 0.17 * s, 0.27 * s, 14), w, { p: [x, 0.135 * s, z], tebal: 2.4, jenis: 'logam' });
  k.tambah(new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.46 * s, 9), w,
    { p: [x + d * 0.26 * s, 0.24 * s, z], r: [0, 0, d * -0.95], tebal: 2.2, jenis: 'logam' });
  k.tambah(new THREE.ConeGeometry(0.095 * s, 0.11 * s, 12), pal.mustar,
    { p: [x + d * 0.46 * s, 0.4 * s, z], r: [0, 0, d * -1.9], tebal: 2.2, jenis: 'logam' });
  k.tambah(new THREE.TorusGeometry(0.13 * s, 0.024 * s, 8, 18), w, { p: [x - d * 0.03 * s, 0.32 * s, z], tebal: 2.2, jenis: 'logam' });
  k.tambah(new THREE.TorusGeometry(0.1 * s, 0.022 * s, 8, 16), w,
    { p: [x - d * 0.19 * s, 0.18 * s, z], r: [0, Math.PI / 2, 0], tebal: 2.2, jenis: 'logam' });
}
// Gerobak sorong berisi tanah dan bunga, miring menghadap jalur.
function gerobak(k, pal, x, z, ry) {
  const C = Math.cos(ry), S = Math.sin(ry), L = (dx, dz) => [x + dx * C + dz * S, z - dx * S + dz * C];
  const [bx, bz] = L(0, 0);
  papan(k, { p: [bx, 0.42, bz], u: [0.98, 0.06, 0.6], r: [0, ry, -0.05], w: pal.toska, jenis: 'logam' });
  for (const s of [-1, 1]) {
    const [sx, sz] = L(0, s * 0.31);
    papan(k, { p: [sx, 0.56, sz], u: [0.98, 0.27, 0.05], r: [s * 0.32, ry, -0.05], w: pal.toska, jenis: 'logam' });
    const [hx, hz] = L(-0.78, s * 0.23);
    k.tambah(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), KAYU,
      { p: [hx, 0.42, hz], r: [0, ry, 1.18], tebal: 2.2, jenis: 'kayu' });
    const [lx, lz] = L(-0.34, s * 0.22);
    papan(k, { p: [lx, 0.19, lz], u: [0.05, 0.38, 0.05], r: [0, ry, 0.12], w: KAYU });
  }
  for (const s of [-1, 1]) {
    const [ex, ez] = L(s * 0.5, 0);
    papan(k, { p: [ex, 0.56, ez], u: [0.05, 0.27, 0.62], r: [0, ry, s * -0.3], w: pal.toska, jenis: 'logam' });
  }
  const [wx, wz] = L(0.58, 0);
  k.tambah(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 16), pal.koral,
    { p: [wx, 0.19, wz], r: [Math.PI / 2, ry, 0], tebal: 2.4, jenis: 'logam' });
  k.tambah(new THREE.SphereGeometry(1, 10, 8), TANAH, { p: [bx, 0.6, bz], s: [0.44, 0.17, 0.27], r: [0, ry, 0], tebal: 2.2 });
  for (let i = 0; i < 4; i++) {
    const [fx, fz] = L(-0.3 + i * 0.2, (i % 2 ? 0.12 : -0.1));
    k.tambah(new THREE.SphereGeometry(0.06, 8, 6), [pal.koral, pal.mustar, pal.krem][i % 3],
      { p: [fx, 0.78, fz], tebal: 2, jenis: 'kain' });
  }
}
// Sarang lebah bertumpuk di atas meja kecil; lebahnya berputar lewat benda animasi di kebun().
function sarangLebah(k, pal, x, z) {
  meja(k, { p: [x, 0, z], u: [0.64, 0.45, 0.64], w: KAYU });
  [[0.58, pal.mustar], [0.52, pal.krem], [0.46, pal.mustar]].forEach(([u, w], i) =>
    papan(k, { p: [x, 0.57 + i * 0.27, z], u: [u, 0.24, u], w, jenis: 'kayu' }));
  papan(k, { p: [x, 0.5, z + 0.3], u: [0.22, 0.06, 0.03], w: COKLAT });
  k.tambah(new THREE.CylinderGeometry(0.04, 0.44, 0.32, 4), pal.koral,
    { p: [x, 1.42, z], r: [0, Math.PI / 4, 0], tebal: 2.6, jenis: 'kayu' });
}

function kebun(S, semprot) {
  S.langit();
  const tetes = [];
  S.set((k) => {
    const pal = S.pal;
    lantai(k, { x0: -6.5, x1: 6.5, z0: -4.5, z1: 3.5, w: { a: '#7ab85e', b: '#40603f' } });
    lantai(k, { x0: -6.5, x1: 6.5, z0: 0.95, z1: 1.75, y: 0.012, w: { a: '#d9b98a', b: '#7a6a52' } });

    // Lapisan terjauh: rumpun besar di tepi belakang, gudang kebun kiri, rumah kanan, keduanya beratap miring.
    semak(k, { p: [-6.1, 0, -3.9], s: 1.05, daun: pal.daun, benih: 31 });
    semak(k, { p: [0.1, 0, -4.25], s: 1.15, daun: pal.daun, benih: 37 });
    semak(k, { p: [6.25, 0, -3.7], s: 0.95, daun: pal.daun, benih: 41 });
    // Gudang kebun: dinding depan berlubang pintu + jendela menyala, dinding samping, atap beralur.
    dinding(k, { dari: [-5.1, -3.45], ke: [-2.7, -3.45], tinggi: 2.15, w: pal.rumah[3], bingkai: pal.krem,
      bukaan: [{ dari: 0.55, sampai: 1.25, atas: 1.75 }, { dari: 1.55, sampai: 2.1, bawah: 1.05, atas: 1.7 }] });
    dinding(k, { dari: [-5.1, -3.45], ke: [-5.1, -4.35], tinggi: 2.15, w: pal.rumah[3] });
    dinding(k, { dari: [-2.7, -3.45], ke: [-2.7, -4.35], tinggi: 2.15, w: pal.rumah[3] });
    papan(k, { p: [-3.9, 2.32, -3.45], u: [2.4, 0.4, 0.09], w: pal.rumah[3], jenis: 'batu' });
    atapMiring(k, { x0: -5.35, x1: -2.45, z0: -4.55, z1: -3.18, y0: 2.78, y1: 2.2, w: pal.koral, alur: 0.28, w2: pal.mustar });
    papan(k, { p: [-4.3, 0.86, -3.54], u: [0.64, 1.7, 0.05], r: [0, 0.38, 0], w: pal.koral }); // pintu gudang terbuka sedikit
    k.tambah(new THREE.SphereGeometry(0.04, 8, 6), pal.mustar, { p: [-4.05, 0.92, -3.42], tebal: 2, jenis: 'logam' });
    papan(k, { p: [-3.28, 1.38, -3.5], u: [0.5, 0.6, 0.03], w: pal.lampu, jenis: 'nyala' });
    papan(k, { p: [-3.28, 1.38, -3.46], u: [0.035, 0.62, 0.03], w: pal.krem });
    papan(k, { p: [-3.28, 1.38, -3.46], u: [0.52, 0.035, 0.03], w: pal.krem });
    // Rumah tetangga: dua jendela, pintu berteras, cerobong, atap besar.
    dinding(k, { dari: [2.9, -3.9], ke: [6.1, -3.9], tinggi: 2.7, w: pal.rumah[6], bingkai: pal.toska,
      bukaan: [{ dari: 0.5, sampai: 1.15, bawah: 1.1, atas: 1.95 }, { dari: 1.35, sampai: 1.95, atas: 2.05 },
        { dari: 2.2, sampai: 2.85, bawah: 1.1, atas: 1.95 }] });
    dinding(k, { dari: [2.9, -3.9], ke: [2.9, -4.5], tinggi: 2.7, w: pal.rumah[6] });
    dinding(k, { dari: [6.1, -3.9], ke: [6.1, -4.5], tinggi: 2.7, w: pal.rumah[6] });
    papan(k, { p: [4.5, 2.86, -3.9], u: [3.2, 0.36, 0.09], w: pal.rumah[6], jenis: 'batu' });
    atapMiring(k, { x0: 2.62, x1: 6.38, z0: -4.75, z1: -3.52, y0: 3.58, y1: 2.78, w: pal.tembok, alur: 0.3, w2: pal.koral });
    papan(k, { p: [5.55, 3.62, -4.35], u: [0.36, 0.85, 0.36], w: pal.tembok, jenis: 'batu' });
    papan(k, { p: [5.55, 4.08, -4.35], u: [0.48, 0.09, 0.48], w: COKLAT, jenis: 'batu' });
    for (const wx of [3.72, 5.42]) {
      papan(k, { p: [wx, 1.52, -3.95], u: [0.6, 0.8, 0.03], w: pal.lampu, jenis: 'nyala' });
      papan(k, { p: [wx, 1.52, -3.91], u: [0.035, 0.82, 0.03], w: pal.toska });
      papan(k, { p: [wx, 1.52, -3.91], u: [0.62, 0.035, 0.03], w: pal.toska });
      potBunga(k, pal, wx, -3.68, 0.8, pal.koral);
    }
    papan(k, { p: [4.55, 1.02, -3.93], u: [0.56, 2.02, 0.05], w: pal.koral }); // pintu rumah
    k.tambah(new THREE.SphereGeometry(0.04, 8, 6), pal.mustar, { p: [4.78, 1.0, -3.87], tebal: 2, jenis: 'logam' });
    lantai(k, { x0: 4.05, x1: 5.05, z0: -3.95, z1: -3.3, y: 0.07, w: pal.ubin[0] }); // teras
    for (const px of [4.12, 4.98]) tiang(k, { p: [px, 0.07, -3.38], tinggi: 1.95, r: 0.045, w: KAYU });
    atapMiring(k, { x0: 3.95, x1: 5.15, z0: -4.02, z1: -3.24, y0: 2.32, y1: 2.04, w: pal.toska, alur: 0.24, w2: pal.krem });

    // Pohon peneduh di tiga titik, bangku di bawah pohon kiri.
    pohon(k, { p: [-5.7, 0, -2.5], tinggi: 3.7, w: pal.tembok, daun: pal.daun, benih: 19 });
    pohon(k, { p: [-1.9, 0, -3.95], tinggi: 2.7, w: pal.tembok, daun: pal.daun, benih: 23 });
    pohon(k, { p: [5.55, 0, -2.65], tinggi: 3.3, w: pal.tembok, daun: pal.daun, benih: 29 });
    bangku(k, { p: [-4.85, 0, -1.75], panjang: 1.25, tinggi: 0.42, lebar: 0.36, w: KAYU2, r: 0.35, sandaran: true });
    papan(k, { p: [-4.7, 0.47, -1.68], u: [0.3, 0.05, 0.22], r: [0, 0.6, 0], w: pal.koral, jenis: 'kain' }); // buku tertinggal

    // Bedeng bunga lama, ditambah sayur hijau di bedeng belakang dan teralis rambat di tengah.
    for (const [bx, bz] of [[-2.4, -1.5], [0.2, -1.7], [2.7, -1.5], [-1.1, -2.9], [1.6, -3.0]]) {
      lantai(k, { x0: bx - 0.95, x1: bx + 0.95, z0: bz - 0.5, z1: bz + 0.5, y: 0.09, w: TANAH });
      for (let i = 0; i < 7; i++) {
        const fx = bx - 0.75 + (i % 4) * 0.5, fz = bz - 0.28 + Math.floor(i / 4) * 0.5;
        k.tambah(new THREE.CylinderGeometry(0.018, 0.024, 0.34, 6), pal.daun[2], { p: [fx, 0.26, fz], tebal: 1.5, jenis: 'daun' });
        k.tambah(new THREE.SphereGeometry(0.085, 9, 7), [pal.koral, pal.mustar, { a: '#e87ab0', b: '#b85a8a' }][i % 3],
          { p: [fx, 0.47, fz], tebal: 2.2, jenis: 'kain' });
      }
    }
    for (let i = 0; i < 5; i++) // kubis bulat di bedeng belakang kiri
      k.tambah(new THREE.SphereGeometry(1, 9, 7), pal.daun[i % 3],
        { p: [-1.75 + i * 0.34, 0.2, -3.28], s: [0.14, 0.11, 0.14], tebal: 2.4, jenis: 'daun' });
    for (const tx of [1.0, 1.65, 2.3]) tiang(k, { p: [tx, 0, -2.35], tinggi: 1.75, r: 0.035, w: KAYU });
    for (const ty of [0.55, 1.1, 1.65]) papan(k, { p: [1.65, ty, -2.35], u: [1.45, 0.045, 0.045], w: KAYU2 });
    for (let i = 0; i < 9; i++) {
      const vx = 1.05 + (i % 5) * 0.3, vy = 0.45 + Math.floor(i / 5) * 0.75 + (i % 2) * 0.28;
      k.tambah(new THREE.SphereGeometry(1, 8, 6), pal.daun[i % 3],
        { p: [vx, vy, -2.32], s: [0.15, 0.13, 0.09], tebal: 2.4, jenis: 'daun' });
      if (i % 2) k.tambah(new THREE.SphereGeometry(0.045, 8, 6), pal.koral, { p: [vx + 0.1, vy + 0.08, -2.24], tebal: 2, jenis: 'kain' });
    }
    // Bak minum burung di kanan teralis.
    tiang(k, { p: [3.15, 0, -2.6], tinggi: 0.62, r: 0.07, w: pal.krem, jenis: 'batu' });
    k.tambah(new THREE.CylinderGeometry(0.31, 0.2, 0.11, 14), pal.toska, { p: [3.15, 0.67, -2.6], tebal: 2.4, jenis: 'batu' });
    k.tambah(new THREE.CylinderGeometry(0.27, 0.27, 0.025, 14), AIR, { p: [3.15, 0.72, -2.6], tebal: 1.4, jenis: 'logam' });
    k.tambah(new THREE.SphereGeometry(1, 9, 7), pal.mustar, { p: [3.38, 0.78, -2.52], s: [0.055, 0.05, 0.075], tebal: 2, jenis: 'kain' });
    k.tambah(new THREE.ConeGeometry(0.025, 0.07, 8), pal.koral, { p: [3.38, 0.8, -2.42], r: [1.4, 0, 0], tebal: 2 });

    // Pagar depan dengan gerbang terbuka berumbai bendera, pagar samping menutup kebun.
    pagar(k, { dari: [-5.5, -0.55], ke: [3.3, -0.55], tinggi: 0.85, w: pal.krem, w2: pal.toska });
    pagar(k, { dari: [4.2, -0.55], ke: [5.5, -0.55], tinggi: 0.85, w: pal.krem, w2: pal.toska });
    pagar(k, { dari: [-5.5, -0.55], ke: [-5.5, 2.0], tinggi: 0.85, w: pal.krem, w2: pal.toska });
    pagar(k, { dari: [5.5, -0.55], ke: [5.5, 2.0], tinggi: 0.85, w: pal.krem, w2: pal.toska });
    for (const gx of [3.3, 4.2]) {
      tiang(k, { p: [gx, 0, -0.55], tinggi: 1.32, r: 0.06, w: KAYU });
      k.tambah(new THREE.SphereGeometry(0.075, 9, 7), pal.koral, { p: [gx, 1.38, -0.55], tebal: 2.2, jenis: 'kayu' });
    }
    papan(k, { p: [3.75, 1.3, -0.55], u: [1.02, 0.09, 0.07], w: KAYU });
    for (let i = 0; i < 5; i++) // bendera segitiga di bawah palang gerbang
      papan(k, { p: [3.45 + i * 0.15, 1.16, -0.52], u: [0.11, 0.15, 0.02], r: [0, 0, i % 2 ? 0.18 : -0.18],
        w: [pal.koral, pal.mustar, pal.toska][i % 3], jenis: 'kain' });
    for (let i = 0; i < 5; i++) { // daun gerbang terbuka ke arah kamera
      const d = 0.1 + i * 0.18;
      papan(k, { p: [3.3 + d * Math.cos(0.6), 0.42, -0.55 + d * Math.sin(0.6)], u: [0.13, 0.8, 0.035], r: [0, -0.6, 0], w: pal.krem });
    }
    for (const gy of [0.22, 0.68])
      papan(k, { p: [3.3 + 0.44 * Math.cos(0.6), gy, -0.55 + 0.44 * Math.sin(0.6)], u: [0.88, 0.06, 0.045], r: [0, -0.6, 0], w: pal.toska });

    // Barisan bunga matahari tinggi di belakang pagar; celah di x~2 untuk pak-kebun dan di gerbang.
    for (const [sx, sh] of [[-4.9, 1.9], [-4.15, 1.65], [-3.4, 2.05], [-2.65, 1.7], [-1.9, 1.95], [-1.15, 1.6],
      [-0.4, 2.0], [0.35, 1.7], [1.1, 1.9], [2.85, 1.75], [4.6, 1.95], [5.25, 1.65]])
      bungaMatahari(k, pal, sx, -0.98, sh);
    semak(k, { p: [-4.35, 0, -0.85], s: 0.42, daun: pal.daun, benih: 43 });
    semak(k, { p: [1.85, 0, -1.35], s: 0.38, daun: pal.daun, benih: 47 });

    // Rak alat berkebun di kanan gerbang, sekop & garpu bersandar, sarang lebah di belakangnya.
    rak(k, { p: [4.62, 0, -1.12], u: [1.0, 1.3, 0.34], tingkat: 3, w: KAYU,
      isi: [pal.koral, pal.mustar, pal.toska, pal.krem, pal.daun[0]], benih: 53 });
    for (const [tx, blade] of [[5.28, 'sekop'], [5.42, 'garpu']]) {
      k.tambah(new THREE.CylinderGeometry(0.022, 0.022, 1.15, 8), KAYU2,
        { p: [tx, 0.56, -1.02], r: [0.22, 0, -0.16], tebal: 2.2, jenis: 'kayu' });
      if (blade === 'sekop') papan(k, { p: [tx + 0.1, 0.1, -0.9], u: [0.16, 0.24, 0.03], r: [0.22, 0, -0.16], w: pal.toska, jenis: 'logam' });
      else for (let i = -1; i <= 1; i++)
        papan(k, { p: [tx + 0.1 + i * 0.055, 0.09, -0.9], u: [0.025, 0.22, 0.025], r: [0.22, 0, -0.16], w: pal.mustar, jenis: 'logam' });
    }
    sarangLebah(k, pal, 5.12, -2.2);

    // Jalan batu pijakan: dari gerbang ke teras rumah, dan dari pintu gudang ke pagar.
    for (let i = 0; i < 6; i++) {
      k.tambah(new THREE.CylinderGeometry(0.21, 0.23, 0.04, 10), pal.ubin[i % 2],
        { p: [3.78 + i * 0.09, 0.02, -0.95 - i * 0.45], tebal: 2, jenis: 'batu' });
      k.tambah(new THREE.CylinderGeometry(0.21, 0.23, 0.04, 10), pal.ubin[(i + 1) % 2],
        { p: [-4.2, 0.02, -3.05 + i * 0.45], tebal: 2, jenis: 'batu' });
    }

    // Lapisan tengah dekat jalur (z 0,1-0,45, tidak menutupi jalur Arsy z~1,3): pot, penyiram, gerobak.
    potBunga(k, pal, -3.3, 0.22, 1.1, pal.koral);
    potBunga(k, pal, -2.92, 0.4, 0.85, pal.toska);
    potBunga(k, pal, -3.12, -0.08, 0.95, pal.tembok);
    potBunga(k, pal, 0.05, 0.26, 1.0, pal.mustar);
    potBunga(k, pal, 2.52, 0.44, 0.9, pal.koral);
    potBunga(k, pal, -4.78, -3.02, 1.05, pal.toska);
    potBunga(k, pal, -3.72, -3.08, 0.85, pal.koral);
    penyiram(k, pal, -0.88, 0.1, 1.05, pal.toska, 1);
    penyiram(k, pal, 2.82, -0.2, 0.9, pal.koral, -1);
    gerobak(k, pal, 3.55, 0.28, -0.5);

    // Rumpun rumput di tepi jalur dan pagar.
    for (let i = 0; i < 40; i++) {
      const gx = -5.2 + ((i * 0.37) % 10.6), gz = i % 3 === 0 ? -0.32 : i % 2 ? 0.62 : 1.9;
      k.tambah(new THREE.ConeGeometry(0.055, 0.17, 7), pal.daun[i % 3],
        { p: [gx, 0.08, gz + 0.06 * Math.sin(i * 2.3)], r: [0.12 * Math.sin(i), 0, 0.14 * Math.cos(i * 1.7)], tebal: 1.6, jenis: 'daun' });
    }
    // Foreground: bunga rendah di tepi bawah bingkai (z~2,35), jauh di depan jalur Arsy, tidak menutupinya.
    for (let i = 0; i < 14; i++) {
      const fx = -4.9 + i * 0.78 + 0.18 * Math.sin(i * 2.7), fz = 2.35 + 0.22 * Math.sin(i * 1.9 + 1);
      if (i % 3 === 0) semak(k, { p: [fx, 0, fz + 0.12], s: 0.17, daun: pal.daun, benih: 60 + i });
      for (let j = 0; j < 3; j++) {
        const hx = fx + (j - 1) * 0.14, hh = 0.2 + 0.05 * ((i + j) % 3);
        k.tambah(new THREE.CylinderGeometry(0.012, 0.016, hh, 6), pal.daun[2], { p: [hx, hh / 2, fz], tebal: 1.4, jenis: 'daun' });
        k.tambah(new THREE.SphereGeometry(0.052, 8, 6), [pal.koral, pal.mustar, pal.krem][(i + j) % 3],
          { p: [hx, hh + 0.04, fz], tebal: 2, jenis: 'kain' });
      }
    }
    semak(k, { p: [-4.7, 0, 2.05], s: 0.48, daun: pal.daun, benih: 71 });
    semak(k, { p: [5.45, 0, 2.1], s: 0.52, daun: pal.daun, benih: 73 });
  });

  // Warga yang beraktivitas: tetangga di gudang, anak di bedeng, tetangga di gerbang & teras, anak di bangku.
  const w = warga(S.T, [
    { p: V(-3.38, 0, -2.98), s: 1.5, c: S.pal.koral },
    { p: V(0.55, 0, -2.58), s: 1.02, c: S.pal.toska },
    { p: V(3.8, 0, -1.42), s: 1.45, c: S.pal.mustar },
    { p: V(4.55, 0.07, -3.52), s: 1.5, c: UNGU },
    { p: V(-4.32, 0, -1.5), s: 0.95, c: S.pal.krem },
  ], S.pal);
  S.tambah({ root: w.root });
  S.tiap((t) => w.set(t));
  // Burung menyeberangi langit di belakang atap.
  const b = burung(S.T, S.pal.krem, 5, 7);
  S.tambah({ root: b.root });
  S.tiap((t) => b.set(t, V(-5.4, 3.65, -4.0), 1));
  // Kucing duduk di atas pagar, menoleh mengikuti keributan.
  const cat = kucing(S.T);
  S.tambah({ root: cat.g });
  S.tiap((t) => cat.set({ p: V(-3.6, 0.88, -0.55), hadap: 0.35, duduk: 1, t, kepala: [Math.sin(t * 0.7) * 0.45, 0] }));
  // Lebah berputar mengelilingi sarangnya.
  const lebah = S.benda((k) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      k.tambah(new THREE.SphereGeometry(0.035, 8, 6), S.pal.mustar,
        { p: [Math.cos(a) * 0.3, Math.sin(i * 2.1) * 0.12, Math.sin(a) * 0.3], tebal: 1.8, jenis: 'kain' });
    }
  }, { jari: 0.35, penting: false });
  S.tiap((t) => {
    lebah.position.set(5.12 + Math.cos(t * 1.7) * 0.5, 1.12 + Math.sin(t * 3.1) * 0.14, -2.2 + Math.sin(t * 1.7) * 0.5);
    lebah.rotation.y = -t * 2.4;
  });

  if (semprot) {
    for (const sx of [-1.5, 0.9]) {
      const g = S.benda((k) => {
        k.tambah(new THREE.CylinderGeometry(0.035, 0.05, 0.32, 8), { a: '#8a8f9a', b: '#555a6a' }, { p: [0, 0.16, 0], tebal: 2, jenis: 'logam' });
        k.tambah(new THREE.SphereGeometry(0.06, 9, 7), S.pal.mustar, { p: [0, 0.36, 0], tebal: 2, jenis: 'logam' });
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          k.tambah(new THREE.ConeGeometry(0.16, 1.15, 7), AIR,
            { p: [Math.cos(a) * 0.55, 0.62, Math.sin(a) * 0.55], r: [Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85], tebal: 1.1 });
        }
      }, { jari: 0.7, penting: false });
      g.position.set(sx, 0, 0.35);
      tetes.push(g);
    }
    S.tiap((t) => { tetes.forEach((g, i) => { g.rotation.y = t * (2.6 + i * 0.7); g.scale.y = 0.85 + Math.sin(t * 4 + i * 2) * 0.18; }); });
  }
}
const kiteAt = (t, a, b, lama) => V(lerp(a[0], b[0], clamp(t / lama)) + Math.sin(t * 2.2) * 0.12,
  lerp(a[1], b[1], clamp(t / lama)) + Math.sin(t * 3.2) * 0.06, lerp(a[2], b[2], clamp(t / lama)));
function terbang(kite, benang, t, a, b, lama, kaki) {
  const p = kiteAt(t, a, b, lama);
  kite.position.copy(p);
  kite.rotation.set(Math.sin(t * 2.5) * 0.15, 0.45, Math.sin(t * 3) * 0.3);
  benang.regang(kaki, p.clone().add(V(0, -0.3, 0)));
}
// Lintasan Arsy sebagai const modul: dipakai bangun() untuk aktor dan ikuti() untuk kamera,
// jadi kamera selalu mengunci Arsy, bukan meluncur sendiri selama shot.
const rSearah = lintasan([-1.9, 0, 1.35], [{ move: 'sprint', to: [1.35, 0, 1.25], laju: 1.1 }, { move: 'rem' }], { hadap: Math.PI / 2 });
const rSemprot = lintasan([-2.3, 0, 1.3], [
  { move: 'hindar', to: [-0.4, 0, 1.3], laju: 1.05, rintangan: V(-1.5, 0.8, 0.35) },
  { move: 'hindar', to: [1.7, 0, 1.25], laju: 1.05, rintangan: V(0.9, 0.8, 0.35) },
  { move: 'rem' }], { hadap: Math.PI / 2 });

export default adegan({
  id: 'kebun-sprinkler', untuk: 'runaway-kite',
  keterangan: 'Kebun bunga sore yang hidup: gudang, rumah, bunga matahari, warga, sprinkler berputar, dan pagar yang melilit benang layangan.',
  tokoh,
  lakon: {
    searah: { lama: 4, set: 'kebun-sore', pelaku: 'arsy', benda: 'layangan',
      aset: ['arsy', 'june', 'layangan', 'benang'], titik: { puncak: 1.8 },
      bangun(S) {
        kebun(S, false);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        const r = rSearah;
        S.aktor('arsy', { aksi: r, emosi: [[0, 'curiga'], [1.8, 'senang'], [3.4, 'bangga']],
          fokus: (t) => kiteAt(t, [-0.9, 3.2, -1.4], [2.3, 2.85, -1.5], 4) });
        // June mengejar di belakang Arsy di jalur z~0,7, bukan diam menonton dari jauh.
        const rJune = lintasan([-2.7, 0, 0.7], [{ move: 'sprint', to: [0.45, 0, 0.7], laju: 1.0 }, { move: 'rem' }], { hadap: Math.PI / 2 });
        S.aktor('june', { aksi: rJune, emosi: [[0, 'curiga'], [2.2, 'senang']], fokus: 'arsy' });
        return (t) => {
          const a = r.akar(Math.min(t, r.lama));
          terbang(kite, benang, t, [-0.9, 3.2, -1.4], [2.3, 2.85, -1.5], 4, V(a.x, 0.16, a.z));
        };
      },
      kamera: { utama: ikuti(rSearah, { offset: [1.5, 1.5, 4.4], aim: [0, 0.8, 0], fov: 42, ukuran: 'luas' }) } },
    semprot: { lama: 5, set: 'kebun-sore', pelaku: 'arsy', benda: 'sprinkler',
      aset: ['arsy', 'pak-kebun', 'layangan', 'sprinkler'], titik: { puncak: 2.4 },
      bangun(S) {
        kebun(S, true);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        const r = rSemprot;
        S.aktor('arsy', { aksi: r, emosi: [[0, 'takut'], [2.4, 'kaget'], [4.2, 'lega']],
          fokus: (t) => kiteAt(t, [-1.3, 3.0, -1.4], [2.5, 3.1, -1.6], 5) });
        // Pak-kebun digeser ke x2,0 z-0,9 (celah bunga matahari) supaya tampak di akhir shot.
        const pak = S.aktor('pak-kebun', { tempat: V(2.0, 0, -0.9), hadap: -0.85, emosi: [[0, 'curiga'], [1.7, 'teriak'], [4.2, 'kaget']], fokus: 'arsy' });
        // Gestur khas pak kebun: tangan kiri menunjuk ke atas memberi peringatan,
        // tangan kanan bertolak pinggang (siku membuka, kepal di pinggang).
        pak.tangan = [(t) => pak.bebas(t, -1, { tangan: 'tunjuk', lengan: [-1.95, 0.2, 0.5] }),
          (t) => pak.bebas(t, 1, { tangan: 'kepal', lengan: [-0.42, 1.55, 0.55] })];
        return (t) => {
          const a = r.akar(Math.min(t, r.lama));
          terbang(kite, benang, t, [-1.3, 3.0, -1.4], [2.5, 3.1, -1.6], 5, V(a.x, 0.16, a.z));
          S.info.hentak = r.contacts.filter((c) => c.kuat > 0.55);
        };
      },
      kamera: { utama: ikuti(rSemprot, { offset: [1.5, 1.5, 4.4], aim: [0, 0.8, 0], fov: 42, ukuran: 'luas' }) } },
    putar: { lama: 4, set: 'kebun-sore', pelaku: 'arsy', benda: 'pagar',
      aset: ['arsy', 'june', 'layangan', 'pagar'], titik: { puncak: 2.0 },
      bangun(S) {
        kebun(S, false);
        const kite = buatLayangan(S, { robek: 1 }), benang = buatBenang(S);
        // Arsy berputar mengelilingi tiang pagar di (0.4, -0.55) untuk melepaskan lilitan.
        const r = lintasan([-0.55, 0, 0.35], [
          { move: 'sprint', to: [0.4, 0, 0.42], laju: 0.95 },
          { move: 'sprint', to: [1.3, 0, -0.5], laju: 0.95 },
          { move: 'sprint', to: [0.45, 0, -1.35], laju: 0.95 },
          { move: 'rem' }], { hadap: Math.PI / 2 });
        S.aktor('arsy', { aksi: r, emosi: [[0, 'curiga'], [2, 'kaget'], [3.5, 'lelah']],
          fokus: (t) => kiteAt(t, [0.9, 3.05, -1.6], [1.5, 3.2, -1.8], 4) });
        S.aktor('june', { tempat: V(-1.6, 0, 0.75), hadap: 1.05, emosi: [[0, 'curiga'], [2.4, 'tertawa']], fokus: 'arsy' });
        return (t) => {
          const a = r.akar(Math.min(t, r.lama));
          const p = kiteAt(t, [0.9, 3.05, -1.6], [1.5, 3.2, -1.8], 4);
          kite.position.copy(p); kite.rotation.set(0.1, 0.5, Math.sin(t * 3.4) * 0.38);
          benang.regang(V(a.x, 0.16, a.z), V(0.4, 0.85, -0.55));
          const benang2 = benang;
          void benang2;
        };
      },
      kamera: { utama: { ukuran: 'luas', di: () => ({ pos: V(0.35, 1.8, 5.5), lihat: V(0.3, 1.1, -0.4), fov: 38 }) } } },
  },
});
