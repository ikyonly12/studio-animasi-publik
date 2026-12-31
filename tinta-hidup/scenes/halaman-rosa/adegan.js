// halaman-rosa: dibuat khusus untuk episode "still-warm" dari pembedahan naskahnya.
// Denah: gerbang kayu di kiri depan, jalan batu melintang ke kanan, genangan di tengah
// jalan, kucing penjaga di ruas berikutnya, teras Rosa di kanan dengan anak tangga.
// Arsy berjalan kiri ke kanan; kamera selalu di sisi selatan (depan) supaya wajah terbaca.
// Landmark: pohon payung kiri belakang + atap teras Rosa kanan. Skala: pintu teras 2,05 m.
// Bahan utama: batu jalan dan kayu pagar. Waktu: sore, cahaya dari kiri atas.
// Kontak: roti di telapak, kertas dijepit, piring di anak tangga, kaki di batu jalan.
// Jejak pemakai: piring kosong Rosa, pot tanaman, jemuran, peti di dekat gerbang.
// Lapis depan: pot besar tepi kiri bawah. Aksi: jalan, genangan, teras.
// Tengah: pagar, rumah tetangga, pohon. Jauh: kejauhan kampung di atas pagar.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, clamp, lerp } from '../../engine/core/util.js';
import { lantai, dinding, papan, bangku, meja, pagar, pohon, semak, rumput, taruh, rumah, kejauhan, potTinta, peti, bohlam, atapMiring, tiang } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { berdiri, susunLangkah, jejakan } from '../../engine/motion/jalan.js';
import { halus } from '../../engine/motion/membal.js';

const KANAN = 1.32;
const PORCH = { x: 1.88, z: -0.5, deck: 0.36 };

