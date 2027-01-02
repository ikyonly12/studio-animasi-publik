// Cahaya dan warna yang punya alasan: suasana turunan gaya, naskah warna sepanjang film, sumber cahaya untuk `lamps`, berkas cahaya kain, bayangan gobo, dan pantulan warna di wajah.
// Semuanya fungsi waktu murni. Resep dan artinya di references/cahaya.md.
import * as THREE from 'three';
import { newCanvas } from './craft.js';
import { mixLook } from './stage.js';
import { mix, clamp, lerp, ramp, smooth, noise1, hash, rng } from './util.js';
import * as S from './shapes.js';
import { angin } from './dunia.js';

/** Tiap suasana = look dasar gaya (siang, senja, malam) + perubahan, jadi gaya cetak atau lakon tetap terasa. arti = dipakai untuk cerita apa. */
export const SUASANA = {
  fajar: {
    dasar: 'siang',
    arti: 'harapan yang masih rapuh, awal baru',
    key: ['#ffcfae', 1.35],
    dir: [-0.82, 0.36, 0.55],
    leak: '#6d5f86',
    fill: ['#f3dcea', 0.55],
    rim: ['#ffd9c0', 0.9],
    sky: ['#b9c3e2', 0.8],
    ground: ['#b99a92', 0.45],
    haze: '#ecc7bd',
    hazeP: [13, 0.035, 0.72],
    sat: 0.9,
    vig: 0.34,
    hi: [1.04, 0.99, 0.95],
    lo: [0.97, 0.94, 1.05],
  },
  siang: { dasar: 'siang', arti: 'keadaan biasa, aman' },
  terik: {
    dasar: 'siang',
    arti: 'gerah, lelah, tidak ada tempat sembunyi',
    key: ['#fff0cc', 2.35],
    dir: [-0.25, 0.95, 0.4],
    leak: '#7a5a48',
    fill: ['#ffefd0', 0.42],
    haze: '#f3e2b2',
    hazeP: [14, 0.03, 0.7],
    exp: 0.84,
    con: 0.32,
    sat: 0.88,
    bloom: 0.5,
    hi: [1.05, 1.0, 0.9],
  },
  mendung: {
    dasar: 'siang',
    arti: 'ragu, menunggu, kabar yang belum jelas',
    key: ['#dfe2e2', 0.95],
    dir: [-0.3, 0.9, 0.5],
    leak: '#7e8790',
    fill: ['#e6e8e6', 0.6],
    rim: ['#e3ebf0', 0.6],
    sky: ['#c3ccd2', 0.95],
    ground: ['#97948c', 0.5],
    haze: '#bcc3c6',
    hazeP: [12, 0.04, 0.75],
    sat: 0.76,
    con: 0.16,
    hi: [1.0, 1.0, 0.99],
    lo: [0.95, 0.98, 1.03],
  },
  hujan: {
    dasar: 'siang',
    arti: 'sedih yang ditahan, terkurung',
    key: ['#aebcc6', 0.72],
    dir: [-0.2, 0.95, 0.3],
    leak: '#5a6a7c',
    fill: ['#c9d3da', 0.55],
    rim: ['#cfe0ec', 1.1],
    sky: ['#93a4b4', 0.8],
    ground: ['#66707c', 0.45],
    haze: '#8c9cab',
    hazeP: [9, 0.055, 0.82],
    exp: 0.9,
    sat: 0.72,
    con: 0.24,
    vig: 0.45,
    hi: [0.98, 1.0, 1.02],
    lo: [0.9, 0.96, 1.06],
    aoTint: '#26303e',
  },
  senja: { dasar: 'senja', arti: 'waktu hampir habis, pulang, perpisahan' },
  emas: {
    dasar: 'senja',
    arti: 'kenangan yang sedang terjadi, bahagia yang akan berakhir',
    key: ['#ffb65c', 2.3],
    dir: [-0.85, 0.34, 0.5],
    leak: '#8a5560',
    fill: ['#ffe0b0', 0.55],
    rim: ['#ffd08a', 1.5],
    haze: '#f0b878',
    hazeP: [12, 0.04, 0.75],
    bloom: 0.6,
    bloomTh: 0.8,
    hi: [1.07, 1.0, 0.88],
    lo: [1.0, 0.92, 0.95],
  },
  malam: {
    dasar: 'malam',
    arti: 'sendiri, rahasia',
    key: ['#93a6d8', 0.6],
    leak: '#2a3158',
    sky: ['#6f7ca6', 0.5],
    ground: ['#4a486c', 0.34],
    haze: '#38456c',
    hazeP: [11, 0.035, 0.74],
    exp: 1.08,
    sat: 0.84,
    vig: 0.46,
    lo: [0.92, 0.94, 1.06],
  },
  bulan: {
    dasar: 'malam',
    arti: 'jujur dan dingin, semua terlihat tapi tak ada yang hangat',
    key: ['#c2d2ee', 1.05],
    dir: [0.62, 0.72, 0.3],
    leak: '#2b355c',
    fill: ['#b6c2e2', 0.6],
    rim: ['#d6e4ff', 2.3],
    sky: ['#7e8fb8', 0.46],
    ground: ['#59628a', 0.3],
    haze: '#566894',
    hazeP: [10, 0.045, 0.8],
    exp: 1.05,
    sat: 0.72,
    con: 0.28,
    vig: 0.48,
    bloom: 0.75,
    hi: [1.0, 1.01, 1.0],
    lo: [0.9, 0.95, 1.08],
  },
  'malam-api': {
    dasar: 'malam',
    arti: 'berkumpul, cerita, hangat di tengah yang gelap',
    key: ['#7f86bc', 0.36],
    leak: '#31264a',
    fill: ['#ffcf9e', 0.42],
    rim: ['#ffb878', 1.3],
    sky: ['#59577e', 0.4],
    ground: ['#a05f3c', 0.42],
    haze: '#4a3a56',
    hazeP: [10, 0.045, 0.78],
    exp: 1.12,
    sat: 0.9,
    vig: 0.58,
    bloom: 0.85,
    bloomTh: 0.55,
    hi: [1.07, 0.99, 0.88],
    lo: [0.98, 0.9, 1.02],
    aoTint: '#22101e',
  },
  salju: {
    dasar: 'siang',
    arti: 'sunyi, bersih, jarak antarorang',
    key: ['#f2f0ea', 1.35],
    dir: [-0.5, 0.78, 0.55],
    leak: '#8492b2',
    fill: ['#eaf0f8', 0.6],
    rim: ['#f2f8ff', 1.0],
    sky: ['#cfdcec', 0.95],
    ground: ['#b7c3d6', 0.6],
    haze: '#d6e0ea',
    hazeP: [10, 0.05, 0.85],
    exp: 0.76,
    sat: 0.82,
    con: 0.2,
    hi: [1.0, 1.0, 1.0],
    lo: [0.93, 0.97, 1.07],
    aoTint: '#33405e',
  },
  hutan: {
    dasar: 'siang',
    arti: 'tersesat, diawasi, belum tahu aturan tempat ini',
    key: ['#f3e6a8', 1.45],
    dir: [-0.4, 0.86, 0.32],
    leak: '#33503e',
    fill: ['#d2e0b8', 0.42],
    rim: ['#e6f0b0', 1.1],
    sky: ['#7f9c82', 0.55],
    ground: ['#5d6b42', 0.45],
    haze: '#7f9c80',
    hazeP: [9, 0.06, 0.8],
    exp: 0.92,
    sat: 0.84,
    con: 0.28,
    vig: 0.5,
    lo: [0.92, 1.0, 0.95],
    aoTint: '#1e2c1c',
  },
  aula: {
    dasar: 'malam',
    arti: 'ruang besar dari kayu, ada yang mengintai di luar lampu',
    key: ['#c79a78', 0.62],
    dir: [0.3, 0.72, 0.62],
    leak: '#2a2036',
    fill: ['#c9a98c', 0.5],
    rim: ['#ffc48c', 1.5],
    sky: ['#8f7a86', 0.46],
    ground: ['#a8683a', 0.45],
    haze: '#33283c',
    hazeP: [13, 0.03, 0.55],
    exp: 1.14,
    sat: 0.98,
    vig: 0.46,
    bloom: 0.7,
  },
  'dalam-air': {
    dasar: 'malam',
    arti: 'tertahan, tidak bisa bernapas',
    key: ['#b4f4ec', 0.95],
    dir: [0.1, 1, 0.4],
    leak: '#1f4a5a',
    fill: ['#a4dcdc', 0.72],
    rim: ['#c8fff4', 1.7],
    sky: ['#6fc0c4', 0.68],
    ground: ['#1f4a5a', 0.45],
    haze: '#1f6478',
    hazeP: [7, 0.06, 0.82],
    exp: 1.08,
    sat: 0.95,
    vig: 0.5,
    lo: [0.88, 1.0, 1.06],
  },
  sarang: {
    dasar: 'malam',
    arti: 'wilayah lawan, cahayanya bukan milik kita',
    key: ['#9fdcd0', 0.62],
    dir: [0.25, 0.85, 0.5],
    leak: '#1c2f38',
    fill: ['#a4cfca', 0.85],
    rim: ['#b4ffea', 1.6],
    sky: ['#5f9f9e', 0.46],
    ground: ['#3f5f5c', 0.42],
    haze: '#17404a',
    hazeP: [12, 0.032, 0.55],
    exp: 1.16,
    sat: 0.95,
    vig: 0.5,
    bloom: 0.8,
  },
  gua: {
    dasar: 'malam',
    arti: 'mencari ke dalam diri, tidak ada jalan lain',
    key: ['#7f9aa6', 0.3],
    dir: [0.15, 0.97, 0.18],
    leak: '#1d2430',
    fill: ['#a9b8b8', 0.4],
    rim: ['#a8dce0', 1.7],
    sky: ['#4c6068', 0.36],
    ground: ['#54443c', 0.3],
    haze: '#1c2a32',
    hazeP: [8, 0.08, 0.9],
    exp: 1.14,
    sat: 0.78,
    con: 0.34,
    vig: 0.66,
    bloom: 0.8,
    aoTint: '#0c0c12',
  },
  badai: {
    dasar: 'malam',
    arti: 'kehilangan kendali, bahaya yang tidak pilih orang',
    key: ['#a2b2b6', 0.62],
    dir: [0.7, 0.6, 0.3],
    leak: '#2c3a44',
    fill: ['#aebcbe', 0.56],
    rim: ['#d2ecec', 1.7],
    sky: ['#66787e', 0.55],
    ground: ['#465058', 0.36],
    haze: '#4e6068',
    hazeP: [8, 0.07, 0.85],
    exp: 1.0,
    sat: 0.64,
    con: 0.36,
    vig: 0.58,
    hi: [0.98, 1.02, 1.0],
    lo: [0.9, 0.98, 1.04],
    aoTint: '#121a20',
  },
  kenangan: {
    dasar: 'siang',
    arti: 'masa lalu, diingat lebih indah dari aslinya',
    key: ['#ffe0b0', 1.6],
    leak: '#a08078',
    fill: ['#fff0da', 0.7],
    sky: ['#e2d6c4', 0.9],
    ground: ['#cfa67c', 0.6],
    haze: '#f0dcbc',
    hazeP: [8, 0.06, 0.88],
    sat: 0.58,
    con: 0.08,
    vig: 0.55,
    bloom: 0.7,
    bloomTh: 0.7,
    hi: [1.05, 1.0, 0.9],
    lo: [1.06, 1.0, 0.94],
    aoTint: '#6a4636',
  },
  mimpi: {
    dasar: 'senja',
    arti: 'aturan dunia tidak berlaku',
    key: ['#d9b8f0', 1.4],
    dir: [0.4, 0.7, 0.6],
    leak: '#5a6a9e',
    fill: ['#e8d8f8', 0.65],
    rim: ['#b8f0ec', 1.7],
    sky: ['#9aa8e0', 0.75],
    ground: ['#b084b8', 0.55],
    haze: '#a49ad2',
    hazeP: [7, 0.075, 0.88],
    sat: 0.86,
    con: 0.12,
    bloom: 0.9,
    bloomTh: 0.65,
    hi: [1.02, 0.98, 1.03],
    lo: [0.96, 0.94, 1.08],
    aoTint: '#3a2a58',
  },
  duka: {
    dasar: 'siang',
    arti: 'sesudah kehilangan, warna ikut pergi',
    key: ['#c4c8d0', 0.85],
    dir: [0.3, 0.9, 0.35],
    leak: '#5e6678',
    fill: ['#d0d4da', 0.55],
    rim: ['#dfe6f0', 0.8],
    sky: ['#a2abb8', 0.75],
    ground: ['#76757c', 0.42],
    haze: '#9aa2ae',
    hazeP: [9, 0.055, 0.82],
    exp: 0.84,
    sat: 0.46,
    con: 0.2,
    vig: 0.52,
    hi: [0.99, 1.0, 1.02],
    lo: [0.94, 0.97, 1.05],
  },
  ancaman: {
    dasar: 'malam',
    arti: 'yang jahat sudah masuk ruangan',
    key: ['#d07a62', 0.62],
    dir: [0.75, 0.4, 0.3],
    leak: '#2a1f3c',
    fill: ['#c9a3a8', 0.48],
    rim: ['#ff8a66', 1.9],
    sky: ['#584868', 0.4],
    ground: ['#5e3038', 0.36],
    haze: '#35243a',
    hazeP: [8, 0.07, 0.86],
    exp: 1.06,
    sat: 0.84,
    con: 0.4,
    vig: 0.66,
    hi: [1.05, 0.96, 0.92],
    lo: [0.98, 0.88, 1.02],
    aoTint: '#160812',
  },
};
const harusAda = (o, k, apa) => {
  if (!Object.hasOwn(o, k)) throw new Error(`${apa} "${k}" tidak ada. Ada: ${Object.keys(o).join(', ')}`);
  return o[k];
};
const warnaI = ([c, i], w, k, m = 1) => [mix(c, w, k), i * m],
  HANGAT = '#ffb066',
  DINGIN = '#7f9fe0';
