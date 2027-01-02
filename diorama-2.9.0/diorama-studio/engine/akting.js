// Akting di atas pose biasa: tatapan, kedip, gerak diam, susulan kain, bicara, emosi, tempo, langkah. Semua fungsi murni dari t, tanpa GL, tanpa state.
// Aturan utama: apa yang ditulis penulis di fnPose selalu menang; lapisan di sini hanya mengisi kanal yang tidak ditulis (lihat rakit).
import { clamp, lerp, smooth, ramp, spring, hash, track } from './util.js';
import { kernel, goyang, membal, gepeng, antisipasi } from './pegas.js';
export { pegas, membal, gepeng, antisipasi, lompat, goyang } from './pegas.js';
const R = Math.PI / 180,
  FPS = 30,
  angka = (v) => typeof v === 'number',
  objek = (v) => v && typeof v === 'object' && !Array.isArray(v);
const pilih = (T, n, jenis) => {
  const v = T[n];
  if (!v) throw new Error(`${jenis} "${n}" tidak ada. Pilihan: ${Object.keys(T).join(', ')}`);
  return v;
};

// ---------- campur pose ----------
/** Tangan santai di sisi badan; dipakai kalau tidak ada yang mengisi lenA/lenB. */
export const SANTAI = { lenA: { to: [0.48, 0.06], bend: 1, wrist: 6 }, lenB: { to: [-0.47, 0.06], bend: -1, wrist: -6 } };
function campurNilai(a, b, k, nama = '') {
  if (a === undefined) a = nol(b, nama);
  if (b === undefined) b = nol(a, nama);
  if (a === b) return b;
  if (angka(a) && angka(b)) return lerp(a, b, k);
  if (Array.isArray(a) && Array.isArray(b)) return b.map((v, i) => campurNilai(a[i], v, k));
  if (objek(a) && objek(b)) {
    if (nama.startsWith('len') && !(a.to && b.to)) throw new Error(`${nama}: untuk dicampur kedua pose harus memakai { to, bend, wrist }`);
    const o = {};
    for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = campurNilai(a[q], b[q], k);
    return o;
  }
  if (nama.startsWith('len')) throw new Error(`${nama}: jangan campur { to } dengan sudut sendi [bahu, siku]; pakai satu bentuk`);
  return k < 0.5 ? a : b;
}
const nol = (v, nama) =>
  nama === 'lenA' || nama === 'lenB'
    ? SANTAI[nama]
    : angka(v)
      ? 0
      : Array.isArray(v)
        ? v.map((x) => nol(x))
        : objek(v)
          ? Object.fromEntries(Object.entries(v).map(([q, x]) => [q, nol(x)]))
          : v;
/** Campur dua pose, termasuk tangan { to }, susul, dan tanda. k boleh angka atau fungsi (namaKanal) => angka, dan boleh sedikit di luar 0..1 (lewatan). */
export function campur(a, b, k) {
  const o = {};
  for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = campurNilai(a[q], b[q], angka(k) ? k : k(q), q);
  return o;
}
const MUKA = new Set(['alis', 'mata', 'mulut', 'mata2', 'pipi']),
  TANGAN = new Set(['lenA', 'lenB', 'tanganA', 'tanganB']),
  TAPAK = new Set(['telapakA', 'telapakB', 'at', 'tanda']);

// ---------- emosi ----------
const T2 = (ax, ay, aw, bx, by, bw, ba = 1, bb = -1) => ({
  lenA: { to: [ax, ay], bend: ba, wrist: aw },
  lenB: { to: [bx, by], bend: bb, wrist: bw },
});
const DASAR = {
  mundur: 0,
  miring: 0,
  lean: 0,
  bob: 0,
  angkatBahu: 0,
  kepala: 0,
  dongak: 0,
  berat: 0,
  leher: [0, 0],
  alis: [0, 0],
  mata: 'buka',
  mulut: 'diam',
  pipi: 0,
  tanganA: 'lepas',
  tanganB: 'lepas',
  tanda: { airmata: 0, keringat: 0, merah: 0, pucat: 0 },
  ...SANTAI,
};
const GERAK = { napas: 0.011, laju: 0.5, goyang: 0.5, gigil: 0, lirik: 0.1, kedip: 2.8, tumpuan: 0.35, alis: 1, kepala: 1, tangan: 1 };
const E = (arti, tempo, pose, gerak = {}, masuk = 'biasa') => ({
  arti,
  tempo,
  masuk,
  pose: { ...DASAR, ...pose, tanda: { ...DASAR.tanda, ...pose.tanda } },
  gerak: { ...GERAK, ...gerak },
});
/**
 * tempo: laju perubahan pose (1 biasa, 0,6 lamban, 1,6 cepat). pose: postur utuh; `mundur` = derajat menjauhi lawan (negatif = mencondong ke lawan), `miring` = kepala.
 * alis: [naik, miring]; miring positif = ujung dalam naik (cemas, sedih), negatif = mengerut (marah, tekad).
 * gerak: napas (besar), laju (napas per detik), goyang (derajat), gigil, lirik, kedip (rata-rata detik antarkedip), tumpuan, lalu kuatnya tekanan bicara di alis, kepala, tangan.
 */
