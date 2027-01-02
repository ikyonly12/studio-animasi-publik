// Pegas, membal, ancang-ancang, lompat. Semua bentuk tertutup atau rata-rata masa lalu: tidak ada state antarframe, frame boleh dirender acak.
import { clamp, smooth, ramp, spring, hash } from './util.js';

/** Bobot tanggapan pegas teredam untuk n sampel masa lalu [[detik lalu, bobot], ...], jumlah bobotnya 1. hz kecil = berat; redam < 1 = ada ayunan sisa. */
const inti = new Map();
export function kernel(hz = 2.4, redam = 0.55, n = 18, lama) {
  if (!(hz > 0) || !(redam > 0)) throw new Error(`pegas: hz dan redam harus lebih dari 0, dapat hz ${hz}, redam ${redam}`);
  const kunci = `${hz}|${redam}|${n}|${lama}`;
  if (inti.has(kunci)) return inti.get(kunci);
  const w = 2 * Math.PI * hz,
    z = Math.min(redam, 0.999),
    wd = w * Math.sqrt(1 - z * z),
    T = lama ?? 4.2 / (z * w),
    L = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * T,
      h = Math.exp(-z * w * u) * Math.sin(wd * u);
    L.push([u, h]);
    s += h;
  }
  for (const q of L) q[1] /= s;
  inti.set(kunci, L);
  return L;
}
const tambah = (o, v, k) => {
  if (typeof v === 'number') return (o ?? 0) + v * k;
  o ??= Array.isArray(v) ? v.map(() => 0) : {};
  for (const n of Object.keys(v)) o[n] = tambah(o[n], v[n], k);
  return o;
};
/** Nilai yang menyusul f(t) lewat pegas: terlambat sedikit, lewat sedikit, lalu tenang. f boleh mengembalikan angka, daftar, atau objek berisi angka. */
export const pegas = (f, t, { hz = 2.4, redam = 0.55, n = 18 } = {}) => {
  let o;
  for (const [u, h] of kernel(hz, redam, n)) o = tambah(o, f(t - u), h);
  return o;
};

/** Getaran halus yang tidak berulang, -1..1. Dipakai supaya tokoh tidak pernah benar-benar beku. */
export const goyang = (t, seed = 0, laju = 1) => {
  const x = t * laju,
    a = 6.283 * hash(seed, 11),
    b = 6.283 * hash(seed, 12),
    c = 6.283 * hash(seed, 13);
  return 0.5 * Math.sin(x * 1.13 + a) + 0.31 * Math.sin(x * 2.37 + b) + 0.19 * Math.sin(x * 4.19 + c);
};

/**
 * Bobot aksi 0 ke 1 dengan ancang-ancang ke arah lawan, lewatan, lalu tenang. Pakai sebagai k di lerp: nilainya memang turun ke -mundur dan naik ke 1 + lewat.
 * t0 = detik aksi mulai. Dengan tiba: true, t0 = detik aksi pertama kali sampai (cocok untuk benturan dan bunyi).
 */
export function antisipasi(t, t0, { ambil = 0.15, aksi = 0.13, mundur = 0.12, lewat = 0.1, tiba = false } = {}) {
  const a = tiba ? t0 - aksi : t0;
  if (t <= a - ambil) return 0;
  if (t <= a) return -mundur * smooth((t - a + ambil) / (ambil || 1e-6));
  return -mundur + (1 + mundur) * spring(t - a, { rise: aksi, over: Math.max(lewat, 1e-3) });
}

/** Benturan [[detik, kuat], ...] menjadi angka gepeng: negatif = gepeng, positif = memanjang. Memampat dalam 2 frame lalu berayun makin kecil. */
export const membal = (t, bentur, { hz = 3.3, redam = 5.2, batas = 0.25 } = {}) => {
  const d = bentur.reduce((s, [c, a = 0.12]) => {
    const u = t - c;
    return u <= 0
      ? s
      : s - a * ramp(u, 0, 0.066) * Math.exp(-redam * Math.max(0, u - 0.05)) * Math.cos(2 * Math.PI * hz * Math.max(0, u - 0.05));
  }, 0);
  return batas * Math.tanh(d / batas);
};
/** Skala [x, y, z] dari angka gepeng dengan luas kartu tetap (x * y = 1): yang memendek pasti melebar. */
export const gepeng = (k) => {
  const y = 1 + clamp(k, -0.4, 0.6);
  return [1 / y, y, 1];
};

/**
 * Lompatan utuh: jongkok, melayang (parabola), mendarat gepeng. mulai = detik kaki lepas dari tanah, lama = detik di udara.
 * Balikan { y, bob, gepeng, udara 0..1, telapak: [0, angkat, miring] }; y untuk pose.at[1], bob dan gepeng untuk pose.bob dan pose.gepeng.
 * lompat.kontak(...) memberi [{ t, bunyi: 'mendarat', keras }].
 */
export function lompat(t, { mulai = 0, lama = 0.45, tinggi = 0.6, jongkok = 0.16, ambil = 0.2 } = {}) {
  const u = (t - mulai) / lama,
    tiba = mulai + lama,
    dalam = u > 0 && u < 1,
    udara = dalam ? Math.sin(Math.PI * u) : 0;
  const siap = smooth((t - mulai + ambil) / ambil) * (1 - ramp(t, mulai - 0.06, mulai + 0.04)),
    rebah = ramp(t, tiba, tiba + 0.07) * (1 - ramp(t, tiba + 0.07, tiba + 0.4));
  // Memanjang mengikuti laju tegak lurus, jadi paling panjang saat lepas dan sebelum mendarat, bulat di puncak.
  const laju = dalam ? Math.abs(1 - 2 * u) * Math.min(1, u / 0.12, (1 - u) / 0.12) : 0;
  return {
    y: dalam ? 4 * tinggi * u * (1 - u) : 0,
    bob: -jongkok * siap - jongkok * 0.8 * rebah,
    gepeng: -0.05 * siap + 0.07 * laju + membal(t, [[tiba, 0.13]]),
    udara,
    telapak: [0, 0.07 * udara, -24 * udara],
  };
}
lompat.kontak = ({ mulai = 0, lama = 0.45, tinggi = 0.6 } = {}) => [
  { t: +(mulai + lama).toFixed(4), bunyi: 'mendarat', keras: clamp(0.35 + 0.6 * tinggi, 0, 1) },
];