function halaman(S) {
  const pal = S.pal;
  S.set((k) => {
    lantai(k, { x0: -4.2, x1: 4.2, z0: -3.4, z1: 3.0, w: pal.daun[1], pola: 'rumput' });
    lantai(k, { x0: -3.4, x1: 2.6, z0: -0.55, z1: 0.75, y: 0.012, w: pal.ubin[0], w2: pal.ubin[1], pola: 'jalan' });
    k.tambah(new THREE.CylinderGeometry(0.42, 0.46, 0.016, 26), pal.jendela, { p: [-0.08, 0.02, 0.12], s: [1.25, 1, 0.72], tebal: 2.2, jenis: 'batu' });
    k.tambah(new THREE.TorusGeometry(0.3, 0.012, 6, 30).rotateX(Math.PI / 2), pal.krem, { p: [-0.08, 0.032, 0.12], s: [1.25, 0.72, 1], tebal: 1.2 });
    pagar(k, { dari: [-3.6, -1.7], ke: [1.15, -1.7], tinggi: 0.95, w: pal.mustar, w2: pal.koral });
    pagar(k, { dari: [-3.6, -1.7], ke: [-3.6, 1.4], tinggi: 0.95, w: pal.mustar, w2: pal.koral });
    papan(k, { p: [-2.55, 0.55, -0.1], u: [0.06, 1.1, 0.9], w: pal.toska });
    papan(k, { p: [-2.55, 1.02, -0.1], u: [0.09, 0.09, 1.0], w: pal.koral });
    taruh(k, (q) => rumah(q, { u: [2.4, 2.1, 2.0], pal, benih: 21, penghuni: 'pekebun' }), { p: [-1.7, 0, -3.1], ry: 0.35 });
    taruh(k, (q) => rumah(q, { u: [2.0, 1.8, 1.8], pal, benih: 33, penghuni: 'penjahit' }), { p: [0.75, 0, -3.3], ry: -0.2 });
    pohon(k, { p: [-2.9, 0, -1.25], tinggi: 3.9, w: pal.mustar, daun: pal.daun, bentuk: 'payung', benih: 7 });
    semak(k, { p: [-1.15, 0, -1.45], s: 0.55, daun: pal.daun, benih: 4, bunga: pal.koral });
    semak(k, { p: [0.55, 0, -1.5], s: 0.45, daun: pal.daun, benih: 9 });
    rumput(k, { dari: [-3.4, -1.62], ke: [1.1, -1.62], daun: pal.daun });
    kejauhan(k, { jenis: 'kampung', pal, benih: 14, z0: -7.5, y: 1.1 });
    dinding(k, { dari: [1.35, -1.85], ke: [3.6, -1.85], tinggi: 3.4, w: pal.krem, bingkai: pal.toska,
      bukaan: [{ dari: 0.55, sampai: 1.35, bawah: 0.36, atas: 2.41 }, { dari: 1.6, sampai: 2.15, bawah: 1.15, atas: 2.0 }] });
    papan(k, { p: [2.3, 1.38, -1.9], u: [0.78, 2.02, 0.06], w: pal.toska });
    k.tambah(new THREE.SphereGeometry(0.035, 10, 8), pal.mustar, { p: [2.02, 1.3, -1.84], tebal: 2.4 });
    papan(k, { p: [3.22, 1.57, -1.9], u: [0.52, 0.82, 0.05], w: pal.lampu, jenis: 'nyala' });
    papan(k, { p: [2.75, PORCH.deck / 2, -1.4], u: [1.3, PORCH.deck, 0.8], w: pal.ubin[1] });
    tiang(k, { p: [1.5, PORCH.deck, -0.35], tinggi: 2.1, r: 0.045, w: pal.koral });
    tiang(k, { p: [3.05, PORCH.deck, -0.35], tinggi: 2.1, r: 0.045, w: pal.koral });
    atapMiring(k, { x0: 1.25, x1: 3.45, z0: -2.0, z1: -0.15, y0: 3.05, y1: 2.5, w: pal.koral });
    bohlam(k, { p: [2.3, 2.12, -0.75], r: 0.05, tali: 0.3, w: pal.jendela, nyala: pal.lampu });
    meja(k, { p: [1.28, 0, -0.35], u: [0.42, 0.7, 0.42], w: pal.toska, w2: pal.jendela });
    bangku(k, { p: [1.9, 0, -0.72], panjang: 1.3, tinggi: 0.3, lebar: 0.38, w: pal.mustar, sandaran: true });
    peti(k, { p: [-2.15, 0, -1.15], u: [0.55, 0.42, 0.42], w: pal.mustar, w2: pal.koral });
    potTinta(k, { p: [1.05, 0, -1.35], s: 0.8, w: pal.koral, daun: pal.daun, benih: 5 });
    potTinta(k, { p: [-2.35, 0, 1.55], s: 1.25, w: pal.toska, daun: pal.daun, benih: 8 });
    potTinta(k, { p: [2.85, PORCH.deck, -1.45], s: 0.7, w: pal.mustar, daun: pal.daun, benih: 3 });
  });
  S.langit();
  S.info.angin = V(0.25, 0, 0.08);
  S.hidupkan({
    burung: { p: V(-3.4, 3.1, -4.2), arah: 1, n: 4, benih: 6 },
    jemuran: [{ p: V(-0.6, 1.75, -2.15), w: 1.7, h: 0.55, c: [pal.koral, pal.krem, pal.toska] }],
    serpih: { x0: -3.2, x1: 1.2, y1: 2.6, z0: -1.6, z1: 0.8, jumlah: 26, warna: pal.daun },
  });
}

const buatRoti = (S) => S.benda((k) => {
  const pal = S.pal;
  k.tambah(new THREE.CylinderGeometry(0.078, 0.066, 0.016, 22), pal.krem, { p: [0, -0.045, 0], tebal: 2.6 });
  k.tambah(new THREE.SphereGeometry(0.064, 22, 16), { a: '#e8a34e', b: '#c97e4a' }, { p: [0, 0, 0], s: [1.15, 0.78, 1], tebal: 3.2 });
  k.tambah(new THREE.TorusGeometry(0.034, 0.011, 8, 20).rotateX(Math.PI / 2.4), { a: '#f6c46a', b: '#e0a050' }, { p: [0, 0.052, 0], tebal: 2.2 });
}, { jari: 0.065, nama: 'roti' });