export const EMOSI = {
  netral: E('tenang, siap', 1, {}),
  takut: E(
    'mengecil, menjauh, tangan melindungi dada',
    1.35,
    {
      mundur: 6,
      bob: -0.045,
      angkatBahu: 0.045,
      dongak: 0.05,
      alis: [0.95, 15],
      mulut: 'gigil',
      leher: [0, -0.4],
      ...T2(0.2, 0.46, 160, -0.2, 0.42, -160),
      tanganA: 'kepal',
      tanganB: 'kepal',
      tanda: { keringat: 0.6, pucat: 0.6 },
    },
    { napas: 0.016, laju: 0.95, goyang: 0.35, gigil: 0.35, lirik: 0.3, kedip: 1.7, tumpuan: 0.1, kepala: 0.6, tangan: 0.5 },
  ),
  kaget: E(
    'membuka lebar, badan terlempar ke belakang',
    2,
    {
      mundur: 8,
      bob: 0.02,
      angkatBahu: 0.05,
      dongak: 0.25,
      alis: [1.4, 6],
      mulut: 'kaget',
      ...T2(0.74, 0.92, 160, -0.74, 0.88, -160, -1, 1),
      tanganA: 'buka',
      tanganB: 'buka',
      tanda: { pucat: 0.3 },
    },
    { napas: 0.005, laju: 0.7, goyang: 0.2, lirik: 0.05, kedip: 5, tumpuan: 0, kepala: 0.8 },
    'hentak',
  ),
  marah: E(
    'maju, dagu turun, tangan mengepal',
    1.25,
    {
      mundur: -7,
      bob: -0.02,
      angkatBahu: 0.04,
      dongak: -0.18,
      alis: [-0.55, -20],
      mulut: 'M',
      leher: [0, 0.5],
      ...T2(0.56, 0.12, 12, -0.56, 0.12, -12),
      tanganA: 'kepal',
      tanganB: 'kepal',
      tanda: { merah: 0.7 },
    },
    { napas: 0.02, laju: 0.75, goyang: 0.3, gigil: 0.08, lirik: 0.04, kedip: 4.6, tumpuan: 0.15, alis: 1.2, kepala: 1.5, tangan: 1.4 },
  ),
  sedih: E(
    'berat, layu, pandangan jatuh',
    0.6,
    {
      mundur: 1,
      bob: -0.05,
      angkatBahu: -0.03,
      miring: 5,
      dongak: -0.5,
      alis: [0.35, 20],
      mata: 'separuh',
      mulut: 'sedih',
      leher: [0, 0.4],
      ...T2(0.3, 0.02, 0, -0.3, 0.02, 0),
      tanda: { airmata: 0.6 },
    },
    { napas: 0.013, laju: 0.3, goyang: 0.35, lirik: 0.05, kedip: 2.4, tumpuan: 0.2, alis: 0.7, kepala: 0.6, tangan: 0.4 },
  ),
  gembira: E(
    'terbuka, ringan, dada naik',
    1.3,
    {
      mundur: -2,
      bob: 0.015,
      angkatBahu: 0.02,
      miring: -4,
      dongak: 0.25,
      alis: [0.75, 3],
      mulut: 'senyum',
      pipi: 0.8,
      ...T2(0.8, 0.78, 125, -0.8, 0.72, -125, -1, 1),
      tanganA: 'buka',
      tanganB: 'buka',
      tanda: { merah: 0.15 },
    },
    { napas: 0.013, laju: 0.65, goyang: 1, lirik: 0.12, kedip: 2.4, tumpuan: 0.7, alis: 1.2, kepala: 1.3, tangan: 1.4 },
  ),
  malu: E(
    'mengecil, muka berpaling, tangan bertaut',
    0.85,
    {
      mundur: 3,
      bob: -0.03,
      angkatBahu: 0.04,
      miring: 8,
      dongak: -0.4,
      alis: [0.45, 12],
      mulut: 'M',
      pipi: 0.5,
      ...T2(0.1, 0.16, -20, -0.1, 0.14, 20),
      tanganA: 'genggam',
      tanganB: 'genggam',
      tanda: { merah: 0.8 },
    },
    { goyang: 0.8, lirik: 0.25, kedip: 1.9, tumpuan: 0.6, alis: 0.8, kepala: 0.7, tangan: 0.3 },
  ),
  ragu: E(
    'kepala miring, satu tangan dekat dagu',
    0.8,
    {
      mundur: 3,
      miring: 7,
      dongak: 0.05,
      alis: [0.35, 9],
      mulut: 'M',
      ...T2(0.16, 0.6, 165, -0.2, 0.26, 60),
      tanganA: 'tunjuk',
      tanganB: 'lepas',
    },
    { goyang: 0.7, lirik: 0.4, kedip: 2.1, tumpuan: 0.8, kepala: 0.8, tangan: 0.6 },
  ),
  tekad: E(
    'tegak, tenang, menatap lurus',
    1,
    {
      mundur: -3,
      bob: 0.01,
      angkatBahu: -0.02,
      dongak: -0.05,
      alis: [-0.25, -14],
      mulut: 'M',
      ...T2(0.5, 0.1, 8, -0.5, 0.1, -8),
      tanganA: 'kepal',
      tanganB: 'kepal',
    },
    { napas: 0.014, laju: 0.42, goyang: 0.2, lirik: 0.02, kedip: 4.4, tumpuan: 0.1, kepala: 1.1, tangan: 1 },
  ),
  lega: E(
    'bahu jatuh, napas panjang, senyum kecil',
    0.7,
    {
      mundur: 1,
      bob: -0.02,
      angkatBahu: -0.045,
      miring: 3,
      dongak: 0.12,
      alis: [0.4, 8],
      mata: 'sayu',
      mulut: 'senyum',
      pipi: 0.35,
      ...T2(0.12, 0.46, -100, -0.44, 0.06, -6),
      tanganA: 'buka',
    },
    { napas: 0.024, laju: 0.28, goyang: 0.6, lirik: 0.06, kedip: 2.6, tumpuan: 0.5, tangan: 0.7 },
  ),
  rindu: E(
    'memandang jauh, tangan di dada',
    0.6,
    {
      mundur: -1,
      miring: 5,
      dongak: 0.3,
      alis: [0.45, 16],
      mulut: 'diam',
      ...T2(0.42, 0.05, 4, -0.08, 0.48, 100),
      tanganB: 'buka',
      tanda: { airmata: 0.3 },
    },
    { napas: 0.015, laju: 0.3, goyang: 0.5, lirik: 0.05, kedip: 3.4, tumpuan: 0.3, alis: 0.7, kepala: 0.6, tangan: 0.5 },
  ),
  curiga: E(
    'menyipit, badan ditahan, melirik',
    0.8,
    { mundur: 4, miring: 5, dongak: -0.1, alis: [-0.3, -9], mata: 'separuh', mulut: 'M', ...T2(0.44, 0.2, 20, -0.44, 0.08, -6) },
    { goyang: 0.25, lirik: 0.3, kedip: 3.8, tumpuan: 0.2, kepala: 0.8, tangan: 0.6 },
  ),
  bangga: E(
    'dada naik, dagu naik, tangan di pinggang',
    0.9,
    {
      mundur: 2,
      bob: 0.015,
      angkatBahu: 0.01,
      dongak: 0.35,
      alis: [0.35, -3],
      mulut: 'senyum',
      pipi: 0.3,
      ...T2(0.4, 0.14, -60, -0.4, 0.14, 60),
      tanganA: 'kepal',
      tanganB: 'kepal',
    },
    { napas: 0.017, laju: 0.4, goyang: 0.5, lirik: 0.06, kedip: 3.4, tumpuan: 0.4 },
  ),
  tidur: E(
    'pejam, kepala jatuh ke dada, napas besar dan lambat',
    0.35,
    {
      mundur: -3,
      bob: -0.07,
      angkatBahu: -0.05,
      miring: 11,
      dongak: -0.6,
      alis: [0.1, 6],
      mata: 'kedip',
      mulut: 'diam',
      leher: [0, 0.5],
      ...T2(0.34, -0.02, 0, -0.34, -0.02, 0),
    },
    { napas: 0.03, laju: 0.2, goyang: 0.15, lirik: 0, kedip: 999, tumpuan: 0, alis: 0, kepala: 0, tangan: 0 },
  ),
  mabuk: E(
    'oleng, mata berat, kepala terlambat ikut',
    0.55,
    {
      mundur: 2,
      bob: -0.03,
      angkatBahu: -0.03,
      miring: 9,
      dongak: -0.1,
      alis: [0.5, 8],
      mata: 'separuh',
      mulut: 'senyum',
      leher: [0, 0.35],
      ...T2(0.5, 0.04, 10, -0.44, 0, 0),
      tanda: { merah: 0.6 },
    },
    { napas: 0.02, laju: 0.35, goyang: 3.2, lirik: 0.3, kedip: 1.3, tumpuan: 1.3, alis: 0.6, kepala: 1.4, tangan: 0.9 },
  ),
  lelah: E(
    'berat, kepala terjatuh, kedip lama',
    0.5,
    {
      bob: -0.05,
      angkatBahu: -0.045,
      miring: 6,
      dongak: -0.35,
      alis: [0.15, 8],
      mata: 'separuh',
      mulut: 'diam',
      leher: [0, 0.4],
      ...T2(0.42, 0, 0, -0.42, 0, 0),
      tanda: { keringat: 0.4 },
    },
    { napas: 0.02, laju: 0.45, goyang: 0.9, lirik: 0.04, kedip: 1.8, tumpuan: 0.6, alis: 0.5, kepala: 0.6, tangan: 0.3 },
  ),
};
/** Hanya kanal yang menggerakkan badan dan kepala; cukup untuk menghitung susulan di masa lalu. */
const RINGAN = Object.fromEntries(
  Object.entries(EMOSI).map(([n, e]) => [
    n,
    Object.fromEntries(['mundur', 'miring', 'lean', 'bob', 'kepala', 'dongak'].map((q) => [q, e.pose[q]])),
  ]),
);
/** Cara sebuah emosi masuk. Muka selalu mendahului badan; tanda di kulit paling lambat. Balikan bobot { muka, badan, tanda }. */
export const CARA = {
  biasa: (u, c) => ({ muka: ramp(u, 0, 0.26 / c), badan: ramp(u, 0.07, 0.07 + 0.5 / c), tanda: ramp(u, 0.3, 1.5) }),
  // Terlempar: 3 frame sampai, lewat, lalu tenang.
  hentak: (u) => ({
    muka: spring(u, { rise: 0.08, over: 0.1 }),
    badan: antisipasi(u, 0.05, { ambil: 0.05, mundur: 0.08, aksi: 0.15, lewat: 0.14 }),
    tanda: ramp(u, 0.1, 0.5),
  }),
  // Ditahan: yang terlihat hanya sepertiganya, sampai kunci berikutnya melepasnya.
  tahan: (u, c) => ({ muka: 0.3 * ramp(u, 0, 0.35 / c), badan: 0.35 * ramp(u, 0.1, 0.8 / c), tanda: 0.25 * ramp(u, 0.4, 1.6) }),
  // Bocor: ditahan, tapi muka terlepas sebentar dua kali, yang kedua lebih besar.
  bocor: (u, c) => {
    const p = (a, l) => ramp(u, a, a + 0.1) * (1 - ramp(u, a + 0.1 + l, a + 0.4 + l));
    return {
      muka: 0.3 * ramp(u, 0, 0.35 / c) + 0.3 * p(0.55, 0.1) + 0.5 * p(1.3, 0.25),
      badan: 0.3 * ramp(u, 0.1, 0.8 / c) + 0.15 * p(1.35, 0.25),
      tanda: 0.45 * ramp(u, 0.5, 1.6),
    };
  },
  // Meledak: tersedot 0,2 detik sebelum kuncinya, lalu lepas penuh dalam 4 frame.
  meledak: (u) => ({
    muka: antisipasi(u, 0, { ambil: 0.2, mundur: 0.12, aksi: 0.1, lewat: 0.12 }),
    badan: antisipasi(u, 0.03, { ambil: 0.22, mundur: 0.22, aksi: 0.14, lewat: 0.16 }),
    tanda: ramp(u, 0, 0.5),
  }),
};
const kunciEmosi = (e) => (typeof e === 'string' ? [[-1e6, e]] : e);
const bobotKunci = ([a, n, , cara], t) => {
  const e = pilih(EMOSI, n, 'Emosi'),
    u = t - a;
  if (a <= -1e5) return { muka: 1, badan: 1, tanda: 1 };
  return pilih(CARA, cara ?? e.masuk, 'Cara emosi')(u, e.tempo);
};
/** Campuran emosi pada detik t: [[nama, bobot], ...] dengan jumlah 1. Kunci: 'takut' atau [[detik, nama, kuat?, cara?], ...]. */
export function campuranEmosi(emosi, t) {
  let W = { [kunciEmosi(emosi)[0][1]]: 1 };
  for (const [i, k] of kunciEmosi(emosi).entries()) {
    if (!i) continue;
    const w = clamp(bobotKunci(k, t).badan);
    if (!w) continue;
    for (const q in W) W[q] *= 1 - w;
    W[k[1]] = (W[k[1]] ?? 0) + w;
  }
  return Object.entries(W).filter(([, w]) => w > 1e-6);
}
/**
 * Pose dari emosi. emosi = nama, atau kunci [[detik, nama, kuat = 1, cara?], ...]; cara: biasa, hentak, tahan, bocor, meledak.
 * hadap -1..1 = letak lawan di layar (1 = di kanan), menentukan arah mundur dan maju. Kunci pertama berlaku sejak awal.
 */
