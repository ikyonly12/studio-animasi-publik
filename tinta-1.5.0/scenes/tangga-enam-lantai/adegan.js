// tangga-enam-lantai: dibuat khusus untuk episode "her-shadow-stole-the-key".
// Denah: bordes sempit, dinding belakang z=-1.8 berisi pintu flat + plakat nomor + lampu bordes,
// tangga naik menyilang ke kanan atas, pagar di sisi kamera. Tiap lantai lampu bordesnya sendiri
// memproyeksikan kunci di tali ransel Arsy menjadi bayangan raksasa satu bordes di atasnya.
import * as THREE from 'three';
import { adegan } from '../../engine/panggung/daftar.js';
import { V, lerp } from '../../engine/core/util.js';
import { halus } from '../../engine/motion/membal.js';
import { jejakan, berdiri, susunLangkah } from '../../engine/motion/jalan.js';
import { lintasan } from '../../engine/motion/lintasan.js';
import { lantai, dinding, papan, tangga, pagar, bohlam, semak, rak } from '../../engine/world/perangkat.js';
import { kucing } from '../../engine/world/kehidupan.js';
import { asap } from '../../engine/fx/tinta-fx.js';

const BAYANG = { a: '#5a4680', b: '#483e7c' };
const BAYANG_MUDA = { a: '#634a8a', b: '#4c3c96' };
const KUNINGAN = { a: '#ffc93f', b: '#ffd76a' };