/** Geser sebuah look tanpa menulis ulang: hangat -1..1, pudar 0..1 (warna hilang), terang (pengali), kontras (tambahan), kabut (pengali). Field look biasa (key, haze, vig, ...) boleh ikut dan menang. */
export function ubahLook(look, { hangat = 0, pudar = 0, terang = 1, kontras = 0, kabut = 1, ...lain } = {}) {
  for (const k of Object.keys(lain))
    if (!(k in look))
      throw new Error(`Field look "${k}" tidak ada. Ada: hangat, pudar, terang, kontras, kabut, ${Object.keys(look).join(', ')}`);
  const h = clamp(hangat, -1, 1),
    w = h > 0 ? HANGAT : DINGIN,
    a = Math.abs(h);
  return {
    ...look,
    key: warnaI(look.key, w, a * 0.4),
    fill: warnaI(look.fill, w, a * 0.3),
    sky: warnaI(look.sky, w, a * 0.22),
    haze: mix(look.haze, w, a * 0.2),
    hazeP: [look.hazeP[0], look.hazeP[1] * kabut, look.hazeP[2]],
    exp: look.exp * terang,
    sat: look.sat * (1 - 0.6 * clamp(pudar)),
    con: clamp(look.con + kontras, 0, 0.6),
    hi: look.hi.map((v, i) => v * (1 + h * [0.04, 0, -0.06][i])),
    lo: look.lo.map((v, i) => v * (1 + h * [0.05, 0, -0.06][i])),
    ...lain,
  };
}
/** suasana(sty.looks, 'fajar', { hangat: 0.2, vig: 0.5 }) -> look lengkap siap pakai. */
export function suasana(L, nama, ubah = {}) {
  const { dasar, arti, ...x } = harusAda(SUASANA, nama, 'Suasana');
  return ubahLook({ ...L[dasar], ...x }, ubah);
}
/** Emosi menggeser suasana tempat, bukan menggantinya: tempat yang sama, perasaan yang lain. */
export const RASA = {
  tenang: {},
  gembira: { hangat: 0.35, terang: 1.06, kabut: 0.8 },
  hangat: { hangat: 0.55, terang: 1.03 },
  kagum: { terang: 1.08, bloom: 0.8 },
  rindu: { hangat: 0.3, pudar: 0.35, kabut: 1.3 },
  sepi: { hangat: -0.3, pudar: 0.35, kabut: 1.4 },
  sedih: { hangat: -0.4, pudar: 0.5, terang: 0.93 },
  tegang: { hangat: -0.2, kontras: 0.1, vig: 0.58, terang: 0.95 },
  takut: { hangat: -0.5, pudar: 0.25, kontras: 0.14, terang: 0.88, vig: 0.66 },
  marah: { hangat: 0.7, kontras: 0.18, terang: 0.95, vig: 0.6 },
  lega: { hangat: 0.4, terang: 1.05, kontras: -0.05, vig: 0.34 },
};
export const rasa = (look, nama, k = 1) => {
  const b = ubahLook(look, harusAda(RASA, nama, 'Rasa'));
  return k >= 1 ? b : campurLook(look, b, k);
};
/** Seperti mixLook, tapi arah cahaya diputar lewat atas, jadi tidak pernah hilang di tengah campuran. */
export function campurLook(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const o = mixLook(a, b, k),
    n = (v) => {
      const l = Math.hypot(...v) || 1;
      return v.map((x) => x / l);
    },
    d = a.dir && b.dir ? n(a.dir).map((x, i) => lerp(x, n(b.dir)[i], k)) : null;
  if (d) {
    if (Math.hypot(...d) < 0.45) d[1] += 0.5;
    o.dir = n(d);
  }
  return o;
}
/**
 * Naskah warna: [[detik, look | (lookTempat) => look, lama?], ...] -> (t, lookTempat) => look.
 * Look tercapai penuh di `detik`. Tanpa lama, perubahannya merambat sejak kunci sebelumnya; dengan lama, tertahan dulu lalu berubah selama `lama` detik.
 */