export function perasaan(emosi, t, { hadap = 0, ringan = false } = {}) {
  const K = kunciEmosi(emosi);
  if (!K?.length) throw new Error('perasaan: butuh nama emosi atau kunci [[detik, nama, kuat, cara], ...]');
  const penuh = ([, n, kuat = 1]) => {
      pilih(EMOSI, n, 'Emosi');
      const p = ringan ? RINGAN[n] : EMOSI[n].pose;
      return kuat === 1 ? p : campur(ringan ? RINGAN.netral : DASAR, p, kuat);
    },
    W = K.map((k, i) => (i ? bobotKunci(k, t) : null));
  // Mulai dari kunci terakhir yang sudah penuh; yang sebelumnya tidak lagi terlihat.
  let i0 = K.length - 1;
  const lunas = (w) => Math.abs(w.muka - 1) < 1e-5 && Math.abs(w.badan - 1) < 1e-5 && w.tanda === 1;
  while (i0 > 0 && !lunas(W[i0])) i0--;
  let P = penuh(K[i0]);
  for (let i = i0 + 1; i < K.length; i++) {
    const w = W[i];
    if (w.muka || w.badan || w.tanda) P = campur(P, penuh(K[i]), (q) => (q === 'tanda' ? w.tanda : MUKA.has(q) ? w.muka : w.badan));
  }
  const { mundur, miring, ...o } = P;
  o.lean += mundur * hadap;
  o.kepala += miring * (Math.abs(hadap) > 1e-6 ? hadap : 1) * (hadap ? 1 : 0.6);
  if (!ringan) o.pipi = clamp(o.pipi);
  return o;
}

// ---------- tatapan ----------
/** Sisa sudut yang ditanggung pupil sampai mentok, derajat; dan tinggi mata tokoh setinggi 1 dari tanah. */
const LIRIK = 16,
  MATA_Y = 2.17;
/** Arah ke titik dunia: [derajat ke kanan layar, -1..1 atas]. Sasaran di belakang tokoh dilihat lewat bahu; sisi (-1 atau 1) memaksa lewat bahu mana. */
export function arahKe(pose, titik, { tinggi = 1, mataY = MATA_Y, sisi } = {}) {
  const [x, y, z] = pose.at ?? [0, 0, 0];
  let dx = titik[0] - x;
  const dy = titik[1] - y - (mataY + (pose.bob ?? 0)) * tinggi,
    dz = titik[2] - z;
  if (sisi) dx = sisi * Math.max(Math.abs(dx), 1.2);
  const yaw = Math.atan2(dx, Math.max(dz, 0.6)) / R;
  return [clamp(yaw, -80, 80), clamp(Math.atan2(dy, Math.hypot(dx, dz) + 0.3) / R / 32, -1, 1)];
}
function sasaran(k, t, pose, o) {
  let s = k[1];
  const opsi = { ...o, ...k[2] };
  if (s === 'kamera') return [0, 0];
  if (typeof s === 'string') {
    const n = s;
    s = o.titik?.[n];
    if (!s)
      throw new Error(`tatap: sasaran "${n}" tidak ada. Pilihan: kamera, ${Object.keys(o.titik ?? {}).join(', ') || '(isi opsi titik)'}`);
  }
  if (typeof s === 'function') s = s(t);
  if (Array.isArray(s) && s.length === 2) return [clamp(s[0], -1.3, 1.3) * 60, clamp(s[1], -1, 1)];
  if (Array.isArray(s) && s.length === 3 && s.every(Number.isFinite)) return arahKe(pose, s, opsi);
  throw new Error(`tatap: sasaran harus [x, y] arah, [x, y, z] dunia, fungsi, atau nama; dapat ${JSON.stringify(k[1])}`);
}
/**
 * Mata sampai dulu (2 sampai 3 frame), kepala menyusul, badan terakhir. kunci: [[detik mata mulai pindah, sasaran, opsi?], ...]
 * sasaran: [x, y] arah (-1..1, x = 1 berarti 60 derajat ke kanan layar), [x, y, z] titik dunia, fungsi t => titik, nama di opsi.titik, atau 'kamera'.
 * opsi per kunci: { lirik: true } hanya mata yang pindah, { sisi: 1 } lewat bahu kanan. Kunci pertama berlaku sejak awal.
 * toleh, dongak, mata2, putar yang sudah ada di pose tidak diubah; pupil dihitung dari toleh yang ada.
 */
export function tatap(pose, t, o = {}) {
  const { kunci, kepala = 0.74, badan = 0.32, maks = 42, bias = 0 } = o;
  if (!kunci?.length) return pose;
  const a0 = sasaran(kunci[0], t, pose, o);
  let L = a0,
    B = a0[0],
    dip = 0;
  const mata = [[a0, 1]];
  for (const k of kunci.slice(1)) {
    const u = t - k[0];
    if (u <= 0) break;
    const a = sasaran(k, t, pose, o),
      lirik = k[2]?.lirik;
    mata.push([a, smooth(u / 0.085)]);
    if (lirik) continue;
    const jauh = Math.abs(a[0] - L[0]),
      lama = clamp(0.2 + jauh * 0.0042, 0.22, 0.5),
      kl = smooth((u - 0.07) / lama);
    dip += Math.min(1, jauh / 60) * Math.sin(Math.PI * kl);
    L = [lerp(L[0], a[0], kl), lerp(L[1], a[1], kl)];
    B = lerp(B, a[0], smooth((u - 0.15) / (lama + 0.16)));
  }
  const toleh = pose.toleh ?? clamp(L[0] * kepala, -maks, maks),
    dongak = pose.dongak ?? clamp(L[1] * 0.6 + bias - 0.14 * dip, -1, 1);
  // Pupil dicampur sesudah dibatasi, jadi loncatan jauh pun tetap terbaca 2 sampai 3 frame, bukan satu.
  let m = [0, 0];
  for (const [a, k] of mata) m = [lerp(m[0], clamp((a[0] - toleh) / LIRIK, -1, 1), k), lerp(m[1], clamp((a[1] - dongak) * 1.8, -1, 1), k)];
  // Kepala yang berputar menempuh lengkung kecil ke bawah, pupil menahan sasarannya selama kepala mengejar.
  return { ...pose, toleh, dongak, putar: pose.putar ?? B * badan, mata2: pose.mata2 ?? m };
}

// ---------- kedip ----------
const SEL = 1.1,
  diRentang = (H, a, b) => H.some((h) => (angka(h) ? b > h - 0.15 && a < h + 0.5 : b > h[0] && a < h[1]));
