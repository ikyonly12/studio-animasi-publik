// AKSI: gerakan badan siap pakai yang dipanggil dari SHOT: aksi: [[detik, 'kejar', { siapa: 'naga', ke: 'mira' }], [1.8, 'hantam', { siapa: 'naga', ke: 'mira', hasil: 'terlempar' }]].
// Angka murni tanpa GL. Tiap aksi menggeser dan memutar badan pelaku DAN korbannya, mengarahkan tangan ke titik di dunia, lalu menitipkan guncangan kamera, butiran, dan bunyi. Bobot, jeda ancang-ancang, dan akibatnya diturunkan dari berat badannya. Panduan: references/aksi.md.
import { ramp, lerp, clamp, lin, easeOut, easeIn, smooth } from './util.js';
const R = Math.PI / 180,
  sin = Math.sin,
  abs = Math.abs,
  max = Math.max,
  min = Math.min;
const pantul = (u, w = 14, d = 6) => (u > 0 ? sin(u * w) * Math.exp(-u * d) : 0),
  jeda = (u, a, b, r = 0.25) => ramp(u, a, a + r) * (1 - ramp(u, b - r, b));
/** Telapak dari jarak tempuh: diam di tanah selama menapak, jadi lari pun tidak meluncur. */
const kaki = (d, L, g, amp = 1) => {
  const u = (((d / L + g) % 1) + 1) % 1,
    S = L * 0.42;
  if (u < 0.42) return [S * (0.5 - u / 0.42), 0, 0];
  const k = (u - 0.42) / 0.58,
    e = k * k * (3 - 2 * k);
  return [S * (e - 0.5), 0.3 * sin(Math.PI * k) * amp, lerp(-34, 18, e) * amp];
};
const TAKUT = { alis: [1.25, 12], mulut: 'kaget' },
  MARAH = { alis: [0, -18], mulut: 'E' },
  GARANG = { alis: [0, 24], mulut: 'raung', buka: 1.05 },
  CIUT = { alis: [1.25, -14], mulut: 'lemas', buka: 1.25 };
const wajah = (c, orang, monster) => (c.monster ? monster : orang);
/** Badan terbaring: berputar di telapak kaki, lalu digeser supaya pinggangnya tetap di letak semula. arah = sisi jatuhnya kepala. */
const baring = (k, arah, c) => ({ putar: -arah * 80 * k, geser: [-arah * 0.44 * c.tinggi * k, 0.17 * c.tinggi * k, 0] });

/** Tiap aksi: { arti, awal: detik ancang-ancang sebelum detik yang ditulis, lama, bentur, butir, bunyi, main(u, c) -> { geser, putar, k, pose, tangan: { A: [x, y, z] dunia, B }, benda: derajat } }.
 *  u = detik sejak kejadian (negatif = ancang-ancang). c = { peran: 'pelaku' | 'korban', s: arah pelaku ke korban, saya, dia (letak kaki), dadaDia, tinggi, monster, lama, o, t, sisa }. */