const buatKertas = (S) => S.benda((k) => {
  const pal = S.pal;
  k.tambah(new THREE.BoxGeometry(0.17, 0.23, 0.006), pal.krem, { p: [0, 0, 0], tebal: 2.4 });
  k.tambah(new THREE.BoxGeometry(0.13, 0.028, 0.008), pal.koral, { p: [0, 0.075, 0], tebal: 0 });
  for (const y of [0.02, -0.03, -0.08]) k.tambah(new THREE.BoxGeometry(0.12, 0.012, 0.008), pal.jendela, { p: [0, y, 0], tebal: 0 });
}, { jari: 0.11, nama: 'kertas' });

const buatPiring = (S) => S.benda((k) => {
  k.tambah(new THREE.CylinderGeometry(0.115, 0.07, 0.028, 26), S.pal.toska, { p: [0, 0, 0], tebal: 3 });
  k.tambah(new THREE.TorusGeometry(0.105, 0.009, 8, 28).rotateX(Math.PI / 2), S.pal.krem, { p: [0, 0.014, 0], tebal: 1.8 });
}, { jari: 0.11, nama: 'piring' });

function peganganArsy(S, arsy, roti, kertas) {
  S.gestur.bawa(roti, { letak: { badan: [0.14, -0.02, 0.3] }, langkah: [
    { t: 0, mulai: -1, ambil: [arsy, 1], cara: 'telapak' }] });
  S.gestur.bawa(kertas, { letak: { badan: [-0.17, 0.02, 0.3] }, putar: [0.15, 0.2, 0.08], langkah: [
    { t: 0, mulai: -1, ambil: [arsy, -1], cara: 'jepit', titik: [0, -0.1, 0] }] });
}

const rosaDiam = (S, emosi, kunci = []) => S.aktor('rosa', {
  tempat: V(PORCH.x, PORCH.deck, PORCH.z), hadap: -1.05, emosi, kunci });

const jalanKe = (dari, ke, mulai, dt, hadap = KANAN, n = 6) => {
  const titik = [];
  for (let i = 1; i <= n; i++) titik.push({ c: V(lerp(dari[0], ke[0], i / n), 0, lerp(dari[1], ke[1], i / n)), a: hadap });
  titik.push({ c: V(ke[0], 0, ke[1]), a: hadap });
  return [...berdiri(V(dari[0], 0, dari[1]), hadap), ...susunLangkah(mulai, [{ dt, angkat: 0.07, ayun: 0.2, titik }])];
};