/** Kedip yang jatuh di sekitar [a, b], detik awalnya tepat di frame. tambahan = kedip wajib (menoleh besar); hindari = [detik] atau [[a, b]] saat mata tidak boleh menutup. */
export function jadwalKedip(a, b, seed = 0, { hindari = [], tambahan = [], rata = 2.8, fps = FPS } = {}) {
  const bulat = (x) => Math.round(x * fps) / fps,
    boleh = (x) => !diRentang(hindari, x, x + 4 / fps),
    T = tambahan.map(bulat).filter(boleh),
    O = T.filter((x) => x >= a - 0.3 && x <= b);
  const mulai = (i) => bulat((i + 0.1 + 0.65 * hash(i, seed, 71)) * SEL),
    mau = (i) => hash(i, seed, 72) < SEL / (typeof rata === 'function' ? rata(mulai(i)) : rata);
  for (let i = Math.floor((a - 0.3) / SEL) - 1; i <= Math.ceil(b / SEL); i++) {
    const x = mulai(i);
    if (x < a - 0.3 || x > b || !boleh(x) || T.some((q) => Math.abs(q - x) < 0.5)) continue;
    if (mau(i) || !(mau(i - 1) || mau(i - 2) || mau(i - 3))) O.push(x);
  }
  return O.sort((x, y) => x - y);
}
/** null, 'separuh', atau 'kedip' pada detik t (empat frame: separuh, tutup, tutup, separuh). Pakai langsung: if (kedip(t, 3)) p.mata = 'kedip'. */
export function kedip(t, seed = 0, opsi = {}) {
  const fps = opsi.fps ?? FPS;
  for (const x of jadwalKedip(t, t, seed, opsi)) {
    const f = Math.floor((t - x) * fps + 1e-6);
    if (f >= 0 && f < 4) return f === 0 || f === 3 ? 'separuh' : 'kedip';
  }
  return null;
}
/** Detik kedip karena menoleh lebih dari 25 derajat: satu frame sesudah mata mulai pindah. */
export const kedipToleh = (kunci, o = {}, pose = () => ({})) =>
  (kunci ?? []).slice(1).flatMap((k, i) => {
    if (k[2]?.lirik) return [];
    const p = pose(k[0]),
      a = sasaran(kunci[i], k[0], p, o),
      b = sasaran(k, k[0], p, o);
    return Math.abs(b[0] - a[0]) > 25 ? [k[0] + 1 / FPS] : [];
  });

// ---------- gerak diam ----------
/** Ganti tumpuan: diam lama, lalu pindah dalam 0,7 detik. */
const tumpu = (t, seed) => {
  const T = 3.4,
    i = Math.floor(t / T),
    a = (n) => 2 * hash(n, seed, 81) - 1,
    m = (i + 0.2 + 0.5 * hash(i, seed, 82)) * T;
  return lerp(a(i - 1), a(i), ramp(t, m, m + 0.7));
};
/** Pupil yang berpindah kecil-kecil lalu diam, tidak pernah mengalir. */
const lirikan = (t, seed, s) => {
  const T = 0.9,
    i = Math.floor(t / T),
    m = (i + 0.7 * hash(i, seed, 91)) * T,
    a = (n) => 2 * hash(n, seed, s) - 1;
  return lerp(a(i - 1), a(i), ramp(t, m, m + 0.05));
};
/** Napas, goyang kecil, ganti tumpuan, gemetar, dan lirikan kecil sesuai emosi. Menambah ke pose yang ada. emosi = nama atau campuran [[nama, bobot], ...]. */
export function hidup(pose, t, seed = 0, emosi = 'netral', kuat = 1) {
  const C = typeof emosi === 'string' ? [[emosi, 1]] : emosi;
  let n = 0,
    g = 0,
    gg = 0,
    l = 0,
    tp = 0;
  // Tiap emosi punya iramanya sendiri dan yang dicampur hasilnya, jadi napas tidak meloncat saat emosi berganti.
  for (const [nama, w] of C) {
    const q = pilih(EMOSI, nama, 'Emosi').gerak,
      f = (t * q.laju * (0.93 + 0.14 * hash(seed, 61)) + hash(seed, 62)) % 1,
      h = f < 0.4 ? smooth(f / 0.4) : 1 - smooth((f - 0.4) / 0.6);
    n += w * q.napas * (h * 2 - 1);
    g += w * q.goyang;
    gg += w * q.gigil;
    l += w * q.lirik;
    tp += w * q.tumpuan;
  }
  const b = tumpu(t, seed) * tp * kuat * (1 - clamp(pose.jalan ?? 0)),
    a = (k, v) => (pose[k] ?? 0) + v,
    m = pose.mata2 ?? [0, 0];
  g *= kuat;
  return {
    ...pose,
    napas: a('napas', n * kuat),
    angkatBahu: a('angkatBahu', n * 0.5 * kuat),
    berat: clamp(a('berat', b), -1, 1),
    lean: a('lean', g * 0.8 * goyang(t, seed + 1, 0.9) - 0.7 * b),
    kepala: a('kepala', g * 1.3 * goyang(t, seed + 2, 1.1) + 1.1 * b),
    dongak: a('dongak', 0.03 * g * goyang(t, seed + 3, 1.2)),
    toleh: a('toleh', 1.2 * g * goyang(t, seed + 4, 0.7)),
    gigil: clamp(a('gigil', gg * kuat)),
    mata2: [clamp(m[0] + l * kuat * lirikan(t, seed, 92), -1, 1), clamp(m[1] + 0.5 * l * kuat * lirikan(t, seed, 93), -1, 1)],
  };
}

// ---------- susulan ----------
const BAHAN = {
    rambut: { hz: 2.3, redam: 0.34, geser: 1.5, putar: 0.7, batas: 0.34 },
    topi: { hz: 3.2, redam: 0.42, geser: -0.7, putar: 0.35, batas: 0.16 },
    kain: { hz: 1.8, redam: 0.42, geser: 1.1, putar: 0.8, batas: 0.3 },
  },
  SAMPEL = 30,
  MASA = 1.25;
const penggerak = (p) => {
  const [x, y] = p.at ?? [0, 0],
    l = (p.lean ?? 0) * R;
  return [
    x - 1.5 * Math.sin(l) + 0.25 * Math.sin((p.toleh ?? 0) * R),
    l + (p.kepala ?? 0) * R,
    x + (p.pinggul?.[0] ?? 0) + 0.25 * Math.sin((p.putar ?? 0) * R),
    l,
    y + (p.bob ?? 0),
  ];
};
/**
 * Rambut, topi, dan kain yang tertinggal di belakang badan lalu berayun sampai tenang. Dihitung dari pose 1,25 detik terakhir, jadi frame acak tetap sama.
 * Balikan { rambut, topi, kain } radian untuk pose.susul, plus `lompat` (naiknya topi saat badan jatuh, untuk topiY). angin: angka -1..1 atau fungsi t.
 * potong: detik potongan keras; masa sebelum potongan tidak ikut dihitung.
 */
export function susulan(fnPose, t, { kuat = 1, angin = 0, potong = [], bahan = {} } = {}) {
  const batas = Math.max(-Infinity, ...potong.filter((x) => x <= t + 1e-9)),
    kini = penggerak(fnPose(t)),
    S = Array.from({ length: SAMPEL }, (_, i) => penggerak(fnPose(Math.max(batas, t - ((i + 0.5) / SAMPEL) * MASA)))),
    o = {},
    w = typeof angin === 'function' ? angin(t) : angin;
  let y = 0;
  for (const n of ['rambut', 'topi', 'kain']) {
    const b = { ...BAHAN[n], ...bahan[n] },
      K = kernel(b.hz, b.redam, SAMPEL, MASA),
      [i, j] = n === 'kain' ? [2, 3] : [0, 1];
    let dx = 0,
      dr = 0;
    K.forEach(([, h], q) => {
      dx += h * (S[q][i] - kini[i]);
      dr += h * (S[q][j] - kini[j]);
      if (n === 'topi') y += h * (S[q][4] - kini[4]);
    });
    o[n] =
      b.batas *
      Math.tanh((kuat * (b.geser * dx + b.putar * dr + (n === 'topi' ? -0.05 : 0.14) * w * (1 + 0.35 * goyang(t, n.length, 5)))) / b.batas);
  }
  o.lompat = 0.2 * Math.tanh((Math.max(0, y) * kuat * 0.9) / 0.2);
  return o;
}

