// bordes-skylight: dibuat khusus untuk episode "her-shadow-stole-the-key".
// Denah: bordes lantai enam di bawah atap miring, skylight menyala senja di atas dinding belakang,
// bayangan tinta terpojok di dinding itu. Lampu bordes rendah di kiri; kunci asli di tali ransel
// Arsy berada di antara lampu dan dinding, jadi bayangannya tetap raksasa sampai ia meraihnya.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { jejakan, berdiri, susunLangkah } from '../../engine/motion/jalan.js';
import { lintasan } from '../../engine/motion/lintasan.js';
import { lantai, dinding, papan, tangga, pagar, bohlam, semak, atapMiring } from '../../engine/world/perangkat.js';
import { kucing, burung } from '../../engine/world/kehidupan.js';

const SILUET = { a: '#5c4884', b: '#4a407e' };
const SILUET_MUDA = { a: '#5f4488', b: '#4c3c96' };
const EMAS = { a: '#ffc93f', b: '#ffd76a' };

function bayanganPojok(S, skala = 1) {
  const g = S.benda(
    (k) => {
      const rata = (pts, w = SILUET) => {
        const sh = new THREE.Shape();
        pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
        k.tambah(new THREE.ShapeGeometry(sh), w, { tebal: 0 });
      };
      const lingkaran = (x, y, r, w = SILUET) => {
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
      k.tambah(new THREE.TorusGeometry(0.3, 0.07, 8, 28), SILUET, { p: [0.86, 1.78, 0.01], s: [1, 1, 0.12], tebal: 0 });
      rata([[0.98, 1.62], [1.42, 1.02], [1.3, 0.92], [0.86, 1.5]]);
      rata([[1.28, 1.08], [1.52, 1.12], [1.48, 0.98], [1.24, 0.94]]);
      rata([[1.16, 0.94], [1.38, 0.96], [1.34, 0.84], [1.12, 0.82]]);
    },
    { jari: 0.9, penting: false },
  );
  g.scale.setScalar(skala);
  return g;
}

function kunciDiTali(S) {
  return S.benda(
    (k) => {
      k.tambah(new THREE.TorusGeometry(0.034, 0.009, 8, 22), EMAS, { tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.018, 0.092, 0.009), EMAS, { p: [0.005, -0.075, 0], r: [0, 0, 0.08], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.036, 0.014, 0.009), EMAS, { p: [0.02, -0.108, 0], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.029, 0.013, 0.009), EMAS, { p: [0.017, -0.088, 0], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.SphereGeometry(0.014, 8, 6), { a: '#fffbe8', b: '#fff3c4' }, { p: [-0.028, 0.028, 0.013], tebal: 0, jenis: 'nyala' });
      k.tambah(new THREE.TorusGeometry(0.055, 0.006, 6, 20), { a: '#fff0a0', b: '#ffd98a' }, { p: [0, -0.04, -0.01], tebal: 0, jenis: 'nyala' });
    },
    { jari: 0.08 },
  );
}

function tasArsy(S, pal) {
  return S.benda(
    (k) => {
      papan(k, { p: [0.3, -0.18, -0.16], u: [0.34, 0.44, 0.2], w: pal.koral });
      papan(k, { p: [0.3, -0.02, -0.16], u: [0.36, 0.14, 0.22], w: pal.mustar });
      papan(k, { p: [0.3, -0.26, -0.03], u: [0.2, 0.18, 0.05], w: pal.toska });
      papan(k, { p: [0.02, -0.16, 0.24], u: [0.07, 0.62, 0.03], r: [0, 0, 0.62], w: pal.mustar });
    },
    { jari: 0.3, penting: false },
  );
}

function kertasCoret(S, pal) {
  return S.benda(
    (k) => {
      papan(k, { p: [0, 0, 0], u: [0.4, 0.3, 0.012], w: pal.krem });
      for (const [y, lebar] of [[0.085, 0.29], [0.035, 0.33], [-0.015, 0.24]])
        k.tambah(new THREE.BoxGeometry(lebar, 0.022, 0.006), SILUET, { p: [-0.02, y, 0.012], r: [0, 0, 0.03], tebal: 0 });
      k.tambah(new THREE.BoxGeometry(0.38, 0.03, 0.008), pal.koral, { p: [0, 0.05, 0.018], r: [0, 0, -0.3], tebal: 0 });
      k.tambah(new THREE.BoxGeometry(0.38, 0.03, 0.008), pal.koral, { p: [0, 0.05, 0.018], r: [0, 0, 0.3], tebal: 0 });
      k.tambah(new THREE.BoxGeometry(0.31, 0.026, 0.008), pal.toska, { p: [-0.01, -0.095, 0.016], r: [0, 0, -0.02], tebal: 0 });
    },
    { jari: 0.22 },
  );
}

// plakat angka 6 dari batang tinta
function plakatEnam(k, pal, x, y, z) {
  papan(k, { p: [x, y, z], u: [0.52, 0.64, 0.04], w: pal.koral });
  papan(k, { p: [x, y, z + 0.015], u: [0.44, 0.56, 0.02], w: pal.krem });
  for (const [dx, dy, w, h] of [
    [0, 0.16, 0.2, 0.045],
    [-0.11, 0.08, 0.045, 0.17],
    [-0.11, -0.08, 0.045, 0.17],
    [0.11, -0.08, 0.045, 0.17],
    [0, -0.16, 0.2, 0.045],
    [0, 0, 0.2, 0.045],
  ])
    k.tambah(new THREE.BoxGeometry(w * 1.25, h * 1.25, 0.02), SILUET, { p: [x + dx * 1.25, y + dy * 1.25, z + 0.035], tebal: 0 });
}

const JALUR_SUDUT = [
  ...berdiri(V(-1.55, 0, 0.85), 0.95),
  ...susunLangkah(0.2, [
    {
      dt: 0.23,
      titik: [
        { c: V(-1.22, 0, 0.78), a: 0.95 },
        { c: V(-0.9, 0, 0.7), a: 0.9 },
        { c: V(-0.58, 0, 0.62), a: 0.8 },
        { c: V(-0.3, 0, 0.55), a: 0.65 },
        { c: V(-0.3, 0, 0.55), a: 0.55 },
      ],
    },
  ]),
];

// Titik kunci bayangan yang diraih/ditatap: batang kunci rata di dinding belakang (bukan cincinnya saja),
// supaya garis pandang Arsy, kedua tangannya, dan benda ceritanya bertemu di satu tempat yang terbaca.
const KUNCI_BAYANGAN_RAIH = V(0.4, 1.3, -1.78);
const KUNCI_BAYANGAN_MAAF = V(-0.3, 1.16, -1.78);
// s090: Arsy menatap kunci itu, lalu melangkah lebar (tangkap) ke dinding dan meraihnya dengan dua tangan.
// Berangkat dari barat daya kunci dan berhenti rapat di dinding, jadi badannya profil tiga perempat ke
// kamera serong timur: wajahnya tetap terlihat selagi tatapannya benar-benar ke kunci bayangan.
const AKSI_RAIH = lintasan(
  [-0.24, 0, -1.13],
  [
    { move: 'diam', lama: 1.05, emosi: 'geram' },
    { move: 'tangkap', jarak: 0.6, hasil: 'dapat', sasaran: KUNCI_BAYANGAN_RAIH },
    { move: 'diam', lama: 2.3 },
  ],
  { hadap: 2.36 },
);

function bangunSkylight(S, mode) {
  const { pal } = S;
  S.set((k) => {
    lantai(k, { x0: -3.0, x1: 3.0, z0: -1.9, z1: 2.4, w: pal.ubin[1], w2: pal.ubin[0], garis: 0.5 });
    dinding(k, {
      dari: [-3.0, -1.9],
      ke: [3.0, -1.9],
      tinggi: 3.1,
      w: pal.krem,
      bingkai: pal.toska,
      bukaan: [
        { dari: 4.55, sampai: 5.45, bawah: 0, atas: 2.12 },
        // jendela tinggi terbuka di barat bidang bayangan: dari sini atap tetangga dan langit senja terlihat,
        // jadi dinding belakang bukan bidang datar terakhir di belakang tokoh
        { dari: 1.55, sampai: 2.25, bawah: 0.85, atas: 2.45 },
      ],
    });
    dinding(k, { dari: [-3.0, -1.9], ke: [-3.0, 2.4], tinggi: 4.4, w: pal.tembok });
    dinding(k, { dari: [3.0, -1.9], ke: [3.0, 2.4], tinggi: 4.4, w: pal.tembok });
    // atap miring dengan lubang skylight sungguhan (x -0,65..1,35, z -1,55..0): bidang atap disusun
    // mengelilingi lubangnya, daun skylight terbuka ke atas, jadi langit dan menara jauh terlihat dari dalam
    atapMiring(k, { x0: -3.1, x1: -0.65, z0: -2.0, z1: 2.5, y0: 3.05, y1: 4.7, w: pal.toska, alur: 0.42, w2: pal.krem });
    atapMiring(k, { x0: 1.35, x1: 3.1, z0: -2.0, z1: 2.5, y0: 3.05, y1: 4.7, w: pal.toska, alur: 0.42, w2: pal.krem });
    atapMiring(k, { x0: -0.65, x1: 1.35, z0: -2.0, z1: -1.55, y0: 3.05, y1: 3.22, w: pal.toska, w2: pal.krem });
    atapMiring(k, { x0: -0.65, x1: 1.35, z0: 0, z1: 2.5, y0: 3.78, y1: 4.7, w: pal.toska, alur: 0.42, w2: pal.krem });
    for (const dx of [-0.62, 0, 0.62])
      papan(k, { p: [0.35 + dx, 3.54, -0.78], u: [0.07, 0.09, 1.62], r: [-0.35, 0, 0], w: pal.toska });
    papan(k, { p: [0.35, 3.54, -0.78], u: [2.02, 0.09, 0.07], r: [-0.35, 0, 0], w: pal.toska });
    papan(k, { p: [0.35, 3.98, -1.78], u: [1.85, 0.04, 0.78], r: [-0.95, 0, 0], w: pal.lampu });
    // balok melintang di bawah atap: lapisan atas ruang, tempat tali tanaman dan jemuran bergantung
    papan(k, { p: [0, 3.52, -0.12], u: [6.0, 0.14, 0.12], w: pal.toska });
    papan(k, { p: [0, 3.92, 0.95], u: [6.0, 0.14, 0.12], w: pal.toska });
    // pintu flat enam terbuka ke dalam: ruang penghuni di belakangnya (meja, lampu, jendela ke skyline)
    // adalah lapisan belakang/jauh di sisi timur, bukan papan pintu rata menutup lubang
    papan(k, { p: [2.18, 1.06, -2.22], u: [0.88, 2.12, 0.07], r: [0, -0.95, 0], w: pal.mustar });
    papan(k, { p: [2.14, 1.55, -2.18], u: [0.56, 0.72, 0.03], r: [0, -0.95, 0], w: pal.krem });
    k.tambah(new THREE.SphereGeometry(0.04, 12, 10), EMAS, { p: [1.96, 1.02, -2.5], tebal: 2.4, jenis: 'logam' });
    papan(k, { p: [2.3, 0.015, -3.15], u: [2.0, 0.03, 2.5], w: pal.ubin[0] });
    papan(k, { p: [1.62, 1.5, -4.4], u: [0.65, 3.0, 0.12], w: pal.tembok });
    papan(k, { p: [2.98, 1.5, -4.4], u: [0.65, 3.0, 0.12], w: pal.tembok });
    papan(k, { p: [2.3, 0.5, -4.4], u: [0.8, 1.0, 0.12], w: pal.tembok });
    papan(k, { p: [2.3, 2.6, -4.4], u: [0.8, 0.8, 0.12], w: pal.tembok });
    papan(k, { p: [3.28, 1.5, -3.15], u: [0.12, 3.0, 2.5], w: pal.tembok });
    papan(k, { p: [2.3, 1.6, -4.38], u: [0.05, 1.2, 0.05], w: pal.toska });
    papan(k, { p: [2.05, 0.78, -3.55], u: [0.95, 0.06, 0.55], w: pal.mustar });
    for (const dx of [-0.4, 0.4]) papan(k, { p: [2.05 + dx, 0.38, -3.55], u: [0.06, 0.76, 0.06], w: pal.toska });
    papan(k, { p: [1.85, 0.98, -3.6], u: [0.3, 0.34, 0.3], r: [0, 0.2, 0], w: pal.koral });
    bohlam(k, { p: [2.3, 2.05, -3.3], r: 0.07, tali: 0.55, w: pal.koral, nyala: pal.lampu });
    // jendela bordes: kusen palang, tirai separuh, daun jendela terbuka ke luar, pot di ambang dalam
    papan(k, { p: [-1.1, 1.65, -1.9], u: [0.05, 1.6, 0.05], w: pal.toska });
    papan(k, { p: [-1.1, 1.65, -1.9], u: [0.7, 0.05, 0.05], w: pal.toska });
    papan(k, { p: [-0.84, 1.72, -1.78], u: [0.2, 1.42, 0.03], r: [0.04, 0, 0.05], w: pal.koral });
    papan(k, { p: [-1.72, 1.65, -2.12], u: [0.62, 1.5, 0.04], r: [0, 0.85, 0], w: pal.toska });
    papan(k, { p: [-1.28, 0.92, -1.72], u: [0.34, 0.05, 0.2], w: pal.mustar });
    plakatEnam(k, pal, 1.08, 2.4, -1.83);
    papan(k, { p: [2.0, 0.015, -1.45], u: [0.9, 0.03, 0.45], w: pal.toska });
    // tangga turun di kiri belakang + pagar
    tangga(k, { p: [-2.75, -1.36, 0.95], arah: Math.PI / 2, anak: 8, naik: 0.17, maju: 0.27, lebar: 1.0, w: pal.ubin[0] });
    pagar(k, { dari: [-2.8, 1.5], ke: [-0.75, 1.5], y: 0.1, tinggi: 0.82, w: pal.toska, w2: pal.mustar });
    pagar(k, { dari: [1.2, 1.65], ke: [2.85, 1.65], y: 0, tinggi: 0.82, w: pal.toska, w2: pal.mustar });
    // lampu bordes rendah kiri: sumber proyeksi
    k.tambah(new THREE.CylinderGeometry(0.035, 0.05, 0.66, 10), pal.toska, { p: [-0.85, 0.33, 1.25], tebal: 2.6, jenis: 'logam' });
    bohlam(k, { p: [-0.85, 0.72, 1.25], r: 0.085, tali: 0, w: pal.toska, nyala: pal.lampu });
    bohlam(k, { p: [1.0, 2.62, -1.5], r: 0.06, tali: 0.4, w: pal.koral, nyala: pal.lampu });
    // gudang bordes berpenghuni: kotak, sepeda anak, pot, jemuran, sepatu
    papan(k, { p: [2.45, 0.28, 0.55], u: [0.62, 0.56, 0.5], r: [0, 0.2, 0], w: pal.mustar });
    papan(k, { p: [2.4, 0.78, 0.5], u: [0.5, 0.44, 0.42], r: [0, -0.15, 0], w: pal.koral });
    papan(k, { p: [-2.45, 0.22, -1.35], u: [0.55, 0.44, 0.45], r: [0, 0.3, 0], w: pal.toska });
    for (const [x, z, s] of [
      [-1.15, -1.45, 0.36],
      [0.95, -1.5, 0.28],
      [2.65, -1.35, 0.34],
    ]) {
      k.tambah(new THREE.CylinderGeometry(s * 0.42, s * 0.32, s * 0.7, 12), pal.koral, { p: [x, s * 0.35, z], tebal: 2.6 });
      semak(k, { p: [x, s * 0.75, z], s, daun: pal.daun, benih: Math.round(x * 17) + 60 });
    }
    for (let i = 0; i < 3; i++)
      papan(k, { p: [2.35 + i * 0.52, 1.28, 1.67], u: [0.38, 0.5, 0.03], r: [0.05, 0, (i - 1) * 0.05], w: [pal.krem, pal.koral, pal.toska][i] });
    papan(k, { p: [1.45, 0.05, -1.55], u: [0.11, 0.09, 0.27], r: [0, 0.35, 0], w: pal.koral });
    papan(k, { p: [1.62, 0.05, -1.5], u: [0.11, 0.09, 0.27], r: [0, -0.1, 0], w: pal.mustar });
    // coretan kapur anak di dinding: matahari dan rumah (di bidang padat, bukan di lubang jendela)
    k.tambah(new THREE.TorusGeometry(0.14, 0.018, 6, 20), pal.krem, { p: [-1.85, 2.5, -1.86], s: [1, 1, 0.3], tebal: 0 });
    papan(k, { p: [-0.42, 2.32, -1.86], u: [0.34, 0.3, 0.02], w: pal.krem });
    papan(k, { p: [-0.42, 2.54, -1.86], u: [0.42, 0.08, 0.02], r: [0, 0, 0.0], w: pal.koral });
    // sekitar tokoh: karpet bordes tempat Arsy melangkah meraih, sapu bersandar di samping jendela
    papan(k, { p: [0.05, 0.015, -1.05], u: [1.7, 0.03, 1.15], w: pal.koral });
    papan(k, { p: [0.05, 0.032, -1.05], u: [1.45, 0.012, 0.9], w: pal.mustar });
    k.tambah(new THREE.CylinderGeometry(0.022, 0.026, 1.25, 8), pal.mustar, { p: [-0.62, 0.68, -1.7], r: [0.18, 0, 0.22], tebal: 2.2 });
    papan(k, { p: [-0.5, 0.12, -1.62], u: [0.2, 0.26, 0.07], r: [0.1, 0, 0.22], w: pal.toska });
    // lapisan depan: tanaman gantung dan tumpukan peti dekat kamera
    k.tambah(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 12), pal.mustar, { p: [-0.6, 2.65, 1.95], tebal: 2.6 });
    semak(k, { p: [-0.6, 2.85, 1.95], s: 0.3, daun: pal.daun, benih: 77 });
    k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), pal.toska, { p: [-0.6, 3.2, 1.95], tebal: 1.4 });
    papan(k, { p: [-1.4, 0.26, 1.95], u: [0.58, 0.52, 0.5], r: [0, 0.25, 0], w: pal.koral });
    papan(k, { p: [-1.35, 0.74, 1.9], u: [0.46, 0.42, 0.42], r: [0, -0.1, 0], w: pal.toska });
    k.tambah(new THREE.CylinderGeometry(0.26, 0.2, 0.32, 14, 1, true), pal.mustar, { p: [1.55, 0.16, -0.85], tebal: 2.6 });
    k.tambah(new THREE.SphereGeometry(0.19, 12, 9), pal.krem, { p: [1.5, 0.34, -0.85], s: [1, 0.55, 1], tebal: 2.2 });
    // jemuran melintang di bawah skylight dan rak kotak di dinding kanan
    for (let i = 0; i < 4; i++)
      papan(k, { p: [-0.75 + i * 0.5, 2.78, 0.55], u: [0.38, 0.48, 0.03], r: [0.08, 0, (i - 1.5) * 0.04], w: [pal.koral, pal.krem, pal.toska, pal.mustar][i] });
    papan(k, { p: [1.45, 1.9, -1.55], u: [0.85, 0.05, 0.32], w: pal.mustar });
    papan(k, { p: [1.25, 2.12, -1.55], u: [0.34, 0.4, 0.28], r: [0, 0.15, 0], w: pal.koral });
    papan(k, { p: [1.65, 2.08, -1.55], u: [0.3, 0.32, 0.26], r: [0, -0.1, 0], w: pal.toska });
    // lapisan dekat kamera di kedua sisi serong: tanaman gantung dari balok dan peti di tepi bordes,
    // membingkai gambar tanpa menutupi muka Arsy; dari kamera seberang keduanya jadi latar belakang
    for (const [x, z, benih] of [
      [1.95, 0.0, 91],
      [-2.05, 0.38, 97],
    ]) {
      k.tambah(new THREE.CylinderGeometry(0.15, 0.11, 0.2, 12), pal.koral, { p: [x, 2.52, z], tebal: 2.6 });
      semak(k, { p: [x, 2.72, z], s: 0.3, daun: pal.daun, benih });
      k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 1.15, 6), pal.toska, { p: [x, 3.18, z], tebal: 1.4 });
    }
    papan(k, { p: [-1.95, 0.28, 0.08], u: [0.56, 0.56, 0.48], r: [0, -0.2, 0], w: pal.mustar });
    papan(k, { p: [-1.9, 0.76, 0.12], u: [0.44, 0.4, 0.4], r: [0, 0.15, 0], w: pal.toska });
    papan(k, { p: [2.58, 0.3, -0.72], u: [0.52, 0.6, 0.46], r: [0, 0.18, 0], w: pal.toska });
    papan(k, { p: [2.62, 0.8, -0.68], u: [0.42, 0.4, 0.38], r: [0, -0.12, 0], w: pal.koral });
    // belakang dan jauh di luar jendela/skylight/pintu: atap tetangga berjemuran dan bercerobong di
    // tengah jarak, lalu skyline dan menara air memudar ke langit senja; warnanya diturunkan dari palet
    // supaya latar tidak lebih ramai/terang daripada tokoh dan kunci bayangan
    const ATAP_TETANGGA = { a: '#8a6a9c', b: '#4a447e' };
    const SKYLINE = { a: '#7a5a8c', b: '#38366e' };
    papan(k, { p: [-1, 4.5, -16], u: [30, 14, 0.1], w: { a: '#f9b48c', b: '#5b57b5' } });
    for (const [x, z, wdt, hgt] of [
      [-6.5, -12, 3.2, 6.5],
      [-3.4, -13, 2.6, 8.2],
      [-0.6, -11.5, 3.4, 5.6],
      [2.6, -12.5, 2.8, 7.4],
      [5.6, -11, 3.0, 5.2],
    ]) {
      papan(k, { p: [x, hgt / 2 - 0.5, z], u: [wdt, hgt, 1.2], w: SKYLINE });
      for (let i = 0; i < 4; i++)
        papan(k, { p: [x - wdt / 2 + 0.45 + i * (wdt / 4), 1.2 + (i % 3) * 1.35, z + 0.63], u: [0.24, 0.34, 0.04], w: pal.lampu });
    }
    k.tambah(new THREE.CylinderGeometry(0.55, 0.42, 1.1, 14), SKYLINE, { p: [-4.6, 6.4, -10.5], tebal: 2.2 });
    k.tambah(new THREE.ConeGeometry(0.68, 0.55, 14), ATAP_TETANGGA, { p: [-4.6, 7.2, -10.5], tebal: 2.2 });
    for (const dx of [-0.38, 0.38])
      papan(k, { p: [-4.6 + dx, 4.6, -10.5], u: [0.09, 2.6, 0.09], w: SKYLINE });
    for (const [x, z, wdt, yAtap, miring] of [
      [-2.9, -5.4, 3.4, 2.15, 0.32],
      [0.1, -6.4, 3.0, 2.75, -0.28],
      [-1.6, -8.2, 3.8, 3.35, 0.24],
    ]) {
      papan(k, { p: [x, yAtap / 2 - 0.4, z], u: [wdt, yAtap, 1.6], w: pal.tembok });
      papan(k, { p: [x, yAtap + 0.12, z], u: [wdt + 0.5, 0.12, 2.1], r: [miring, 0, 0], w: ATAP_TETANGGA });
      papan(k, { p: [x + wdt * 0.28, yAtap + 0.55, z - 0.3], u: [0.34, 0.85, 0.34], w: pal.koral });
      papan(k, { p: [x - wdt * 0.25, yAtap - 0.75, z + 0.83], u: [0.42, 0.58, 0.04], w: pal.lampu });
    }
    for (let i = 0; i < 3; i++)
      papan(k, { p: [-3.5 + i * 0.62, 2.62, -4.55], u: [0.44, 0.52, 0.03], r: [0.06, 0, (i - 1) * 0.05], w: [pal.krem, pal.koral, pal.toska][i] });
  });
  const bayangan = bayanganPojok(S, mode === 'maaf' || mode === 'coret' ? 0.55 : 0.8);
  const tas = tasArsy(S, pal);
  const kunci = kunciDiTali(S);
  const kertas = kertasCoret(S, pal);
  const noda = S.benda(
    (k) => {
      for (const s of [-1, 1])
        k.tambah(new THREE.SphereGeometry(0.055, 10, 8), SILUET, { p: [s * 0.09, 0, 0], s: [1, 1, 0.35], tebal: 0 });
    },
    { jari: 0.1, penting: false },
  );
  const penghuni6 = S.aktor('penghuni6', {
    tempat: V(1.18, 0, -1.25),
    hadap: -0.35,
    emosi: [[0, 'curiga'], [2.2, 'senang']],
    kunci: [[0.5, 0.7, { yaw: -0.4, gy: 0.15 }]],
  });
  if (mode === 'raih') {
    // s090: lengan emosi 'senang' penghuni6 terangkat ke samping dan menutup muka Arsy dari kamera
    // serong timur (0,92 dtk mulai 2,83 dtk). Di lakon ini saja kedua lengannya diturunkan rapat ke
    // sisi badan, sedikit ke belakang, jadi tidak ada lengan yang menyeberang ke muka Arsy; tempat,
    // hadap, dan emosinya tidak berubah, lakon lain tidak tersentuh.
    penghuni6.tangan = [
      (t) => penghuni6.bebas(t, -1, { lengan: [-0.12, 0.35, 0.12], tangan: 'santai' }),
      (t) => penghuni6.bebas(t, 1, { lengan: [-0.12, 0.35, 0.12], tangan: 'santai' }),
    ];
  }
  const kucingAtas = kucing(S.T, { a: '#3a3a5e', b: '#4a4a8c' }, { a: '#fbeed2', b: '#e6dcf0' });
  S.tambah(kucingAtas);
  const merpati = burung(S.T, { a: '#5a4a72', b: '#8a90d8' }, 5, 11);
  S.tambah(merpati);

  const pose = {
    sudut: null,
    raih: null,
    ungkap: { tempat: V(-0.55, 0, 0.15), hadap: 0.55, emosi: [[0, 'kaget'], [1.6, 'curiga'], [3.2, 'lega']] },
    // s110: Arsy mundur ke timur bayangan yang mengecil dan menatap kuncinya; kamera serong barat
    // melihat wajah malunya profil tiga perempat selagi ia benar-benar menghadap bayangan itu
    maaf: { tempat: V(0.55, 0, -1.05), hadap: -2.28, emosi: [[0, 'malu'], [2, 'senang']] },
    coret: { tempat: V(-0.3, 0, 0.1), hadap: 0.35, emosi: [[0, 'bangga'], [2.2, 'senang']] },
  }[mode];
  // Tatapan terdaftar ke titik kunci bayangan: mata dan kepala mengikuti titik itu, bukan arah badan saja.
  // Di raih tatapannya berpindah halus dari kunci rata ke telapak bernoda sesudah tangan lepas dinding.
  const fokus =
    mode === 'raih'
      ? (t) =>
          t < 2.45
            ? KUNCI_BAYANGAN_RAIH
            : V(
                lerp(KUNCI_BAYANGAN_RAIH.x, 0.42, halus(t, 2.45, 2.9)),
                lerp(KUNCI_BAYANGAN_RAIH.y, 0.92, halus(t, 2.45, 2.9)),
                lerp(KUNCI_BAYANGAN_RAIH.z, -1.62, halus(t, 2.45, 2.9)),
              )
      : mode === 'maaf'
        ? () => KUNCI_BAYANGAN_MAAF
        : null;
  const O = S.aktor('arsy', {
    ...(mode === 'sudut'
      ? { jalan: jejakan(JALUR_SUDUT, { jarak: 0.066, angkat: 0.1 }), emosi: [[0, 'geram'], [2.2, 'bangga']] }
      : mode === 'raih'
        ? { aksi: AKSI_RAIH, emosi: [[0, 'geram'], [1.75, 'bangga'], [2.6, 'kaget']] }
        : pose),
    ...(fokus ? { fokus } : {}),
    kunci:
      mode === 'raih'
        ? [[0.3, 0.5, { gy: 0.6, pitch: -0.32 }], [2.8, 0.6, { gy: -0.55, pitch: 0.38, yaw: -0.55 }]]
        : mode === 'ungkap'
          ? [[0.3, 0.5, { gy: -0.6, pitch: 0.42, yaw: 0.25 }], [2.6, 0.7, { gy: 0.55, pitch: -0.25, yaw: 0.45 }]]
          : mode === 'maaf'
            ? [[0.3, 0.6, { gy: 0.3, pitch: -0.1, yaw: 0.35 }]]
            : [[0.3, 0.5, { gy: -0.35, pitch: 0.2 }], [2.4, 0.6, { gy: 0.2, pitch: -0.08 }]],
  });
  if (mode === 'raih') {
    // tangan terangkat selagi ancang-ancang, dua tangan menempel batang kunci bayangan tepat saat
    // langkah tangkap mendarat di dinding, lalu turun menatap telapak bernoda tinta
    const raihTangan = (s) => (t) => {
      const angkat = O.bebas(t, s, { lengan: [1.45, 0.55, 0.55], tangan: 'terbuka' });
      const keDinding = S.pegang(O, t, s, {
        p: s < 0 ? V(0.34, 1.32, -1.73) : V(0.47, 1.17, -1.73),
        r: 0.06,
        dari: [0, 0.2, -1],
        arah: [0, 1, -0.2],
        lekuk: 0.25,
      });
      const lihatTelapak = S.pegang(O, t, s, {
        p: O.gantung(t, [s * 0.2, -0.22, 0.42]),
        r: 0.04,
        dari: [-s * 0.3, -0.8, 0.2],
        arah: [0, 0.25, 1],
        lekuk: 0.2,
      });
      return S.campurTangan(
        S.campurTangan(angkat, keDinding, halus(t, 1.2, 1.68)),
        lihatTelapak,
        halus(t, 2.5, 3.05),
      );
    };
    O.tangan = [raihTangan(-1), raihTangan(1)];
  } else if (mode === 'ungkap') {
    O.tangan = [
      (t) => O.bebas(t, -1, { lengan: [0.35, 0.5, 0.3], tangan: 'terbuka' }),
      (t) =>
        S.pegang(O, t, 1, {
          p: O.gantung(t, [0.2, -0.34, 0.36]),
          r: 0.03,
          dari: [-0.5, -0.5, 0.3],
          arah: [0, 0.1, 1],
          lekuk: 0.45,
        }),
    ];
  } else if (mode === 'maaf') {
    O.tangan = [
      (t) => O.bebas(t, -1, { lengan: [0.3, 0.4, 0.35], tangan: 'terbuka' }),
      (t) => O.bebas(t, 1, { lengan: [1.15, 0.25, 0.3], tangan: 'terbuka' }),
    ];
  } else if (mode === 'coret') {
    O.tangan = [
      (t) =>
        S.pegang(O, t, -1, {
          p: O.gantung(t, [-0.32, -0.18, 0.4]),
          r: 0.03,
          dari: [0.6, -0.3, 0.4],
          arah: [0, 0.4, 1],
          lekuk: 0.35,
        }),
      (t) => O.bebas(t, 1, { lengan: [2.35, 0.35, 0.35], tangan: 'kepal' }),
    ];
  }

  return (t) => {
    S.info.angin = V(0.1, 0, 0.03);
    S.T.lampuTetap([
      { p: V(-0.85, 0.76, 1.25), warna: '#ffd98a', kuat: 1.6 },
      { p: V(0.35, 3.5, -0.7), warna: '#ffb98a', kuat: 1.2 },
      { p: V(1.0, 2.62, -1.45), warna: '#ffb060', kuat: 0.8 },
      { p: V(2.3, 2.05, -3.3), warna: '#ffb060', kuat: 0.7 },
      // s090: muka Arsy menghadap timur ke kunci bayangan, jadi lampu bordes barat dan skylight di atas
      // kepala nyaris tidak mengenainya (muka 0,114-0,132). Tumpahan hangat bohlam gantung timur dan
      // berkas skylight ditaruh di antara bohlam itu dan Arsy, searah hadap mukanya, secukupnya saja
      // supaya muka terangkat melewati 0,13 tanpa mencuci suasana senja. Hanya lakon raih.
      ...(mode === 'raih' ? [{ p: V(0.88, 2.05, -1.18), warna: '#ffc38a', kuat: 0.75 }] : []),
      // s110: cahaya senja jendela barat digeser ke sudut timur-atas jendela dan diperkuat sedikit,
      // searah muka Arsy yang menatap bayangan di barat laut (muka 0,123-0,128), tetap hangat senja.
      ...(mode === 'maaf' ? [{ p: V(-0.95, 1.9, -1.5), warna: '#ffd9a8', kuat: 1.8 }] : []),
    ]);
    if (mode === 'maaf' || mode === 'coret') {
      bayangan.position.set(-0.85, 0.3, -1.8);
      bayangan.rotation.z = 0.06 * Math.sin(t * 1.8) - 0.04;
    } else if (mode === 'ungkap') {
      bayangan.position.set(-0.58, 0.28, -1.8);
      bayangan.rotation.z = 0.02 * Math.sin(t * 2);
    } else {
      bayangan.position.set(-0.58 + 0.03 * Math.sin(t * 2.2), 0.28, -1.8);
      bayangan.rotation.z = 0.025 * Math.sin(t * 2.4);
    }
    tas.position.copy(O.gantung(t, [0, 0, 0]));
    tas.rotation.y = O.P(t).hadap;
    const goyang = mode === 'ungkap' ? 0.42 * Math.sin(t * 6.5) : 0.22 * Math.sin(t * 4.5);
    kunci.scale.setScalar(1.6);
    kunci.position.copy(O.gantung(t, [0.15, -0.24, 0.35]));
    kunci.rotation.set(0.15, O.P(t).hadap, goyang);
    if (mode === 'coret') {
      kertas.position.copy(O.gantung(t, [-0.34, -0.14, 0.44]));
      kertas.rotation.set(-0.1, O.P(t).hadap + 0.08, -0.04);
    } else {
      kertas.visible = false;
    }
    if (mode === 'raih' && t > 2.4) {
      noda.visible = true;
      noda.position.copy(O.gantung(t, [0, -0.2, 0.47]));
      noda.rotation.y = O.P(t).hadap;
    } else {
      noda.visible = false;
    }
    kucingAtas.set({
      p: V(-2.35, 0.46, -1.3),
      hadap: 0.9 + 0.3 * Math.sin(t * 0.7),
      duduk: 1,
      kepala: [0.1 * Math.sin(t * 1.5), 0.3 * Math.sin(t * 1.0)],
      t,
    });
    merpati.set(t * 0.55, V(-1.8, 3.95, -0.6), 1);
    S.T.sorot(V(0.2, 1.4, -0.6));
  };
}