export function naskahWarna(kunci) {
  if (!Array.isArray(kunci) || !kunci.length) throw new Error('naskahWarna butuh paling sedikit satu kunci: [[detik, look], ...]');
  kunci.forEach(([t, l, d], i) => {
    if (!Number.isFinite(t) || (i && t <= kunci[i - 1][0])) throw new Error(`naskahWarna kunci ${i + 1}: detik harus naik terus`);
    if (typeof l !== 'function' && !l?.key)
      throw new Error(`naskahWarna kunci ${i + 1}: isi harus look dari suasana() atau fungsi (lookTempat) => look`);
    if (d !== undefined && !(d > 0)) throw new Error(`naskahWarna kunci ${i + 1}: lama harus lebih dari 0`);
  });
  return (t, tempat) => {
    const l = (i) => {
      const x = kunci[i][1];
      if (typeof x !== 'function') return x;
      if (!tempat) throw new Error('naskahWarna ini berisi fungsi, jadi panggil dengan look tempatnya: warna(t, look)');
      return x(tempat);
    };
    let i = 0;
    while (i < kunci.length - 1 && t >= kunci[i + 1][0]) i++;
    if (i === kunci.length - 1 || t <= kunci[0][0]) return l(i);
    const [b, , d] = kunci[i + 1],
      a = Math.max(kunci[i][0], d ? b - d : -Infinity),
      k = ramp(t, a, b);
    return k <= 0 ? l(i) : campurLook(l(i), l(i + 1), k);
  };
}