// ---------- bicara ----------
const LEMAH = new Set(
  'a an the to of in on at by for from with and or but if so as is am are was were be been it its he she they we you i me him her them us my your his their our this that these those there here will would can could do does did has have had just than then what who yang di ke dari dan atau tapi ini itu dia aku kamu kau kami kita mereka saya adalah akan sudah telah pada untuk dengan se nya lah pun juga jadi kalau'.split(
    ' ',
  ),
);
const KERAS = new Set(
    'no not never nothing nobody none cannot stop enough must always every only tidak bukan jangan tak takkan pernah berhenti cukup harus hanya semua'.split(
      ' ',
    ),
  ),
  BUKA = { A: 4, A2: 3.5, O: 3, E: 2.6, I: 2, O2: 2, U: 1.6 },
  NARATOR = new Set(['narator', 'narrator']),
  ingat = new WeakMap();
/** Kata bertekanan dari satu UCAP: [{ kata, t, kuat 0..1 }]. Kata bisa dipaksa lewat u.tekan = ['kata'] atau *kata* di teks. */
export function tekanan(u) {
  if (ingat.has(u)) return ingat.get(u);
  const kata = u.teks.split(/\s+/).filter((k) => /[\p{L}\p{N}]/u.test(k)),
    M = u.mulut ?? [[u.a, 'A']],
    paksa = new Set((u.tekan ?? []).map((k) => k.toLowerCase()));
  const S = kata.map((k) => {
    const bersih = k.replace(/[^\p{L}\p{N}']/gu, ''),
      kecil = bersih.toLowerCase();
    let lama = 0.3;
    for (const c of kecil) lama += /[aiueo]/.test(c) ? 1.25 : /[mbp]/.test(c) ? 0.7 : 0.35;
    const keras = KERAS.has(kecil) || kecil.endsWith("n't"),
      isi = keras || !LEMAH.has(kecil);
    let kuat = keras ? 0.9 : isi ? 0.5 + Math.min(0.2, 0.04 * Math.max(0, bersih.length - 3)) : 0.1;
    if (/^\*.*\*\W*$/.test(k) || paksa.has(kecil) || (bersih.length > 2 && /\p{Lu}/u.test(bersih) && bersih === bersih.toUpperCase()))
      kuat = 1.3;
    if (k.includes('!')) kuat += 0.2;
    return { kata: bersih, isi, kuat, lama, akhir: /[.,!?;:]/.test(k) };
  });
  // Kata isi terakhir di tiap penggal membawa tekanan kalimat.
  for (let i = S.length - 1, cari = true; i >= 0; i--) {
    if (S[i].akhir) cari = true;
    if (cari && S[i].isi) {
      S[i].kuat += 0.25;
      cari = false;
    }
  }
  // Waktu kata mengikuti waktu mulut bergerak saja, jadi jeda di rekaman tidak menggeser tekanan.
  const ruas = M.map(([a, m], i) => ({ a, b: M[i + 1]?.[0] ?? u.b, m })).filter((r) => r.m !== 'diam' && r.b > r.a),
    R0 = ruas.length ? ruas : [{ a: u.a, b: u.b, m: 'A' }],
    total = R0.reduce((s, r) => s + r.b - r.a, 0),
    jumlah = S.reduce((s, k) => s + k.lama, 0) || 1,
    di = (f) => {
      let x = f * total;
      for (const r of R0) {
        if (x <= r.b - r.a) return r.a + x;
        x -= r.b - r.a;
      }
      return R0.at(-1).b;
    };
  let s = 0;
  const maks = Math.max(1, ...S.map((k) => k.kuat));
  let O = S.map((k) => {
    const a = di(s / jumlah),
      b = di((s += k.lama) / jumlah);
    let t = (a + b) / 2,
      top = 0;
    for (const r of R0) {
      const x = (Math.max(a, r.a) + Math.min(b, r.b)) / 2,
        n = (BUKA[r.m] ?? 0) * Math.min(0.12, Math.min(b, r.b) - Math.max(a, r.a));
      if (n > top) {
        top = n;
        t = x;
      }
    }
    return { kata: k.kata, t: +t.toFixed(4), kuat: k.kuat / maks };
  }).filter((k) => k.kuat >= 0.45);
  O = O.filter((k) => !O.some((q) => q !== k && Math.abs(q.t - k.t) < 0.26 && (q.kuat > k.kuat || (q.kuat === k.kuat && q.t < k.t))));
  ingat.set(u, O);
  return O;
}
const denyut = (u) => (u < 0 ? smooth(1 + u / 0.13) : 1 - smooth(u / 0.32)),
  selama = (t, a, b, m = 0.18, k = 0.35) => ramp(t, a - m, a + 0.05) * (1 - ramp(t, b, b + k));
/**
 * Muka, kepala, dan tangan ikut berbicara. Mulut memakai bentuk dari UCAP selama tokoh bicara; di kata bertekanan alis, pipi, dan kepala ikut.
 * Kalau yang bicara tokoh lain, tokoh ini mendengar: kepala miring sedikit dan alis menjawab kata kuat 0,2 sampai 0,35 detik kemudian. Narator tidak didengar siapa pun.
 * UCAP dan t memakai detik film. emosi = nama atau campuran. opsi: { seed, kuat = 1, dengar = true, hadap }.
 */
export function bicara(pose, t, UCAP, siapa, emosi = 'netral', { seed = 0, kuat = 1, dengar = true, hadap = 0 } = {}) {
  const C = typeof emosi === 'string' ? [[emosi, 1]] : emosi,
    G = { alis: 0, kepala: 0, tangan: 0 };
  for (const [n, w] of C) for (const q in G) G[q] += w * kuat * pilih(EMOSI, n, 'Emosi').gerak[q];
  let sela = 1,
    ar = 0,
    hirup = 0,
    mulut = null,
    d = 0,
    miring = 0;
  const tg = { A: [0, 0], B: [0, 0] };
  for (const [i, u] of (UCAP ?? []).entries()) {
    if (t < u.a - 0.6 || t > u.b + 0.9) continue;
    if (u.siapa === siapa) {
      const env = selama(t, u.a, u.b),
        sisi = hash(seed, i, 41) < 0.6 ? 'A' : 'B';
      hirup += ramp(t, u.a - 0.4, u.a - 0.08) * (1 - ramp(t, u.a - 0.05, u.a + 0.4));
      let bt = 0;
      for (const [j, k] of tekanan(u).entries()) {
        const p = denyut(t - k.t) * k.kuat;
        sela *= 1 - 0.95 * p;
        ar += p * (hash(i, j, seed + 42) < 0.5 ? -1 : 1);
        if (k.kuat > 0.7) bt += p;
      }
      tg[sisi][0] += env;
      tg[sisi][1] += bt;
      if (t >= u.a && t < u.b && u.mulut?.length) {
        let v = null;
        for (const [q, n] of u.mulut)
          if (q <= t + 1e-6) v = n;
          else break;
        if (v && v !== 'diam') mulut = v;
      }
    } else if (dengar && !NARATOR.has(u.siapa) && (dengar === true || dengar.includes(u.siapa))) {
      const telat = 0.22 + 0.12 * hash(seed, i, 43);
      miring += selama(t - telat, u.a, u.b, 0, 0.6) * (hash(seed, 44) < 0.5 ? -1 : 1);
      for (const k of tekanan(u)) if (k.kuat > 0.7) d += denyut((t - telat - k.t) / 1.4) * k.kuat;
    }
  }
  const a = 1 - sela,
    al = pose.alis ?? [0, 0],
    tekan = clamp((-al[1] - 3) / 8),
    v = (k, x) => (pose[k] ?? 0) + x,
    naik = a * G.alis;
  d = Math.min(1, d);
  const o = {
    ...pose,
    alis: [al[0] + lerp(0.6, -0.3, tekan) * naik + 0.28 * d * G.alis, al[1] - 5 * tekan * naik],
    pipi: clamp(v('pipi', 0.5 * a)),
    kepala: v('kepala', 1.8 * ar * G.kepala + 2 * miring * G.kepala),
    angguk: v('angguk', (-0.022 * a - 0.014 * d) * G.kepala + 0.008 * hirup),
    dongak: clamp(v('dongak', (-0.11 * a - 0.05 * d) * G.kepala + 0.06 * hirup), -1, 1),
    lean: v('lean', -1.3 * a * G.kepala * hadap),
    napas: v('napas', 0.014 * hirup * kuat),
    angkatBahu: v('angkatBahu', 0.012 * hirup * kuat),
  };
  // Tangan naik sedikit selama kalimat dan turun tepat di kata kuat. Tangan yang memakai sudut sendi langsung tidak disentuh.
  for (const [n, s] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const l = pose['len' + n],
      [env, bt] = tg[n];
    if (l?.to && (env || bt)) {
      const e = clamp(env) * G.tangan,
        b = Math.min(1, bt) * G.tangan;
      o['len' + n] = { ...l, to: [l.to[0] + s * 0.05 * e, l.to[1] + 0.1 * e - 0.075 * b], wrist: (l.wrist ?? 0) + s * (14 * e - 9 * b) };
    }
  }
  if (mulut) o.mulut = mulut;
  return o;
}

// ---------- tempo ----------
const luas = (u) => (u <= 0 ? 0 : u >= 1 ? u - 0.5 : u * u * u * (1 - u / 2)),
  jendela = (p, { dari, sampai, halus: h }) => {
    const x = Math.min(p, sampai) - dari;
    if (x <= 0) return 0;
    if (!h) return x;
    const n = (y) => h * luas(y / h);
    return n(x) - n(Math.max(0, x - (sampai - dari - h)));
  };
/**
 * Waktu film dan waktu lakon dipisah. Gerak ditulis dalam detik LAKON seolah berjalan biasa; tempo meregangnya.
 * tempo([{ t: 2.1, beku: 3 }, { dari: 3, sampai: 3.6, laju: 0.4 }]) : berhenti 3 frame di benturan, melambat ke 0,4x. t, dari, sampai = detik lakon.
 * ke(detik film) -> detik lakon, untuk pose. dari(detik lakon) -> detik film, untuk bunyi, subtitle, ADEGAN. ke(dari(x)) = x. tambah(p) = berapa detik film jadi lebih panjang sampai p.
 */
export function tempo(L = [], { fps = FPS } = {}) {
  const K = L.filter((x) => x.laju == null)
      .map((x) => ({ goyang: 1, ...x, lama: (x.beku ?? 3) / fps }))
      .sort((a, b) => a.t - b.t),
    Q = L.filter((x) => x.laju != null)
      .map((x) => ({ halus: 0.12, ...x }))
      .sort((a, b) => a.dari - b.dari);
  for (const k of K)
    if (!Number.isFinite(k.t) || !(k.lama >= 0) || k.lama > 0.34)
      throw new Error(`tempo: jeda butuh { t, beku } dengan beku 0 sampai 10 frame, dapat ${JSON.stringify(k)}`);
  Q.forEach((r, i) => {
    if (!(r.sampai > r.dari) || !(r.laju > 0))
      throw new Error(`tempo: rentang ${r.dari} sampai ${r.sampai} dengan laju ${r.laju} tidak sah; pakai { dari, sampai, laju > 0 }`);
    if (i && r.dari < Q[i - 1].sampai - 1e-9) throw new Error(`tempo: rentang mulai ${r.dari} bertumpuk dengan rentang sebelumnya`);
    r.halus = Math.min(r.halus, (r.sampai - r.dari) / 2);
  });
  const lurus = (p) => Q.reduce((s, r) => s + (1 / r.laju - 1) * jendela(p, r), p),
    dari = (p) => lurus(p) + K.reduce((s, k) => s + (k.t < p - 1e-9 ? k.lama : 0), 0);
  const balik = (s) => {
    let a = s - 1,
      b = s + 1;
    for (let j = 1; lurus(a) > s; j *= 2) a -= j;
    for (let j = 1; lurus(b) < s; j *= 2) b += j;
    for (let i = 0; i < 60 && b - a > 1e-12; i++) {
      const m = (a + b) / 2;
      if (lurus(m) < s) a = m;
      else b = m;
    }
    return (a + b) / 2;
  };
  const Z = K.map((k) => ({ ...k, mulai: dari(k.t) })),
    di = (s) => Z.find((k) => s >= k.mulai - 1e-9 && s < k.mulai + k.lama - 1e-9);
  return {
    dari,
    tambah: (p) => dari(p) - p,
    ke: (s) => {
      let g = 0;
      for (const k of Z) {
        if (s < k.mulai - 1e-9) break;
        if (s < k.mulai + k.lama - 1e-9) return k.t;
        g += k.lama;
      }
      return Q.length ? balik(s - g) : s - g;
    },
    beku: (s) => !!di(s),
    /** Getar kecil selama beku, berganti arah tiap frame dan mengecil, supaya terbaca sebagai pukulan dan bukan gambar macet. */
    goyang: (s) => {
      const k = di(s);
      if (!k || !k.goyang) return [0, 0];
      const f = Math.floor((s - k.mulai) * fps + 1e-6),
        a = 0.022 * k.goyang * (1 - f / (k.lama * fps + 1)) * (f % 2 ? -1 : 1);
      return [a, -0.45 * a];
    },
  };
}

// ---------- rangkaian pose ----------
/**
 * Pose kunci menjadi gerakan: ancang-ancang ke arah lawan, aksi, lewatan, tenang. Tangan menyusul badan 0,05 detik, muka mendahului.
 * rangkai([[0, poseA], [1.2, poseB, { ambil: 0.15, aksi: 0.13, mundur: 0.12, lewat: 0.1, tiba: false }], ...]) -> fungsi t => pose. Kanal yang tidak disebut di sebuah kunci meneruskan yang lama.
 */
export function rangkai(kunci) {
  if (!kunci?.length) throw new Error('rangkai: butuh paling sedikit satu [detik, pose]');
  for (let i = 1; i < kunci.length; i++)
    if (!(kunci[i][0] > kunci[i - 1][0])) throw new Error(`rangkai: detik ${kunci[i][0]} harus sesudah ${kunci[i - 1][0]}`);
  return (t) => {
    let P = kunci[0][1];
    for (const [a, p, o = {}] of kunci.slice(1)) {
      const aksi = o.aksi ?? 0.13,
        m = o.tiba ? a - aksi : a;
      if (t <= m - (o.ambil ?? 0.15) - 0.05) break;
      const b = antisipasi(t, m, { ...o, tiba: false }),
        tg = antisipasi(t, m + (o.tunda ?? 0.05), { ...o, tiba: false }),
        mk = ramp(t, m - 0.06, m + 0.05),
        tp = ramp(t, m, m + Math.max(0.2, aksi * 1.6));
      P = {
        ...P,
        ...campur(
          Object.fromEntries(
            Object.keys(p)
              .filter((q) => P[q] !== undefined)
              .map((q) => [q, P[q]]),
          ),
          p,
          (q) => (MUKA.has(q) ? mk : TANGAN.has(q) ? tg : TAPAK.has(q) ? tp : b),
        ),
      };
    }
    return { ...P };
  };
}
/** Seperti rangkai, tetapi ditumpuk di atas pose hidup: sebelum kunci pertamanya sebuah kanal tetap milik emosi, lalu dilebur masuk tanpa loncatan. Nilai null mengembalikan kanal itu ke emosi. Hasilnya dibaca rakit lewat _lapis: [[pose, bobot per kanal], ...]. */
export function lapis(kunci) {
  for (let i = 1; i < kunci.length; i++)
    if (!(kunci[i][0] > kunci[i - 1][0])) throw new Error(`lapis: detik ${kunci[i][0]} harus sesudah ${kunci[i - 1][0]}`);
  return (t) => {
    const L = [];
    for (const [a, p, o = {}] of kunci) {
      const aksi = o.aksi ?? 0.13,
        m = o.tiba ? a - aksi : a,
        awal = a <= 0;
      if (!awal && t <= m - (o.ambil ?? 0.15) - 0.05) break;
      const b = awal ? 1 : antisipasi(t, m, { ...o, tiba: false }),
        tg = awal ? 1 : antisipasi(t, m + (o.tunda ?? 0.05), { ...o, tiba: false }),
        mk = awal ? 1 : ramp(t, m - 0.06, m + 0.05),
        tp = awal ? 1 : ramp(t, m, m + Math.max(0.2, aksi * 1.6)),
        k = {};
      for (const q in p) {
        const w = MUKA.has(q) ? mk : TANGAN.has(q) ? tg : TAPAK.has(q) ? tp : b;
        k[q] = p[q] === null ? clamp(w) : w;
      }
      L.push([p, k]);
    }
    return L.length ? { _lapis: L } : {};
  };
}
const tumpuk = (P, L) => {
  if (!L) return P;
  const asal = P,
    o = { ...P };
  for (const [p, k] of L)
    for (const q in k) {
      const v = p[q] === null ? asal[q] : p[q];
      if (v === undefined) {
        if (k[q] > 0.5) delete o[q];
      } else o[q] = k[q] === 1 ? v : campurNilai(o[q], v, k[q], q);
    }
  return o;
};
/** Seberapa besar kanal masih milik gerak hidup, 0..1. */
const sisaHidup = (L) => {
  const o = {};
  for (const [p, k] of L ?? [])
    for (const q in k) {
      const w = clamp(k[q]);
      o[q] = p[q] === null ? lerp(o[q] ?? 1, 1, w) : (o[q] ?? 1) * (1 - w);
    }
  return o;
};

// ---------- langkah ----------
/** [panjang tungkai, tinggi pinggul di atas mata kaki] boneka biasa. Boneka lentur: [(H - mataKaki) * 1.018, H - mataKaki] dari ukuran() di anatomi.js. */
const TUNGKAI = [0.516, 0.5];
/**
 * Jalan tanpa selip: badan mengikuti lintasan [[detik, [x, z]], ...], fase kaki dihitung dari jarak. Tiap telapak dikunci di satu titik lintasan selama menapak,
 * mulai dan berhenti dengan kedua kaki rapat. Balikan J(t) = { at, pos, telapakA, telapakB, bob, lean, kepala, sarung, ayun -1..1, jalan 0..1, laju, arah, fase, tapak: [{ x, z, y, menapak }] }.
 * J.kontak() = [{ t, bunyi: 'langkah', keras, x, kaki }], dari gerakan yang sama. panjang = jarak satu langkah (kosong: dihitung dari laju).
 */
export function langkah(lintasan, { tinggi = 1, panjang, angkat = 0.11, bunyi = 'langkah', keras = 0.4, tungkai = TUNGKAI } = {}) {
  if (!Array.isArray(lintasan) || lintasan.length < 2)
    throw new Error('langkah: butuh lintasan [[detik, [x, z]], ...] dengan paling sedikit dua kunci');
  const t0 = lintasan[0][0],
    t1 = lintasan.at(-1)[0],
    dt = 1 / 240,
    N = Math.ceil((t1 - t0) / dt),
    di = (t) => track(clamp(t, t0, t1), lintasan),
    s = new Float64Array(N + 1);
  let a = di(t0);
  for (let i = 1; i <= N; i++) {
    const b = di(t0 + i * dt);
    s[i] = s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]);
    a = b;
  }
  const jarak = (t) => {
      const x = clamp((t - t0) / dt, 0, N),
        i = Math.min(N - 1, Math.floor(x));
      return N ? lerp(s[i], s[i + 1], x - i) : 0;
    },
    waktu = (d) => {
      let lo = 0,
        hi = N;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (s[m] < d) lo = m;
        else hi = m;
      }
      return t0 + (lo + clamp((d - s[lo]) / (s[hi] - s[lo] || 1))) * dt;
    };
  // Pecah jadi perjalanan di antara jeda 0,12 detik atau lebih; tiap perjalanan punya langkah bulat.
  const G = [];
  let m = -1,
    diam = 0;
  for (let i = 1; i <= N; i++) {
    const v = (s[i] - s[i - 1]) / dt;
    if (v > 0.012) {
      if (m < 0) m = i - 1;
      diam = 0;
    } else if (m >= 0 && (diam += dt) >= 0.12) {
      G.push([m, i]);
      m = -1;
    }
  }
  if (m >= 0) G.push([m, N]);
  const ruas = G.map(([i, j]) => {
    const D0 = s[i],
      D = s[j] - s[i],
      v = D / ((j - i) * dt),
      p = panjang ?? clamp(v / 2.1, 0.26, 0.46) * tinggi,
      M = Math.max(1, Math.round(D / p));
    return { D0, D, M, l: D / M, t0: t0 + i * dt, t1: t0 + j * dt };
  }).filter((r) => r.D > 0.03);
  const batas = (r, k) => (k <= 0 ? 0 : k > r.M ? r.D : (k - 0.5) * r.l);
  // Langkah k: kaki k % 2 mengayun, kaki lain menapak. Langkah pertama dan terakhir setengah jarak, jadi berangkat dan berhentinya rapat.
  const kaki = (r, d, q) => {
    let k = 0;
    while (k < r.M && d >= batas(r, k + 1)) k++;
    const a = batas(r, k),
      b = batas(r, k + 1),
      u = clamp((d - a) / (b - a || 1)),
      pada = (n) => clamp(n, 0, r.M) * r.l;
    if (k % 2 !== q) {
      const n = k === 0 ? 0 : k;
      return {
        p: pada(n),
        y: 0,
        putar: k ? 13 * (1 - smooth(u / 0.16)) - 20 * smooth((u - 0.72) / 0.28) * (k < r.M ? 1 : 0) : -20 * smooth((u - 0.72) / 0.28),
        menapak: true,
      };
    }
    const w = clamp((u - 0.1) / 0.78),
      dari = pada(k - 1),
      ke = pada(k + 1);
    return {
      p: lerp(dari, ke, smooth(w)),
      y: angkat * Math.sin(Math.PI * w) * (ke - dari > r.l * 1.5 ? 1 : 0.7),
      putar: w <= 0 ? -20 * (k ? 1 : u / 0.1) : lerp(-20, k < r.M ? 13 : 0, smooth(w)),
      menapak: w <= 0 || w >= 1,
    };
  };
  const J = (t) => {
    const [x, z] = di(t),
      d = jarak(t),
      v = (jarak(t + 0.02) - jarak(t - 0.02)) / 0.04;
    let r = null;
    for (const q of ruas) if (t >= q.t0 - 1e-9) r = q;
    const e = di(t + 0.03),
      b = di(t - 0.03),
      dx = e[0] - b[0],
      dz = e[1] - b[1],
      n = Math.hypot(dx, dz),
      arah = n > 1e-6 ? [dx / n, dz / n] : [0, 0],
      jl = ramp(v, 0.02, 0.5);
    const o = {
      at: [x, 0, z],
      pos: [x, z],
      laju: v,
      jalan: jl,
      arah,
      telapakA: [0, 0, 0],
      telapakB: [0, 0, 0],
      bob: 0,
      ayun: 0,
      lean: 0,
      kepala: 0,
      sarung: 0,
      fase: 0,
      tapak: [
        { x, z, y: 0, menapak: true },
        { x, z, y: 0, menapak: true },
      ],
    };
    if (!r || t >= r.t1) return o;
    const dl = d - r.D0,
      hd = Math.abs(arah[0]) < 0.08 ? 0 : Math.sign(arah[0]);
    let jauh = 0;
    const F = [0, 1].map((q) => {
      const f = kaki(r, dl, q),
        [px, pz] = di(waktu(r.D0 + f.p)),
        gx = (px - x) / tinggi;
      if (f.menapak) jauh = Math.max(jauh, Math.abs(gx));
      return { ...f, x: px, z: pz, gx };
    });
    o.telapakA = [F[0].gx, F[0].y, F[0].putar * hd * jl];
    o.telapakB = [F[1].gx, F[1].y, F[1].putar * hd * jl];
    o.tapak = F.map((f) => ({ x: f.x, z: f.z, y: f.y * tinggi, menapak: f.menapak }));
    // Pinggul turun secukupnya supaya tungkai menjangkau telapak yang terkunci; itulah naik turunnya jalan.
    o.bob = Math.min(0, Math.sqrt(Math.max(0.04, tungkai[0] ** 2 - (jauh + 0.012) ** 2)) - tungkai[1]) - 0.006 * jl;
    const f = (Math.PI * dl) / r.l;
    o.fase = dl / r.l / 2;
    o.ayun = Math.sin(f) * jl;
    o.lean = (-2.2 * hd + 1.1 * Math.sin(f)) * jl;
    o.kepala = -0.8 * Math.sin(f - 0.6) * jl;
    o.sarung = 2.4 * Math.sin(f) * jl;
    return o;
  };
  J.kontak = () =>
    ruas.flatMap((r) =>
      Array.from({ length: r.M + 1 }, (_, k) => {
        const a = batas(r, k),
          b = batas(r, k + 1),
          t = waktu(r.D0 + a + 0.88 * (b - a));
        return {
          t: +t.toFixed(4),
          bunyi,
          keras: +(keras * (k === r.M ? 0.7 : 1)).toFixed(3),
          x: +di(waktu(r.D0 + Math.min(r.M, k + 1) * r.l))[0].toFixed(3),
          kaki: k % 2 ? 'B' : 'A',
        };
      }),
    );
  J.jarak = jarak;
  J.selesai = ruas.at(-1)?.t1 ?? t0;
  return J;
}
/** Kedua lengan mengayun berlawanan dengan kaki. bahu = setengah lebar bahu (0,41 x lebar badan). */
export function ayunLengan(j, { putar = 0, bahu = 0.41, besar = 0.2 } = {}) {
  const b = bahu * Math.cos(putar * R),
    s = Math.sign(j.arah[0]) || 0,
    c = -j.ayun * besar;
  return {
    lenA: { to: [b + 0.06 + s * c, 0.06 + 0.25 * c * c], bend: 1, wrist: 60 * c * s },
    lenB: { to: [-b - 0.06 - s * c, 0.06 + 0.25 * c * c], bend: -1, wrist: -60 * c * s },
  };
}

