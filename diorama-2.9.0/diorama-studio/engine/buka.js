// Pembuka seri: selembar kertas gambar garis membalik jadi berwarna, lalu dunia bangkit dari lipatannya, menyebar dari tokoh.
// Aturan waktunya di references/cerita.md, "Pembuka lipatan kertas".
import * as THREE from 'three';
import { tileGround } from './stage.js';
import { spring, hash, rng, shade, lerp, clamp } from './util.js';
import * as S from './shapes.js';
/** Watak tiap jenis benda saat bangkit: [detik naik, lewat berapa]. Yang besar lebih lambat dan lebih sedikit lewat. */
export const WATAK = { kartu: [0.2, 0.13], rumah: [0.27, 0.07], dinding: [0.34, 0.04], kecil: [0.14, 0.16] };
/**
 * Dunia yang terbuka. rect = [x0, y0, lebar, dalam] di lantai (y = -z). warna = lapisan lantai jadi. pusat = [x, z] tempat bukaan mulai (kaki tokoh).
 * laju = satuan per detik; 7 sampai 9 selesai sekitar 2 detik di portrait. dasar = warna tanah di luar lembar.
 * Kembalian: tambah(benda, x, z, { jenis, jeda }) untuk apa pun yang punya userData.set; set(u) dengan u = detik sejak pemicu; selesai = detik semuanya tegak.
 */
export function bukaan(
  kit,
  scene,
  {
    rect,
    warna,
    pusat = [0, 0],
    laju = 8,
    nx = 26,
    ny = 22,
    dasar,
    sketsa = [],
    tinta = kit.sty.pal.ink,
    kertas = kit.sty.pal.paper,
    seed = 5,
    ppu = 46,
    kunci = 'buka',
  },
) {
  const [x0, y0, w, h] = rect,
    craft = { ppu, sil: 0, edgeW: 0.045, lipW: 0.05, burnR: 0.3, cut: 0.05, dropR: 0.12 },
    r = rng(seed);
  const luar = (l) => (Array.isArray(l.p?.[0]?.[0]) ? l.p : l.p ? [l.p] : []);
  const color = kit.print(
    kunci + '.warna',
    [{ p: S.rrect(x0, y0, w, h, 0.01), c: warna[0].c, h: 0, line: false, lip: false, burn: 0 }, ...warna],
    craft,
  );
  // Gambar garisnya diturunkan dari lantai yang sama, jadi sketsa dan hasil jadinya selalu cocok. Coretan kecil mengisi sisanya.
  const coret = Array.from({ length: Math.round(w * h * 2.2) }, () => {
    const x = x0 + r() * w,
      y = y0 + r() * h,
      s = 0.12 + r() * 0.22,
      k = r();
    return {
      p:
        k < 0.35
          ? S.scallop(x, y, s, s * 0.8, 7, 0.12)
          : k < 0.65
            ? S.leaf(x, y, x + s, y + s, s * 0.3)
            : S.ellipse(x, y, s * 0.6, s * 0.4, 16),
      close: true,
      w: 0.03,
      c: tinta,
      a: 0.45,
    };
  });
  const rumah = ([x, z, s = 1]) =>
    [
      [
        [-1, 0],
        [1, 0],
        [1, 0.9],
        [-1, 0.9],
      ],
      [
        [-1.15, 0.9],
        [0, 1.6],
        [1.15, 0.9],
      ],
      [
        [-0.2, 0],
        [-0.2, 0.6],
        [0.2, 0.6],
        [0.2, 0],
      ],
    ].map((p) => ({ p: S.move(p, x, -z, s), close: true, w: 0.05, c: tinta, a: 0.85 }));
  const line = kit.print(
    kunci + '.garis',
    [
      {
        p: S.rrect(x0, y0, w, h, 0.01),
        c: kertas,
        h: 0,
        line: false,
        lip: false,
        burn: 0,
        stroke: [
          ...coret,
          ...warna.filter((l) => l.line !== false).flatMap((l) => luar(l).map((p) => ({ p, close: true, w: 0.05, c: tinta, a: 0.8 }))),
          ...sketsa.flatMap(rumah),
        ],
      },
    ],
    craft,
  );
  const delay = (x, z) => Math.max(0, Math.hypot(x - pusat[0], (z - pusat[1]) * 1.1) - 0.8) / laju;
  const jauh = Math.max(
    ...[
      [x0, y0],
      [x0 + w, y0],
      [x0, y0 + h],
      [x0 + w, y0 + h],
    ].map(([x, y]) => delay(x, -y)),
  );
  const lantai = tileGround(kit, {
    rect,
    color,
    line,
    nx,
    ny,
    delay,
    from: pusat,
    flipTime: 0.42,
    seed,
    dasar: dasar ?? shade(warna[0].c, -0.35),
    pudar: [jauh * 0.4, jauh * 0.45],
  });
  scene.add(lantai);
  const isi = [];
  const B = {
    lantai,
    delay,
    isi,
    selesai: jauh + 0.6,
    tambah(o, x, z, { jenis = 'kartu', jeda = 0 } = {}) {
      if (!WATAK[jenis]) throw new Error(`Jenis "${jenis}" tidak ada. Ada: ${Object.keys(WATAK)}`);
      if (!o.userData.set) throw new Error('Benda harus punya userData.set: pakai standee atau foldBox');
      isi.push({ o, mulai: delay(x, z) + 0.3 + hash(x * 50, z * 50) * 0.14 + jeda, jenis });
      B.selesai = Math.max(B.selesai, isi.at(-1).mulai + 0.5);
      if (!o.parent) scene.add(o);
      return o;
    },
    set(u) {
      lantai.userData.set(u);
      for (const { o, mulai, jenis } of isi) {
        const [rise, over] = WATAK[jenis];
        o.userData.set(u >= B.selesai + 1 ? 1 : spring(u - mulai, { rise, over }));
      }
      return clamp(u / B.selesai);
    },
  };
  return B;
}