// Sumber cahaya. Tiap fungsi mengembalikan daftar lampu untuk `lamps`; sebab dicatat supaya cahaya selalu punya asal di gambar.
const kedip = (t, seed, cepat = 1) => 1 + 0.13 * noise1(t * 7 * cepat, seed) + 0.07 * noise1(t * 17 * cepat, seed + 5);
/** Api unggun atau tungku: inti yang berkedip dan bergeser, plus lampu kedua yang lebih lebar dan pelan. at = pangkal api. */
export const api = (t, { at, kuat = 1, jari = 6, seed = 3, warna = '#ff9a48' }) => [
  {
    p: [at[0] + 0.12 * noise1(t * 3.1, seed + 1), at[1] + 0.55 + 0.1 * noise1(t * 4.3, seed + 2), at[2] + 0.25],
    c: warna,
    i: 2.6 * kuat * kedip(t, seed),
    r: jari,
    sebab: 'api',
  },
  { p: [at[0], at[1] + 1.6, at[2] + 0.8], c: '#ff7440', i: 0.7 * kuat * (1 + 0.1 * noise1(t * 2, seed + 9)), r: jari * 1.5, sebab: 'api' },
];
/** Lentera atau lilin yang dipegang: hampir tenang. at = letak apinya; lampu ditaruh sedikit ke arah kamera supaya wajah kena. */
export const lentera = (t, { at, kuat = 1, jari = 5, seed = 7, warna = '#ffb457', maju = 0.5 }) => [
  {
    p: [at[0], at[1], at[2] + maju],
    c: warna,
    i: 2.3 * kuat * (1 + 0.08 * noise1(t * 5, seed) + 0.04 * noise1(t * 13, seed + 3)),
    r: jari,
    sebab: 'lentera',
  },
];
/** Cahaya yang jatuh keluar (malam) atau masuk (siang) lewat jendela. hadap = [x, z] arah jatuhnya. nyala 0..1 untuk jendela yang menyala satu per satu. */
export const jendela = (t, { at, hadap = [0, 1], kuat = 1, jari = 3.4, warna = '#ffbf66', nyala = 1, seed = 11 }) => {
  const l = Math.hypot(...hadap) || 1;
  return nyala <= 0
    ? []
    : [
        {
          p: [at[0] + (hadap[0] / l) * 0.8, at[1], at[2] + (hadap[1] / l) * 0.8],
          c: warna,
          i: 1.35 * kuat * nyala * (1 + 0.04 * noise1(t * 2.3, seed)),
          r: jari,
          sebab: 'jendela',
        },
      ];
};
/** Cahaya bulan dari belakang atas: memisahkan tokoh dari latar. pada = titik yang disinari, sisi 1 = dari kanan layar. */
export const bulan = ({ pada = [0, 1.5, 0], sisi = 1, kuat = 1, warna = '#a9c4ff' }) => [
  { p: [pada[0] + sisi * 2.4, pada[1] + 2.6, pada[2] + 1.1], c: warna, i: 0.95 * kuat, r: 6.5, sebab: 'bulan' },
];
/** Pantulan warna sekitar di wajah: salju memantul biru dari bawah, tanah kering jingga, daun hijau. Lemah saja; ini yang membuat tokoh terasa ada di tempatnya. */
export const pantul = ({ wajah, warna, kuat = 1, dari = 'bawah' }) => {
  const g = harusAda({ bawah: [0, -1.5, 1.3], kiri: [-1.6, -0.2, 0.9], kanan: [1.6, -0.2, 0.9] }, dari, 'Arah pantul');
  return [{ p: wajah.map((v, i) => v + g[i]), c: warna, i: 0.62 * kuat, r: 3.4, sebab: 'pantul' }];
};
const kuatLampu = (l) => l.i * l.r;
/**
 * Gabungkan semua sumber. Mesin hanya punya 8 lampu. utama: true = sumber cerita, tidak pernah tersisih. Selebihnya yang ditulis lebih dulu, kecuali lampu yang jauh lebih kuat: yang dua kali lebih kuat mulai menggantikan yang paling lemah,
 * dilebur menurut kuatnya, jadi tidak ada lampu yang muncul atau padam mendadak. Yang mati dibuang; yang tersisih ada di hasil.tersisih.
 */