export const AKSI = {
  lari: {
    arti: 'berlari dari satu titik ke titik lain',
    lama: null,
    jalan: true,
    bunyi: (o, L) => derap(L, 'langkah', 0.5),
    main: (u, c) => lari(u, c),
  },
  kejar: {
    arti: 'pelaku memburu korban yang lari; jaraknya menipis',
    lama: null,
    jalan: true,
    dua: true,
    bunyi: (o, L) => derap(L, 'langkah', 0.55),
    main: (u, c) => lari(u, c),
  },
  hantam: {
    arti: 'satu pukulan. hasil: mundur | terlempar | tahan | tumbang',
    awal: 0.55,
    lama: 1.1,
    dua: true,
    kontak: true,
    bentur: (o) => [[0, o.hasil === 'tahan' ? 0.7 : 1]],
    butir: (o) => [
      [0, o.hasil === 'tahan' ? 'percik' : 'kapas', 'korban', { n: 16 }],
      ...(['terlempar', 'tumbang'].includes(o.hasil) ? [[0.62, 'debu', 'korban', { kaki: true, n: 14 }]] : []),
    ],
    bunyi: (o) => [[-0.12, 'tebas', 0.7], [0, 'hantam', 1], ...(o.hasil === 'terlempar' ? [[0.62, 'hantam', 0.7]] : [])],
    main: (u, c) => hantam(u, c),
  },
  ayun: {
    arti: 'menebas dengan benda di tangan. hasil: mental | luka | tumbang',
    awal: 0.75,
    lama: 1.2,
    dua: true,
    kontak: true,
    busur: true,
    bentur: () => [[0, 1.2]],
    butir: (o) => [
      [0, o.hasil === 'mental' ? 'percik' : 'kapas', 'korban', { n: o.hasil === 'mental' ? 14 : 34 }],
      ...(o.hasil === 'mental' ? [] : [[0.02, 'benang', 'korban', { n: 16 }]]),
    ],
    bunyi: (o) => [
      [-0.14, 'tebas', 1],
      [0.01, o.hasil === 'mental' ? 'pedang' : 'hantam', 1],
    ],
    main: (u, c) => ayun(u, c),
  },
  tarung: {
    arti: 'saling cengkeram dan tarik-menarik. balas: detik korban mulai menang',
    awal: 0.35,
    lama: null,
    dua: true,
    kontak: true,
    bentur: (o, L) => [[0, 0.9], ...(o.balas ? [[o.balas, 0.7]] : []), ...(L > 2.6 ? [[L * 0.7, 0.5]] : [])],
    butir: (o) => [[0, 'debu', 'korban', { kaki: true, n: 12 }], ...(o.balas ? [[o.balas, 'kapas', 'pelaku', { n: 14 }]] : [])],
    bunyi: (o) => [[0, 'hantam', 0.7], [0.5, 'regang', 0.6], ...(o.balas ? [[o.balas, 'hantam', 0.7]] : [])],
    main: (u, c) => tarung(u, c),
  },
  seret: {
    arti: 'menarik korban. arah: kiri | kanan | turun | dalam',
    awal: 0.3,
    lama: null,
    dua: true,
    kontak: true,
    bentur: () => [[0, 0.7]],
    butir: (o, L) =>
      o.arah === 'turun'
        ? [[0.02, 'gelembung', 'korban', { n: 20 }]]
        : Array.from({ length: Math.min(4, Math.floor(L / 0.7) + 1) }, (_, i) => [0.1 + i * 0.7, 'debu', 'korban', { kaki: true, n: 8 }]),
    bunyi: (o, L) => [
      [0, 'hantam', 0.6],
      ...(o.arah === 'turun'
        ? [[0.1, 'gelembung', 1, { lama: 1.2 }]]
        : Array.from({ length: Math.min(4, Math.floor(L / 0.7) + 1) }, (_, i) => [0.15 + i * 0.7, 'kain', 0.5])),
    ],
    main: (u, c) => seret(u, c),
  },
  tindih: {
    arti: 'korban ditekan ke tanah, tangan satunya terangkat mengancam',
    awal: 0.35,
    lama: null,
    dua: true,
    kontak: true,
    bentur: () => [[0, 1]],
    butir: () => [[0, 'debu', 'korban', { kaki: true, n: 18 }]],
    bunyi: (o, L) => [
      [0, 'hantam', 1],
      ...Array.from({ length: Math.min(4, Math.floor(L / 0.75)) }, (_, i) => [0.7 + i * 0.7, 'detak', 0.8 + 0.1 * i]),
    ],
    main: (u, c) => tindih(u, c),
  },
  angkat: {
    arti: 'korban dicengkeram lalu diangkat dari tanah',
    awal: 0.3,
    lama: null,
    dua: true,
    kontak: true,
    bentur: () => [[0, 0.6]],
    butir: () => [[0.2, 'debu', 'korban', { kaki: true, n: 8 }]],
    bunyi: () => [
      [0, 'hantam', 0.6],
      [0.2, 'kain', 0.7],
    ],
    main: (u, c) => angkat(u, c),
  },
  jatuh: {
    arti: 'jatuh dari ketinggian (dari: satuan ke atas), atau ke jurang (ke: "bawah")',
    awal: 0.02,
    lama: null,
    bentur: (o) => (o.ke === 'bawah' ? [] : [[waktuJatuh(o), 1.1]]),
    butir: (o) =>
      o.ke === 'bawah' ? [[0, 'batu', 'pelaku', { kaki: true, n: 10 }]] : [[waktuJatuh(o), 'debu', 'pelaku', { kaki: true, n: 22 }]],
    bunyi: (o) =>
      o.ke === 'bawah'
        ? [[0, 'angin', 0.8]]
        : [
            [max(0, waktuJatuh(o) - 0.35), 'kain', 0.7],
            [waktuJatuh(o), 'hantam', 1],
          ],
    main: (u, c) => jatuh(u, c),
  },
  tumbang: {
    arti: 'kalah dan roboh. Tubuh besar mengguncang tanah',
    awal: 0.1,
    lama: 1.3,
    bentur: (o, L, m) => [[0.72, m ? 1.4 : 0.6]],
    butir: (o, L, m) => [
      [0, 'kapas', 'pelaku', { n: m ? 26 : 10 }],
      [0.72, 'debu', 'pelaku', { kaki: true, n: m ? 30 : 12 }],
    ],
    bunyi: (o, L, m) => [...(m ? [[0, 'raung', 1]] : []), [0.72, 'hantam', m ? 1.3 : 0.7]],
    main: (u, c) => tumbang(u, c),
  },
  bangkit: {
    arti: 'bangun lagi sesudah terbaring',
    awal: 0,
    lama: 0.9,
    bangkit: true,
    bunyi: () => [[0.1, 'kain', 0.6]],
    main: (u, c) => ({
      k: jeda(u, 0, 1.0, 0.3),
      pose: {
        bob: -0.28 * (1 - ramp(u, 0.2, 0.9)),
        lean: -c.s * 14 * (1 - ramp(u, 0.3, 0.9)),
        ...wajah(c, { alis: [0, -16], mulut: 'E' }, GARANG),
      },
    }),
  },
  lompat: {
    arti: 'ancang-ancang, melayang, mendarat di ke: [x, y, z]',
    awal: 0.3,
    lama: 0.75,
    bentur: () => [[0.72, 0.5]],
    butir: () => [
      [0, 'debu', 'pelaku', { kaki: true, n: 8 }],
      [0.72, 'debu', 'pelaku', { kaki: true, n: 12 }],
    ],
    bunyi: () => [
      [0, 'kain', 0.7],
      [0.72, 'hantam', 0.6],
    ],
    main: (u, c) => lompat(u, c),
  },
  muncul: {
    arti: 'bangkit dari bawah, belakang, atau atas; matanya membuka terakhir',
    awal: 0,
    lama: 1.3,
    bentur: (o, L, m) => (m ? [[0.75, 0.8]] : []),
    butir: (o) => [[0.12, o.butir ?? 'debu', 'pelaku', { kaki: true, n: 22 }]],
    bunyi: (o, L, m) => [[0.05, o.butir === 'buih' ? 'cebur' : 'kain', 0.9], ...(m ? [[0.8, 'geram', 1]] : [])],
    main: (u, c) => muncul(u, c),
  },
  tenggelam: {
    arti: 'ditelan lumpur, air, atau pasir sampai hilang; tangannya terakhir',
    awal: 0,
    lama: null,
    butir: (o, L) =>
      Array.from({ length: Math.min(4, Math.floor(L / 0.5) + 1) }, (_, i) => [
        0.1 + i * 0.5,
        o.butir ?? 'debu',
        'pelaku',
        { kaki: true, n: 8 },
      ]),
    bunyi: (o, L) => [[0, 'gelembung', 0.9, { lama: Math.min(L, 2) }]],
    main: (u, c) => tenggelam(u, c),
  },
  renang: {
    arti: 'melayang dan menendang di dalam air; naik: satuan per detik (negatif = menyelam)',
    awal: 0,
    lama: null,
    bunyi: () => [[0, 'gelembung', 0.7, { lama: 1.5 }]],
    main: (u, c) => renang(u, c),
  },
  putus: {
    arti: 'lengan monster lepas (hanya monster)',
    awal: 0.02,
    lama: 1.2,
    bentur: () => [[0, 1.2]],
    butir: () => [
      [0, 'kapas', 'pelaku', { n: 40, dy: 0.6, kuat: 1.3 }],
      [0, 'benang', 'pelaku', { n: 24, dy: 0.6 }],
    ],
    bunyi: () => [
      [-0.8, 'regang', 1],
      [0, 'sobek', 1.4],
      [0.1, 'raung', 1.1],
    ],
    main: (u, c) => ({
      geser: [c.s * -0.3 * easeOut(u / 0.8), 0, 0],
      k: u < 0 ? 0 : 1,
      pose: {
        tanpaB: u > 0,
        lean: -14 * easeOut(u / 0.3) * (1 - 0.5 * ramp(u, 0.6, 1.4)),
        dongak: 0.7 * (1 - ramp(u, 1, 1.6)),
        ...CIUT,
        mulut: u < 1.1 ? 'raung' : 'lemas',
      },
    }),
  },
  gemetar: {
    arti: 'ketakutan di tempat',
    awal: 0,
    lama: null,
    main: (u, c) => ({
      k: jeda(u, 0, c.lama + 9, 0.3),
      geser: [0.018 * sin(u * 61), 0, 0],
      pose: { bob: -0.1, lean: c.s * -5, ...wajah(c, { ...TAKUT, lenA: { to: [0.26, 0.62] }, lenB: { to: [-0.24, 0.6] } }, CIUT) },
    }),
  },
  guncang: {
    arti: 'tanah berguncang, semua orang limbung',
    awal: 0,
    lama: 1.6,
    semua: true,
    bentur: (o, L) => Array.from({ length: Math.ceil(min(L, 3) / 0.32) }, (_, i) => [i * 0.32, 0.55 * (1 - i / 14)]),
    butir: () => [
      [0.05, 'debu', [0, 3.8, -1], { n: 16, naik: -0.6 }],
      [0.4, 'batu', [0.3, 5.2, -0.8], { n: 10, naik: 0 }],
    ],
    bunyi: (o, L) => [
      [0, 'guntur', 0.9],
      [0.4, 'pecah', 0.5],
    ],
    main: (u, c) => ({
      k: jeda(u, 0, c.lama, 0.2),
      pose: {
        lean: 7 * sin(u * 8 + c.saya[0] * 3),
        bob: -0.07,
        ...(c.monster ? {} : { mulut: 'kaget', lenA: { to: [0.8, 0.6] }, lenB: { to: [-0.8, 0.55] } }),
      },
    }),
  },
  ledak: {
    arti: 'ledakan cahaya dan serpihan di: nama atau [x, y, z]',
    awal: 0,
    lama: 0.9,
    semua: true,
    kilat: true,
    bentur: () => [[0, 1.4]],
    butir: (o) => [
      [0, o.butir ?? 'percik', o.di ?? 'pelaku', { n: 34, kuat: 1.4 }],
      [0.03, 'debu', o.di ?? 'pelaku', { n: 18 }],
    ],
    bunyi: () => [
      [0, 'pecah', 1],
      [0.02, 'hantam', 1.2],
    ],
    main: (u, c) => ({
      k: jeda(u, 0, 0.8, 0.12),
      pose: { lean: (c.saya[0] >= (c.pusat?.[0] ?? 0) ? -1 : 1) * 10, ...(c.monster ? CIUT : TAKUT) },
    }),
  },
  dorong: {
    arti: 'mendorong benda berat atau orang lain ke samping; langkahnya berat',
    awal: 0.3,
    lama: null,
    butir: (o, L) =>
      Array.from({ length: Math.min(4, Math.floor(L / 0.8) + 1) }, (_, i) => [0.1 + i * 0.8, 'debu', 'pelaku', { kaki: true, n: 3 }]),
    bunyi: (o, L) => Array.from({ length: Math.min(4, Math.floor(L / 0.8) + 1) }, (_, i) => [0.1 + i * 0.8, 'regang', 0.5]),
    main: (u, c) => dorong(u, c),
  },
  panjat: {
    arti: 'memanjat; naik: satuan per detik',
    awal: 0,
    lama: null,
    jauh: true,
    bunyi: (o, L) => derap(L, 'kain', 0.35),
    main: (u, c) => panjat(u, c),
  },
  merangkak: {
    arti: 'merangkak atau menyelinap rendah; arah: kiri | kanan',
    awal: 0,
    lama: null,
    bunyi: (o, L) => derap(L, 'kain', 0.3),
    main: (u, c) => merangkak(u, c),
  },
  sembunyi: {
    arti: 'berjongkok melindungi kepala atau bersembunyi',
    awal: 0.15,
    lama: null,
    bunyi: () => [[0, 'kain', 0.6]],
    main: (u, c) => ({
      k: jeda(u, -0.15, c.lama + 0.35, 0.3),
      pose: {
        bob: -0.42,
        lean: 0,
        dongak: -0.5,
        toleh: 14 * sin(u * 1.7),
        alis: [1.1, 14],
        mulut: 'E',
        ...(c.monster ? CIUT : { lenA: { to: [-0.1, 0.42] }, lenB: { to: [0.1, 0.34] } }),
      },
    }),
  },
  berlutut: {
    arti: 'jatuh berlutut: memohon, menyerah, berduka',
    awal: 0.1,
    lama: null,
    butir: () => [[0.25, 'debu', 'pelaku', { kaki: true, n: 8 }]],
    bunyi: () => [[0.25, 'hantam', 0.4]],
    main: (u, c) => ({
      k: jeda(u, -0.1, c.lama + 0.35, 0.35),
      pose: {
        bob: -0.46,
        lean: 3 * sin(u * 1.2),
        dongak: -0.55,
        kepala: -6,
        alis: [0.8, 20],
        mulut: 'lemas',
        ...(c.monster ? CIUT : { mulut: 'diam', lenA: { to: [0.16, 0.3] }, lenB: { to: [-0.16, 0.3] } }),
      },
    }),
  },
  peluk: {
    arti: 'mendekat lalu memeluk ke',
    awal: 0.5,
    lama: null,
    dua: true,
    bunyi: () => [[0, 'kain', 0.8]],
    main: (u, c) => peluk(u, c),
  },
  terhempas: {
    arti: 'didorong angin, ombak, atau ledakan; bertahan lalu terseret. arah: kiri | kanan',
    awal: 0,
    lama: null,
    bentur: () => [[0.05, 0.5]],
    butir: (o, L) =>
      Array.from({ length: Math.min(5, Math.floor(L / 0.5) + 1) }, (_, i) => [
        i * 0.5,
        o.butir ?? 'daun',
        'pelaku',
        { n: 4, arah: (o.arah === 'kiri' ? -1 : 1) * 2.4, dy: 0.8 },
      ]),
    bunyi: (o, L) => [[0, 'angin', 1, { lama: Math.min(L, 2.5) }]],
    main: (u, c) => terhempas(u, c),
  },
  menari: {
    arti: 'melompat-lompat gembira atau menari',
    awal: 0,
    lama: null,
    bunyi: (o, L) => derap(L, 'langkah', 0.35),
    main: (u, c) => {
      const w = sin(u * 6.5);
      return {
        k: jeda(u, 0, c.lama + 0.3, 0.25),
        geser: [0.14 * sin(u * 3.25), 0.16 * abs(w), 0],
        pose: {
          lean: 9 * w,
          toleh: 12 * sin(u * 3.25),
          mulut: 'senyum',
          lenA: { to: [0.75, 0.95 + 0.25 * w] },
          lenB: { to: [-0.75, 0.95 - 0.25 * w] },
          telapakA: [0.08, 0.16 * max(0, w), 0],
          telapakB: [-0.08, 0.16 * max(0, -w), 0],
        },
      };
    },
  },
  sembur: {
    arti: 'butiran saja: { jenis, di }',
    awal: 0,
    lama: 0.5,
    tanpaBadan: true,
    butir: (o) => [[0, o.jenis ?? 'debu', o.di ?? 'pelaku', o]],
    main: () => ({ k: 0 }),
  },
};
export const NAMA_AKSI = Object.keys(AKSI);
/** Aksi yang membuat tokoh kehilangan pijakan: dipakai pemeriksa dinamika. */
export const KALAH = ['tenggelam', 'seret', 'tindih', 'angkat', 'jatuh', 'tumbang'],
  BENTROK = ['hantam', 'ayun', 'tarung', 'seret', 'tindih', 'angkat', 'putus'],
  KEJARAN = ['lari', 'kejar', 'lompat', 'renang', 'panjat', 'merangkak', 'dorong', 'terhempas'];