// Siluet bayangan di dinding bordes: versi tangga, lebih ramping karena terproyeksi miring.
function siluetDinding(S, skala = 1) {
  const g = S.benda(
    (k) => {
      const rata = (pts, w = BAYANG) => {
        const sh = new THREE.Shape();
        pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
        k.tambah(new THREE.ShapeGeometry(sh), w, { tebal: 0 });
      };
      const lingkaran = (x, y, r, w = BAYANG) => {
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
      k.tambah(new THREE.TorusGeometry(0.3, 0.07, 8, 28), BAYANG, { p: [0.86, 1.78, 0.01], s: [1, 1, 0.12], tebal: 0 });
      rata([[0.98, 1.62], [1.42, 1.02], [1.3, 0.92], [0.86, 1.5]]);
      rata([[1.28, 1.08], [1.52, 1.12], [1.48, 0.98], [1.24, 0.94]]);
      rata([[1.16, 0.94], [1.38, 0.96], [1.34, 0.84], [1.12, 0.82]]);
    },
    { jari: 0.9, penting: false },
  );
  g.scale.setScalar(skala);
  return g;
}

// Angka lantai dari batang tinta di plakat (mesin tidak menggambar teks).
const SEGMEN = {
  1: [0, 1, 1, 0, 0, 0, 0],
  2: [1, 1, 0, 1, 1, 0, 1],
  3: [1, 1, 1, 1, 0, 0, 1],
  4: [0, 1, 1, 0, 0, 1, 1],
  5: [1, 0, 1, 1, 0, 1, 1],
  6: [1, 0, 1, 1, 1, 1, 1],
};
function plakatNomor(k, pal, angka, x, y, z) {
  papan(k, { p: [x, y, z], u: [0.52, 0.64, 0.04], w: pal.koral });
  papan(k, { p: [x, y, z + 0.015], u: [0.44, 0.56, 0.02], w: pal.krem });
  const letak = [
    [0, 0.16, 0.2, 0.045],
    [0.11, 0.08, 0.045, 0.17],
    [0.11, -0.08, 0.045, 0.17],
    [0, -0.16, 0.2, 0.045],
    [-0.11, -0.08, 0.045, 0.17],
    [-0.11, 0.08, 0.045, 0.17],
    [0, 0, 0.2, 0.045],
  ];
  SEGMEN[angka].forEach((nyala, i) => {
    if (!nyala) return;
    const [dx, dy, w, h] = letak[i];
    k.tambah(new THREE.BoxGeometry(w * 1.25, h * 1.25, 0.02), BAYANG, { p: [x + dx * 1.25, y + dy * 1.25, z + 0.035], tebal: 0 });
  });
}

function kunciKecil(S) {
  return S.benda(
    (k) => {
      k.tambah(new THREE.TorusGeometry(0.032, 0.008, 8, 20), KUNINGAN, { tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.016, 0.085, 0.008), KUNINGAN, { p: [0.004, -0.07, 0], r: [0, 0, 0.08], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.BoxGeometry(0.032, 0.013, 0.008), KUNINGAN, { p: [0.018, -0.1, 0], tebal: 2, jenis: 'logam' });
      k.tambah(new THREE.SphereGeometry(0.012, 8, 6), { a: '#fffbe8', b: '#fff3c4' }, { p: [-0.026, 0.026, 0.012], tebal: 0, jenis: 'nyala' });
    },
    { jari: 0.07 },
  );
}

function ranselArsy(S, pal) {
  return S.benda(
    (k) => {
      papan(k, { p: [0.3, -0.18, -0.16], u: [0.34, 0.44, 0.2], w: pal.koral });
      papan(k, { p: [0.3, -0.02, -0.16], u: [0.36, 0.14, 0.22], w: pal.mustar });
      papan(k, { p: [0.02, -0.16, 0.24], u: [0.07, 0.62, 0.03], r: [0, 0, 0.62], w: pal.mustar });
    },
    { jari: 0.3, penting: false },
  );
}

const naikTangga = (x0, y0, z, n, dt, hadap = 1.12) =>
  Array.from({ length: n }, (_, i) => ({ dt, angkat: 0.12, ayun: 0.3, c: V(x0 + i * 0.27, y0 + (i + 1) * 0.17, z), a: hadap }));

const JALUR = {
  kejar1: [...berdiri(V(-1.55, 0, 0.8), 1.12), ...susunLangkah(0.15, [{ dt: 0.21, titik: naikTangga(-1.28, 0, 0.62, 8, 0.21) }])],
  ortiz: [
    ...berdiri(V(-1.6, 0, 0.75), 0.6),
    ...susunLangkah(0.3, [
      {
        dt: 0.24,
        titik: [
          { c: V(-1.25, 0, 0.68), a: 0.6 },
          { c: V(-0.92, 0, 0.6), a: 0.55 },
          { c: V(-0.58, 0, 0.52), a: 0.5 },
          { c: V(-0.24, 0, 0.48), a: 0.5 },
          { c: V(0.12, 0, 0.5), a: 0.55 },
          { c: V(0.48, 0, 0.52), a: 0.65 },
          { c: V(0.72, 0.17, 0.5), a: 0.45 },
          { c: V(0.92, 0.34, 0.48), a: 0.45 },
          { c: V(1.12, 0.51, 0.46), a: 0.45 },
        ],
      },
    ]),
  ],
  naik23: [...berdiri(V(-1.5, 0, 0.72), 1.12), ...susunLangkah(0.1, [{ dt: 0.2, titik: naikTangga(-1.22, 0, 0.55, 9, 0.2) }])],
  kantong: [
    ...berdiri(V(-0.85, 0, 0.55), 0.75),
    ...susunLangkah(0.4, [{ dt: 0.26, titik: [{ c: V(-0.55, 0, 0.5), a: 0.7 }, { c: V(-0.28, 0, 0.46), a: 0.65 }] }]),
  ],
  lantai5: [
    ...berdiri(V(-1.35, 0.34, 0.55), 1.0),
    ...susunLangkah(0.2, [
      { dt: 0.34, titik: [{ c: V(-1.05, 0.34, 0.52), a: 0.85 }, { c: V(-0.78, 0.34, 0.5), a: 0.55 }, { c: V(-0.78, 0.34, 0.5), a: 0.4 }] },
    ]),
  ],
  turun: [
    ...berdiri(V(1.35, 1.36, 0.45), -1.05),
    ...susunLangkah(0.1, [
      {
        dt: 0.17,
        titik: Array.from({ length: 9 }, (_, i) => ({
          c: V(1.08 - i * 0.27, 1.19 - i * 0.17, 0.5 + i * 0.03),
          a: -1.05,
        })),
      },
    ]),
  ],
};

const LANTAI_MODE = { kejar1: 1, ortiz: 1, naik23: 2, kantong: 4, lantai5: 5, turun: 2 };

// Lintasan terukur Arsy untuk shot rute (s030 kejar1, s040 ortiz, s070 lantai5, s130 turun).
// Titik awal, jalur, dan titik akhir mengikuti JALUR lama; yang berubah hanya
// geraknya kini tercatat sebagai aksi (sprint/hindar/rem), bukan jejak jalan biasa.
const titikAksi = (daftar, dt) => daftar.map(([x, y, z, a]) => ({ c: V(x, y, z), a, dt }));
const aksiArsy = (mode) =>
  ({
    // s030: sprint naik tangga dua anak tangga sekali (pijakan di anak tangga 2, 4, 6, 8), lalu rem di bordes atas
    kejar1: () =>
      lintasan(
        [-1.55, 0, 0.8],
        [
          { move: 'diam', lama: 0.45 },
          {
            move: 'sprint',
            titik: titikAksi(
              [
                [-1.01, 0.34, 0.62, 1.12],
                [-0.47, 0.68, 0.62, 1.12],
                [0.07, 1.02, 0.62, 1.12],
                [0.61, 1.36, 0.62, 1.12],
              ],
              0.27,
            ),
          },
          { move: 'rem', lama: 0.4, jarak: 0.18 },
          { move: 'diam', lama: 2.2 },
        ],
        { hadap: 1.12 },
      ),
    // s040: menyelip menyamping sisi kamera melewati Mr. Ortiz dan panci supnya, sprint naik tiga anak tangga, lalu rem
    ortiz: () =>
      lintasan(
        [-1.6, 0, 0.75],
        [
          { move: 'diam', lama: 0.85 },
          {
            move: 'hindar',
            gaya: 'samping',
            sisi: -1,
            titik: titikAksi(
              [
                [-1.25, 0, 0.68, 0.6],
                [-0.92, 0, 0.6, 0.55],
                [-0.58, 0, 0.52, 0.5],
                [-0.24, 0, 0.48, 0.5],
                [0.12, 0, 0.5, 0.55],
                [0.48, 0, 0.52, 0.65],
              ],
              0.16,
            ),
          },
          {
            move: 'sprint',
            titik: titikAksi(
              [
                [0.72, 0.17, 0.5, 0.45],
                [0.92, 0.34, 0.48, 0.45],
                [1.12, 0.51, 0.46, 0.45],
              ],
              0.17,
            ),
          },
          { move: 'rem', lama: 0.42, jarak: 0.16 },
          { move: 'diam', lama: 0.9 },
        ],
        { hadap: 0.6 },
      ),
    // s070: langkah lelah pelan di bordes lima, lalu rem panjang sampai berhenti mengaku
    lantai5: () =>
      lintasan(
        [-1.35, 0.34, 0.55],
        [
          { move: 'diam', lama: 0.25 },
          {
            move: 'jalan',
            dt: 0.45,
            titik: titikAksi(
              [
                [-1.05, 0.34, 0.52, 0.85],
                [-0.78, 0.34, 0.5, 0.55],
              ],
              0.45,
            ),
          },
          { move: 'rem', lama: 0.7, jarak: 0.12, emosi1: 'lelah', emosi: 'lelah' },
          { move: 'diam', lama: 3.3 },
        ],
        { hadap: 1.0 },
      ),
    // s130: sprint turun tangga dua anak tangga sekali mengikuti JALUR.turun
    // (pijakan di anak tangga 2, 4, 6, 8 dari atas), lalu rem di bordes bawah.
    // Kamera turun-ikut berpan 2,6 dtk menahan seluruh sprint di dalam gambar.
    turun: () =>
      lintasan(
        [1.35, 1.36, 0.45],
        [
          { move: 'diam', lama: 0.45 },
          {
            move: 'sprint',
            emosi: 'senang',
            titik: titikAksi(
              [
                [0.81, 1.02, 0.53, -1.05],
                [0.27, 0.68, 0.59, -1.05],
                [-0.27, 0.34, 0.65, -1.05],
                [-0.81, 0, 0.71, -1.05],
              ],
              0.27,
            ),
          },
          { move: 'rem', lama: 0.4, jarak: 0.18, emosi1: 'senang', emosi: 'tertawa' },
          { move: 'diam', lama: 2.2 },
        ],
        { hadap: -1.05 },
      ),
  })[mode]?.();

function bangunTangga(S, mode) {
  const { pal } = S;
  const lantaiKe = LANTAI_MODE[mode];
  S.set((k) => {
    lantai(k, { x0: -2.9, x1: 2.9, z0: -1.85, z1: 2.2, w: pal.ubin[0], w2: pal.ubin[1], garis: 0.5 });
    lantai(k, { x0: 0.55, x1: 2.9, z0: -1.85, z1: 0.15, y: 1.53, w: pal.ubin[1], w2: pal.ubin[0], garis: 0.5 });
    dinding(k, {
      dari: [-2.9, -1.85],
      ke: [2.9, -1.85],
      tinggi: 5.2,
      w: mode === 'kantong' ? pal.krem : pal.tembok,
      bingkai: pal.toska,
      bukaan: [
        { dari: 0.7, sampai: 1.6, bawah: 0, atas: 2.12 },
        { dari: 4.1, sampai: 5.0, bawah: 1.53, atas: 3.65 },
        { dari: 2.45, sampai: 3.25, bawah: 1.15, atas: 2.35 },
      ],
    });
    dinding(k, { dari: [-2.9, -1.85], ke: [-2.9, 2.2], tinggi: 5.2, w: pal.krem });
    dinding(k, { dari: [2.9, -1.85], ke: [2.9, 2.2], tinggi: 5.2, w: pal.krem });
    // pintu flat bawah + atas, keset, sepatu penghuni
    papan(k, { p: [-1.75, 1.06, -1.78], u: [0.88, 2.12, 0.07], w: mode === 'ortiz' ? pal.mustar : pal.toska });
    papan(k, { p: [-1.75, 1.55, -1.73], u: [0.56, 0.72, 0.03], w: pal.krem });
    k.tambah(new THREE.SphereGeometry(0.04, 12, 10), KUNINGAN, { p: [-1.42, 1.02, -1.7], tebal: 2.4, jenis: 'logam' });
    papan(k, { p: [1.65, 2.59, -1.78], u: [0.88, 2.12, 0.07], w: pal.koral });
    papan(k, { p: [1.65, 3.08, -1.73], u: [0.56, 0.72, 0.03], w: pal.krem });
    papan(k, { p: [-1.75, 0.015, -1.35], u: [0.9, 0.03, 0.45], w: pal.koral });
    papan(k, { p: [-1.15, 0.05, -1.5], u: [0.11, 0.09, 0.27], r: [0, 0.4, 0], w: pal.mustar });
    papan(k, { p: [-0.98, 0.05, -1.45], u: [0.11, 0.09, 0.27], r: [0, -0.2, 0], w: pal.toska });
    // jendela bordes dengan cahaya senja + tanaman di ambang
    papan(k, { p: [-0.05, 1.75, -1.9], u: [0.76, 1.16, 0.04], w: pal.lampu });
    papan(k, { p: [-0.05, 1.75, -1.82], u: [0.05, 1.16, 0.03], w: pal.toska });
    papan(k, { p: [-0.05, 1.75, -1.82], u: [0.76, 0.05, 0.03], w: pal.toska });
    // tangga naik ke kanan + pagar sisi kamera dan sisi dinding
    tangga(k, { p: [-1.42, 0, -0.62], arah: Math.PI / 2, anak: 9, naik: 0.17, maju: 0.27, lebar: 0.95, w: pal.ubin[1] });
    pagar(k, { dari: [1.35, 1.12], ke: [2.75, 1.12], y: 0.85, tinggi: 0.8, w: pal.toska, w2: pal.mustar });
    pagar(k, { dari: [0.55, 0.18], ke: [2.7, 0.18], y: 1.53, tinggi: 0.82, w: pal.toska, w2: pal.mustar });
    plakatNomor(k, pal, lantaiKe, -1.05, 2.3, -1.78);
    if (mode === 'naik23') plakatNomor(k, pal, 3, 1.05, 3.6, -1.78);
    if (mode === 'turun') plakatNomor(k, pal, 1, -1.62, 0.95, -1.78);
    // lampu bordes: sumber proyeksi di lantai ini dan lantai atas
    bohlam(k, { p: [-0.95, 2.62, -1.35], r: 0.075, tali: 0.5, w: pal.koral, nyala: pal.lampu });
    bohlam(k, { p: [1.15, 4.05, -1.35], r: 0.07, tali: 0.45, w: pal.toska, nyala: pal.lampu });
    // kehidupan bordes: rak sepatu, pot, jemuran kecil, pipa, poster tinta
    rak(k, { p: [2.35, 0, -1.45], u: [0.85, 1.15, 0.34], tingkat: 3, w: pal.mustar, isi: [pal.koral, pal.toska, pal.krem, pal.mustar], benih: lantaiKe * 7 + 3 });
    for (const [x, y, z, s] of [
      [-2.5, 0, -0.7, 0.32],
      [0.35, 1.14, -1.62, 0.22],
      [2.5, 1.53, -0.65, 0.3],
    ]) {
      k.tambah(new THREE.CylinderGeometry(s * 0.42, s * 0.32, s * 0.7, 12), pal.koral, { p: [x, y + s * 0.35, z], tebal: 2.6 });
      semak(k, { p: [x, y + s * 0.75, z], s, daun: pal.daun, benih: Math.round(x * 13) + lantaiKe });
    }
    k.tambah(new THREE.CylinderGeometry(0.045, 0.045, 5.0, 10), pal.toska, { p: [2.72, 2.5, -1.6], tebal: 2.4, jenis: 'logam' });
    papan(k, { p: [-2.55, 3.25, -1.8], u: [0.55, 0.72, 0.03], r: [0, 0, 0.05], w: pal.krem });
    k.tambah(new THREE.SphereGeometry(0.16, 12, 10), pal.koral, { p: [-2.55, 3.38, -1.76], s: [1, 1, 0.25], tebal: 0 });
    papan(k, { p: [0.75, 3.3, -1.8], u: [0.5, 0.64, 0.03], r: [0, 0, -0.04], w: pal.krem });
    k.tambah(new THREE.TorusGeometry(0.13, 0.035, 8, 20), pal.toska, { p: [0.75, 3.36, -1.76], s: [1, 1, 0.3], tebal: 0 });
    // jemuran handuk di pagar atas
    for (let i = 0; i < 3; i++)
      papan(k, { p: [1.15 + i * 0.55, 2.12, 0.2], u: [0.4, 0.52, 0.03], r: [0.06, 0, (i - 1) * 0.05], w: [pal.koral, pal.krem, pal.toska][i] });
    k.tambah(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 12), pal.koral, { p: [-0.48, 2.15, 2.45], tebal: 2.6 });
    semak(k, { p: [-0.48, 2.38, 2.45], s: 0.34, daun: pal.daun, benih: 53 });
    papan(k, { p: [0.72, 0.22, 2.4], u: [0.62, 0.44, 0.45], r: [0, 0.2, 0], w: pal.mustar });
  });
  const bayangan = siluetDinding(S, mode === 'turun' ? 0.36 : 0.8);
  const tas = ranselArsy(S, pal);
  const kunci = kunciKecil(S);
  const kucingTangga = kucing(S.T, { a: '#e8694a', b: '#b86a9a' }, { a: '#fbeed2', b: '#e6dcf0' });
  S.tambah(kucingTangga);

  const emosiArsy = {
    kejar1: [[0, 'teriak'], [1.8, 'geram']],
    ortiz: [[0, 'geram'], [2.8, 'cemberut'], [4.2, 'geram']],
    naik23: [[0, 'geram'], [2.4, 'lelah']],
    kantong: [[0, 'teriak'], [2.2, 'geram']],
    lantai5: [[0, 'lelah'], [2.6, 'lelah'], [4.4, 'cemberut']],
    turun: [[0, 'senang'], [2.2, 'tertawa']],
  }[mode];
  const lintasanArsy = aksiArsy(mode);
  const O = S.aktor('arsy', {
    ...(lintasanArsy ? { aksi: lintasanArsy } : { jalan: jejakan(JALUR[mode], { jarak: 0.066, angkat: 0.11 }) }),
    emosi: emosiArsy,
    kunci:
      mode === 'lantai5'
        ? [[0.4, 0.8, { gy: -0.4, pitch: 0.42, jong: 0.16, condong: 0.22 }], [3.4, 0.8, { gy: 0.35, pitch: -0.12, jong: 0.05 }]]
        : mode === 'kantong'
          ? [[0.3, 0.5, { gy: 0.65, pitch: -0.3 }]]
          : [[0.3, 0.5, { gy: 0.45, pitch: -0.18 }], [2.8, 0.6, { gy: 0.1, pitch: -0.04 }]],
  });
  if (mode === 'kantong') {
    O.tangan = [
      (t) => O.bebas(t, -1, { lengan: [-0.3, 1.0, 0.5], tangan: 'kepal' }),
      (t) => O.bebas(t, 1, { lengan: [2.55 + 0.12 * Math.sin(t * 6), 0.15, 0.3], tangan: 'tunjuk' }),
    ];
  } else if (mode === 'lantai5') {
    // tangan lemas di lutut; kuncir TIDAK dibetulkan di lantai lima
    O.tangan = [
      (t) => O.bebas(t, -1, { lengan: [0.55, 0.25, 0.18], tangan: 'santai' }),
      (t) => O.bebas(t, 1, { lengan: [0.5, 0.3, 0.18], tangan: 'santai' }),
    ];
  }

  // penghuni bordes per lantai, semuanya beda badan
  const penghuni = [];
  const tambahPenghuni = (nama, opsi, tangan) => {
    const P = S.aktor(nama, opsi);
    if (tangan) P.tangan = tangan(P);
    penghuni.push(P);
    return P;
  };
  let panci = null;
  let uap = null;
  if (mode === 'ortiz' || mode === 'turun') {
    const ortiz = tambahPenghuni(
      'ortiz',
      {
        tempat: V(mode === 'ortiz' ? 0.18 : -1.9, 0, mode === 'ortiz' ? -0.5 : -0.95),
        hadap: mode === 'ortiz' ? 0.35 : 0.7,
        // s040: tatapan Mr. Ortiz mengikuti Arsy yang menyelip melewatinya
        ...(mode === 'ortiz' ? { fokus: 'arsy' } : {}),
        emosi: [[0, 'senang'], [2.4, 'tertawa'], [4, 'senang']],
        kunci: [[0.5, 0.6, { gy: -0.2, pitch: 0.12 }], [3, 0.6, { yaw: 0.4 }]],
      },
      (P) =>
        mode === 'ortiz'
          ? [
              (t) => S.pegang(P, t, -1, { p: P.gantung(t, [-0.3, -0.42, 0.34]), r: 0.05, dari: [0.5, -0.7, 0.2], arah: [0, 0.2, 1], lekuk: 0.5 }),
              (t) => S.pegang(P, t, 1, { p: P.gantung(t, [0.3, -0.42, 0.34]), r: 0.05, dari: [-0.5, -0.7, 0.2], arah: [0, 0.2, 1], lekuk: 0.5 }),
            ]
          : [(t) => P.bebas(t, -1), (t) => P.bebas(t, 1, { lengan: [2.5, 0.3, 0.4], tangan: 'terbuka' })],
    );
    if (mode === 'ortiz') {
      panci = S.benda(
        (k) => {
          k.tambah(new THREE.CylinderGeometry(0.17, 0.145, 0.16, 18), { a: '#5a7a8a', b: '#4a6a9a' }, { tebal: 2.8, jenis: 'logam' });
          k.tambah(new THREE.CylinderGeometry(0.155, 0.155, 0.025, 18), { a: '#e8912e', b: '#d88a4a' }, { p: [0, 0.085, 0], tebal: 1.6 });
          k.tambah(new THREE.SphereGeometry(0.045, 10, 8), pal.koral, { p: [-0.06, 0.12, 0.04], s: [1, 0.5, 1], tebal: 1.4 });
          k.tambah(new THREE.SphereGeometry(0.04, 10, 8), pal.daun[0], { p: [0.07, 0.12, -0.03], s: [1, 0.5, 1], tebal: 1.4 });
          for (const s of [-1, 1])
            k.tambah(new THREE.TorusGeometry(0.055, 0.013, 8, 16, Math.PI), KUNINGAN, { p: [s * 0.22, 0.03, 0], r: [0, 0, s * -Math.PI / 2], tebal: 2, jenis: 'logam' });
        },
        { jari: 0.24 },
      );
      uap = null;
      penghuni.ortiz = ortiz;
    }
  }
  if (mode === 'kejar1' || mode === 'naik23' || mode === 'turun') {
    tambahPenghuni('ibu2', {
      tempat: V(mode === 'naik23' ? -1.12 : 1.55, mode === 'naik23' ? 0 : 1.53, -0.7),
      hadap: mode === 'naik23' ? 0.8 : -0.5,
      emosi: [[0, 'kaget'], [2, 'senang']],
      kunci: [[0.4, 0.6, { yaw: mode === 'naik23' ? 0.5 : -0.5, gy: 0.2 }]],
    });
  }
  if (mode === 'naik23') {
    tambahPenghuni('bocah3', {
      tempat: V(1.12, 1.53, -0.6),
      hadap: -0.65,
      emosi: [[0, 'kaget'], [2.2, 'tertawa']],
      kunci: [[0.5, 0.6, { yaw: -0.45, gy: -0.3 }]],
    });
  }
  if (mode === 'kantong') {
    tambahPenghuni('nenek4', {
      // di samping Arsy di bordes, cukup ke tengah supaya mukanya masuk bingkai
      // kamera kantong-depan (tempat lama x=1.32 di luar tepi kanan gambar)
      tempat: V(0.7, 0, 0.3),
      // badan tiga perempat ke arah tunjukan Arsy; fokus ke titik di atas Arsy
      // searah bayangan kunci di layar, di sisi kamera dari nenek, supaya
      // menengadahnya terbaca dan mukanya tetap tampak dari kamera depan
      hadap: -0.55,
      fokus: () => V(-0.3, 2.35, 0.8),
      emosi: [[0, 'curiga'], [2.2, 'kaget']],
      kunci: [[0.6, 0.7, { gy: 0.55, pitch: -0.28, yaw: -0.3 }]],
    });
  }
  if (mode === 'lantai5') {
    tambahPenghuni('pria5', {
      tempat: V(0.35, 0, -0.62),
      hadap: -0.55,
      // s070: tatapan cemas tetangga lantai lima mengikuti Arsy yang berhenti lelah
      fokus: 'arsy',
      emosi: [[0, 'curiga'], [2.8, 'sedih']],
      kunci: [[0.5, 0.7, { yaw: -0.4, gy: -0.15 }]],
    });
  }
  // properti penghuni: keranjang cucian, bola, penyiram, kantong belanja
  const properti = S.benda(
    (k) => {
      if (mode === 'naik23' || mode === 'kejar1' || mode === 'turun') {
        const bx = mode === 'naik23' ? -1.62 : 1.68;
        const by = mode === 'naik23' ? 0 : 1.53;
        k.tambah(new THREE.CylinderGeometry(0.27, 0.21, 0.34, 14, 1, true), pal.mustar, { p: [bx, by + 0.17, -0.75], tebal: 2.6 });
        k.tambah(new THREE.SphereGeometry(0.2, 12, 9), pal.krem, { p: [bx - 0.05, by + 0.36, -0.75], s: [1, 0.55, 1], tebal: 2.2 });
        k.tambah(new THREE.SphereGeometry(0.16, 12, 9), pal.koral, { p: [bx + 0.12, by + 0.38, -0.7], s: [1, 0.5, 1], tebal: 2.2 });
      }
      if (mode === 'naik23') {
        k.tambah(new THREE.SphereGeometry(0.17, 16, 12), pal.koral, { p: [1.78, 1.7, -0.35], tebal: 2.8 });
        k.tambah(new THREE.TorusGeometry(0.17, 0.022, 8, 24), pal.krem, { p: [1.78, 1.7, -0.35], r: [0.6, 0.3, 0], tebal: 0 });
      }
      if (mode === 'kantong') {
        k.tambah(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 14), pal.toska, { p: [1.12, 0.62, -0.72], tebal: 2.6, jenis: 'logam' });
        k.tambah(new THREE.CylinderGeometry(0.018, 0.03, 0.34, 8), pal.toska, { p: [0.94, 0.72, -0.72], r: [0, 0, 1.05], tebal: 2.2, jenis: 'logam' });
        for (let i = 0; i < 5; i++)
          k.tambah(new THREE.SphereGeometry(0.018, 6, 5), { a: '#bfe8ff', b: '#a8c8ff' }, { p: [0.78 - i * 0.03, 0.62 - i * 0.11, -0.72], tebal: 0, jenis: 'nyala' });
      }
      if (mode === 'lantai5') {
        papan(k, { p: [0.45, 0.24, -0.72], u: [0.36, 0.48, 0.26], r: [0, 0.25, 0], w: pal.mustar });
        k.tambah(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 10), pal.koral, { p: [0.4, 0.58, -0.72], r: [0, 0, 0.25], tebal: 2.2 });
        k.tambah(new THREE.SphereGeometry(0.09, 10, 8), pal.daun[1], { p: [0.55, 0.55, -0.68], s: [1, 0.8, 1], tebal: 2.2 });
      }
    },
    { jari: 0.3, penting: false },
  );
  void properti;

  return (t) => {
    S.info.angin = V(0.06, 0, 0.02);
    S.T.lampuTetap([
      { p: V(-0.95, 2.62, -1.3), warna: '#ffd98a', kuat: 1.5 },
      { p: V(1.15, 4.05, -1.3), warna: '#ffb060', kuat: 1.1 },
    ]);
    const lari = mode === 'kejar1' || mode === 'naik23' ? halus(t, 0.1, 2.2) : mode === 'turun' ? halus(t, 0.1, 1.8) : 0;
    if (mode === 'turun') {
      bayangan.position.set(lerp(1.2, -0.9, lari), lerp(1.7, 0.35, lari), -1.72);
    } else if (mode === 'kantong' || mode === 'lantai5') {
      bayangan.position.set(0.55 + 0.04 * Math.sin(t * 1.6), 1.55, -1.72);
    } else {
      bayangan.position.set(lerp(-0.85, 1.15, lari), lerp(0.95, 2.1, lari), -1.72);
    }
    bayangan.rotation.z = 0.03 * Math.sin(t * 2.3);
    tas.position.copy(O.gantung(t, [0, 0, 0]));
    tas.rotation.y = O.P(t).hadap;
    kunci.scale.setScalar(1.6);
    kunci.position.copy(O.gantung(t, [0.15, -0.24, 0.34]));
    kunci.rotation.set(0.15, O.P(t).hadap, 0.3 * Math.sin(t * 5.2));
    if (panci && penghuni.ortiz) {
      panci.position.copy(penghuni.ortiz.gantung(t, [0, -0.48, 0.36]));
      panci.rotation.y = penghuni.ortiz.P(t).hadap;
      if (uap) uap.set(t, V(0.05, 0, 0.02));
    }
    kucingTangga.set({
      p: V(mode === 'kantong' ? -2.2 : 2.35, mode === 'naik23' ? 1.53 : 0, 0.95),
      hadap: -0.8 + 0.4 * Math.sin(t * 0.9),
      duduk: 1,
      kepala: [0.12 * Math.sin(t * 1.7), 0.35 * Math.sin(t * 1.1)],
      t,
    });
    S.T.sorot(V(0, 1.2, -0.3));
  };
}