export function lampu(...sumber) {
  const hidup = sumber.flat(3).filter((l) => l && l.i > 1e-3 && l.r > 0),
    L = [...hidup.filter((l) => l.utama), ...hidup.filter((l) => !l.utama)];
  if (L.length <= 8) return L;
  const o = L.slice(0, 8),
    sisa = L.slice(8).sort((a, b) => kuatLampu(b) - kuatLampu(a)),
    tersisih = [];
  const lemah = o
    .map((l, i) => [i, l])
    .filter(([, l]) => !l.utama)
    .sort((a, b) => kuatLampu(a[1]) - kuatLampu(b[1]));
  sisa.forEach((l, k) => {
    const [i, w] = lemah[k] ?? [],
      x = w ? kuatLampu(l) / kuatLampu(w) : 0;
    if (x <= 2) {
      tersisih.push(l);
      if (w && x > 1) o[i] = { ...w, i: w.i * (2 - x) };
    } else {
      o[i] = { ...l, i: l.i * smooth((x - 2) / 1.5) };
      tersisih.push(w);
    }
  });
  Object.defineProperty(o, 'tersisih', { value: tersisih });
  return o;
}

// Gobo: bayangan benda di luar gambar yang jatuh di dunia.
const POLA = {
  // menggambar GELAP di atas dasar putih, atau terang di atas hitam (jendela, kisi). g sudah diskala 0..1
  daun: (g, r) => {
    for (let i = 0; i < 46; i++) g.daun(r(), r(), 0.09 + r() * 0.1, r() * 6.28, 0.36);
    for (let i = 0; i < 4; i++) g.garis(r(), r(), 0.5 + r() * 0.3, r() * 6.28, 0.012);
  },
  ranting: (g, r) => {
    for (let i = 0; i < 6; i++) {
      const x = r(),
        y = r(),
        a = r() * 6.28;
      g.garis(x, y, 0.75, a, 0.022);
      for (let j = 1; j < 6; j++)
        g.garis(x + Math.cos(a) * j * 0.12, y + Math.sin(a) * j * 0.12, 0.14 + r() * 0.16, a + (j % 2 ? 0.8 : -0.8), 0.011);
    }
  },
  pinus: (g, r) => {
    for (let i = 0; i < 6; i++) {
      const x = r(),
        y = r(),
        a = r() * 6.28;
      g.garis(x, y, 0.6, a, 0.016);
      for (let j = 0; j < 22; j++) {
        const u = (j / 22) * 0.6,
          s = j % 2 ? 1 : -1;
        g.garis(x + Math.cos(a) * u, y + Math.sin(a) * u, 0.11 + r() * 0.05, a + s * 0.9, 0.012);
      }
    }
  },
  awan: (g, r) => {
    for (let i = 0; i < 9; i++) g.bulat(r(), r(), 0.1 + r() * 0.13);
  },
  kisi: (g) => {
    g.gelapkan();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.kotak(i / 4 + 0.035, j / 4 + 0.035, 0.18, 0.18);
  },
  jeruji: (g) => {
    g.gelapkan();
    for (let i = 0; i < 5; i++) g.kotak(i / 5 + 0.03, -0.1, 0.14, 1.2);
  },
  jendela: (g) => {
    g.gelapkan();
    for (const x of [0.16, 0.53]) for (const y of [0.12, 0.52]) g.kotak(x, y, 0.31, 0.36);
  },
};
export const GOBO = Object.keys(POLA),
  SEKALI = ['jendela'];