// ---------- satu pintu ----------
const BATAS = { toleh: 72, putar: 70, dongak: 1, lean: 24, kepala: 24, berat: 1 };
/**
 * Satukan semuanya. fnPose(t) = pose yang ditulis penulis, boleh sangat pendek. Urutan: emosi, tatapan, POSE PENULIS, gerak diam, bicara, kedip, benturan, susulan.
 * Kanal yang ditulis penulis keluar persis seperti ditulis. Dua kekecualian: bentuk mulut dari UCAP menimpa `mulut` selama bicara (matikan: kunciMulut: true), dan kanal di `tumpang` ditambahi gerak kecil.
 * opsi: { seed, emosi: 'takut' | [[t, nama, kuat, cara]], tatap: kunci | { kunci, titik, ... }, titik: { nama: titik }, ucap: UCAP, siapa, hadap, tempo, hindari, bentur: [[t, kuat]], angin, potong, tinggi, hidup: 1, susul: 1, tumpang: true | ['lean'] , kedip: true, kunciMulut, ingat: (s, hitung) => simpanan pose masa lalu }
 * t = detik film. Dengan opsi.tempo, fnPose, emosi, tatap, dan bentur memakai detik lakon; ucap dan hindari tetap detik film.
 */
const OPSI = new Set([
  'seed',
  'emosi',
  'tatap',
  'titik',
  'ucap',
  'siapa',
  'hadap',
  'tempo',
  'hindari',
  'bentur',
  'angin',
  'potong',
  'tinggi',
  'hidup',
  'susul',
  'tumpang',
  'kedip',
  'kunciMulut',
  'dengar',
  'ingat',
]);
export function rakit(fnPose, t, opsi = {}) {
  for (const q in opsi) if (!OPSI.has(q)) throw new Error(`rakit: opsi "${q}" tidak ada. Pilihan: ${[...OPSI].join(', ')}`);
  if (opsi.ucap && !opsi.siapa) throw new Error('rakit: ucap butuh siapa, contoh siapa: "runa"');
  const { seed = 0, emosi = 'netral', tempo: T, hidup: kh = 1, susul = 1, tumpang = [], potong = [] } = opsi,
    tl = T ? T.ke(t) : t,
    tt = opsi.tatap
      ? { tinggi: opsi.tinggi ?? 1, titik: opsi.titik, ...(Array.isArray(opsi.tatap) ? { kunci: opsi.tatap } : opsi.tatap) }
      : null;
  const penuh = (s) => {
      const { _lapis, ...p } = fnPose(s),
        o = {};
      for (const q in p) if (p[q] !== undefined && p[q] !== null) o[q] = p[q];
      return [o, _lapis];
    },
    tulis = (s) => penuh(s)[0];
  const lawan = (s, W) =>
    opsi.hadap !== undefined
      ? typeof opsi.hadap === 'function'
        ? opsi.hadap(s)
        : opsi.hadap
      : tt
        ? clamp((tatap({ at: W.at }, s, { ...tt, badan: 1 }).putar ?? 0) / 25, -1, 1)
        : 0;
  // Pose sebelum gerak kecil: dipakai juga untuk menghitung susulan di masa lalu.
  const dasar = (s, ringan = false) => {
    const [W, L] = penuh(s),
      e = perasaan(emosi, s, { hadap: lawan(s, W), ringan });
    if (!tt) return tumpuk({ ...e, ...W, tanda: { ...e.tanda, ...W.tanda } }, L);
    const { dongak, ...x } = e,
      p = tatap({ ...x, ...W }, s, { ...tt, bias: 0.45 * dongak });
    const h = tumpuk({ ...p, tanda: { ...e.tanda, ...W.tanda } }, L);
    if (!L?.some(([, k]) => 'toleh' in k || 'dongak' in k) || L.some(([, k]) => 'mata2' in k)) return h;
    delete h.mata2;
    return tatap(h, s, tt);
  };
  const [W, lapisan] = penuh(tl),
    sisa = sisaHidup(lapisan),
    P0 = dasar(tl),
    h = lawan(tl, W),
    C = campuranEmosi(emosi, tl);
  let P = kh ? hidup(P0, t, seed, C, kh) : { ...P0 };
  if (opsi.ucap) P = bicara(P, t, opsi.ucap, opsi.siapa, C, { seed, hadap: h, dengar: opsi.dengar ?? true });
  const ucapan = P.mulut !== P0.mulut ? P.mulut : null;
  const bebas = tumpang === true ? null : new Set(tumpang);
  for (const q in W) if (bebas && !bebas.has(q) && q !== 'tanda') P[q] = W[q];
  if (bebas)
    for (const q in sisa)
      if (!bebas.has(q) && q !== 'tanda' && P0[q] !== undefined)
        P[q] = sisa[q] <= 0 ? P0[q] : sisa[q] >= 1 ? P[q] : campurNilai(P0[q], P[q], sisa[q], q);
  for (const q in sisa) if (sisa[q] < 0.5 && W[q] === undefined && P0[q] !== undefined) W[q] = P0[q];
  if (ucapan && !opsi.kunciMulut) P.mulut = ucapan;
  if (tumpang === true) for (const q of ['at', 'telapakA', 'telapakB', 'mata']) if (W[q] !== undefined) P[q] = W[q];
  if (W.toleh === undefined && kh && W.mata2 === undefined && tt)
    P.mata2 = [clamp(P.mata2[0] - (P.toleh - P0.toleh) / LIRIK, -1, 1), P.mata2[1]];
  for (const q in BATAS) if (W[q] === undefined && P[q] !== undefined) P[q] = clamp(P[q], -BATAS[q], BATAS[q]);
  const film = (x) => (T ? T.dari(x) : x),
    K = kunciEmosi(emosi),
    penting = K.slice(1)
      .filter(([, n, , c]) => ['hentak', 'meledak'].includes(c ?? EMOSI[n].masuk))
      .map(([a]) => [film(a) - 0.2, film(a) + 0.7]);
  if ((opsi.kedip ?? true) && W.mata === undefined && P.mata !== 'riang' && P.mata !== 'kedip') {
    const k = kedip(t, seed, {
      hindari: [...(opsi.hindari ?? []), ...penting],
      tambahan: tt ? kedipToleh(tt.kunci, tt, (s) => ({ at: tulis(s).at })).map(film) : [],
      rata: (x) => campuranEmosi(emosi, T ? T.ke(x) : x).reduce((s, [n, w]) => s + w * EMOSI[n].gerak.kedip, 0),
    });
    if (k === 'kedip' || (k && P.mata === 'buka')) P.mata = k;
  }
  if (opsi.bentur && W.gepeng === undefined) P.gepeng = membal(tl, opsi.bentur);
  if (T) P.getar = T.goyang(t);
  if (susul && !(W.susul && W.topiY !== undefined)) {
    const s = susulan(opsi.ingat ? (x) => opsi.ingat(x, (s) => dasar(s, true)) : (x) => dasar(x, true), tl, {
      kuat: susul,
      angin: opsi.angin ?? 0,
      potong,
    });
    if (W.topiY === undefined) P.topiY = s.lompat;
    delete s.lompat;
    P.susul = { ...s, ...W.susul };
  }
  return P;
}
/** Pasang pose ke boneka termasuk gepeng (luas tetap, bertumpu di kaki) dan getar benturan. b.pose saja tidak mengenal dua kanal itu. */
export function pasang(b, p, t = 0) {
  const h = b.spek?.tinggi ?? 1,
    [sx, sy] = gepeng(p.gepeng ?? 0),
    [gx, gy] = p.getar ?? [0, 0];
  b.root.scale.set(h * sx, h * sy, h);
  b.pose(p, t);
  b.root.position.x += gx;
  b.root.position.y += gy;
  return b;
}