const lakonAtas = (mode, lama, benda, aset, titik, kamera, langkah) => ({
  lama,
  set: 'bordes-skylight',
  pelaku: 'arsy',
  benda,
  aset,
  titik,
  ...(langkah ? { langkah } : {}),
  posisi: { 'bayangan-kunci': [0.15, 1.65, -1.8], 'kunci-asli': [-0.35, 0.75, 0.45] },
  malam: 0.58,
  dalam: true,
  bangun: (S) => bangunSkylight(S, mode),
  kamera,
});

export default adegan({
  id: 'bordes-skylight',
  untuk: 'her-shadow-stole-the-key',
  keterangan: 'Bordes lantai enam bawah skylight: bayangan terpojok, kunci rata diraih, kunci asli terungkap di tali ransel.',
  tokoh: {
    arsy: { dari: 'anak', sebutan: 'Arsy' },
    penghuni6: {
      dari: 'ibu',
      sebutan: 'penghuni lantai enam',
      gender: 'perempuan',
      umur: 'dewasa',
      skala: 0.95,
      sosok: { dari: 'ibu', rambut: 'bob', selendang: true, kepala: { hx: 0.15, hy: 0.19 }, badan: { hx: 0.215 } },
      siang: { rambut: '#5a2c3a', jaket: '#2a8c8a', rok: '#e8694a', celana: '#e8694a' },
      malam: { rambut: '#4a2c66', jaket: '#3a7fb0', rok: '#d9506a', celana: '#d9506a' },
    },
  },
  lakon: {
    sudut: lakonAtas(
      'sudut',
      4.5,
      'bayangan-kunci',
      ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'skylight', 'plakat-lantai', 'penghuni6'],
      { pojok: 1.4 },
      {
        depan: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-0.9, -0.2, halus(t, 0, 3)), 1.95, 5.0), lihat: V(lerp(-0.5, 0.3, halus(t, 0, 3)), 1.65, -0.7), fov: 39 }) },
        luas: { ukuran: 'luas', di: () => ({ pos: V(0, 2.3, 5.8), lihat: V(0.1, 1.8, -0.8), fov: 39 }) },
      },
      JALUR_SUDUT.slice(2),
    ),
    raih: lakonAtas('raih', 3.625, 'bayangan-kunci', ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'skylight', 'penghuni6'], { pegang: 1.7, rata: 2.7 }, {
      // serong timur yang lebih profil: wajah Arsy dan kedua tangannya di kunci rata terbaca bersama,
      // peti/tanaman timur jadi lapisan dekat, jendela dan atap tetangga jadi belakang/jauh
      serong: { ukuran: 'sedang', di: (t) => ({ pos: V(2.85, 1.62, lerp(0.55, 0.35, halus(t, 0, 3.6))), lihat: V(0.2, 1.18, -1.45), fov: 38 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(-2.0, 2.4, 5.2), lihat: V(0.3, 1.7, -0.8), fov: 39 }) },
    }),
    ungkap: lakonAtas('ungkap', 3.875, 'kunci-asli', ['arsy', 'kunci-asli', 'ransel', 'bayangan-kunci', 'lampu-bordes', 'penghuni6'], { bunyi: 0.7, sadar: 2.6 }, {
      dekat: { ukuran: 'dekat', di: (t) => ({ pos: V(0.55, 1.45, lerp(4.1, 3.8, halus(t, 0, 4.5))), lihat: V(-0.25, 1.2, -0.5), fov: 38 }) },
      serong: { ukuran: 'sedang', di: () => ({ pos: V(-1.7, 1.6, 3.6), lihat: V(0.1, 1.35, -0.6), fov: 38 }) },
    }),
    maaf: lakonAtas('maaf', 3.875, 'bayangan-kunci', ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'skylight', 'penghuni6'], { maaf: 0.8 }, {
      // serong barat di atas tangga: Arsy menatap bayangan kecil di barat, penghuni dan pintu terbuka
      // ke ruang dalam jadi latar timur; tangga/peti barat jadi lapisan dekat kamera
      depan: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-2.85, -2.7, halus(t, 0, 3.9)), 1.58, lerp(1.15, 0.9, halus(t, 0, 3.9))), lihat: V(0.1, 1.2, -1.3), fov: 38 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(2.1, 2.3, 5.2), lihat: V(0.1, 1.6, -0.8), fov: 39 }) },
    }),
    coret: lakonAtas('coret', 2.625, 'kertas-misi', ['arsy', 'kertas-misi', 'bayangan-kunci', 'kunci-asli', 'ransel', 'penghuni6'], { coret: 0.6, angkat: 2.0 }, {
      dekat: { ukuran: 'sedang', di: (t) => ({ pos: V(0.6, 1.35, lerp(2.9, 2.65, halus(t, 0, 4))), lihat: V(-0.35, 1.0, 0.05), fov: 37 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(-1.9, 2.1, 5.0), lihat: V(0.1, 1.5, -0.7), fov: 39 }) },
    }),
  },
});