const dibuat = new Map();
const LEMBUT = { daun: 5, ranting: 3, pinus: 4, awan: 16, kisi: 4, jeruji: 4, jendela: 5 };
function teksturGobo(jenis, seed) {
  const id = jenis + seed;
  if (dibuat.has(id)) return dibuat.get(id);
  const n = 256,
    cv = newCanvas(n, n),
    c = cv.getContext('2d'),
    r = rng(seed),
    ulang = !SEKALI.includes(jenis),
    lap = (f) => {
      for (const a of ulang ? [-1, 0, 1] : [0])
        for (const b of ulang ? [-1, 0, 1] : [0]) {
          c.save();
          c.translate(a * n, b * n);
          c.scale(n, n);
          f();
          c.restore();
        }
    };
  c.fillStyle = '#fff';
  c.fillRect(0, 0, n, n);
  c.fillStyle = c.strokeStyle = '#000';
  c.lineCap = 'round';
  POLA[jenis](
    {
      gelapkan: () => {
        c.fillStyle = '#000';
        c.fillRect(0, 0, n, n);
        c.fillStyle = '#fff';
      },
      bulat: (x, y, j) =>
        lap(() => {
          c.beginPath();
          c.arc(x, y, j, 0, 7);
          c.fill();
        }),
      kotak: (x, y, w, h) => lap(() => c.fillRect(x, y, w, h)),
      garis: (x, y, p, a, w) =>
        lap(() => {
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(a) * p, y + Math.sin(a) * p);
          c.stroke();
        }),
      daun: (x, y, p, a, l) =>
        lap(() => {
          c.beginPath();
          S.leaf(x, y, x + Math.cos(a) * p, y + Math.sin(a) * p, p * l).forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v)));
          c.fill();
        }),
    },
    r,
  );
  const d = c.getImageData(0, 0, n, n).data;
  let a = Float32Array.from({ length: n * n }, (_, i) => d[i * 4]);
  const q = LEMBUT[jenis],
    w = (i) => (ulang ? (i + n) % n : clamp(i, 0, n - 1)); // kabur dua kali supaya tepinya selembut bayangan jauh
  for (let k = 0; k < 2; k++)
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
    ]) {
      const b = new Float32Array(n * n);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          let s = 0;
          for (let i = -q; i <= q; i++) s += a[w(y + i * dy) * n + w(x + i * dx)];
          b[y * n + x] = s / (2 * q + 1);
        }
      a = b;
    }
  const o = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const v = a[(n - 1 - y) * n + x],
        i = (y * n + x) * 4;
      o[i] = o[i + 1] = o[i + 2] = v;
      o[i + 3] = 255;
    }
  const t = new THREE.DataTexture(o, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = ulang ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  dibuat.set(id, t);
  return t;
}
/** Isi field gobo di studio.render. skala = lebar satu pola dalam satuan dunia; wajah 0..1 = seberapa banyak tokoh dilindungi dari bayangannya; goyang = ikut angin. */
export function gobo(
  jenis,
  {
    t = 0,
    skala = 5,
    kuat = 0.75,
    wajah = 0.6,
    pusat = [0, 0, 0],
    putar = 0,
    goyang = ['daun', 'ranting', 'pinus'].includes(jenis) ? 0.03 : 0,
    seed = 1,
  } = {},
) {
  harusAda(POLA, jenis, 'Gobo');
  const g = goyang ? angin(t, { seed }) * goyang : 0;
  return {
    tex: teksturGobo(jenis, seed),
    skala,
    kuat,
    wajah,
    pusat,
    putar,
    geser: jenis === 'awan' ? [t * 0.012, t * 0.004] : [g, g * 0.4 + goyang * 0.4 * Math.sin(t * 1.7)],
    ulang: !SEKALI.includes(jenis),
  };
}