const OPSI = [
  'siapa',
  'ke',
  'lama',
  'dari',
  'sampai',
  'arah',
  'hasil',
  'balas',
  'jarak',
  'tangan',
  'naik',
  'butir',
  'di',
  'jenis',
  'kuat',
  'n',
  'warna',
  'bisu',
  'tinggi',
  'besar',
  'gaya',
  'kata',
];
const waktuJatuh = (o) => Math.sqrt((typeof o.dari === 'number' ? o.dari : 4.2) / 7.5),
  derap = (L, n, k) => Array.from({ length: min(14, Math.floor(L / 0.3)) }, (_, i) => [0.05 + i * 0.3, n, k]);

function lari(u, c) {
  const { o, lama: L } = c,
    v = clamp(u, 0, L),
    k = jeda(u, 0, L + (c.sisa > 0.4 ? 0.35 : 9), 0.22),
    P = c.jalur,
    m = v / L,
    e = m,
    x = lerp(P.a[0], P.b[0], e),
    z = lerp(P.a[1], P.b[1], e),
    D = Math.hypot(P.b[0] - P.a[0], P.b[1] - P.a[1]) || 1e-6,
    d = D * e,
    sx = Math.sign(P.b[0] - P.a[0]) || 1,
    samping = abs(P.b[0] - P.a[0]) > abs(P.b[1] - P.a[1]) * 0.8,
    dalam = P.b[1] < P.a[1] - 1,
    dikejar = c.peran === 'korban';
  const w = (d / (c.monster ? 1.7 : 1.5)) * Math.PI * 2 + (dikejar ? 0 : 1.2),
    s1 = sin(w),
    geser = [x - c.saya[0], (c.monster ? 0.24 : 0.2) * abs(s1) * k, z - c.saya[2]];
  if (c.monster)
    return {
      geser,
      k,
      pose: {
        hadap: samping ? 0.75 * sx : 0.12 * sin(w / 2),
        punggung: dalam && !samping,
        bob: -0.12 + 0.1 * abs(s1),
        lean: samping ? -7 * sx + 4 * s1 : 7 * s1,
        kepala: -4 * s1,
        ...GARANG,
        kakiA: [0.62 + (samping ? 0.34 * s1 : 0), 0.5 * max(0, s1)],
        kakiB: [-0.62 + (samping ? -0.34 * s1 : 0), 0.5 * max(0, -s1)],
        lenA: { to: [samping ? 1.0 + sx * 0.75 : 1.55, 2.5 + 0.5 * s1], bend: 1, wrist: 150 },
        lenB: { to: [samping ? -1.0 + sx * 0.75 : -1.55, 2.5 - 0.5 * s1], bend: -1, wrist: -150 },
      },
    };
  const toleh = dikejar ? jeda(u, L * 0.35, L * 0.62, 0.2) : 0,
    L0 = 1.35 * c.skala,
    kA = kaki(d / c.skala, L0 / c.skala, 0),
    kB = kaki(d / c.skala, L0 / c.skala, 0.5),
    genggamA = c.isi.A,
    genggamB = c.isi.B;
  if (samping)
    return {
      geser,
      k,
      pose: {
        putar: 52 * sx,
        toleh: lerp(34 * sx, -40 * sx, toleh),
        lean: -15 * sx,
        bob: -0.05 + 0.05 * abs(s1),
        telapakA: [kA[0] * sx, kA[1], kA[2] * sx],
        telapakB: [kB[0] * sx, kB[1], kB[2] * sx],
        ...(dikejar || !c.dia ? TAKUT : MARAH),
        ...(genggamA ? {} : { lenA: { to: [0.36 + 0.42 * s1, 0.34 + 0.18 * abs(s1)] } }),
        ...(genggamB ? {} : { lenB: { to: [-0.36 - 0.42 * s1, 0.34 + 0.18 * abs(s1)] } }),
      },
    };
  return {
    geser,
    k,
    pose: {
      putar: dalam ? 0 : 12 * s1,
      toleh: lerp(6 * s1, 38, toleh),
      lean: 9 * s1,
      bob: -0.05 + 0.06 * abs(s1),
      telapakA: [0.05, 0.5 * max(0, s1), 0],
      telapakB: [-0.05, 0.5 * max(0, -s1), 0],
      ...(dikejar || !c.dia ? TAKUT : MARAH),
      ...(genggamA ? {} : { lenA: { to: [0.66, 0.45 + 0.45 * s1] } }),
      ...(genggamB ? {} : { lenB: { to: [-0.66, 0.45 - 0.45 * s1] } }),
    },
  };
}
/** Terlempar: busur ke belakang, mendarat, terbaring. Lempar sebagian ke dalam bingkai supaya tetap terlihat di layar tegak. */
const terlempar = (u, c, kuat = 1) => {
  const v = clamp(u / 0.62),
    n = u < 0 ? 0 : 1,
    a = c.s,
    B = baring(ramp(u, 0.1, 0.62), a, c),
    y = u > 0 ? 1.5 * kuat * 4 * v * (1 - v) + 0.1 * abs(pantul(u - 0.62, 14, 5)) : 0;
  return {
    geser: [a * 0.75 * kuat * easeOut(v, 1.6) + B.geser[0], y + B.geser[1], -1.0 * kuat * v],
    putar: B.putar,
    k: n * min(1, u / 0.06),
    pose: {
      lean: 0,
      ...wajah(
        c,
        {
          alis: u < 0.9 ? [1.3, 14] : [0.5, 16],
          mulut: u < 0.8 ? 'kaget' : 'E',
          telapakA: [0.18, 0.12, 0],
          telapakB: [-0.1, 0.05, 0],
          lenA: { to: u < 0.6 ? [0.8, 1.0] : [0.62, 0.5] },
          lenB: { to: u < 0.6 ? [-0.8, 0.95] : [-0.6, 0.35] },
        },
        { ...CIUT, lenA: { to: [1.7, 2.9], bend: 1 }, lenB: { to: [-1.7, 2.9], bend: -1 } },
      ),
    },
  };
};
const terpukul = (u, c, hasil) => {
  if (u < 0)
    return {
      k: ramp(u, -0.4, -0.15),
      pose: wajah(c, { lean: c.s * -5, ...TAKUT, alis: [0.9, 8] }, { mata: [-c.s * 0.7, 0.2], ...GARANG, mulut: 'seringai' }),
    };
  if (hasil === 'terlempar') return terlempar(u, c);
  if (hasil === 'tumbang') return tumbang(u, c);
  if (hasil === 'tahan')
    return {
      geser: [c.s * 0.16 * easeOut(u / 0.2), 0, 0],
      k: 1 - ramp(u, 0.7, 1.1),
      pose: {
        lean: c.s * -9 * Math.exp(-u * 3),
        bob: -0.14 * Math.exp(-u * 3),
        ...wajah(c, { ...MARAH, lenA: { to: [-c.s * 0.34 + 0.1, 0.8] }, lenB: { to: [-c.s * 0.34 - 0.12, 0.62] } }, GARANG),
      },
    };
  return {
    geser: [c.s * 0.42 * easeOut(u / 0.3), 0, -0.1 * easeOut(u / 0.3)],
    k: 1 - ramp(u, 0.75, 1.2),
    pose: {
      lean: -c.s * (20 * Math.exp(-u * 2.2) + 5 * pantul(u, 12, 3)),
      bob: -0.1 * Math.exp(-u * 2),
      ...wajah(c, { ...TAKUT, lenA: { to: [0.7, 0.75] }, lenB: { to: [-0.7, 0.7] } }, { ...CIUT, kepala: -c.s * 10 * Math.exp(-u * 3) }),
    },
  };
};
function hantam(u, c) {
  const hasil = c.o.hasil ?? 'mundur';
  if (c.peran === 'korban') return terpukul(u, c, hasil);
  const s = c.s,
    siap = ramp(u, -0.55, -0.16),
    pukul = easeIn(lin(u, -0.16, 0), 2),
    balik = ramp(u, 0.35, 0.95),
    h = c.tangan ?? (s > 0 ? 'A' : 'B'),
    A = [c.saya[0] + s * (c.monster ? 1.5 : 0.8) * c.skala, c.saya[1] + (c.monster ? 1.12 : 0.92) * c.tinggi, c.saya[2] + 0.4],
    T = [c.dadaDia[0] - s * 0.18, c.dadaDia[1], c.dadaDia[2] + 0.3],
    gaya = c.o.gaya ?? 'samping',
    A2 =
      gaya === 'atas'
        ? [c.saya[0] + s * 0.25 * c.skala, c.saya[1] + 1.25 * c.tinggi, c.saya[2] + 0.4]
        : gaya === 'tubruk'
          ? [c.saya[0] + s * 0.3, c.saya[1] + 0.45 * c.tinggi, c.saya[2] + 0.4]
          : A,
    M = A2.map((x, i) => lerp(x, T[i], pukul)),
    lonjak = gaya === 'tubruk' ? max(0, abs(c.dia[0] - c.saya[0]) - 1.1 * c.skala) : 0;
  return {
    geser: [
      s * (-0.14 * siap * (1 + (gaya === 'tubruk' ? 2 : 0)) * (1 - pukul) + (0.34 + lonjak) * pukul) * (1 - 0.6 * balik),
      gaya === 'atas' ? 0.25 * sin(Math.PI * clamp((u + 0.3) / 0.3)) : 0,
      0.12 * pukul,
    ],
    k: ramp(u, -0.55, -0.35) * (1 - balik),
    pose: {
      lean: (c.monster ? -s : -s) * (-9 * siap * (1 - pukul) + 15 * pukul),
      bob: -0.12 * siap,
      ...wajah(
        c,
        { putar: s * 24, toleh: s * 30, ...MARAH, mulut: u > -0.16 ? 'A' : 'E' },
        { hadap: s * 0.75, ...GARANG, mulut: u > -0.25 ? 'raung' : 'seringai' },
      ),
    },
    tangan: { [h]: M },
  };
}
function ayun(u, c) {
  const s = c.s,
    hasil = c.o.hasil ?? 'luka';
  if (c.peran === 'korban')
    return hasil === 'mental'
      ? {
          k: jeda(u, 0, 1.0),
          pose: { lean: -s * 5 * pantul(u + 0.05, 14, 5), ...wajah(c, { mulut: 'senyum' }, { ...GARANG, mulut: 'seringai' }) },
        }
      : hasil === 'tumbang'
        ? tumbang(u, c)
        : terpukul(u, c, 'mundur');
  const siap = ramp(u, -0.75, -0.24),
    tebas = easeIn(lin(u, -0.18, 0.03), 1.6),
    balik = ramp(u, 0.5, 1.1),
    mental = hasil === 'mental' && u > 0,
    h = c.isi.A ? 'A' : c.isi.B ? 'B' : 'A',
    H = h === 'A' ? 1 : -1,
    sud = lerp(lerp(-s * 8, s * 42, siap), -s * 98, tebas); // sudut bilah di dunia, 0 = ujung ke atas
  const naik = [s * -0.05 + H * 0.2, 1.1],
    turun = [s * 0.78, 0.55],
    to = naik.map((x, i) => lerp(lerp([H * 0.5, 0.45][i], x, siap), turun[i], tebas));
  return {
    geser: [s * (0.4 * tebas - 0.1 * siap * (1 - tebas)) - (mental ? s * 0.42 * easeOut(u / 0.4) : 0), 0, 0.05],
    k: ramp(u, -0.75, -0.5) * (1 - balik),
    benda: { [h]: mental ? sud + s * 70 * easeOut(u / 0.3) : sud },
    lepas: mental ? h : null,
    pose: {
      putar: s * 24,
      toleh: s * 28,
      lean: s * 8 * siap - s * 25 * tebas + (mental ? s * 34 * easeOut(u / 0.35) * (1 - balik) : 0),
      bob: -0.12 * siap + 0.06 * tebas,
      [h === 'A' ? 'lenA' : 'lenB']: { to },
      [h === 'A' ? 'lenB' : 'lenA']: { to: tebas > 0.5 ? [-s * 0.55, 0.2] : [to[0] * 0.5, to[1] - 0.12] },
      ...wajah(c, mental ? TAKUT : { ...MARAH, mulut: u > -0.2 ? 'A' : 'E' }, GARANG),
    },
  };
}
function tarung(u, c) {
  const s = c.s,
    masuk = easeIn(lin(u, -0.35, 0), 2),
    b = c.o.balas ?? 1e9,
    balas = ramp(u, b - 0.12, b + 0.2),
    g = sin(u * 4.2) * ramp(u, 0.15, 0.7) * (1 + 0.5 * balas),
    geser = [0.15 * g + s * (c.peran === 'pelaku' ? 0.12 * masuk - 0.3 * balas : 0.1 * masuk * (1 - balas) - 0.18 * balas), 0, 0],
    k = ramp(u, -0.35, -0.05) * (1 - ramp(u, c.lama - 0.1, c.lama + 0.3)),
    mid = c.tengah; // titik cengkeram bersama, ikut tertarik
  const G = [mid[0] + 0.15 * g, mid[1] + 0.09 * sin(u * 5.3), mid[2] + 0.35];
  if (c.peran === 'pelaku')
    return {
      geser,
      k,
      pose: {
        lean: -s * (9 - 14 * balas) + 3 * g,
        kepala: 5 * g,
        bob: -0.1 + 0.05 * sin(u * 6),
        ...wajah(
          c,
          { putar: s * 26, toleh: s * 30, ...(balas > 0.5 ? TAKUT : MARAH) },
          {
            hadap: s * 0.72,
            ...(balas > 0.5 ? CIUT : { ...GARANG, mulut: u < 0.5 ? 'raung' : 'seringai' }),
            [s > 0 ? 'lenB' : 'lenA']: { to: [-s * 1.6 + 0.25 * g, 2.7 + 0.4 * g], bend: -s, wrist: -s * 150 },
          },
        ),
      },
      tangan:
        s > 0
          ? { A: G, ...(c.monster ? {} : { B: [G[0] - 0.12, G[1] - 0.24, G[2]] }) }
          : { B: G, ...(c.monster ? {} : { A: [G[0] + 0.12, G[1] - 0.24, G[2]] }) },
    };
  return {
    geser,
    k,
    pose: {
      lean: s * (4 - 13 * balas) * -1 - 2 * g + s * 9 * pantul(u, 10, 3) * -1,
      bob: -0.12 * ramp(u, 0, 0.1) + 0.03 * g,
      ...wajah(
        c,
        { putar: -s * 26, toleh: -s * 30, telapakA: [0.2, 0, 0], telapakB: [-0.22, 0, 0], ...(u < 0.35 ? TAKUT : MARAH) },
        { hadap: -s * 0.72, ...(balas > 0.5 ? GARANG : CIUT) },
      ),
    },
    tangan: u > 0.08 ? { A: [G[0] + 0.12, G[1] - 0.1, G[2] - 0.05], B: [G[0] - 0.14, G[1] + 0.08, G[2] - 0.05] } : {},
  };
}
function seret(u, c) {
  const arah = c.o.arah ?? (c.s > 0 ? 'kiri' : 'kanan'),
    L = c.lama,
    tarik = (v) => {
      const n = Math.floor(v / 0.7),
        f = v / 0.7 - n;
      return n + smooth(min(1, f * 1.7));
    },
    jauh = tarik(max(0, u)) * 0.34,
    pel = c.peran === 'pelaku';
  if (arah === 'turun') {
    const d = u > 0 ? 0.35 * easeOut(u / 0.25) + 1.75 * max(0, u - 0.2) ** 1.25 : 0,
      y = -d;
    if (pel) {
      const raih = ramp(u, -0.3, 0),
        at = [c.dia[0] + 1.12 * c.skala, c.dia[1] - 0.8 * c.tinggi, c.dia[2] - 0.7];
      return {
        geser: [at[0] - c.saya[0], at[1] - c.saya[1] + y - 1.4 * (1 - raih), at[2] - c.saya[2]],
        k: 1,
        pose: {
          dongak: 0.8,
          mata: [0, 0.8],
          ...wajah(c, MARAH, GARANG),
          lenA: { to: [1.55, 3.0 + 0.3 * sin(u * 5)], bend: -1, wrist: 150 },
        },
        tangan: { B: [c.dia[0] - 0.12, c.dia[1] + 0.25 + y, c.dia[2] + 0.1] },
      };
    }
    const g = ramp(u, 0, 0.15);
    return {
      geser: [0.05 * sin(u * 13) * g, y, 0],
      k: ramp(u, -0.05, 0.1),
      pose: {
        dongak: 0.8,
        lean: 6 * sin(u * 7),
        telapakA: [0.02, 0, -20],
        telapakB: [-0.02, 0, 20],
        ...TAKUT,
        mulut: 'O2',
        lenA: { to: [0.66, 1.28 + 0.08 * sin(u * 11)] },
        lenB: { to: [-0.66, 1.28 - 0.08 * sin(u * 11)] },
      },
    };
  }
  if (arah === 'dalam') {
    const z = -1.1 * jauh;
    if (pel)
      return {
        geser: [0, 0, z],
        k: ramp(u, -0.3, 0),
        pose: { bob: -0.12 + 0.08 * sin(u * 9), ...wajah(c, MARAH, GARANG) },
        tangan: { [c.s > 0 ? 'A' : 'B']: [c.dia[0], c.dia[1] + 0.8, c.dia[2] + z] },
      };
    return {
      geser: [0, 0, z],
      k: ramp(u, 0, 0.2),
      pose: { lean: 8 * sin(u * 8), bob: -0.2, ...TAKUT, lenA: { to: [0.7, 0.95] }, lenB: { to: [-0.7, 0.95] } },
    };
  }
  const a = arah === 'kanan' ? 1 : -1,
    rebah = ramp(u, 0, 0.35),
    x = a * jauh;
  if (pel) {
    const w = u * 9;
    return {
      geser: [x + a * 0.25 * rebah, 0, 0],
      k: ramp(u, -0.3, 0),
      pose: {
        bob: -0.18,
        lean: -a * (10 + 5 * sin(w)),
        ...wajah(
          c,
          { putar: a * 20, toleh: -a * 20, ...MARAH },
          {
            hadap: -a * 0.6,
            dongak: -0.7,
            ...GARANG,
            mulut: 'seringai',
            kakiA: [0.66, 0.2 * max(0, sin(w))],
            kakiB: [-0.66, 0.2 * max(0, -sin(w))],
          },
        ),
      },
      tangan: { [a > 0 ? 'B' : 'A']: [c.dia[0] + x + a * 0.44 * c.tinggiDia, c.dia[1] + 0.45, c.dia[2] + 0.25] },
    };
  }
  const B = baring(rebah, -a, c);
  return {
    geser: [x + B.geser[0], B.geser[1], 0.25 * rebah],
    putar: B.putar,
    k: rebah,
    pose: {
      lean: a * 7 * sin(u * 9),
      ...TAKUT,
      mulut: 'kaget',
      telapakA: [0.1, 0.06, 0],
      telapakB: [-0.1, 0.02, 0],
      lenA: { to: [0.62 + 0.2 * sin(u * 9), 1.25] },
      lenB: { to: [-0.55 - 0.2 * sin(u * 9 + 1), 1.2] },
    },
  };
}
function tindih(u, c) {
  const s = c.s,
    k = ramp(u, -0.35, 0.0) * (1 - ramp(u, c.lama - 0.02, c.lama + 0.3)),
    turun = ramp(u, c.lama - 0.55, c.lama - 0.08),
    g = sin(u * 9);
  if (c.peran === 'pelaku') {
    const x = c.dia[0] - s * 0.35 - c.saya[0];
    return {
      geser: [x * 0.9 * ramp(u, -0.35, 0.05), 0, min(0, c.dia[2] - 0.75 - c.saya[2]) * ramp(u, -0.35, 0)],
      k,
      pose: {
        bob: -0.2 + 0.06 * pantul(u, 10, 4),
        lean: -s * 8 + 2 * sin(u * 1.8),
        dongak: -0.75,
        kepala: 4 * sin(u * 1.6),
        ...wajah(
          c,
          { toleh: s * 16, ...MARAH },
          { hadap: s * 0.3, mata: [s * 0.3, -0.8], ...GARANG, mulut: u > c.lama * 0.55 ? 'raung' : 'seringai' },
        ),
        [s > 0 ? 'lenB' : 'lenA']: c.monster
          ? { to: [-s * lerp(1.9, 1.0, turun), lerp(4.3 + 0.06 * sin(u * 11), 2.7, turun)], bend: s, wrist: -s * 160 }
          : { to: [-s * 0.55, 1.05] },
      },
      tangan: { [s > 0 ? 'A' : 'B']: [c.dia[0], c.dia[1] + 0.72 + 0.03 * g, c.dia[2] + 0.3] },
    };
  }
  const B = baring(ramp(u, -0.12, 0.12), s, c);
  return {
    geser: B.geser,
    putar: B.putar,
    k: ramp(u, -0.12, 0.05) * (1 - ramp(u, c.lama, c.lama + 0.3)),
    tetap: true,
    pose: {
      lean: 0,
      dongak: 0.4,
      toleh: s * -14,
      alis: [0.5, 16],
      mulut: u > c.lama * 0.5 ? 'kaget' : 'E',
      mata2: [0, 0.8],
      telapakA: [0.1, 0.05 + 0.1 * max(0, g), 0],
      telapakB: [-0.1, 0.05 + 0.1 * max(0, -g), 0],
      lenA: { to: [0.4 + 0.04 * g, 0.86] },
      lenB: { to: [-0.34 + 0.04 * g, 0.8] },
      ...(c.monster ? CIUT : {}),
    },
  };
}
function angkat(u, c) {
  const s = c.s,
    naik = ramp(u, 0.1, 0.8) * (1 - ramp(u, c.lama - 0.25, c.lama)),
    y = 0.42 * c.tinggiDua * naik,
    k = ramp(u, -0.3, 0) * (1 - ramp(u, c.lama, c.lama + 0.3)),
    g = sin(u * 8.5);
  if (c.peran === 'pelaku')
    return {
      k,
      pose: {
        lean: s * 5 * naik,
        bob: -0.05,
        dongak: 0.2,
        ...wajah(c, { putar: s * 22, toleh: s * 28, ...MARAH }, { hadap: s * 0.7, ...GARANG, mulut: u > 0.8 ? 'raung' : 'seringai' }),
      },
      tangan: { [s > 0 ? 'A' : 'B']: [c.dadaDia[0] - s * 0.1, c.dadaDia[1] - 0.1 + y, c.dadaDia[2] - 0.25] },
    };
  return {
    geser: [0, y, 0],
    k,
    pose: {
      lean: 7 * g,
      ...TAKUT,
      telapakA: [0.12 + 0.12 * g, 0.1 + 0.12 * max(0, g), -20],
      telapakB: [-0.12 + 0.12 * g, 0.1 + 0.12 * max(0, -g), 20],
      lenA: { to: [0.22 + 0.06 * g, 0.72] },
      lenB: { to: [-0.22 + 0.06 * g, 0.72] },
    },
  };
}
function dorong(u, c) {
  const a = c.dia ? c.s : c.o.arah === 'kiri' ? -1 : 1,
    n = Math.floor(max(0, u) / 0.8),
    f = max(0, u) / 0.8 - n,
    x = a * 0.26 * (n + smooth(min(1, f * 1.6))),
    g = sin(u * 7.8);
  return {
    geser: [x, 0, 0],
    k: jeda(u, -0.3, c.lama + 0.3, 0.3),
    pose: {
      lean: -a * (15 + 3 * g),
      bob: -0.16,
      putar: a * 30,
      toleh: a * 24,
      ...wajah(c, MARAH, GARANG),
      lenA: { to: [a * 0.72 + 0.1, 0.62] },
      lenB: { to: [a * 0.72 - 0.1, 0.46] },
      telapakA: [0.16, 0.05 * max(0, g), 0],
      telapakB: [-0.2, 0.05 * max(0, -g), 0],
    },
  };
}
function panjat(u, c) {
  const v = c.o.naik ?? 0.8,
    n = Math.floor(max(0, u) / 0.55),
    f = max(0, u) / 0.55 - n,
    y = v * 0.55 * (n + smooth(min(1, f * 1.5))),
    g = n % 2 ? 1 : -1;
  return {
    geser: [0.06 * g, y, 0],
    k: jeda(u, 0, c.lama + 0.3, 0.2),
    pose: {
      lean: 5 * g,
      dongak: 0.6,
      toleh: 6 * g,
      alis: [0.1, -12],
      mulut: 'E',
      lenA: { to: [0.72, g > 0 ? 1.5 : 0.95] },
      lenB: { to: [-0.72, g > 0 ? 0.95 : 1.5] },
      telapakA: [0.18, g > 0 ? 0.05 : 0.45, -20],
      telapakB: [-0.18, g > 0 ? 0.45 : 0.05, 20],
    },
  };
}
function merangkak(u, c) {
  const a = c.o.arah === 'kiri' ? -1 : 1,
    g = sin(u * 5);
  return {
    geser: [a * 0.45 * max(0, u), 0, 0],
    k: jeda(u, 0, c.lama + 0.3, 0.25),
    pose: {
      bob: -0.44 + 0.05 * abs(g),
      lean: -a * 34,
      putar: a * 40,
      toleh: a * 20,
      dongak: 0.3,
      ...(c.monster
        ? { mulut: 'seringai' }
        : { alis: [0.4, 6], mulut: 'diam', lenA: { to: [a * 0.5 + 0.25 * g, 0.12] }, lenB: { to: [a * 0.5 - 0.25 * g, 0.12] } }),
    },
  };
}
function peluk(u, c) {
  const s = c.s,
    k = ramp(u, -0.5, 0.05),
    pel = c.peran === 'pelaku',
    d = c.dia ? abs(c.dia[0] - c.saya[0]) : 1.4,
    maju = pel ? max(0, d - 0.95 * (c.skala + 0.15)) * k : 0;
  return {
    geser: [s * maju, 0, pel ? 0.12 * k : 0],
    k: k * (1 - ramp(u, c.lama, c.lama + 0.4)),
    pose: {
      lean: (pel ? -s : s) * 7,
      putar: (pel ? s : -s) * 26,
      kepala: (pel ? -s : s) * 6,
      alis: [0.7, 10],
      mata: u > 0.35 ? 'kedip' : 'buka',
      mulut: 'senyum',
      ...(c.monster
        ? { mulut: 'tutup' }
        : {
            [(pel ? s : -s) > 0 ? 'lenA' : 'lenB']: { to: [(pel ? s : -s) * 0.62, 0.55] },
            [(pel ? s : -s) > 0 ? 'lenB' : 'lenA']: { to: [(pel ? s : -s) * 0.4, 0.36] },
          }),
    },
  };
}
function terhempas(u, c) {
  const a = c.o.arah === 'kiri' ? -1 : 1,
    g = sin(u * 9),
    x = a * (0.1 * max(0, u) + 0.12 * max(0, u - 0.6) ** 1.5);
  return {
    geser: [x, 0.03 * abs(g), 0],
    k: jeda(u, 0, c.lama + 0.4, 0.2),
    pose: {
      lean: -a * (17 + 4 * g) * -1,
      putar: -a * 22,
      toleh: -a * 20,
      bob: -0.14,
      angin: 3,
      ...wajah(c, { ...TAKUT, alis: [0.5, 14], lenA: { to: [0.62, 0.95 + 0.12 * g] }, lenB: { to: [-0.55, 0.9 - 0.12 * g] } }, CIUT),
      telapakA: [0.24, 0, 0],
      telapakB: [-0.22, 0, 0],
    },
  };
}
function jatuh(u, c) {
  const a = c.o.arah === 'kiri' ? -1 : 1,
    g = sin(u * 15);
  if (c.o.ke === 'bawah') {
    const y = -3.6 * max(0, u - 0.25) ** 2;
    return {
      geser: [a * 0.5 * ramp(u, 0, 0.5), y, 0],
      putar: -a * 40 * max(0, u - 0.2),
      k: ramp(u, 0, 0.15),
      pose: {
        ...TAKUT,
        lenA: { to: [0.85, 0.95 + 0.25 * g] },
        lenB: { to: [-0.85, 0.95 - 0.25 * g] },
        telapakA: [0.12, 0.1 + 0.1 * g, -20],
        telapakB: [-0.12, 0.1 - 0.1 * g, 20],
        ...(c.monster ? { ...CIUT, mulut: 'raung' } : {}),
      },
    };
  }
  const H = typeof c.o.dari === 'number' ? c.o.dari : 4.2,
    T = waktuJatuh(c.o),
    v = clamp(u / T),
    y = H * (1 - v * v),
    B = baring(ramp(u, T * 0.45, T + 0.04), a, c),
    n = u - T;
  return {
    geser: [B.geser[0], y + B.geser[1] + 0.12 * abs(pantul(n, 13, 5)), 0],
    putar: B.putar + (n < 0 ? -a * 12 * g * (1 - v) : 0),
    k: 1,
    pose:
      n < 0
        ? {
            ...wajah(c, TAKUT, { ...CIUT, mulut: 'raung' }),
            telapakA: [0.14, 0.1 + 0.1 * g, -20],
            telapakB: [-0.14, 0.1 - 0.1 * g, 20],
            ...(c.monster ? {} : { lenA: { to: [0.85, 1.0 + 0.2 * g] }, lenB: { to: [-0.85, 1.0 - 0.2 * g] } }),
          }
        : {
            lean: 0,
            ...wajah(
              c,
              { alis: [0.4, 16], mata: n < 0.5 ? 'kedip' : 'buka', mulut: 'E', lenA: { to: [0.62, 0.55] }, lenB: { to: [-0.62, 0.3] } },
              CIUT,
            ),
          },
  };
}
function tumbang(u, c) {
  const a = c.peran === 'korban' ? c.s : c.o.arah === 'kiri' ? -1 : 1,
    limbung = ramp(u, 0, 0.3),
    r = easeIn(lin(u, 0.18, 0.72), 2),
    B = baring(r, a, c),
    n = u - 0.72;
  return {
    geser: [B.geser[0] + a * 0.2 * limbung, B.geser[1] * 0.8 + 0.08 * abs(pantul(n, 13, 5)), -0.5 * r],
    putar: B.putar * (c.monster ? 0.96 : 1),
    k: ramp(u, 0, 0.1),
    pose: {
      lean: a * -6 * limbung * (1 - r),
      kepala: a * -9 * limbung,
      ...wajah(
        c,
        {
          alis: [0.6, 16],
          mulut: u < 0.6 ? 'kaget' : 'diam',
          mata: u > 0.85 ? 'kedip' : 'buka',
          lenA: { to: [0.6, 0.4] },
          lenB: { to: [-0.6, 0.5] },
        },
        {
          ...CIUT,
          mulut: u < 0.75 ? 'raung' : 'lemas',
          buka: 1.2 * (1 - ramp(u, 0.8, 1.15)) + 0.03,
          lenA: { to: [1.6, 2.6], bend: 1 },
          lenB: { to: [-1.6, 2.6], bend: -1 },
        },
      ),
    },
  };
}
function lompat(u, c) {
  const T = 0.72,
    q = Array.isArray(c.o.ke) ? c.o.ke : c.dia ? [c.dia[0] - c.s * 0.9, c.dia[1], c.dia[2]] : [c.saya[0] + 0.9, 0, c.saya[2]],
    v = clamp(u / T),
    jok = jeda(u, -0.3, 0.02, 0.18),
    darat = u > T ? Math.exp(-(u - T) * 7) : 0,
    d = q.map((x, i) => x - c.saya[i]);
  return {
    geser: [d[0] * v, d[1] * v + (c.o.tinggi ?? 1.5) * 4 * v * (1 - v), d[2] * v],
    k: ramp(u, -0.3, -0.12) * (1 - ramp(u, T + 0.2, T + 0.6)),
    pose: {
      bob: -0.3 * jok - 0.26 * darat,
      lean: -Math.sign(d[0] || 1) * (9 * jok + 9 * sin(Math.PI * v)),
      ...wajah(
        c,
        {
          ...MARAH,
          telapakA: [0.16 * sin(Math.PI * v), 0.22 * sin(Math.PI * v), 0],
          telapakB: [-0.1 * sin(Math.PI * v), 0.12 * sin(Math.PI * v), 0],
          ...(c.isi.A ? {} : { lenA: { to: [0.72, lerp(0.1, 0.98, sin(Math.PI * v))] } }),
          ...(c.isi.B ? {} : { lenB: { to: [-0.72, lerp(0.1, 0.9, sin(Math.PI * v))] } }),
        },
        GARANG,
      ),
    },
  };
}
function muncul(u, c) {
  const dari = c.o.dari ?? 'bawah',
    k = easeOut(lin(u, 0, 0.85), 2.2),
    H = c.tinggi * 1.05,
    g = dari === 'bawah' ? [0, -H * (1 - k), 0] : dari === 'atas' ? [0, 5.5 * (1 - k), 0] : [0, 0, -5 * (1 - k)];
  return {
    geser: g,
    tampak: u >= 0,
    k: 1 - ramp(u, 1.2, 1.7),
    pose: wajah(
      c,
      { ...TAKUT, alis: [0.4, 0] },
      {
        buka: ramp(u, 0.6, 0.82) * 1.1 + 0.03,
        ...(u > 0.8 ? { mulut: 'raung', alis: [0, 24] } : { mulut: 'tutup' }),
        lenA: { to: [1.5, lerp(1.0, 2.6, ramp(u, 0.55, 0.95))], bend: 1, wrist: 60 },
        lenB: { to: [-1.5, lerp(1.0, 2.6, ramp(u, 0.55, 0.95))], bend: -1, wrist: -60 },
      },
    ),
  };
}
function tenggelam(u, c) {
  const k = clamp(u / max(0.6, c.lama - 0.15)),
    e = k * k * (3 - 2 * k) * 0.6 + k * 0.4,
    w = sin(u * 9) * (1 - 0.5 * k);
  return {
    geser: [0.07 * w, -1.12 * c.tinggi * e, 0],
    tampak: k < 0.995,
    k: ramp(u, 0, 0.3),
    pose: {
      lean: 7 * w,
      dongak: 0.5 * k,
      ...wajah(c, { ...TAKUT, lenA: { to: [0.5 + 0.1 * w, 1.35] }, lenB: { to: [-0.5 + 0.1 * w, 1.3] } }, CIUT),
    },
  };
}
function renang(u, c) {
  const v = c.o.naik ?? -0.8,
    d = v * clamp(u, 0, c.lama),
    w = u * 7,
    a = 0.5 * sin(w * 0.6);
  return {
    geser: [0.12 * sin(u * 2), d, 0],
    k: ramp(u, -0.01, 0.2),
    pose: {
      dongak: v < 0 ? -0.6 : 0.7,
      lean: 6 * sin(u * 2.4),
      telapakA: [0.1, 0.12 + 0.13 * sin(w), -30],
      telapakB: [-0.1, 0.12 - 0.13 * sin(w), -30],
      ...wajah(c, { alis: [0.1, -10], mulut: 'M' }, GARANG),
      lenA: { to: [0.82 + 0.08 * a, 0.58 + a] },
      lenB: { to: [-0.82 - 0.08 * a, 0.58 + a] },
    },
  };
}

