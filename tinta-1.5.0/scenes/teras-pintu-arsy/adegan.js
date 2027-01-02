// teras-pintu-arsy: dibuat khusus untuk episode "her-shadow-stole-the-key".
// Denah: pintu rumah Arsy di dinding belakang (z=-1.6), Arsy di tengah teras menghadap kamera,
// lampu teras rendah di kiri depan memproyeksikan bayangan tinta raksasa ke pintu di belakangnya.
// Kunci asli kecil tergantung di tali ransel di dada Arsy, dekat lampu, jadi bayangannya raksasa.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { lintasan } from '../../engine/motion/lintasan.js';
import { lantai, dinding, papan, pagar, bohlam, semak } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';

const TINTA = { a: '#5f4a82', b: '#4c3f7e' };
const TINTA_TERANG = { a: '#6a4a86', b: '#4a3a8c' };
const EMAS = { a: '#ffc93f', b: '#ffd76a' };

// Bayangan tinta rata: badan + kepala + kuncir + lengan + kunci raksasa, semua pipih menempel bidang.
// Tepi bergelombang dari bola-bola kecil pipih; tanpa wajah, supaya terbaca bayangan, bukan makhluk.
function bayanganTinta(S, skala = 1) {
  const g = S.benda(
    (k) => {
      const rata = (pts, w = TINTA) => {
        const sh = new THREE.Shape();
        pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
        k.tambah(new THREE.ShapeGeometry(sh), w, { tebal: 0 });
      };
      const lingkaran = (x, y, r, w = TINTA) => {
        const sh = new THREE.Shape();
        sh.absarc(x, y, r, 0, Math.PI * 2);
        k.tambah(new THREE.ShapeGeometry(sh, 24), w, { tebal: 0 });
      };
      // kaki, badan jaket trapesium, kepala besar, kuncir: siluet Arsy rata menempel dinding
      rata([[-0.3, 0], [-0.08, 0], [-0.05, 0.52], [-0.26, 0.52]]);
      rata([[0.06, 0], [0.28, 0], [0.24, 0.52], [0.04, 0.52]]);
      rata([[-0.38, 0.48], [0.34, 0.48], [0.27, 1.28], [-0.3, 1.28]]);
      lingkaran(-0.02, 1.62, 0.34);
      rata([[0.16, 1.88], [0.44, 2.14], [0.58, 2.06], [0.4, 1.72], [0.2, 1.66]]);
      rata([[-0.34, 1.2], [-0.58, 0.72], [-0.44, 0.64], [-0.22, 1.08]]);
      rata([[0.24, 1.22], [0.66, 1.62], [0.78, 1.5], [0.36, 1.06]]);
      // kunci raksasa rata: cincin, batang, dua gigi searah kunci asli
      k.tambah(new THREE.TorusGeometry(0.3, 0.07, 8, 28), TINTA, { p: [0.86, 1.78, 0.01], s: [1, 1, 0.12], tebal: 0 });
      rata([[0.98, 1.62], [1.42, 1.02], [1.3, 0.92], [0.86, 1.5]]);
      rata([[1.28, 1.08], [1.52, 1.12], [1.48, 0.98], [1.24, 0.94]]);
      rata([[1.16, 0.94], [1.38, 0.96], [1.34, 0.84], [1.12, 0.82]]);
    },
    { jari: 0.9, penting: false },
  );
  g.scale.setScalar(skala);
  return g;
}