// Berkas cahaya: selembar kain tipis berserat yang ditambahkan ke gambar, bukan kabut volumetrik.
const BV =
  'in vec3 position; in vec2 uv; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; out vec2 v; out vec2 w; void main(){ v=uv; w=position.xy; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }';
const BF = /* glsl */ `precision highp float; in vec2 v; in vec2 w; layout(location=0) out vec4 o; uniform sampler2D uFibre; uniform vec3 uC; uniform float uK,uT,uS,uHelai;
float h(float n){ return fract(sin(n*91.7+uS*5.3)*43758.5453); }
void main(){ float x=v.x*uHelai, i=floor(x), f=fract(x), l=.34+.5*h(i), g=.5+.2*sin(uT*.35+i*2.1); float a=smoothstep(g-l*.5-.05,g-l*.5+.05,f)*smoothstep(g+l*.5+.05,g+l*.5-.05,f)*(.45+.55*h(i+9.)); float dasar=smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x);
  float s=texture(uFibre,w*vec2(1.1,.5)).z+texture(uFibre,w*.37).z-1.; float tepi=(1.-smoothstep(.006,.02,abs(f-(g-l*.5+.07))))*.35*step(.5,fract(w.y*4.)); float k=(a*.75+dasar*.35+tepi*a)*dasar*smoothstep(0.,.07,v.y)*pow(1.-v.y,.85)*(1.+s*1.5); o=vec4(uC*max(0.,k)*uK,0.); }`;
