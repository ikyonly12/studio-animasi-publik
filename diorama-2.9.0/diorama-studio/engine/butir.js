// BUTIR: yang beterbangan saat sesuatu terjadi. Kolam dibuat sekali per film; semburan dihitung murni dari detik, jadi frame boleh diminta acak.
import * as THREE from 'three';
import * as S from './shapes.js';
import { rng, shade } from './util.js';
const cv = S.curve,
  el = S.ellipse;
export const BUTIR = {
  kapas: () => [{ p: S.scallop(0, 0, 0.16, 0.13, 6, 0.24), c: '#fbf3df', c2: '#ded2b6', h: 1, r: 0.09, line: 0.7 }],
  benang: () => [
    {
      ink: true,
      stroke: [
        {
          p: cv(
            [
              [-0.18, 0],
              [-0.06, 0.08],
              [0.04, -0.05],
              [0.18, 0.04],
            ],
            false,
          ),
          w: 0.035,
          c: '#f3e2b8',
        },
      ],
    },
  ],
  serpih: (c = '#a06c3f') => [
    {
      p: [
        [-0.42, -0.05],
        [-0.3, 0.09],
        [0.34, 0.07],
        [0.44, -0.02],
        [0.3, -0.09],
        [-0.32, -0.08],
      ],
      c,
      c2: shade(c, -0.25),
      h: 0.9,
      r: 0.05,
      stroke: {
        p: [
          [-0.28, 0],
          [0.3, 0],
        ],
        w: 0.02,
        c: shade(c, -0.5),
      },
    },
  ],
  batu: (c = '#6b7a82') => [{ p: S.blob(0, 0, 0.2, 0.16, 4, 0.2), c, c2: shade(c, -0.35), h: 1, r: 0.09 }],
  debu: (c = '#c9b99a') => [{ p: S.scallop(0, 0, 0.34, 0.22, 7, 0.12), c, h: 0.3, r: 0.16, line: false, lip: false, burn: 0, drop: 0 }],
  buih: () => [{ p: S.scallop(0, 0, 0.2, 0.17, 7, 0.22), c: '#e9f4ee', c2: '#b9d6d4', h: 1, r: 0.1, line: 0.7 }],
  gelembung: () => [
    {
      p: [el(0, 0, 0.16, 0.16, 24), el(0, 0, 0.11, 0.11, 24)],
      c: '#d5f4f0',
      h: 0.6,
      r: 0.03,
      line: false,
      lip: false,
      burn: 0,
      glow: 0.8,
      drop: 0,
    },
    { p: el(-0.05, 0.05, 0.03, 0.03, 10), c: '#ffffff', h: 0.4, line: false, lip: false, glow: 0.5 },
  ],
  percik: () => [{ p: S.star(0, 0, 0.26, 0.07, 6), c: '#ffe9a0', h: 0.5, r: 0.03, glow: 1, line: false, lip: false, burn: 0 }],
  bara: () => [{ p: S.star(0, 0, 0.09, 0.05, 5), c: '#ff9a3a', h: 0.5, r: 0.03, glow: 1, line: false, lip: false }],
  daun: (c = '#7a9a45') => [{ p: S.leaf(-0.16, 0, 0.16, 0.04, 0.08), c, c2: shade(c, -0.25), h: 0.9, r: 0.04 }],
  koin: () => [
    {
      p: el(0, 0, 0.13, 0.13, 22),
      c: '#f0c04a',
      c2: '#a8752a',
      h: 1,
      r: 0.05,
      stroke: { p: el(0, 0, 0.08, 0.08, 16), close: true, w: 0.02, c: '#a8752a' },
    },
  ],
  bulu: (c = '#5d6b4c') => [{ p: S.leaf(-0.2, 0, 0.2, 0.05, 0.06, 0.06), c, c2: shade(c, -0.3), h: 0.8, r: 0.03 }],
  salju: () => [{ p: S.scallop(0, 0, 0.12, 0.1, 7, 0.2), c: '#f4f8fb', c2: '#cbd9e4', h: 0.9, r: 0.06, line: 0.5 }],
};
/** Watak bawaan tiap butir: kecepatan, dorongan naik, berat, umur, dan apakah melayang (air, debu). */
export const WATAK = {
  kapas: { v: 3.6, naik: 2.6, g: 3.2, umur: 1.9, skala: 1.1 },
  benang: { v: 3, naik: 1.6, g: 4, umur: 1.3 },
  serpih: { v: 4.6, naik: 4, g: 9.5, umur: 1.5 },
  batu: { v: 3.6, naik: 3.6, g: 11, umur: 1.4 },
  debu: { v: 2.4, naik: 0.9, umur: 1.3, melayang: true, z: 1.4 },
  buih: { v: 3.6, naik: 4.2, g: 9.5, umur: 1.2 },
  gelembung: { v: 1.8, naik: 4, umur: 1.7, melayang: true, apung: true },
  percik: { v: 4.6, naik: 1.6, g: 7, umur: 0.6 },
  bara: { v: 1.6, naik: 2.6, umur: 1.6, melayang: true, apung: true },
  daun: { v: 2.6, naik: 2.4, g: 2.4, umur: 2 },
  koin: { v: 3, naik: 4.4, g: 11, umur: 1.6 },
  bulu: { v: 2.8, naik: 2, g: 2.6, umur: 1.6 },
  salju: { v: 3.2, naik: 2.6, g: 7, umur: 1.2 },
};
/** kolam(): satu kumpulan mesh per jenis dan warna, dipakai bergantian oleh semua semburan yang sedang hidup di frame itu. */
export function gudang(kit) {
  let muka = [],
    mata = null;
  /* Tidak ada butir yang lewat di depan wajah: yang garis pandangnya memotong muka digeser ke tepinya. */ const elak = (m) => {
    if (mata)
      for (const [x, y, z, r] of muka) {
        const p = m.position;
        if (p.z < z - 0.1 || p.z > mata[2] - 0.2) continue;
        const k = (z - mata[2]) / (p.z - mata[2]),
          hx = mata[0] + (p.x - mata[0]) * k - x,
          hy = mata[1] + (p.y - mata[1]) * k - y,
          d = Math.hypot(hx, hy),
          R = r + 0.16;
        if (d < R) {
          const q = d < 0.02 ? [R, 0] : [hx * (R / d - 1), hy * (R / d - 1)];
          p.x += q[0] / k;
          p.y += q[1] / k;
        }
      }
  };
  const K = new Map(),
    ambil = (jenis, warna, n) => {
      const k = jenis + (warna ?? '');
      let L = K.get(k);
      if (!L) K.set(k, (L = { m: [], pakai: 0 }));
      while (L.m.length < L.pakai + n) {
        const m = kit.piece('butir.' + k, BUTIR[jenis](warna), {
          noShadow: true,
          craft: { ppu: 110 },
          ...(jenis === 'debu' ? { mat: { flat: 0.7 } } : {}),
        });
        m.visible = false;
        L.m.push(m);
      }
      const o = L.m.slice(L.pakai, L.pakai + n);
      L.pakai += n;
      return o;
    };
  return {
    mulai(wajah = [], kamera = null) {
      muka = wajah;
      mata = kamera;
      for (const L of K.values()) {
        L.pakai = 0;
        for (const m of L.m) m.visible = false;
      }
    },
    /** Satu semburan: { t: detik mulai, jenis, at: [x, y, z], n, warna, seed, arah, kuat }. */
    sembur(scene, t, { t: t0, jenis = 'debu', at, n = 22, warna, seed = 1, arah = 0, kuat = 1, lantai = 0.05, ...lain }) {
      if (!BUTIR[jenis]) throw new Error(`Butir "${jenis}" tidak ada. Ada: ${Object.keys(BUTIR).join(', ')}`);
      const w = { v: 4, naik: 3, g: 9, umur: 1.4, skala: 1, z: 1.2, ...WATAK[jenis], ...lain },
        u = t - t0;
      if (u <= 0 || u > w.umur * 1.15) return;
      const r = rng(seed * 97 + 13);
      for (const [i, m] of ambil(jenis, warna, n).entries()) {
        const a = r() * Math.PI * 2,
          k = (0.35 + r() * 0.65) * kuat,
          vz = (r() - 0.35) * w.z,
          s = (0.6 + r() * 0.8) * w.skala,
          p = (r() - 0.5) * 9,
          um = w.umur * (0.6 + r() * 0.5);
        m.visible = u < um;
        if (!m.visible) continue;
        if (m.parent !== scene) scene.add(m);
        const d = w.melayang ? (1 - Math.exp(-u * 2.6)) / 2.6 : u,
          y =
            at[1] + (Math.sin(a) * w.v * 0.7 * k + w.naik * k) * d - (w.melayang ? (w.apung ? -0.5 * u : 0.3 * u * u) : (w.g * u * u) / 2),
          jatuh = !w.apung && y <= lantai;
        m.position.set(at[0] + (Math.cos(a) * w.v * k + arah) * d, Math.max(w.apung ? -99 : lantai, y), at[2] + vz * d + i * 0.002);
        elak(m);
        m.rotation.z = a + (jatuh ? 0 : p * d);
        if (jenis === 'debu') m.material.uniforms.uAlpha.value = 0.5 * Math.min(1, (um - u) * 2.2);
        m.scale.setScalar(Math.max(0.001, s * Math.min(1, u * 14) * Math.min(1, (um - u) * 5)));
      }
    },
  };
}