function kunciAsli(S) {
  return S.benda(
    (k) => {
      k.tambah(new THREE.TorusGeometry(0.032, 0.008, 8, 20), EMAS, { tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.016, 0.085, 0.008), EMAS, { p: [0.004, -0.07, 0], r: [0, 0, 0.08], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.032, 0.013, 0.008), EMAS, { p: [0.018, -0.1, 0], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.026, 0.012, 0.008), EMAS, { p: [0.015, -0.082, 0], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.SphereGeometry(0.012, 8, 6), { a: '#fffbe8', b: '#fff3c4' }, { p: [-0.026, 0.026, 0.012], tebal: 0, jenis: 'nyala' });
    },
    { jari: 0.07 },
  );
}

function ransel(S, pal) {
  return S.benda(
    (k) => {
      papan(k, { p: [0.3, -0.18, -0.16], u: [0.34, 0.44, 0.2], w: pal.koral });
      papan(k, { p: [0.3, -0.02, -0.16], u: [0.36, 0.14, 0.22], w: pal.mustar });
      papan(k, { p: [0.3, -0.26, -0.03], u: [0.2, 0.18, 0.05], w: pal.toska });
      papan(k, { p: [0.02, -0.16, 0.24], u: [0.05, 0.62, 0.03], r: [0, 0, 0.62], w: pal.mustar });
      k.tambah(new THREE.SphereGeometry(0.035, 10, 8), pal.toska, { p: [0.44, -0.42, -0.1], tebal: 2.4 });
    },
    { jari: 0.3, penting: false },
  );
}

function kertasMisi(S, pal, coret = false) {
  return S.benda(
    (k) => {
      papan(k, { p: [0, 0, 0], u: [0.36, 0.27, 0.012], w: pal.krem });
      const garis = (y, lebar, w = TINTA) =>
        k.tambah(new THREE.BoxGeometry(lebar, 0.02, 0.006), w, { p: [-0.02, y, 0.012], r: [0, 0, 0.03], tebal: 0 });
      garis(0.075, 0.26);
      garis(0.03, 0.3);
      garis(-0.015, 0.22);
      if (coret) {
        k.tambah(new THREE.BoxGeometry(0.34, 0.028, 0.008), pal.koral, { p: [0, 0.045, 0.018], r: [0, 0, -0.32], tebal: 0 });
        k.tambah(new THREE.BoxGeometry(0.34, 0.028, 0.008), pal.koral, { p: [0, 0.045, 0.018], r: [0, 0, 0.32], tebal: 0 });
        garis(-0.085, 0.28, pal.toska);
      }
    },
    { jari: 0.2 },
  );
}

function bangunTeras(S, mode) {
  const { pal } = S;
  S.set((k) => {
    lantai(k, { x0: -3.2, x1: 3.2, z0: -1.7, z1: 2.6, w: pal.ubin[0], w2: pal.ubin[1], garis: 0.55 });
    lantai(k, { x0: -1.1, x1: 1.1, z0: 2.6, z1: 3.1, y: -0.16, w: pal.ubin[1] });
    dinding(k, {
      dari: [-3.2, -1.7],
      ke: [3.2, -1.7],
      tinggi: 4.6,
      w: pal.tembok,
      bingkai: pal.toska,
      bukaan: [
        // atas pintu diteruskan jadi jendela transom (bingkai dipasang di bawah), supaya ada lapisan jauh yang terlihat
        { dari: 2.55, sampai: 3.5, bawah: 0, atas: 3.02 },
        { dari: 0.55, sampai: 1.55, bawah: 1.05, atas: 2.25 },
        { dari: 4.7, sampai: 5.7, bawah: 1.05, atas: 2.25 },
      ],
    });
    dinding(k, { dari: [-3.2, -1.7], ke: [-3.2, 2.6], tinggi: 4.6, w: pal.krem });
    dinding(k, { dari: [3.2, -1.7], ke: [3.2, 2.6], tinggi: 4.6, w: pal.krem });
    for (const [x, y, w] of [
      [-2.15, 1.65, pal.lampu],
      [2.0, 1.65, pal.jendela],
      [-1.3, 3.4, pal.lampu],
      [1.3, 3.4, pal.lampu],
    ]) {
      papan(k, { p: [x, y, y > 3 ? -1.62 : -1.78], u: [0.92, 1.12, 0.04], w });
      papan(k, { p: [x - 0.28, y + 0.18, y > 3 ? -1.58 : -1.72], u: [0.3, 0.78, 0.03], w: pal.koral });
      papan(k, { p: [x + 0.3, y - 0.32, y > 3 ? -1.58 : -1.72], u: [0.34, 0.4, 0.03], w: pal.toska });
    }
    papan(k, { p: [-0.18, 0.015, -1.15], u: [0.95, 0.03, 0.5], w: pal.toska });
    papan(k, { p: [0.62, 0.05, -1.35], u: [0.11, 0.09, 0.27], r: [0, 0.3, 0], w: pal.koral });
    papan(k, { p: [0.78, 0.05, -1.3], u: [0.11, 0.09, 0.27], r: [0, -0.15, 0], w: pal.mustar });
    papan(k, { p: [1.05, 1.25, -1.58], u: [0.34, 0.42, 0.14], w: pal.toska });
    papan(k, { p: [1.05, 1.48, -1.56], u: [0.38, 0.05, 0.18], w: pal.mustar });
    for (const [x, z, s] of [
      [-1.55, -1.25, 0.34],
      [1.6, -1.2, 0.42],
      [-2.5, 0.4, 0.3],
      [2.45, 0.9, 0.36],
    ]) {
      k.tambah(new THREE.CylinderGeometry(s * 0.42, s * 0.32, s * 0.7, 12), pal.koral, { p: [x, s * 0.35, z], tebal: 2.6 });
      semak(k, { p: [x, s * 0.75, z], s, daun: pal.daun, benih: Math.round(x * 10) + 40 });
    }
    pagar(k, { dari: [-2.7, 1.9], ke: [-1.15, 1.9], tinggi: 0.85, w: pal.toska, w2: pal.mustar });
    pagar(k, { dari: [1.15, 1.9], ke: [2.7, 1.9], tinggi: 0.85, w: pal.toska, w2: pal.mustar });
    k.tambah(new THREE.CylinderGeometry(0.035, 0.05, 0.62, 10), pal.toska, { p: [-1.28, 0.31, 1.45], tebal: 2.6, jenis: 'logam' });
    bohlam(k, { p: [-1.28, 0.68, 1.45], r: 0.085, tali: 0, w: pal.toska, nyala: pal.lampu });
    bohlam(k, { p: [0.75, 2.45, -1.45], r: 0.06, tali: 0.35, w: pal.koral, nyala: pal.lampu });
    // lapisan depan teras: tanaman gantung dan bangku dekat kamera
    k.tambah(new THREE.CylinderGeometry(0.17, 0.13, 0.24, 12), pal.toska, { p: [-0.5, 1.82, 2.65], tebal: 2.6 });
    semak(k, { p: [-0.5, 2.06, 2.65], s: 0.38, daun: pal.daun, benih: 91 });
    k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6), pal.koral, { p: [-0.5, 2.5, 2.65], tebal: 1.4 });
    papan(k, { p: [0.62, 0.24, 2.55], u: [1.05, 0.09, 0.4], r: [0, -0.2, 0], w: pal.mustar });
    papan(k, { p: [0.42, 0.11, 2.15], u: [0.09, 0.22, 0.36], w: pal.toska });
    papan(k, { p: [1.14, 0.11, 1.95], u: [0.09, 0.22, 0.36], w: pal.toska });
    // --- lapisan DEPAN (dekat kamera): planter mengapit celah jalan masuk + renteng lampu teras di atas ---
    for (const [x, w] of [
      [-0.62, pal.toska],
      [0.72, pal.koral],
    ]) {
      papan(k, { p: [x, 0.22, 1.88], u: [0.66, 0.44, 0.34], w });
      papan(k, { p: [x, 0.47, 1.88], u: [0.72, 0.06, 0.4], w: pal.mustar });
      semak(k, { p: [x, 0.62, 1.88], s: 0.36, daun: pal.daun, benih: Math.round(x * 10) + 70 });
      for (const dx of [-0.18, 0.05, 0.22])
        k.tambah(new THREE.SphereGeometry(0.045, 8, 6), dx < 0 ? pal.koral : pal.mustar, {
          p: [x + dx, 0.78, 2.0],
          tebal: 1.8,
        });
    }
    papan(k, { p: [0, 2.42, 2.72], u: [1.5, 0.018, 0.018], r: [0, 0, 0.05], w: TINTA });
    for (let i = 0; i < 7; i++)
      bohlam(k, { p: [-0.66 + i * 0.22, 2.3 - 0.03 * Math.cos(i * 1.1), 2.72], r: 0.036, tali: 0.07, w: pal.koral, nyala: pal.lampu });
    // --- lapisan TENGAH (sekitar tokoh): keranjang cucian + jemuran kiri, rak sepatu kanan ---
    k.tambah(new THREE.CylinderGeometry(0.27, 0.21, 0.52, 12), pal.koral, { p: [-0.72, 0.26, 0.55], tebal: 2.6 });
    k.tambah(new THREE.SphereGeometry(0.2, 10, 8), pal.krem, { p: [-0.78, 0.56, 0.52], s: [1, 0.62, 1], tebal: 2.2 });
    k.tambah(new THREE.SphereGeometry(0.16, 10, 8), pal.toska, { p: [-0.6, 0.58, 0.62], s: [1, 0.6, 1], tebal: 2.2 });
    k.tambah(new THREE.CylinderGeometry(0.03, 0.04, 2.25, 10), pal.toska, { p: [-0.95, 1.12, -0.2], tebal: 2.6, jenis: 'logam' });
    papan(k, { p: [-0.8, 2.18, -0.22], u: [0.62, 0.02, 0.02], r: [0, 0.3, 0], w: TINTA });
    papan(k, { p: [-0.84, 1.84, -0.18], u: [0.32, 0.56, 0.03], r: [0.06, 0.3, 0.05], w: pal.mustar });
    papan(k, { p: [-0.58, 1.9, -0.3], u: [0.28, 0.44, 0.03], r: [-0.04, 0.3, -0.04], w: pal.toska });
    for (const y of [0.28, 0.62, 0.96]) papan(k, { p: [0.88, y, -0.85], u: [0.58, 0.045, 0.32], w: pal.toska });
    for (const x of [0.62, 1.14]) papan(k, { p: [x, 0.55, -0.85], u: [0.045, 1.1, 0.32], w: pal.mustar });
    for (const [x, y, w] of [
      [0.76, 0.4, pal.koral],
      [0.98, 0.4, pal.krem],
      [0.8, 0.74, pal.mustar],
      [1.0, 0.74, pal.toska],
      [0.88, 1.08, pal.koral],
    ])
      papan(k, { p: [x, y, -0.85], u: [0.2, 0.17, 0.26], r: [0, 0.12, 0], w });
    // --- lapisan BELAKANG (dinding pintu): jam, kalender, gantungan topi, bingkai transom di atas pintu ---
    k.tambah(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 20), pal.krem, { p: [0.78, 2.45, -1.6], r: [Math.PI / 2, 0, 0], tebal: 2.6 });
    papan(k, { p: [0.78, 2.52, -1.56], u: [0.025, 0.15, 0.02], r: [0, 0, -0.5], w: TINTA });
    papan(k, { p: [0.84, 2.42, -1.56], u: [0.025, 0.12, 0.02], r: [0, 0, 1.2], w: TINTA });
    papan(k, { p: [-1.02, 2.38, -1.61], u: [0.36, 0.48, 0.03], w: pal.krem });
    papan(k, { p: [-1.02, 2.56, -1.59], u: [0.36, 0.12, 0.03], w: pal.koral });
    papan(k, { p: [-1.02, 2.3, -1.59], u: [0.28, 0.03, 0.02], w: TINTA });
    papan(k, { p: [-1.02, 2.2, -1.59], u: [0.28, 0.03, 0.02], w: TINTA });
    k.tambah(new THREE.ConeGeometry(0.17, 0.14, 14), pal.mustar, { p: [0.84, 1.98, -1.52], r: [0.25, 0, 0.12], tebal: 2.4 });
    papan(k, { p: [-0.175, 2.16, -1.64], u: [1.04, 0.07, 0.16], w: pal.toska });
    papan(k, { p: [-0.175, 3.04, -1.64], u: [1.04, 0.07, 0.16], w: pal.toska });
    for (const x of [-0.68, 0.33]) papan(k, { p: [x, 2.6, -1.64], u: [0.07, 0.94, 0.16], w: pal.toska });
    papan(k, { p: [-0.175, 2.6, -1.66], u: [0.05, 0.86, 0.08], w: pal.toska });
    papan(k, { p: [-0.175, 2.6, -1.66], u: [0.96, 0.05, 0.08], w: pal.toska });
    // --- lapisan JAUH: atap-atap tetangga + bulan senja terlihat lewat transom; ruang dalam di balik pintu ---
    for (const [x, h] of [
      [-1.7, 4.6],
      [-0.85, 5.4],
      [0.05, 4.2],
      [0.9, 5.0],
    ]) {
      papan(k, { p: [x, h / 2, -7.6], u: [0.9, h, 0.4], w: TINTA_TERANG });
      for (const [dx, dy] of [
        [-0.2, 0.75],
        [0.18, 0.6],
        [-0.05, 0.42],
      ])
        papan(k, { p: [x + dx, h * dy, -7.38], u: [0.13, 0.18, 0.03], w: pal.lampu });
    }
    k.tambah(new THREE.SphereGeometry(0.34, 16, 12), pal.lampu, { p: [-1.15, 4.7, -8.2], tebal: 0, jenis: 'nyala' });
    lantai(k, { x0: -0.95, x1: 0.65, z0: -4.05, z1: -1.7, y: -0.01, w: pal.ubin[1] });
    papan(k, { p: [-0.15, 1.12, -4.0], u: [1.6, 2.25, 0.1], w: pal.krem });
    papan(k, { p: [-0.15, 1.48, -3.93], u: [0.64, 0.88, 0.04], w: pal.lampu });
    papan(k, { p: [-0.15, 1.48, -3.9], u: [0.05, 0.88, 0.03], w: pal.toska });
    papan(k, { p: [-0.15, 1.48, -3.9], u: [0.64, 0.05, 0.03], w: pal.toska });
    bohlam(k, { p: [-0.15, 1.92, -3.55], r: 0.07, tali: 0.4, w: pal.koral, nyala: pal.lampu });
  });
  S.langit();
  const pintu = S.benda(
    (k) => {
      papan(k, { p: [0.475, 1.07, 0], u: [0.95, 2.14, 0.07], w: pal.toska });
      papan(k, { p: [0.475, 1.55, 0.05], u: [0.62, 0.78, 0.03], w: pal.krem });
      papan(k, { p: [0.475, 0.55, 0.05], u: [0.62, 0.72, 0.03], w: pal.krem });
      k.tambah(new THREE.SphereGeometry(0.045, 12, 10), EMAS, { p: [0.84, 1.02, 0.09], tebal: 2.4, jenis: 'logam' });
      k.tambah(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 10), TINTA, { p: [0.84, 0.88, 0.07], r: [Math.PI / 2, 0, 0], tebal: 0 });
    },
    { jari: 0.6, penting: false },
  );
  pintu.position.set(-0.65, 0, -1.66);
  const bayangan = bayanganTinta(S, mode === 'pulang' ? 0.42 : mode === 'misi' ? 0.78 : 0.8);
  const tas = ransel(S, pal);
  const kunci = kunciAsli(S);
  const kertas = kertasMisi(S, pal, mode === 'pulang');
  const pensil = S.benda(
    (k) => {
      k.tambah(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 8), pal.mustar, { tebal: 2 });
      k.tambah(new THREE.ConeGeometry(0.011, 0.035, 8), TINTA, { p: [0, -0.1, 0], r: [Math.PI, 0, 0], tebal: 1.6 });
    },
    { jari: 0.05, penting: false },
  );
  const kucingTeras = kucing(S.T, { a: '#fbeed2', b: '#c9c2f0' }, { a: '#2a8c8a', b: '#3a7fb0' });
  S.tambah(kucingTeras);
  const pose = {
    tuduh: { tempat: V(0.55, 0, -0.55), hadap: 0.12, emosi: [[0, 'geram'], [2.6, 'curiga'], [4.4, 'geram']] },
    misi: { tempat: V(-0.42, 0, 0.35), hadap: 0.5, emosi: [[0, 'bangga'], [2.2, 'curiga'], [4.2, 'bangga']] },
    pulang: {
      tempat: V(0.62, 0, 0.72),
      hadap: -2.93,
      emosi: [[0, 'geram'], [1.2, 'lega'], [2.0, 'bangga'], [3.0, 'senang']],
    },
  }[mode];
  // Lintasan terukur Arsy. tuduh: diam menuduh di dekat pintu, sprint melangkah maju ke kamera sambil
  // menunjuk, rem, lalu diam menuduh. pulang: sudah berlari masuk (masuk), sprint ke ambang pintu yang
  // terbuka, berputar sprint pendek menghadap kamera lagi, rem di depan bayangan kecil di kaki.
  const lintasanArsy =
    mode === 'tuduh'
      ? lintasan(
          [0.55, 0, -0.55],
          [
            { move: 'diam', lama: 0.55 },
            { move: 'sprint', to: [0.18, 0, 0.62], laju: 2.7, ancang: 0.22 },
            { move: 'rem', jarak: 0.22, lama: 0.4 },
            { move: 'diam', lama: 3.6 },
          ],
          { hadap: 0.12 },
        )
      : mode === 'pulang'
        ? lintasan(
            [0.62, 0, 0.72],
            [
              { move: 'sprint', to: [0.3, 0, -0.8], laju: 3.4, masuk: true, dt: 0.14 },
              { move: 'sprint', to: [-0.05, 0, -0.28], laju: 2.6, dt: 0.15 },
              { move: 'rem', jarak: 0.16, lama: 0.36 },
              { move: 'diam', lama: 1.7 },
            ],
            { hadap: -2.93 },
          )
        : null;
  // Tatapan: bayangan kunci di pintu ada di belakang Arsy, jadi torso ikut berputar ke sasaran
  // (puntir di kunci pose), bukan cuma kepala yang melirik semampunya. Wajah kembali menghadap
  // kamera saat bicara dan saat menatap kunci asli di tali ransel (tuduh, sesudah rem); tatap
  // dekat yang curam (kunci dada, kertas misi, bayangan kecil di kaki) dibantu condong torso,
  // karena kepala dan mata saja jenuh sebelum garis pandang sampai ke sasaran di bawahnya.
  // Fokus baru dipasang sesudah torso menetap, dan dilepas sebelum torso berputar kembali,
  // supaya masa peralihan tidak terbaca sebagai tatapan meleset.
  // Kunci asli berayun keluar dari tali ransel sesudah Arsy rem, jadi tatapan ke kunci itu
  // tidak lagi hampir lurus ke bawah dagunya; fokus dan bendanya memakai geseran yang sama.
  const kunciOffset = (t) => {
    const u = mode === 'tuduh' ? halus(t, 2.0, 2.45) * (1 - halus(t, 3.45, 3.95)) : 0;
    return [lerp(0.15, 0.2, u), lerp(-0.24, -0.1, u), lerp(0.34, 0.55, u)];
  };
  let O;
  const fokusArsy = (t) => {
    if (mode === 'tuduh') {
      if (t < 0.75) return V(-0.32, 1.62, -1.56);
      if (t >= 2.35 && t < 3.5) return O.gantung(t, kunciOffset(t));
      if (t >= 3.95 && t < 5.2) return V(-0.32, 1.62, -1.56);
      return null;
    }
    if (mode === 'pulang') {
      if (t < 0.6) return V(-0.18, 1.1, -1.66);
      if (t >= 1.2 && t < 3.0) return V(0.12, 0.08, 0.34);
      return null;
    }
    if (t >= 1.75 && t < 2.1) return V(-0.32, 1.5, -1.56);
    return t >= 2.45 ? O.gantung(t, [-0.3, -0.22, 0.52]) : null;
  };
  // Arsy dibuat sebelum tetangga: dia pelaku/subjek utama adegan ini.
  O = S.aktor('arsy', {
    ...pose,
    ...(lintasanArsy ? { aksi: lintasanArsy } : {}),
    // tuduh dibuka dengan torso sudah berputar menuduh bayangan di pintu belakangnya
    ...(mode === 'tuduh' ? { tatap: { puntir: -1.25, condong: 0.05 } } : {}),
    fokus: fokusArsy,
    kunci:
      mode === 'tuduh'
        ? [
            [0.7, 0.55, { puntir: 0, condong: 0, gy: 0.55, pitch: -0.22 }],
            [2.05, 0.5, { puntir: 0.28, condong: 0.42, gy: 0.1, pitch: -0.05 }],
            [3.35, 0.55, { puntir: -1.35, condong: 0.02, gy: 0.55, pitch: -0.22 }],
            [5.15, 0.6, { puntir: 0, condong: 0, gy: 0.1, pitch: -0.05 }],
          ]
        : mode === 'misi'
          ? [
              [0.2, 0.5, { puntir: 0, condong: 0, gy: 0.3, pitch: -0.1 }],
              [1.3, 0.45, { puntir: 1.35, condong: 0.02, gy: 0.35, pitch: -0.15 }],
              [2.1, 0.55, { puntir: -0.35, condong: 0.4, gy: -0.5, pitch: 0.3 }],
            ]
          : [
              [0.3, 0.5, { puntir: 0, condong: 0.1, gy: -0.55, pitch: 0.34 }],
              [0.7, 0.55, { puntir: 0.55, condong: 0.38, gy: -0.2, pitch: 0.2 }],
              [3.0, 0.5, { puntir: 0.2, condong: 0.1, gy: 0.15, pitch: -0.08 }],
            ],
  });
  const tetangga = S.aktor('tetangga', {
    tempat: V(0.92, 0, -1.15),
    hadap: -0.45,
    emosi: [[0, 'senang'], [2.4, 'curiga']],
    fokus: 'arsy',
    kunci: [[0.6, 0.7, { yaw: -0.45, gy: 0.1 }]],
  });
  void tetangga;
  if (mode === 'tuduh') {
    O.tangan = [
      (t) => O.bebas(t, -1, { lengan: [-0.25, 1.05, 0.55], tangan: 'kepal' }),
      (t) => O.bebas(t, 1, { lengan: [2.35 + 0.1 * Math.sin(t * 5), 0.08, 0.95], tangan: 'tunjuk' }),
    ];
  } else if (mode === 'misi') {
    O.tangan = [
      (t) =>
        S.pegang(O, t, -1, {
          p: O.gantung(t, [-0.26, -0.2, 0.38]),
          r: 0.03,
          dari: [0.6, -0.4, 0.4],
          arah: [0, 0.3, 1],
          lekuk: 0.4,
        }),
      (t) => {
        const betulkan = S.pegang(O, t, 1, {
          p: O.gantung(t, [0.16, 0.52, -0.02]),
          r: 0.05,
          dari: [-0.5, 0.3, 0.4],
          arah: [0, 1, 0.2],
          lekuk: 0.3,
        });
        const menulis = S.pegang(O, t, 1, {
          p: O.gantung(t, [-0.16 + 0.05 * Math.sin(t * 9), -0.12 + 0.02 * Math.cos(t * 13), 0.42]),
          r: 0.015,
          dari: [-0.4, -0.6, 0.3],
          arah: [0.2, -0.4, 1],
          lekuk: 0.55,
        });
        return S.campurTangan(betulkan, menulis, halus(t, 1.7, 2.3));
      },
    ];
  } else {
    O.tangan = [
      (t) =>
        S.pegang(O, t, -1, {
          p: O.gantung(t, [-0.34, -0.2, 0.36]),
          r: 0.03,
          dari: [0.6, -0.3, 0.4],
          arah: [0, 0.4, 1],
          lekuk: 0.35,
        }),
      (t) => O.bebas(t, 1, { lengan: [0.85 + 0.12 * Math.sin(t * 4), 0.1, 0.25], tangan: 'tunjuk' }),
    ];
  }
  return (t) => {
    S.info.angin = V(0.12, 0, 0.04);
    S.T.lampuTetap([
      { p: V(-1.28, 0.72, 1.45), warna: '#ffd98a', kuat: 1.6 },
      { p: V(0.75, 2.45, -1.4), warna: '#ffb060', kuat: 0.9 },
      ...(mode === 'pulang' ? [{ p: V(-0.18, 1.5, -2.3), warna: '#fff0a0', kuat: 1.8 }] : []),
    ]);
    pintu.rotation.y = mode === 'pulang' ? -1.85 * halus(t, 0.1, 1.1) : 0;
    if (mode === 'pulang') {
      // bayangan kecil rata di lantai, di depan kaki Arsy sesudah rem, supaya bisa ditatap dan ditunjuk
      bayangan.position.set(0.12, 0.02, 0.34);
      bayangan.rotation.set(-Math.PI / 2 + 0.12, 0, 0.5);
    } else {
      const geser = mode === 'tuduh' ? 0.05 * Math.sin(t * 1.7) : 0.03 * Math.sin(t * 1.3);
      bayangan.position.set(-0.58 + geser, mode === 'tuduh' ? 0.42 : 0.38, -1.56);
      bayangan.rotation.set(0, 0, 0.02 * Math.sin(t * 2.1));
    }
    tas.position.copy(O.gantung(t, [0, 0, 0]));
    tas.rotation.y = O.P(t).hadap;
    kunci.scale.setScalar(1.6);
    kunci.position.copy(O.gantung(t, kunciOffset(t)));
    kunci.rotation.set(0.15, O.P(t).hadap, 0.16 * Math.sin(t * 3.1) + (mode === 'tuduh' ? 0.1 * Math.sin(t * 7) : 0));
    if (mode === 'misi') {
      kertas.position.copy(O.gantung(t, [-0.3, -0.22, 0.52]));
      kertas.rotation.set(-0.35, O.P(t).hadap + 0.15, 0.06);
      pensil.position.copy(O.gantung(t, [-0.18 + 0.05 * Math.sin(t * 9), -0.08 + 0.02 * Math.cos(t * 13), 0.48]));
      pensil.rotation.set(0.7, O.P(t).hadap, 0.4);
      pensil.visible = t > 2.3;
    } else if (mode === 'pulang') {
      kertas.position.copy(O.gantung(t, [-0.36, -0.16, 0.4]));
      kertas.rotation.set(-0.12, O.P(t).hadap + 0.1, -0.05);
      pensil.visible = false;
    } else {
      kertas.visible = false;
      pensil.visible = false;
    }
    kucingTeras.set({
      p: V(1.72, 0.88, 1.9),
      hadap: mode === 'pulang' ? -0.7 : 0.5 + 0.25 * Math.sin(t * 0.8),
      duduk: 1,
      kepala: [0.1 * Math.sin(t * 1.4), 0.3 * Math.sin(t * 0.9)],
      t,
    });
    S.T.sorot(V(0, 1, -0.4));
  };
}