/** berkas(kit, { at: titik asal, ke: titik jatuh, lebar: [di asal, di ujung], warna, kuat, helai, debu }) -> Group; tiap frame panggil userData.set(t, k). k 0..1 menyalakan. Tidak ikut peta bayangan. */
export function berkas(kit, { at, ke, lebar = [0.7, 2], warna = '#ffe2a8', kuat = 0.5, helai = 4, debu = 8, seed = 1 }) {
  const A = new THREE.Vector3(...at),
    B = new THREE.Vector3(...ke),
    Y = A.clone().sub(B),
    L = Y.length();
  if (L < 0.01) throw new Error('berkas: at dan ke tidak boleh sama');
  Y.divideScalar(L);
  const X = Y.clone().cross(new THREE.Vector3(0, 0, 1));
  if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
  X.normalize();
  const g = new THREE.Group();
  g.matrixAutoUpdate = false;
  g.matrix.makeBasis(X, Y, X.clone().cross(Y)).setPosition(A);
  const geo = new THREE.BufferGeometry(),
    n = 12,
    p = [],
    uv = [],
    ix = [];
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= 8; i++) {
      const v = j / n,
        w = lerp(lebar[0], lebar[1], v);
      p.push((i / 8 - 0.5) * w, -v * L, 0);
      uv.push(i / 8, v);
      if (j < n && i < 8) {
        const a = j * 9 + i;
        ix.push(a, a + 9, a + 1, a + 1, a + 9, a + 10);
      }
    }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  const V = (value) => ({ value }),
    m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: BV,
      fragmentShader: BF,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      uniforms: { uFibre: V(kit.st.fibre), uC: V(new THREE.Color(warna)), uK: V(kuat), uT: V(0), uS: V(seed), uHelai: V(helai) },
    });
  const kain = new THREE.Mesh(geo, m);
  kain.layers.set(1);
  kain.renderOrder = 5;
  g.add(kain);
  const butir = Array.from({ length: debu }, () => {
    const q = kit.piece(
      'cahaya.debu',
      [{ p: S.scallop(0, 0, 0.03, 0.03, 5, 0.2), c: '#fff2d0', h: 0.4, line: false, lip: false, burn: 0, glow: 0.7 }],
      { craft: { ppu: 90, sil: 0 }, noShadow: true },
    );
    g.add(q);
    return q;
  });
  g.userData.set = (t, k = 1) => {
    g.visible = k > 0.003;
    m.uniforms.uK.value = kuat * k;
    m.uniforms.uT.value = t;
    butir.forEach((q, i) => {
      const v = (hash(i, 2, seed) + t * (0.012 + 0.015 * hash(i, 3, seed))) % 1,
        w = lerp(lebar[0], lebar[1], v) * 0.42;
      q.position.set((hash(i, 1, seed) * 2 - 1) * w + 0.06 * Math.sin(t * 0.7 + i * 2), -L * (0.08 + v * 0.8), 0.05 + 0.1 * hash(i, 5));
      q.visible = k > 0.3;
      q.scale.setScalar(Math.sin(Math.PI * v) * (0.6 + 0.7 * hash(i, 6)));
    });
    g.matrixWorldNeedsUpdate = true;
    return g;
  };
  g.userData.set(0, 1);
  return g;
}