/** Baca SHOT.aksi semua shot. Kesalahan tulis langsung jadi kalimat yang bisa dibetulkan. */
export function bacaAksi({ SHOT, TOKOH = {}, mulai, akhir, format = 'portrait' }) {
  const semua = [];
  SHOT.forEach((s, i) => {
    const lihat = [s.lihat].flat().filter((n) => n in TOKOH),
      L = [];
    (s.aksi ?? []).forEach((x, no) => {
      const [d, jenis, o = {}] = x,
        di = `SHOT ${i + 1}, aksi ${no + 1}`;
      if (typeof d !== 'number' || typeof jenis !== 'string') throw new Error(`${di}: tulis [detik, 'nama', { siapa, ke }]`);
      const J = Object.hasOwn(AKSI, jenis) && AKSI[jenis];
      if (!J) throw new Error(`${di}: "${jenis}" tidak ada. Ada: ${NAMA_AKSI.join(', ')}`);
      const salah = Object.keys(o).filter((k) => !OPSI.includes(k));
      if (salah.length && jenis !== 'sembur')
        throw new Error(`${di}: pilihan "${salah.join(', ')}" tidak dikenal. Ada: ${OPSI.join(', ')}`);
      const siapa = o.siapa ?? lihat[0] ?? Object.keys(TOKOH)[0],
        ke = J.dua ? (o.ke ?? lihat.find((n) => n !== siapa)) : typeof o.ke === 'string' && o.ke in TOKOH ? o.ke : undefined;
      if (!J.tanpaBadan && !J.semua)
        for (const n of [siapa, ...(J.dua ? [ke] : [])])
          if (!(n in TOKOH)) throw new Error(`${di}: ${jenis} butuh siapa${J.dua ? ' dan ke' : ''} yang ada di TOKOH, bukan "${n}"`);
      if (jenis === 'putus' && typeof TOKOH[siapa] !== 'function') throw new Error(`${di}: putus hanya untuk monster`);
      const t0 = mulai[i] + d,
        berikut = (s.aksi ?? [])
          .filter(
            (y) =>
              y[0] > d &&
              !AKSI[y[1]]?.semua &&
              !AKSI[y[1]]?.tanpaBadan &&
              [y[2]?.siapa ?? siapa, y[2]?.ke].some((n) => n === siapa || (ke && n === ke)),
          )
          .map((y) => y[0] - (AKSI[y[1]]?.awal ?? 0)),
        habis = min(akhir(i) - mulai[i], ...berikut),
        lama = o.lama ?? J.lama ?? max(0.3, habis - d);
      L.push({ i, no, jenis, J, o, siapa, ke, t0, lama, d, sisa: akhir(i) - t0 - lama });
    });
    semua.push(L.sort((a, b) => a.t0 - b.t0));
  });
  return semua;
}
export const monsterkah = (q) => typeof q === 'function' && !!q.monster;

