// BAHAN: ubah satu siluet polos jadi potongan yang kaya (serat, bata, sisik, jahitan, pinggiran). Penulis cukup memberi bentuknya; isinya digambar di sini dan selalu terpotong rapi di dalam bentuk.
// bahan([[-1,0],[1,0],[1,3],[-1,3]], 'kayu', { c: '#7a4e30' }) -> lapisan untuk kit.piece, rancang(), BENDA, atau pakai.
import * as S from './shapes.js';
import { shade, mix, rng, hash } from './util.js';
const kotakDari = (p) =>
  p.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
export const didalam = (p, x, y) => {
  let k = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) k = !k;
  }
  return k;
};
/** Ruas-ruas garis lurus yang jatuh di dalam bentuk. tegak: x tetap; datar: y tetap. masuk = jarak dari tepi. */
export function iris(p, v, tegak = true, masuk = 0.05) {
  const T = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      [a0, a1] = tegak ? a : [a[1], a[0]],
      [b0, b1] = tegak ? b : [b[1], b[0]];
    if (a0 > v !== b0 > v) T.push(a1 + ((b1 - a1) * (v - a0)) / (b0 - a0));
  }
  T.sort((x, y) => x - y);
  const o = [];
  for (let i = 0; i + 1 < T.length; i += 2)
    if (T[i + 1] - T[i] > masuk * 2 + 0.04)
      o.push(
        tegak
          ? [
              [v, T[i] + masuk],
              [v, T[i + 1] - masuk],
            ]
          : [
              [T[i] + masuk, v],
              [T[i + 1] - masuk, v],
            ],
      );
  return o;
}
const titikDalam = (p, n, seed, tepi = 0.08) => {
  const [x0, y0, x1, y1] = kotakDari(p),
    r = rng(seed),
    o = [];
  for (let i = 0; i < n * 6 && o.length < n; i++) {
    const x = x0 + (x1 - x0) * r(),
      y = y0 + (y1 - y0) * r();
    if (
      [
        [0, 0],
        [tepi, 0],
        [-tepi, 0],
        [0, tepi],
        [0, -tepi],
      ].every(([a, b]) => didalam(p, x + a, y + b))
    )
      o.push([x, y, r()]);
  }
  return o;
};
const wajar = (l, k) => Math.max(1, Math.min(260, Math.round(l * k)));
const ISI = {
  kayu: (p, o) => {
    const [x0, y0, x1, y1] = kotakDari(p),
      d = o.jarak ?? 0.4,
      s = [];
    const T = o.rebah ? [y0, y1] : [x0, x1];
    for (let v = T[0] + d * 0.6; v < T[1]; v += d)
      for (const q of iris(p, v, !o.rebah, 0.02)) s.push({ p: q, w: 0.03, c: shade(o.c, -0.55), dent: 0.8 });
    for (const [x, y, k] of titikDalam(p, wajar((x1 - x0) * (y1 - y0), 1.6), o.seed, 0.16))
      s.push({
        p: o.rebah
          ? [
              [x - 0.14, y],
              [x + 0.14, y + 0.01],
            ]
          : [
              [x, y - 0.14],
              [x + 0.01, y + 0.14],
            ],
        w: 0.018,
        c: shade(o.c, k > 0.5 ? 0.18 : -0.4),
        dent: 0.5,
      });
    return { s };
  },
  bata: (p, o) => {
    const [x0, y0, x1, y1] = kotakDari(p),
      h = o.jarak ?? 0.36,
      s = [],
      l = [];
    let k = 0;
    for (let y = y0 + h; y < y1; y += h)
      for (const q of iris(p, y, false, 0.01)) s.push({ p: q, w: 0.026, c: shade(o.c, -0.5), dent: 0.8 });
    for (let y = y0; y < y1; y += h, k++)
      for (let x = x0 + (k % 2 ? h : h * 0.1); x < x1; x += h * 2) {
        if (didalam(p, x, y + h * 0.15) && didalam(p, x, y + h * 0.85))
          s.push({
            p: [
              [x, y + 0.02],
              [x, y + h - 0.02],
            ],
            w: 0.026,
            c: shade(o.c, -0.5),
            dent: 0.8,
          });
        if (
          hash(k, Math.round(x * 9), o.seed) > 0.72 &&
          [
            [0.1, 0.1],
            [1.7, 0.1],
            [0.1, 0.85],
            [1.7, 0.85],
          ].every(([a, b]) => didalam(p, x + a * h, y + b * h))
        )
          l.push({
            p: S.rrect(x + 0.05 * h, y + 0.07 * h, 1.86 * h, 0.86 * h, 0.05),
            c: shade(o.c, hash(k, Math.round(x * 7)) > 0.5 ? 0.13 : -0.16),
            h: 0.5,
            r: 0.05,
            line: 0.5,
          });
      }
    return { l, s };
  },
  batu: (p, o) => {
    const [x0, y0, x1, y1] = kotakDari(p),
      L = (x1 - x0) * (y1 - y0);
    return {
      l: titikDalam(p, wajar(L, 0.7), o.seed, 0.3).map(([x, y, k], i) => ({
        p: S.blob(x, y, 0.26 + 0.24 * k, 0.18 + 0.2 * hash(i, 2), i + 3, 0.14),
        c: [shade(o.c, 0.1), shade(o.c, -0.14), mix(o.c, '#7f8fa0', 0.2)][i % 3],
        c2: shade(o.c, -0.25),
        h: 0.9,
        r: 0.16,
        line: 0.6,
      })),
      s: titikDalam(p, wajar(L, 0.8), o.seed + 5, 0.3).map(([x, y]) => ({
        p: S.curve(
          [
            [x - 0.24, y],
            [x, y + 0.11],
            [x + 0.25, y + 0.02],
          ],
          false,
        ),
        w: 0.032,
        c: shade(o.c, -0.5),
        dent: 0.8,
      })),
    };
  },
  kain: (p, o) => {
    const [x0, y0, x1, y1] = kotakDari(p),
      s = [],
      a = o.aksen,
      n = Math.max(2, Math.round((x1 - x0) / 0.5));
    for (let i = 1; i < n; i++)
      for (const q of iris(p, x0 + ((x1 - x0) * i) / n, true, 0.22))
        s.push({ p: q, w: 0.016, c: shade(o.c, i % 2 ? -0.4 : 0.2), dent: 0.6 });
    for (const y of [y0 + (y1 - y0) * 0.16, y0 + (y1 - y0) * 0.86])
      for (const [[u, v], [z]] of iris(p, y, false, 0.1)) {
        const m = Math.max(4, Math.round((z - u) / 0.13));
        s.push({
          p: Array.from({ length: m + 1 }, (_, i) => [u + ((z - u) * i) / m, v + (i % 2 ? 0.05 : -0.05)]),
          w: 0.036,
          c: a,
          dent: -0.2,
        });
      }
    return { s, seam: 0.07 };
  },
  logam: (p, o) => {
    const s = [{ p, close: true, w: 0.05, c: shade(o.c, 0.3), dent: -0.2 }],
      l = [];
    let sisa = 0.15;
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let k = sisa;
      for (; k < d; k += 0.34) {
        const x = a[0] + ((b[0] - a[0]) * k) / d,
          y = a[1] + ((b[1] - a[1]) * k) / d,
          [cx, cy] = o.pusat,
          m = Math.hypot(cx - x, cy - y) || 1;
        l.push({
          p: S.ellipse(x + ((cx - x) / m) * 0.13, y + ((cy - y) / m) * 0.13, 0.045, 0.045, 12),
          c: o.aksen,
          h: 1,
          r: 0.03,
          line: 0.6,
        });
      }
      sisa = k - d;
    }
    return { s, l: l.slice(0, 90) };
  },
  sisik: (p, o) => {
    const [x0, y0, x1, y1] = kotakDari(p),
      d = o.jarak ?? 0.3,
      l = [];
    let k = 0;
    for (let y = y1; y > y0; y -= d * 0.72, k++)
      for (let x = x0 + (k % 2 ? d / 2 : 0); x < x1; x += d)
        if (
          [
            [0, 0],
            [-0.4, -0.3],
            [0.4, -0.3],
            [0, -0.6],
            [0, 0.2],
          ].every(([a, b]) => didalam(p, x + a * d, y + b * d))
        )
          l.push({
            p: S.ellipse(x, y, d * 0.5, d * 0.62, 12, Math.PI, 2 * Math.PI),
            c: shade(o.c, (k + Math.round(x / d)) % 3 ? 0.06 : -0.12),
            c2: shade(o.c, -0.25),
            h: 0.8,
            r: 0.05,
            line: 0.7,
          });
    return { l: l.reverse().slice(-240) };
  },
  daun: (p, o) => ({
    l: titikDalam(p, wajar((kotakDari(p)[2] - kotakDari(p)[0]) * (kotakDari(p)[3] - kotakDari(p)[1]), 5), o.seed, 0.2).map(
      ([x, y, k], i) => {
        const b = -1.2 + 2.4 * k;
        return {
          p: S.leaf(x - 0.12 * Math.cos(b), y - 0.12 * Math.sin(b), x + 0.18 * Math.cos(b), y + 0.18 * Math.sin(b), 0.07),
          c: i % 7 === 0 ? o.aksen : shade(o.c, i % 3 ? 0.14 : -0.2),
          h: 0.8,
          r: 0.04,
          line: 0.6,
        };
      },
    ),
    tepi: ['gelombang', 0.1],
  }),
  air: (p, o) => {
    const [, y0, , y1] = kotakDari(p),
      s = [];
    for (let y = y0 + 0.2, k = 0; y < y1; y += 0.34, k++)
      for (const [[u, v], [z]] of iris(p, y, false, 0.12))
        for (let x = u + (k % 2) * 0.4; x < z - 0.5; x += 1.0)
          s.push({
            p: S.curve(
              [
                [x, v],
                [x + 0.14, v + 0.07],
                [x + 0.32, v + 0.02],
                [x + 0.5, v + 0.08],
              ],
              false,
            ),
            w: 0.035,
            c: k % 3 ? shade(o.c, 0.35) : o.aksen,
            dent: -0.1,
          });
    return { s };
  },
  es: (p, o) => ({
    l: titikDalam(p, wajar((kotakDari(p)[2] - kotakDari(p)[0]) * (kotakDari(p)[3] - kotakDari(p)[1]), 0.9), o.seed, 0.3).map(
      ([x, y, k], i) => ({
        p: [
          [x - 0.2 - 0.15 * k, y - 0.18],
          [x + 0.1, y - 0.28],
          [x + 0.28, y + 0.1],
          [x - 0.05, y + 0.3],
        ],
        c: shade(o.c, i % 2 ? 0.4 : 0.15),
        c2: shade(o.c, -0.1),
        h: 0.5,
        r: 0.04,
        line: 0.4,
        glow: 0.12,
      }),
    ),
  }),
  bulu: (p, o) => ({
    s: titikDalam(p, wajar((kotakDari(p)[2] - kotakDari(p)[0]) * (kotakDari(p)[3] - kotakDari(p)[1]), 5), o.seed, 0.15).map(
      ([x, y, k]) => ({
        p: S.curve(
          [
            [x, y + 0.09],
            [x + 0.03 * (k - 0.5), y],
            [x + 0.08 * (k - 0.5), y - 0.1],
          ],
          false,
        ),
        w: 0.026,
        c: shade(o.c, k > 0.5 ? 0.18 : -0.35),
        dent: 0.4,
      }),
    ),
    tepi: ['bulu', 0.1],
  }),
  tulang: (p, o) => ({
    s: titikDalam(p, wajar((kotakDari(p)[2] - kotakDari(p)[0]) * (kotakDari(p)[3] - kotakDari(p)[1]), 1.6), o.seed, 0.12).map(
      ([x, y, k]) => ({
        p: [
          [x - 0.1, y],
          [x - 0.02, y + 0.05 * (k - 0.5)],
          [x + 0.1, y + 0.03],
        ],
        w: 0.02,
        c: shade(o.c, -0.45),
        dent: 0.7,
      }),
    ),
  }),
  anyam: (p, o) => {
    const [x0, y0, x1, y1] = kotakDari(p),
      d = o.jarak ?? 0.24,
      s = [];
    let k = 0;
    for (let y = y0 + d / 2; y < y1; y += d, k++)
      for (let x = x0 + (k % 2 ? d : 0); x < x1; x += 2 * d)
        if (didalam(p, x, y) && didalam(p, x + d * 1.4, y))
          s.push({
            p: [
              [x, y],
              [x + d * 1.4, y],
            ],
            w: d * 0.42,
            c: shade(o.c, k % 2 ? 0.14 : -0.18),
            dent: -0.25,
          });
    return { s: s.slice(0, 320) };
  },
  polos: () => ({}),
};
export const BAHAN = Object.keys(ISI);
const WARNA = {
  kayu: '#8a5a38',
  bata: '#8f5f4c',
  batu: '#5d6f78',
  kain: '#8a2f3a',
  logam: '#8e9aa6',
  sisik: '#4f7a5f',
  daun: '#5f8f45',
  air: '#2b6f80',
  es: '#a8dcea',
  bulu: '#5d6b4c',
  tulang: '#f3e2b8',
  anyam: '#c79a5a',
  polos: '#b8a78a',
};
/**
 * Lapisan jadi. o: c warna, c2 warna bawah, aksen warna hiasan, tepi 'lurus' | 'bulu' | 'gelombang' | 'gerigi' (bawaan menurut bahan), jarak kerapatan, rebah serat mendatar (kayu), bingkai: warna garis pinggir, nyala 0..1, lubang: [bentuk, ...] yang bolong, tambah: lapisan di atasnya.
 */