const TOKOH = {
  arsy: { dari: 'anak', sebutan: 'Arsy' },
  ortiz: {
    dari: 'dewasa',
    sebutan: 'Mr. Ortiz',
    gender: 'laki-laki',
    umur: 'tua',
    skala: 0.92,
    sosok: { dari: 'jangkung', rambut: 'pendek', lengkung: 0.4, syal: true, tua: true, kepala: { hx: 0.17, hy: 0.2 }, badan: { hx: 0.245 } },
    siang: { rambut: '#e8dcc8', jaket: '#5a6b3c', saku: '#6f8148', celana: '#6b4a34', aksen: '#c94f38' },
    malam: { rambut: '#cfd0f0', jaket: '#4a6a58', saku: '#5a7d68', celana: '#4a3f78', aksen: '#d9506a' },
  },
  ibu2: {
    dari: 'ibu',
    sebutan: 'tetangga lantai dua',
    gender: 'perempuan',
    umur: 'dewasa',
    skala: 0.97,
    sosok: { dari: 'ibu', rambut: 'kepang' },
    siang: { rambut: '#2c1a38', jaket: '#f0b23e', rok: '#2a8c8a', celana: '#2a8c8a' },
    malam: { rambut: '#281c50', jaket: '#c98a5a', rok: '#3a7fb0', celana: '#3a7fb0' },
  },
  bocah3: {
    dari: 'bocah',
    sebutan: 'anak lantai tiga',
    gender: 'laki-laki',
    umur: 'anak',
    skala: 1.0,
    sosok: { dari: 'bocah', rambut: 'jabrik', badan: { hx: 0.13 } },
    siang: { rambut: '#1f1428', jaket: '#7a4a9a', saku: '#9668b8', celana: '#2f5f6e' },
    malam: { rambut: '#241a4a', jaket: '#6a5ac0', saku: '#8878d8', celana: '#3f5fa0' },
  },
  nenek4: {
    dari: 'nenek',
    sebutan: 'nenek lantai empat',
    gender: 'perempuan',
    umur: 'tua',
    skala: 0.95,
    sosok: { dari: 'nenek', rambut: 'sanggul', selendang: true },
    siang: { rambut: '#efe2d2', jaket: '#8f3f5c', rok: '#3f6f7a', celana: '#3f6f7a' },
    malam: { rambut: '#cfd0f0', jaket: '#7a4a8c', rok: '#3a6a9a', celana: '#3a6a9a' },
  },
  pria5: {
    dari: 'dewasa',
    sebutan: 'tetangga lantai lima',
    gender: 'laki-laki',
    umur: 'dewasa',
    skala: 1.03,
    sosok: { dari: 'jangkung', rambut: 'bob', kepala: { hx: 0.145, hy: 0.21 }, badan: { hx: 0.165 } },
    siang: { rambut: '#4a2430', jaket: '#3d6f8a', saku: '#548aa8', celana: '#54345f' },
    malam: { rambut: '#3c2150', jaket: '#3a6aa8', saku: '#5288c0', celana: '#574a9a' },
  },
};