/** Mesin aksi satu film. bantu = { letak(n, t, i), tinggi(n), skala(n), isi(n, h, t, i), sambung(i) }. */
export function mesinAksi({ SHOT, TOKOH = {}, mulai, akhir, format, bantu }) {
  const daftar = bacaAksi({ SHOT, TOKOH, mulai, akhir, format }),
    ada = daftar.some((L) => L.length),
    mon = (n) => monsterkah(TOKOH[n]);
  /** Urutan geseran: aksi yang sudah selesai meninggalkan akibatnya (terlempar tetap di sana) sampai bangkit atau shot berikutnya. */
  const hitung = (n, t, i, sebelum = 1e9) => {
    const o = { geser: [0, 0, 0], putar: 0, lapis: [], tangan: [], benda: {}, lepas: {}, tampak: true, besar: 1 };
    const L = daftar[i];
    if (!L?.length) return o;
    const p0 = bantu.letak(n, t, i);
    if (!p0) return o;
    let bangun = 1;
    for (const a of L) if (a.J.bangkit && a.siapa === n) bangun *= 1 - ramp(t, a.t0, a.t0 + 0.75);
    for (const a of L) {
      if (a.no === sebelum) break;
      const J = a.J;
      if (J.tanpaBadan) continue;
      const peran = a.siapa === n && !J.semua ? 'pelaku' : a.ke === n ? 'korban' : J.semua ? 'semua' : null;
      if (!peran) continue;
      const u = t - a.t0;
      if (
        u < -(J.awal ?? 0) &&
        a.jenis !== 'muncul' &&
        a.jenis !== 'jatuh' &&
        !(a.jenis === 'seret' && a.o.arah === 'turun' && peran === 'pelaku')
      )
        continue;
      const lain = peran === 'pelaku' ? a.ke : a.siapa,
        q0 = lain && lain !== n ? bantu.letak(lain, t, i) : null,
        dia = q0 && letakSaat(lain, a, i),
        saya = letakSaat(n, a, i),
        s = a.ke && q0 ? Math.sign((peran === 'pelaku' ? dia[0] - saya[0] : saya[0] - dia[0]) || 1) : a.o.arah === 'kiri' ? -1 : 1,
        tg = bantu.tinggi(n),
        tgD = lain in TOKOH ? bantu.tinggi(lain) : tg,
        dada = (x, h) => [x[0], x[1] + 0.42 * h, x[2]];
      const c = {
        peran,
        s,
        saya,
        dia,
        tinggi: tg,
        tinggiDia: tgD,
        tinggiDua: min(tg, tgD) * (mon(a.siapa) ? 1 : 0.6),
        skala: bantu.skala(n),
        monster: mon(n),
        lama: a.lama,
        sisa: a.sisa,
        o: a.o,
        t,
        tangan: a.o.tangan,
        dadaDia: dia && dada(dia, tgD),
        isi: { A: bantu.isi(n, 'A', t, i), B: bantu.isi(n, 'B', t, i) },
      };
      if (dia) {
        const [K, P] = peran === 'korban' ? [saya, dia] : [dia, saya],
          hK = peran === 'korban' ? tg : tgD;
        c.tengah = [lerp(K[0], P[0], 0.3), K[1] + 0.44 * hK, max(K[2], P[2])];
      }
      if (J.jalan) c.jalur = jalur(a, n, peran, saya);
      const r = J.main(u, c);
      if (r.tampak === false) o.tampak = false;
      if (a.o.besar && peran === 'pelaku') o.besar = a.o.besar;
      const f = a.jenis === 'bangkit' ? 1 : bangun,
        w = r.geser ?? [0, 0, 0];
      o.geser = o.geser.map((x, j) => x + w[j] * (j === 1 || r.putar ? f : 1));
      o.putar += (r.putar ?? 0) * f;
      const k = clamp(r.k ?? 1) * f;
      if (k > 0.001 && r.pose) o.lapis.push([r.pose, k]);
      if (k > 0.05 && r.tangan) o.tangan.push([r.tangan, k]);
      for (const h in r.benda ?? {}) o.benda[h] = r.benda[h] * k;
      if (r.lepas) o.lepas[r.lepas] = { u, s };
    }
    return o;
  };
  /** Letak seseorang tepat sebelum aksi ini mulai, supaya aksi kedua menyambung akibat aksi pertama. */
  const simpan = new Map(),
    letakSaat = (n, a, i) => {
      const k = `${n}:${i}:${a.no}`;
      let v = simpan.get(k);
      if (!v) {
        const t = max(mulai[i], a.t0 - (a.J.awal ?? 0)),
          p = bantu.letak(n, t, i) ?? [0, 0, 0],
          idx = daftar[i].indexOf(a),
          g = [0, 0, 0];
        if (idx > 0) {
          const h = hitung(n, t, i, a.no);
          h.geser.forEach((x, j) => {
            g[j] = x;
          });
        }
        simpan.set(k, (v = p.map((x, j) => x + (j === 1 && h1(n, a, i) ? 0 : g[j]))));
      }
      return v;
    },
    h1 = () => false;
  /** Jalur lari: ditulis penulis, atau bawaan: tegak = ke arah kamera (pemburunya menjulang di belakang), landscape = melintang. */
  const jalur = (a, n, peran, saya) => {
    const p2 = (x, j) => (typeof x === 'number' ? [x, saya[2]] : Array.isArray(x) ? [x[0], x.at(-1)] : j),
      arah = a.o.arah ?? (format === 'landscape' ? 'kanan' : 'depan'),
      V = {
        depan: [
          [saya[0], -5.5],
          [saya[0], 0.6],
        ],
        dalam: [
          [saya[0], 0.6],
          [saya[0], -5],
        ],
        kanan: [
          [-3.4, saya[2]],
          [3.0, saya[2]],
        ],
        kiri: [
          [3.4, saya[2]],
          [-3.0, saya[2]],
        ],
      }[arah] ?? [
        [-3.4, saya[2]],
        [3.0, saya[2]],
      ],
      A = p2(a.o.dari, V[0]),
      B = p2(a.o.sampai, V[1]);
    if (!a.ke || peran === 'korban') return { a: A, b: B };
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1,
      ux = (B[0] - A[0]) / d,
      uz = (B[1] - A[1]) / d,
      j0 = (a.o.jarak ?? 1.9) + 1.0,
      j1 = a.o.jarak ?? 1.9,
      geserX = abs(uz) > abs(ux) ? 0.85 : 0;
    return { a: [A[0] - ux * j0 + geserX, A[1] - uz * j0], b: [B[0] - ux * j1 + geserX, B[1] - uz * j1] };
  };
  /** Shot baru di take yang sama tidak boleh membuat badan meloncat: akibat aksi shot sebelumnya (terbaring, terdorong, lengan terangkat) dilepas pelan dalam setengah detik. */
  const LEPAS = 0.5,
    jembatani = (n, t, i, v) => {
      if (!i || !bantu.sambung?.(i) || t >= mulai[i] + LEPAS || !daftar[i - 1]?.length) return v;
      const w = 1 - ramp(t, mulai[i], mulai[i] + LEPAS);
      let q = akhirnya.get(`${n}:${i}`);
      if (!q) akhirnya.set(`${n}:${i}`, (q = hitung(n, mulai[i] - 1e-3, i - 1)));
      const o = {
        ...v,
        geser: v.geser.map((x, c) => x + w * q.geser[c]),
        putar: v.putar + w * q.putar,
        besar: lerp(v.besar, q.besar, w),
        lapis: [...q.lapis.map(([p, k]) => [p, k * w]), ...v.lapis.map(([p, k]) => [p, k * (1 - w)])],
        tangan: [...q.tangan.map(([p, k]) => [p, k * w]), ...v.tangan.map(([p, k]) => [p, k * (1 - w)])],
        benda: {},
      };
      for (const h of new Set([...Object.keys(q.benda), ...Object.keys(v.benda)]))
        if (h in v.benda) o.benda[h] = q.benda[h] === undefined ? v.benda[h] : lerp(v.benda[h], q.benda[h], w);
      return o;
    },
    akhirnya = new Map();
  const ingat = new Map(),
    aksi = (n, t, i) => {
      const perlu = i > 0 && bantu.sambung?.(i) && daftar[i - 1]?.length && t < mulai[i] + LEPAS;
      if (!daftar[i]?.length && !perlu) return null;
      const k = `${n}:${i}:${t}`;
      let v = ingat.get(k);
      if (!v) {
        v = jembatani(n, t, i, hitung(n, t, i));
        if (ingat.size > 400) ingat.delete(ingat.keys().next().value);
        ingat.set(k, v);
      }
      return v;
    };
  /** Guncangan kamera dan kilat dari semua benturan di shot ini. */
  const bentur = daftar.map((L) =>
    L.flatMap((a) => (a.J.bentur?.(a.o, a.lama, mon(a.siapa)) ?? []).map(([d, k]) => [a.t0 + d, k * (a.o.kuat ?? 1)])),
  );
  const guncang = (t, i) => {
      let x = 0,
        y = 0,
        r = 0;
      for (const [a, k] of bentur[i] ?? [])
        if (t >= a && t < a + 0.6) {
          const u = t - a,
            e = k * 0.12 * Math.exp(-u * 8);
          x += e * sin(u * 61 + 0.4);
          y += e * Math.cos(u * 53);
          r += e * 2.2 * sin(u * 47);
        }
      return [x, y, r];
    },
    kilat = (t, i) => {
      let k = 0;
      for (const a of daftar[i] ?? [])
        if (a.J.kilat || a.jenis === 'ayun') {
          const u = t - a.t0;
          if (u >= 0 && u < 1.2) k += (a.J.kilat ? 1 : 0.4) * Math.exp(-u * 5);
        }
      return k;
    };
  const di = (x, a, t, i, kakinya) => {
    if (Array.isArray(x)) return x;
    const n = x === 'korban' ? (a.ke ?? a.siapa) : x === 'pelaku' ? a.siapa : x,
      p = bantu.letak(n, t, i);
    if (!p) return [0, 1.5, 0.3];
    const h = aksi(n, t, i),
      g = h?.geser ?? [0, 0, 0],
      T = n in TOKOH ? bantu.tinggi(n) : 0.8;
    return [p[0] + g[0], p[1] + g[1] + (kakinya ? 0.1 : 0.5 * T), p[2] + g[2] + 0.45];
  };
  /** Semua semburan yang masih hidup di detik t. */
  const butir = (t, i) =>
    (daftar[i] ?? []).flatMap((a) =>
      (a.J.butir?.(a.o, a.lama, mon(a.siapa)) ?? [])
        .map(([d, jenis, x, q = {}], k) => ({ d: a.t0 + d, jenis, x, q, a, k }))
        .filter((b) => t > b.d && t < b.d + 2.6)
        .map(({ d, jenis, x, q, a: A, k }) => {
          const {
              kaki: kk,
              dy = 0,
              besar: _b,
              hasil: _h,
              dari: _d,
              sampai: _s,
              arah: _a,
              bisu: _u,
              di: _,
              jenis: __,
              siapa: ___,
              ke: ____,
              lama: _____,
              ...lain
            } = q,
            p = di(x, A, d, i, kk);
          return { t: d, jenis, at: [p[0], p[1] + dy, p[2]], seed: i * 31 + A.no * 7 + k, ...lain };
        }),
    );
  const bunyi = daftar.flatMap((L) =>
    L.flatMap((a) =>
      a.o.bisu
        ? []
        : (a.J.bunyi?.(a.o, a.lama, mon(a.siapa)) ?? []).map(([d, n, k, lain]) => ({ t: a.t0 + d, bunyi: n, keras: k, i: a.i, ...lain })),
    ),
  );
  const busur = (t, i) =>
    (daftar[i] ?? [])
      .filter((a) => a.J.busur && t > a.t0 - 0.16 && t < a.t0 + 0.2)
      .map((a) => {
        const s = letakSaat(a.siapa, a, i),
          d = letakSaat(a.ke, a, i);
        return {
          at: [s[0] + 0.3 * Math.sign(d[0] - s[0] || 1), s[1] + 0.5 * bantu.tinggi(a.siapa), s[2] + 0.6],
          s: Math.sign(d[0] - s[0] || 1),
          k: lin(t, a.t0 - 0.16, a.t0 + 0.04),
          pudar: 1 - ramp(t, a.t0 + 0.05, a.t0 + 0.2),
        };
      });
  /** Lengan monster yang lepas: melayang dari bahunya, jatuh, lalu tergeletak. */
  const lengan = (t, i) => {
    const a = (daftar[i] ?? []).find((x) => x.jenis === 'putus');
    if (!a || t < a.t0) return null;
    const u = t - a.t0,
      p = letakSaat(a.siapa, a, i),
      k = bantu.skala(a.siapa),
      v = min(u, 0.62),
      y = max(0.42 * k, p[1] + 1.95 * k + 0.5 * v - 6 * v * v);
    return { siapa: a.siapa, at: [p[0] - 0.55 * k, y, p[2] + 1.15], putar: -0.25 - (1.35 * v) / 0.62, skala: k };
  };
  return { ada, lengan, daftar, aksi, guncang, kilat, butir, bunyi, busur };
}
/** Bunyi bawaan tiap aksi untuk CUE, tanpa menunggu gambar. */
export function bunyiAksi({ SHOT, TOKOH = {}, mulai, akhir }) {
  try {
    return mesinAksi({ SHOT, TOKOH, mulai, akhir, bantu: { letak: () => [0, 0, 0], tinggi: () => 3, skala: () => 1, isi: () => false } })
      .bunyi;
  } catch {
    return [];
  }
}