export function bahan(
  p,
  nama = 'kayu',
  { c, c2, aksen = '#d9b36c', tepi, jarak, rebah, bingkai, nyala, lubang = [], tambah = [], seed = 3, h = 1, r } = {},
) {
  if (nyala !== undefined && typeof nyala !== 'number' && typeof nyala !== 'boolean')
    throw new Error('bahan: nyala berupa angka 0 sampai 1, warnanya dari c');
  if (!Object.hasOwn(ISI, nama)) throw new Error(`Bahan "${nama}" tidak ada. Ada: ${BAHAN.join(', ')}`);
  if (!Array.isArray(p?.[0]) || p.length < 3)
    throw new Error('bahan: bentuk harus [[x, y], ...] paling sedikit tiga titik, misalnya dari engine/shapes.js');
  c ??= WARNA[nama];
  const [x0, y0, x1, y1] = kotakDari(p),
    o = { c, aksen, jarak, rebah, seed, pusat: [(x0 + x1) / 2, (y0 + y1) / 2] },
    D = ISI[nama](p, o),
    kecil = Math.min(x1 - x0, y1 - y0),
    [jenis, amp] = tepi ? [tepi, Math.min(0.14, kecil * 0.08)] : (D.tepi ?? ['lurus', 0]);
  const luar =
      jenis === 'bulu'
        ? S.bulu(p, amp, amp * 1.5, seed)
        : jenis === 'gerigi'
          ? S.bulu(p, amp * 1.3, 0.34, seed)
          : jenis === 'gelombang'
            ? S.bulu(p, amp, 0.24, seed)
            : p,
    bolong = (x, y) => lubang.some((q) => didalam(q, x, y)),
    s = (D.s ?? []).filter((q) => !q.p.some(([x, y]) => bolong(x, y))),
    l = (D.l ?? []).filter((q) => !q.p.some(([x, y]) => bolong(x, y)));
  return [
    {
      p: lubang.length ? [luar, ...lubang] : luar,
      c,
      c2: c2 ?? shade(c, -0.3),
      h,
      r: r ?? Math.min(0.3, 0.12 * kecil + 0.04),
      ...(D.seam ? { seam: Math.min(D.seam, kecil * 0.1) } : {}),
      ...(nyala ? { glow: +nyala } : {}),
      stroke: s,
    },
    ...l,
    ...(bingkai
      ? [
          {
            ink: true,
            stroke: [
              { p, close: true, w: 0.08, c: bingkai, dent: -0.25 },
              ...lubang.map((q) => ({ p: q, close: true, w: 0.09, c: bingkai, dent: -0.25 })),
            ],
          },
        ]
      : []),
    ...tambah,
  ];
}
/** Bentuk dasar bangunan dan alam yang sering dipakai sebagai siluet. Semua berdiri di y = 0. */
export const SILUET = {
  papan: (l, t) => S.rrect(-l / 2, 0, l, t, 0.04),
  menara: (l, t) => [
    [-l / 2, 0],
    [l / 2, 0],
    [l * 0.4, t * 0.8],
    [l * 0.52, t * 0.84],
    [l * 0.52, t],
    [l * 0.3, t],
    [l * 0.3, t * 0.93],
    [l * 0.1, t * 0.93],
    [l * 0.1, t],
    [-l * 0.1, t],
    [-l * 0.1, t * 0.93],
    [-l * 0.3, t * 0.93],
    [-l * 0.3, t],
    [-l * 0.52, t],
    [-l * 0.52, t * 0.84],
    [-l * 0.4, t * 0.8],
  ],
  atap: (l, t) => [
    [-l / 2, 0],
    [l / 2, 0],
    [0, t],
  ],
  busur: (l, t) => [[-l / 2, 0], [l / 2, 0], ...S.ellipse(0, t - l / 2, l / 2, l / 2, 14, 0, Math.PI)],
  gunung: (l, t, seed = 1) => {
    const r = rng(seed),
      n = 9;
    return [
      [-l / 2, 0],
      ...Array.from({ length: n }, (_, i) => {
        const u = (i + 1) / (n + 1);
        return [-l / 2 + l * u, t * Math.sin(Math.PI * u) ** 0.8 * (0.72 + 0.4 * r())];
      }),
      [l / 2, 0],
    ];
  },
  bukit: (l, t) => S.strip(-l / 2, l / 2, (x) => t * Math.max(0, Math.cos((Math.PI * x) / l)) ** 0.7, -0.4, 24),
  batu: (l, t, seed = 3) => S.blob(0, t * 0.46, l / 2, t / 2, seed, 0.14),
  tiang: (l, t) => [
    [-l * 0.7, 0],
    [l * 0.7, 0],
    [l * 0.7, t * 0.06],
    [l / 2, t * 0.09],
    [l / 2, t * 0.9],
    [l * 0.75, t * 0.95],
    [l * 0.75, t],
    [-l * 0.75, t],
    [-l * 0.75, t * 0.95],
    [-l / 2, t * 0.9],
    [-l / 2, t * 0.09],
    [-l * 0.7, t * 0.06],
  ],
  pohonMati: (l, t) =>
    S.curve(
      [
        [-l * 0.16, 0],
        [-l * 0.09, t * 0.4],
        [-l * 0.42, t * 0.62],
        [-l * 0.5, t * 0.8],
        [-l * 0.36, t * 0.7],
        [-l * 0.08, t * 0.56],
        [-l * 0.12, t],
        [0, t * 0.72],
        [l * 0.3, t * 0.95],
        [l * 0.12, t * 0.6],
        [l * 0.5, t * 0.66],
        [l * 0.12, t * 0.48],
        [l * 0.09, t * 0.3],
        [l * 0.18, 0],
      ],
      true,
      4,
    ),
  stalaktit: (l, t) =>
    S.curve(
      [
        [-l / 2, 0.3],
        [l / 2, 0.3],
        [l * 0.2, -t * 0.55],
        [0, -t],
        [-l * 0.22, -t * 0.5],
      ],
      true,
      5,
    ),
  lambung: (l, t) =>
    S.curve(
      [
        [-l / 2, t],
        [-l * 0.42, t * 0.45],
        [-l * 0.2, 0],
        [l * 0.2, 0],
        [l * 0.42, t * 0.45],
        [l / 2, t],
        [l * 0.3, t * 0.72],
        [0, t * 0.62],
        [-l * 0.3, t * 0.72],
      ],
      true,
      6,
    ),
};