export default adegan({
  id: 'teras-pintu-arsy',
  untuk: 'her-shadow-stole-the-key',
  keterangan: 'Teras pintu rumah Arsy senja hari: lampu rendah memproyeksikan bayangan kunci raksasa ke pintu terkunci.',
  tokoh: {
    arsy: { dari: 'anak', sebutan: 'Arsy' },
    tetangga: {
      dari: 'ibu',
      sebutan: 'tetangga teras',
      gender: 'perempuan',
      umur: 'dewasa',
      skala: 1.02,
      sosok: { dari: 'ibu', rambut: 'sanggul', syal: true, kepala: { hx: 0.16, hy: 0.18 }, badan: { hx: 0.13 } },
      siang: { rambut: '#2c1a38', jaket: '#e8694a', rok: '#f0b23e', celana: '#f0b23e' },
      malam: { rambut: '#281c50', jaket: '#d9506a', rok: '#c98a5a', celana: '#c98a5a' },
    },
  },
  lakon: {
    tuduh: {
      lama: 6.375,
      set: 'teras-pintu-senja',
      pelaku: 'arsy',
      benda: 'bayangan-kunci',
      aset: ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'pintu-rumah', 'lampu-teras', 'kucing-teras', 'tetangga'],
      titik: { tunjuk: 0.6, sadar: 3.2 },
      posisi: { 'bayangan-kunci': [-0.32, 1.6, -1.56], 'kunci-asli': [0.4, 0.75, 0.35], 'pintu-rumah': [-0.18, 1.07, -1.66] },
      malam: 0.45,
      bangun: (S) => bangunTeras(S, 'tuduh'),
      kamera: {
        depan: { ukuran: 'sedang', di: (t) => ({ pos: V(0.05, 1.72, lerp(4.35, 4.1, halus(t, 0, 6))), lihat: V(-0.08, 1.42, -0.6), fov: 38 }) },
        luas: { ukuran: 'luas', di: () => ({ pos: V(-1.9, 1.9, 4.6), lihat: V(0.1, 1.2, -0.8), fov: 36 }) },
      },
    },
    misi: {
      lama: 5.375,
      set: 'teras-pintu-senja',
      pelaku: 'arsy',
      benda: 'kertas-misi',
      aset: ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'kertas-misi', 'pintu-rumah', 'lampu-teras', 'tetangga'],
      titik: { betulkan: 0.5, menulis: 2.6, selesai: 4.6 },
      posisi: { 'kertas-misi': [-0.7, 0.75, 0.7], 'bayangan-kunci': [-0.32, 1.5, -1.56] },
      malam: 0.45,
      bangun: (S) => bangunTeras(S, 'misi'),
      kamera: {
        dekat: { ukuran: 'sedang', di: (t) => ({ pos: V(0.75, 1.35, lerp(2.7, 2.45, halus(t, 0, 6))), lihat: V(-0.45, 0.95, 0.1), fov: 36 }) },
        serong: { ukuran: 'luas', di: () => ({ pos: V(-2.3, 1.7, 3.4), lihat: V(-0.2, 1.1, -0.5), fov: 36 }) },
      },
    },
    pulang: {
      lama: 3.5,
      set: 'teras-pintu-senja',
      pelaku: 'arsy',
      benda: 'kertas-misi',
      aset: ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'kertas-misi', 'pintu-rumah', 'tetangga'],
      titik: { pintuTerbuka: 1.1, tunjukBayangan: 2.2 },
      posisi: { 'kertas-misi': [-0.55, 0.9, -0.6], 'bayangan-kunci': [0.12, 0.1, 0.34] },
      malam: 0.5,
      bangun: (S) => bangunTeras(S, 'pulang'),
      kamera: {
        depan: { ukuran: 'sedang', di: (t) => ({ pos: V(0.35, 1.45, lerp(3.1, 2.85, halus(t, 0, 5))), lihat: V(-0.1, 1.05, -0.9), fov: 37 }) },
        luas: { ukuran: 'luas', di: () => ({ pos: V(2.1, 2.0, 4.4), lihat: V(-0.2, 1.1, -0.9), fov: 36 }) },
      },
    },
  },
});