const lakonTangga = (mode, lama, benda, aset, titik, kamera) => ({
  lama,
  set: 'tangga-bordes',
  pelaku: 'arsy',
  benda,
  aset,
  titik,
  langkah: JALUR[mode].slice(2),
  posisi: { 'bayangan-kunci': [0.8, 2.6, -1.72], 'kunci-asli': [0, 0.8, 0.4] },
  malam: 0.62,
  dalam: true,
  bangun: (S) => bangunTangga(S, mode),
  kamera,
});

export default adegan({
  id: 'tangga-enam-lantai',
  untuk: 'her-shadow-stole-the-key',
  keterangan: 'Tangga dan bordes gedung enam lantai berpenghuni, lampu bordes memproyeksikan bayangan kunci satu lantai di atas Arsy.',
  tokoh: TOKOH,
  lakon: {
    kejar1: lakonTangga('kejar1', 5, 'bayangan-kunci', ['arsy', 'bayangan-kunci', 'kunci-asli', 'ransel', 'ibu2', 'lampu-bordes', 'plakat-lantai'], { lari: 0.4, sampai: 2.6 }, {
      ikut: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.5, 0.2, halus(t, 0, 3)), 1.85, 4.9), lihat: V(lerp(-0.8, 0.7, halus(t, 0, 3)), 1.55, -0.5), fov: 38 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(0, 2.1, 5.6), lihat: V(0, 1.7, -0.6), fov: 38 }) },
    }),
    ortiz: lakonTangga('ortiz', 4.375, 'panci-sup', ['arsy', 'ortiz', 'panci-sup', 'bayangan-kunci', 'kunci-asli', 'ransel', 'lampu-bordes'], { tanya: 0.8, selip: 2.6, naik: 4.2 }, {
      depan: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-0.8, 0.55, halus(t, 0, 5)), 1.75, 4.9), lihat: V(lerp(-0.5, 0.7, halus(t, 0, 5)), 1.4, -0.5), fov: 38 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(-1.8, 2.3, 5.2), lihat: V(0.2, 1.5, -0.6), fov: 38 }) },
    }),
    naik23: lakonTangga('naik23', 5, 'bayangan-kunci', ['arsy', 'ibu2', 'bocah3', 'bayangan-kunci', 'kunci-asli', 'ransel', 'plakat-lantai'], { lantai2: 0.7, lantai3: 2.4 }, {
      tumpuk: { ukuran: 'luas', di: (t) => ({ pos: V(lerp(-0.6, 0.3, halus(t, 0, 4)), lerp(1.8, 2.6, halus(t, 0, 4)), 5.0), lihat: V(lerp(-0.5, 0.45, halus(t, 0, 4)), lerp(1.55, 2.25, halus(t, 0, 4)), -0.6), fov: 40 }) },
      ikut: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(-1.4, 0.3, halus(t, 0, 3)), 2.0, 4.2), lihat: V(lerp(-0.7, 0.8, halus(t, 0, 3)), 1.7, -0.5), fov: 38 }) },
    }),
    kantong: lakonTangga('kantong', 2.875, 'bayangan-kunci', ['arsy', 'nenek4', 'bayangan-kunci', 'kunci-asli', 'ransel', 'penyiram'], { teriak: 0.6 }, {
      depan: { ukuran: 'sedang', di: (t) => ({ pos: V(0.15, 1.7, lerp(4.2, 3.9, halus(t, 0, 4))), lihat: V(0.15, 1.5, -0.6), fov: 38 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(1.9, 2.4, 5.0), lihat: V(0, 1.7, -0.6), fov: 38 }) },
    }),
    lantai5: lakonTangga('lantai5', 6.25, 'bayangan-kunci', ['arsy', 'pria5', 'bayangan-kunci', 'kunci-asli', 'ransel', 'kantong-belanja'], { lelah: 0.8, mengaku: 3.2 }, {
      dekat: { ukuran: 'sedang', di: (t) => ({ pos: V(-0.15, 1.55, lerp(3.9, 3.55, halus(t, 0, 6))), lihat: V(-0.35, 1.25, -0.4), fov: 37 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(-2.0, 2.2, 5.0), lihat: V(0.1, 1.6, -0.6), fov: 38 }) },
    }),
    turun: lakonTangga('turun', 5, 'bayangan-kunci', ['arsy', 'ortiz', 'ibu2', 'bayangan-kunci', 'kunci-asli', 'ransel'], { turun: 0.4, sampai: 2.6 }, {
      // pan 2,6 dtk (bukan 3): mengikuti sprint turun supaya muka Arsy tidak
      // keluar tepi kiri di akhir sprint/rem; posisi awal dan akhir sama
      ikut: { ukuran: 'sedang', di: (t) => ({ pos: V(lerp(1.1, -0.5, halus(t, 0, 2.6)), 2.0, 5.1), lihat: V(lerp(0.8, -0.6, halus(t, 0, 2.6)), 1.45, -0.5), fov: 38 }) },
      luas: { ukuran: 'luas', di: () => ({ pos: V(0, 2.2, 5.6), lihat: V(0, 1.7, -0.6), fov: 38 }) },
    }),
  },
});