export default adegan({
  id: 'halaman-rosa', untuk: 'still-warm', waktu: 'sore',
  keterangan: 'Halaman sore antara gerbang Arsy dan teras Rosa: jalan batu, genangan di tengah, kucing penjaga, anak tangga teras.',
  tokoh: {
    arsy: { dari: 'anak', sebutan: 'Arsy' },
    rosa: { dari: 'ibu', sebutan: 'Rosa', gender: 'perempuan', umur: 'dewasa', skala: 0.96,
      sosok: { dari: 'ibu', rambut: 'sanggul' },
      siang: { jaket: '#e8694a', saku: '#f08a5e', rok: '#2a8c8a', rambut: '#4a2c3a' },
      malam: { jaket: '#d9506a', saku: '#e06a7e', rok: '#3a7fb0', rambut: '#3a2a5e' } },
  },
  lakon: {
    misi: { lama: 9.5, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'rosa', 'kertas', 'roti'],
      titik: { baca: 1.4, angkat: 6.8 },
      posisi: { arsy: [-1.75, 1.1, -0.15], kertas: [-1.9, 1.0, 0.1], roti: [-1.55, 1.05, 0.1], rosa: [PORCH.x, 1.4, PORCH.z] },
      bangun(S) {
        halaman(S);
        const arsy = S.aktor('arsy', { tempat: V(-1.75, 0, -0.15), hadap: 0.55,
          emosi: [[0, 'curiga'], [2.2, 'bangga'], [6.2, 'senang']],
          kunci: [[0.4, 0.5, { pitch: 0.34, gy: -0.5 }], [2.4, 0.6, { pitch: 0.05, gy: 0, condong: 0.06 }],
                  [5.9, 0.5, { yaw: -0.35, pitch: -0.06, jong: -0.02 }], [8.6, 0.6, { yaw: 0, condong: 0.1 }]] });
        rosaDiam(S, [[0, 'netral'], [6, 'senang']], [[1, 1, { yaw: 0.3 }]]);
        peganganArsy(S, arsy, buatRoti(S), buatKertas(S));
        return () => S.T.sorot(V(-1.2, 0.9, 0));
      },
      kamera: {
        luas: { ukuran: 'luas', di: () => ({ pos: V(-0.5, 1.85, 5.6), lihat: V(0.15, 0.95, -0.5), fov: 36 }) },
        dekat: { ukuran: 'dekat', di: () => ({ pos: V(-1.05, 1.32, 1.75), lihat: V(-1.72, 1.02, -0.1), fov: 32 }) },
      } },
    berangkat: { lama: 3, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'roti', 'kertas'],
      titik: { langkah: 1.2 },
      langkah: jalanKe([-1.75, -0.15], [-0.92, 0.0], 0.25, 0.3).slice(2),
      posisi: { arsy: [-1.3, 1.1, -0.05], roti: [-1.15, 1.05, 0.15] },
      bangun(S) {
        halaman(S);
        const L = jalanKe([-1.75, -0.15], [-0.92, 0.0], 0.25, 0.3);
        const arsy = S.aktor('arsy', { jalan: jejakan(L, { jarak: 0.066 }),
          emosi: [[0, 'bangga'], [2.6, 'senang']],
          kunci: [[0.2, 0.4, { condong: 0.16 }], [2.8, 0.5, { yaw: -0.3, pitch: 0.12 }]] });
        rosaDiam(S, [[0, 'netral']]);
        peganganArsy(S, arsy, buatRoti(S), buatKertas(S));
        return () => S.T.sorot(V(-1.2, 0.9, 0));
      },
      kamera: {
        sedang: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.5, -0.55, halus(t, 0, 3.2)), 1.35, 3.1), lihat: V(lerp(-1.55, -0.8, halus(t, 0, 3.2)), 0.92, -0.05), fov: 34 }) },
      } },
    lompat: { lama: 9, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'roti', 'kertas', 'genangan'],
      titik: { melompat: 1.7, 'kertas-jatuh': 2.1, mendarat: 2.55, menoleh: 4.6 },
      langkah: jalanKe([-0.92, 0.0], [0.42, 0.06], 0.2, 0.26, KANAN, 5).slice(2),
      posisi: { arsy: [0.1, 1.1, 0.05], kertas: [-0.3, 0.05, 0.45], roti: [0.55, 1.05, 0.2], genangan: [-0.08, 0.05, 0.12] },
      bangun(S) {
        halaman(S);
        const L = jalanKe([-0.92, 0.0], [0.42, 0.06], 0.2, 0.26, KANAN, 5);
        const arsy = S.aktor('arsy', { jalan: jejakan(L, { jarak: 0.066 }),
          loncat: (t) => { const u = clamp((t - 1.7) / 0.85); return 0.36 * 4 * u * (1 - u); },
          emosi: [[0, 'bangga'], [2.1, 'kaget'], [3.4, 'sedih'], [5.6, 'cemberut'], [8.2, 'bangga']],
          kunci: [[1.35, 0.3, { jong: 0.1, condong: 0.2 }], [2.6, 0.35, { jong: 0.09 }],
                  [3.6, 0.7, { yaw: 0.85, pitch: 0.3, gy: -0.6 }], [5.8, 0.7, { yaw: -0.2, pitch: 0.12, condong: 0.08 }]] });
        rosaDiam(S, [[0, 'netral'], [2.6, 'kaget'], [6, 'senang']]);
        const roti = buatRoti(S), kertas = buatKertas(S);
        S.gestur.bawa(roti, { letak: { badan: [0.14, -0.02, 0.3] }, langkah: [
          { t: 0, mulai: -1, ambil: [arsy, 1], cara: 'telapak' },
          { t: 6.4, dari: 5.6, ke: { badan: [0.17, -0.03, 0.32] } }] });
        S.gestur.bawa(kertas, { letak: { badan: [-0.17, 0.02, 0.3] }, putar: [0.15, 0.2, 0.08], langkah: [
          { t: 0, mulai: -1, ambil: [arsy, -1], cara: 'jepit', titik: [0, -0.1, 0] },
          { t: 2.1, jatuh: [-0.3, 0.035, 0.45], sampai: 3.1, jungkir: 1, putar: [-Math.PI / 2, 0, 0.5] }] });
        return () => { S.T.sorot(V(0, 0.9, 0)); S.info.hentak = [[2.55, 0.5]]; };
      },
      kamera: {
        sedang: { ukuran: 'sedang', di: () => ({ pos: V(-0.25, 1.45, 3.6), lihat: V(-0.15, 0.85, 0.05), fov: 35 }) },
        dekat: { ukuran: 'dekat', di: () => ({ pos: V(1.05, 1.25, 1.85), lihat: V(0.38, 0.95, 0.1), fov: 32 }) },
      } },
    kucing: { lama: 10.25, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'roti', 'kucing'],
      titik: { duduk: 1.2, negosiasi: 4.2, minggir: 7.6 },
      posisi: { arsy: [0.55, 1.1, 0.05], roti: [0.72, 1.05, 0.2], kucing: [1.02, 0.25, 0.02] },
      bangun(S) {
        halaman(S);
        const L = jalanKe([0.42, 0.06], [0.6, 0.03], 0.15, 0.3, KANAN, 2);
        const arsy = S.aktor('arsy', { jalan: jejakan(L, { jarak: 0.066 }),
          emosi: [[0, 'bangga'], [1.2, 'kaget'], [3, 'cemberut'], [7.6, 'senang'], [9.4, 'bangga']],
          kunci: [[1.0, 0.35, { condong: -0.12, jong: 0.06 }], [2.6, 0.6, { pitch: 0.28, gy: -0.55 }],
                  [6.8, 0.6, { pitch: 0.18, yaw: 0.25 }], [8.8, 0.6, { pitch: 0, yaw: -0.3 }]] });
        rosaDiam(S, [[0, 'netral'], [7, 'senang']]);
        const roti = buatRoti(S);
        S.gestur.bawa(roti, { letak: { badan: [0.17, -0.03, 0.32] }, langkah: [
          { t: 0, mulai: -1, ambil: [arsy, 1], cara: 'telapak' }] });
        const cat = kucing(S.T, { a: '#fbeed2', b: '#aebcff' }, { a: '#e8694a', b: '#7a63b8' });
        S.tambah(cat);
        S.tiap((t) => {
          const masuk = halus(t, 0.3, 1.2), minggir = halus(t, 7.6, 9.0);
          const p = V(lerp(1.35, 1.02, masuk), 0, lerp(-0.35, 0.02, masuk)).lerp(V(0.95, 0, 0.62), minggir);
          cat.set({ p, hadap: lerp(-2.2, -Math.PI / 2, masuk) + minggir * 2.4,
            duduk: masuk * (1 - minggir) + minggir, t,
            kepala: [0.35 * Math.sin(t * 0.9) * (1 - minggir), t > 6.6 && t < 7.6 ? -0.35 : 0.12] });
        });
        return () => S.T.sorot(V(0.7, 0.85, 0));
      },
      kamera: {
        sedang: { ukuran: 'sedang', di: () => ({ pos: V(0.35, 1.3, 3.3), lihat: V(0.72, 0.8, 0), fov: 34 }) },
        dekat: { ukuran: 'dekat', di: () => ({ pos: V(0.05, 1.15, 1.8), lihat: V(0.68, 0.88, 0.05), fov: 32 }) },
        atas: { ukuran: 'sedang', di: () => ({ pos: V(0.55, 2.5, 2.9), lihat: V(0.7, 0.55, 0.1), fov: 35 }) },
      } },
    jinjit: { lama: 7.5, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'rosa', 'roti', 'piring'],
      titik: { langkah: 1.6, tiba: 4.6 },
      langkah: jalanKe([0.72, 0.03], [1.28, 0.18], 0.3, 0.52, KANAN, 5).slice(2),
      posisi: { arsy: [1.05, 1.1, 0.08], rosa: [PORCH.x, 1.4, PORCH.z], roti: [1.2, 1.05, 0.22], piring: [1.28, 0.72, -0.35] },
      bangun(S) {
        halaman(S);
        const L = jalanKe([0.72, 0.03], [1.28, 0.18], 0.3, 0.52, KANAN, 5);
        const arsy = S.aktor('arsy', { jalan: jejakan(L, { jarak: 0.05, angkat: 0.045 }),
          emosi: [[0, 'curiga'], [4.4, 'kaget'], [6.2, 'malu']],
          kunci: [[0.4, 0.8, { pitch: 0.3, gy: -0.55, condong: 0.1 }], [4.3, 0.5, { pitch: -0.05, yaw: 0.3 }],
                  [6.4, 0.6, { yaw: -0.4, pitch: 0.15 }]] });
        rosaDiam(S, [[0, 'netral'], [4.4, 'kaget'], [6.4, 'senang']],
          [[3.8, 0.6, { yaw: -0.25, pitch: 0.1 }], [6.2, 0.7, { condong: 0.12 }]]);
        const roti = buatRoti(S);
        S.gestur.bawa(roti, { letak: { badan: [0.17, -0.03, 0.32] }, langkah: [
          { t: 0, mulai: -1, ambil: [arsy, 1], cara: 'telapak' }] });
        const piring = buatPiring(S);
        S.gestur.bawa(piring, { letak: [1.28, 0.715, -0.35], langkah: [] });
        return () => S.T.sorot(V(1.5, 0.95, -0.2));
      },
      kamera: {
        luas: { ukuran: 'luas', di: () => ({ pos: V(0.35, 1.8, 5.4), lihat: V(1.15, 0.9, -0.35), fov: 36 }) },
        sedang: { ukuran: 'sedang', di: () => ({ pos: V(0.75, 1.4, 3.0), lihat: V(1.6, 1.0, -0.3), fov: 34 }) },
      } },
    serah: { lama: 8, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'rosa', 'roti', 'piring'],
      titik: { terima: 2.4, tepuk: 5.6 },
      posisi: { arsy: [1.38, 1.1, 0.1], rosa: [PORCH.x, 1.4, PORCH.z], roti: [1.72, 1.15, -0.15], piring: [1.28, 0.72, -0.35] },
      bangun(S) {
        halaman(S);
        const arsy = S.aktor('arsy', { tempat: V(0.9, 0, 0.36), hadap: 1.05,
          emosi: [[0, 'bangga'], [3.2, 'senang'], [5.8, 'kaget'], [7.4, 'malu']],
          kunci: [[0.6, 0.6, { condong: 0.12 }], [3.4, 0.6, { condong: 0, yaw: -0.3 }],
                  [5.7, 0.5, { pitch: 0.25, gy: -0.5 }], [7.2, 0.6, { pitch: 0.05 }]] });
        const rosa = S.aktor('rosa', { tempat: V(1.7, 0, 0.0), hadap: -1.05,
          emosi: [[0, 'senang'], [5.4, 'senang']],
          kunci: [[4.6, 0.8, { pitch: 0.15 }], [5.3, 0.6, { yaw: 0.65, pitch: 0.22 }], [6.8, 0.7, { yaw: 0.1, pitch: 0.05 }]] });
        const roti = buatRoti(S), piring = buatPiring(S);
        S.gestur.bawa(piring, { letak: [1.28, 0.715, -0.35], langkah: [] });
        S.gestur.serah(arsy, rosa, { benda: roti, awal: [1.14, 0.96, 0.52], temu: [1.34, 1.04, 0.18],
          w: { mulai: 0, ambil: 0.6, ulur: 1.9, sambut: 2.4, lepas: 2.9, dekap: 3.7 }, cara: 'tadah', caraTerima: 'apit', simpan: [0.06, -0.14, 0.36] });
        return () => S.T.sorot(V(1.7, 1.0, -0.25));
      },
      kamera: {
        dekat: { ukuran: 'dekat', di: () => ({ pos: V(0.95, 1.35, 1.95), lihat: V(1.68, 1.08, -0.18), fov: 32 }) },
        sedang: { ukuran: 'sedang', di: () => ({ pos: V(0.55, 1.5, 3.4), lihat: V(1.62, 0.95, -0.3), fov: 34 }) },
      } },
    'duduk-bareng': { lama: 4.25, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'rosa', 'roti', 'piring'],
      titik: { duduk: 1.0 },
      posisi: { arsy: [1.55, 0.95, -0.05], rosa: [2.1, 1.15, -0.45], roti: [1.8, 0.42, -0.25], piring: [1.8, 0.34, -0.25] },
      bangun(S) {
        halaman(S);
        const arsy = S.aktor('arsy', {
          ...S.gestur.duduk('arsy', { kursi: [1.62, 0.3, -0.72], hadap: 0.15, tepi: 0.18 }),
          emosi: [[0, 'malu'], [2.2, 'senang'], [4.2, 'lega']] });
        const rosa = S.aktor('rosa', {
          ...S.gestur.duduk('rosa', { kursi: [2.3, 0.3, -0.72], hadap: -0.1, tepi: 0.18 }),
          emosi: [[0, 'senang'], [3.6, 'lega']],
          kunci: [[1.0, 0.8, { yaw: -0.4 }]] });
        rosa.tangan = [-1, 1].map((sisi) => (t) => rosa.bebas(t, sisi, { lengan: [0.55, 0.95, 0.3], tangan: 'santai' }));
        arsy.tangan = [-1, 1].map((sisi) => (t) => arsy.bebas(t, sisi, { lengan: [1.0, 1.3, 0.15], tangan: 'santai' }));
        const piring = buatPiring(S), roti = buatRoti(S);
        S.gestur.bawa(piring, { letak: [1.96, 0.315, -0.72], langkah: [] });
        S.gestur.bawa(roti, { letak: [1.96, 0.39, -0.72], langkah: [] });
        return () => S.T.sorot(V(1.8, 0.85, -0.25));
      },
      kamera: {
        sedang: { ukuran: 'sedang', di: () => ({ pos: V(0.7, 1.3, 3.1), lihat: V(1.78, 0.82, -0.3), fov: 33 }) },
      } },
    kartu: { lama: 7.5, set: 'halaman-sore', pelaku: 'arsy',
      aset: ['arsy', 'kertas', 'rosa'],
      titik: { tunjuk: 1.2 },
      posisi: { arsy: [0.1, 1.0, 0.35], kertas: [-0.08, 0.95, 0.55], rosa: [PORCH.x, 1.4, PORCH.z] },
      bangun(S) {
        halaman(S);
        const arsy = S.aktor('arsy', { tempat: V(0.1, 0, 0.35), hadap: 0.12,
          emosi: [[0, 'senang'], [2.4, 'bangga']],
          kunci: [[0.5, 0.5, { pitch: -0.14 }], [3.4, 0.8, { yaw: 0.3 }], [5.6, 0.8, { yaw: -0.3 }]] });
        rosaDiam(S, [[0, 'senang']], [[1, 1, { yaw: 0.35 }]]);
        const kertas = buatKertas(S);
        S.gestur.bawa(kertas, { letak: { badan: [-0.18, -0.06, 0.28] }, putar: [0.2, 0.15, 0.1], langkah: [
          { t: 0, mulai: -1, ambil: [arsy, -1], cara: 'jepit', titik: [0, -0.1, 0] }] });
        S.gestur.tunjuk(arsy, 1, [0.6, 1.95, 0.75], { mulai: 0.8, sampai: 1.2, lepas: 6.2, habis: 7.0 });
        const cat = kucing(S.T, { a: '#fbeed2', b: '#aebcff' }, { a: '#e8694a', b: '#7a63b8' });
        S.tambah(cat);
        S.tiap((t) => cat.set({ p: V(0.95, 0, 0.62), hadap: 0.5, duduk: 1, t, kepala: [0.2 * Math.sin(t * 0.8), 0.1] }));
        return () => S.T.sorot(V(0.3, 0.95, 0.2));
      },
      kamera: {
        sedang: { ukuran: 'sedang', di: () => ({ pos: V(0.12, 1.55, 3.9), lihat: V(0.18, 1.28, 0.1), fov: 34 }) },
      } },
  },
});
