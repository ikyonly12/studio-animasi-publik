// Rupa: angka dan kata yang membuat satu orang tidak tertukar dengan orang lain. Semua kembalian berupa lapisan gambar atau angka, tanpa three.
// Satuan kepala: pipi di x = ±0.6, puncak 1.14, dagu -0.17, mata y 0.5, mulut y 0.13.
import * as S from './shapes.js';
import { shade, mix, lerp } from './util.js';
const R = Math.PI / 180,
  cerminkan = (L) => [
    ...L,
    ...L.slice()
      .reverse()
      .filter(([x]) => Math.abs(x) > 1e-6)
      .map(([x, y]) => [-x, y]),
  ];
/** Batas tiap angka. Di luar ini wajahnya pecah (mata keluar dari muka, dagu menembus kerah). */
export const BATAS_RUPA = {
  wajah: { lebar: [0.84, 1.18], panjang: [0.88, 1.14], dahi: [0.78, 1.18], rahang: [0.5, 1.45], dagu: [0.82, 1.3], pipi: [0.86, 1.14] },
  mata: { besar: [0.7, 1.3], sipit: [0.45, 1.15], jarak: [0.84, 1.14], miring: [-16, 16] },
  alis: { tebal: [0.4, 2.4], panjang: [0.6, 1.35], miring: [-22, 22] },
  hidungRupa: { lebar: [0.6, 1.9], panjang: [0.6, 2.6] },
  telinga: { besar: [0.6, 1.9], runcing: [0, 1] },
  rambut: { panjang: [0, 1], lebat: [0, 1], poni: [-1, 1], belah: [-1, 1] },
  jenggot: { panjang: [0, 1], lebat: [0, 1] },
  kumis: { panjang: [0.5, 2.2], tebal: [0.5, 2], arah: [-1, 1] },
};
const KATA = {
    rambut: { tepi: ['lurus', 'ombak', 'ikal', 'jabrik'], ikat: ['cepol', 'samping', 'kuda', 'kepang', 'dua'] },
    jenggot: { ujung: ['bulat', 'runcing', 'belah', 'kepang'] },
  },
  BEBAS = { rambut: ['belakang', 'depan', 'pita'], mata: ['iris'], jenggot: ['warna'], kumis: ['warna'] };
/** Periksa satu isian. Salah nama atau di luar batas = daftar kalimat, tidak berhenti di yang pertama. */
export function periksaRupa(q = {}) {
  const C = [];
  for (const [n, B] of Object.entries(BATAS_RUPA)) {
    const v = q[n];
    if (v == null || typeof v !== 'object') continue;
    for (const [k, x] of Object.entries(v)) {
      if (KATA[n]?.[k]) {
        if (!KATA[n][k].includes(x)) C.push(`${n}.${k}: "${x}" tidak ada. Ada: ${KATA[n][k].join(', ')}`);
      } else if (BEBAS[n]?.includes(k)) continue;
      else if (!B[k])
        C.push(`${n}.${k} tidak ada. Ada: ${[...Object.keys(B), ...Object.keys(KATA[n] ?? {}), ...(BEBAS[n] ?? [])].join(', ')}`);
      else if (!(x >= B[k][0] && x <= B[k][1])) C.push(`${n}.${k}: ${x} di luar ${B[k].join(' sampai ')}`);
    }
  }
  for (const [n, L] of [
    ['lengan', Object.keys(LENGAN)],
    ['leherBaju', LEHER],
    ['bawahan', Object.keys(BAWAHAN)],
    ['alas', ALAS],
  ])
    if (q[n] != null && !L.includes(q[n])) C.push(`${n}: "${q[n]}" tidak ada. Ada: ${L.join(', ')}`);
  if (q.lusuh != null && !(q.lusuh >= 0 && q.lusuh <= 1)) C.push(`lusuh: ${q.lusuh} di luar 0 sampai 1`);
  return C;
}
const pakai = (q) => {
  const C = periksaRupa(q);
  if (C.length) throw new Error(C.join('; '));
};

/** Angka wajah (M di tokoh.js) sesudah diubah isian rupa. */
export function ukirWajah(M, q) {
  pakai(q);
  const { lebar = 1, panjang = 1, dahi = 1, rahang = 1, dagu = 1, pipi = 1 } = q.wajah ?? {},
    m = q.mata ?? {},
    a = q.alis ?? {},
    W = { ...M, kepala: [lebar, panjang] };
  if (q.wajah)
    W.muka = M.muka.map(([x, y]) => [
      x * (y > 0.85 ? dahi : y > 0.45 ? pipi : y > 0.1 ? (pipi + rahang) / 2 : rahang),
      y < 0.25 ? 0.25 - (0.25 - y) * dagu : y,
    ]);
  if (q.mata)
    Object.assign(W, {
      mataS: M.mataS * (m.besar ?? 1),
      mataSy: M.mataS * (m.besar ?? 1) * (m.sipit ?? 1),
      mataJ: m.jarak ?? 1,
      mataR: (m.miring ?? 0) * R,
      iris: m.iris,
    });
  if (q.alis) Object.assign(W, { alisS: M.alisS * (a.panjang ?? 1), alisSy: M.alisS * (a.tebal ?? 1), alisR: (a.miring ?? 0) * R });
  return W;
}
export function hidungRupa({ lebar: w = 1, panjang: p = 1 }, c) {
  const a = 0.075 * w,
    t = 0.05 + 0.1 * (p - 0.6);
  return [
    {
      p: S.curve([
        [-a * 0.42, t],
        [0, t + 0.014],
        [a * 0.42, t],
        [a * 0.6, 0.01],
        [a, -0.022],
        [a * 0.72, -0.062],
        [0, -0.07],
        [-a * 0.72, -0.062],
        [-a, -0.022],
        [-a * 0.6, 0.01],
      ]),
      c,
      h: 1.1,
      r: 0.06,
      lip: 0.5,
    },
  ];
}
export function telingaRupa({ besar: k = 1, runcing: r = 0 }, s, c) {
  const p = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2,
      u = Math.max(0, Math.cos(a - (s > 0 ? 1 : 2.14))) ** 6 * r;
    return [0.12 * k * Math.cos(a) * (1 + 0.9 * u), 0.15 * k * Math.sin(a) * (1 + 0.9 * u)];
  });
  return [
    { p, c, h: 0.8, r: 0.1 },
    { stroke: { p: S.ellipse(0, 0, 0.055 * k, 0.08 * k, 12, 0.6, 4.6), w: 0.02, c: shade(c, -0.3), dent: 0.6 } },
  ];
}

/** Tepi rambut: titik garis luar didorong keluar mengikuti jenisnya. Hanya titik dengan y di bawah `atas` atau semuanya. */
function tepian(p, jenis, kuat = 1) {
  if (!jenis || jenis === 'lurus') return p;
  const n = p.length,
    L = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n],
      dx = c[0] - a[0],
      dy = c[1] - a[1],
      g = Math.hypot(dx, dy) || 1;
    s += Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d =
      jenis === 'ombak'
        ? 0.035 * Math.sin(s * 15)
        : jenis === 'ikal'
          ? 0.1 * Math.abs(Math.sin(s * 9.5))
          : 0.15 * (1 - Math.abs(((s * 4.2) % 1) * 2 - 1));
    L.push([b[0] + (dy / g) * d * kuat, b[1] - (dx / g) * d * kuat]);
  }
  return luas(p) < 0 ? L : tepianBalik(p, L);
}
const luas = (p) =>
    p.reduce((a, [x, y], i) => {
      const [u, v] = p[(i + 1) % p.length];
      return a + x * v - u * y;
    }, 0),
  tepianBalik = (p, L) => L,
  rapatkan = (p, d = 0.03) =>
    p.flatMap((a, i) => {
      const b = p[(i + 1) % p.length],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / d));
      return Array.from({ length: n }, (_, k) => [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
    });
const arahLuar = (p) => (luas(p) > 0 ? p : p.slice().reverse());
/** Semua lapisan rambut dari angka. Kembali { belakang, cambang(s), depan, bawah, ikat: [{ nama, at, lapis }] }. */
export function rambutRupa(r, hair) {
  const { panjang = 0.15, lebat = 0.2, poni = 0.3, belah, tepi = 'lurus', ikat } = r,
    pj = ikat ? 0 : panjang,
    e = 0.26 * lebat,
    yb = lerp(0.3, -1.25, pj),
    tp = 1.24 + e * 0.9,
    gar = (x, y0, y1) => ({
      p: S.curve(
        [
          [x * 0.35, y0],
          [x, (y0 + y1) / 2 + 0.1],
          [x * 1.04, y1],
        ],
        false,
      ),
      w: 0.017,
      c: shade(hair, 0.22),
      dent: 0.6,
    });
  const w = pj > 0.15 ? 0.72 + e : 0.66 + e,
    sisi =
      pj > 0.15
        ? [
            [w * 0.8, yb - 0.02],
            [w * 1.0, yb + 0.14],
            [w * 1.03, lerp(yb, 0.55, 0.5)],
          ]
        : [
            [0.46 + e * 0.5, yb - 0.08],
            [0.6 + e, yb + 0.14],
          ],
    garis = S.curve(cerminkan([[0, yb - (pj > 0.15 ? 0.06 : 0.14)], ...sisi, [w, 0.56], [0.52 + e, 1.1 + e * 0.5], [0, tp]]), true, 7),
    botak = poni <= -0.75;
  const potong = (L) => (botak ? L.map(([x, y]) => [x, Math.min(y, 0.86)]) : L),
    bl = potong(tepian(arahLuar(rapatkan(garis)).slice().reverse(), tepi)),
    belakang = [
      {
        p: bl,
        c: hair,
        c2: shade(hair, -0.2),
        h: 0.9,
        r: 0.22,
        stroke: pj > 0.3 ? [-0.55, -0.3, 0.3, 0.55].map((x) => gar(x * (1 + e), 0.5, yb + 0.16)) : [],
      },
    ];
  const yc = Math.max(-0.75, ikat ? 0.16 : pj > 0.15 ? yb : 0.22),
    cambang = (s) => [
      {
        p: S.curve(
          [
            ...(botak
              ? [
                  [0.02, 0.62],
                  [0.14, 0.76],
                  [0.3 + e, 0.76],
                  [0.4 + e, 0.6],
                ]
              : [
                  [0, 0.95],
                  [0.3 + e, 0.98],
                  [0.4 + e, 0.72],
                ]),
            [(pj > 0.15 ? 0.4 : 0.26) + e, yc + 0.3],
            [(pj > 0.15 ? 0.38 : 0.16) + e * 0.6, yc + 0.04],
            [0.16, yc - 0.06],
            [0.04, yc + 0.02],
            [-0.03, lerp(yc, 0.6, 0.4)],
            [-0.02, 0.6],
          ]
            .filter((_, i) => !(botak && i === 8))
            .map(([x, y]) => [x * -s, y]),
        ),
        c: hair,
        c2: shade(hair, -0.12),
        h: 0.9,
        r: 0.14,
      },
    ];
  // garis rambut depan: naik ke arah belahan, turun ke pelipis. Dijaga di atas alis supaya wajah selalu terbaca
  const yg = lerp(1.0, 0.8, Math.max(0, poni)) + Math.max(0, -poni) * 0.16,
    xb = (belah ?? 0) * 0.34,
    gigi = tepi === 'jabrik' ? 0.1 : tepi === 'lurus' ? 0.012 : 0.05,
    N = 22,
    dalam = Array.from({ length: N + 1 }, (_, i) => {
      const x = lerp(0.56, -0.56, i / N),
        d = belah == null ? 0 : Math.max(0, 1 - Math.abs(x - xb) / 0.5) * 0.16,
        tp0 = 0.07 * (Math.abs(x) / 0.56) ** 3;
      return [x, Math.min(1.14, yg + d - tp0 + gigi * (Math.abs((((i / N) * (tepi === 'ikal' ? 6 : 5)) % 1) * 2 - 1) - 0.5))];
    });
  const luar = S.curve(
      [
        [-0.62 - e * 0.4, 0.74],
        [-0.48 - e * 0.7, 1.08 + e * 0.4],
        [0, tp - 0.03],
        [0.48 + e * 0.7, 1.08 + e * 0.4],
        [0.62 + e * 0.4, 0.74],
      ],
      false,
      9,
    ),
    atas = tepi === 'lurus' ? luar : tepian(rapatkan(luar).slice(0, -Math.round(Math.hypot(1.26, 0) / 0.03)), tepi, 0.8),
    depan = botak
      ? []
      : [
          {
            p: [...atas, ...dalam],
            c: hair,
            c2: shade(hair, 0.08),
            h: 0.9,
            r: 0.12,
            stroke:
              belah == null
                ? []
                : [
                    {
                      p: S.curve(
                        [
                          [xb, yg + 0.15],
                          [xb * 0.9, tp - 0.06],
                        ],
                        false,
                      ),
                      w: 0.02,
                      c: shade(hair, -0.35),
                      dent: 0.7,
                    },
                  ],
          },
        ];
  const pita = r.pita ?? '#c9503a',
    kepang = (L, s) => {
      const n = Math.max(3, Math.round(L / 0.17));
      return [
        ...Array.from({ length: n }, (_, i) => {
          const y = (-i * L) / n,
            k = 1 - (0.45 * i) / n;
          return {
            p: S.ellipse(s * 0.05 * Math.sin(i * 1.1), y, 0.125 * k, 0.12, 20),
            c: i % 2 ? hair : shade(hair, 0.1),
            c2: shade(hair, -0.2),
            h: 1,
            r: 0.07,
          };
        }),
        { p: S.rrect(-0.07, -L - 0.03, 0.14, 0.07, 0.02), c: pita, h: 1.1, r: 0.02 },
        { p: S.leaf(0, -L - 0.02, s * 0.05, -L - 0.24, 0.07), c: hair, h: 0.8, r: 0.03 },
      ];
    },
    J = 0.45 + 0.85 * panjang,
    bola = (k) => [
      {
        p: S.scallop(0, 0.1, 0.27 * k, 0.25 * k, 7, 0.07),
        c: hair,
        c2: shade(hair, -0.15),
        h: 1,
        r: 0.18,
        stroke: [0.1, 0.17].map((q) => ({ p: S.ellipse(0, 0.1, q * k, q * 0.9 * k, 24, 0.4, 5.2), w: 0.018, c: shade(hair, 0.25) })),
      },
      { p: S.capsule(-0.16 * k, -0.09, 0.16 * k, -0.09, 0.035), c: pita, h: 1, r: 0.03 },
    ];
  const IKAT = {
    cepol: () => [{ nama: 'sanggul', at: [0, tp - 0.1, -0.12], lapis: bola(0.8 + 0.5 * panjang) }],
    samping: () => [
      { nama: 'ikatB', at: [-0.62, 0.86, -0.06], lapis: bola(0.9), sisi: -1 },
      { nama: 'ikatA', at: [0.62, 0.86, -0.06], lapis: bola(0.9), sisi: 1 },
    ],
    kuda: () => [
      {
        nama: 'ikatA',
        at: [0.3, tp - 0.12, -0.11],
        sisi: 0.5,
        lapis: [
          {
            p: S.curve(
              [
                [-0.12, 0],
                [0.06, 0.2],
                [0.34, 0.14],
                [0.52, -0.2],
                [0.5, -J * 0.7],
                [0.34, -J],
                [0.3, -J * 0.62],
                [0.2, -0.16],
              ],
              true,
              6,
            ),
            c: hair,
            c2: shade(hair, -0.18),
            h: 1,
            r: 0.16,
            stroke: [0.34, 0.44].map((x) => ({
              p: S.curve(
                [
                  [0.12, 0.08],
                  [x, -0.1],
                  [x, -J * 0.66],
                ],
                false,
              ),
              w: 0.017,
              c: shade(hair, 0.24),
              dent: 0.6,
            })),
          },
          { p: S.capsule(-0.06, 0.02, 0.08, 0.13, 0.045), c: pita, h: 1, r: 0.03 },
        ],
      },
    ],
    kepang: () => [{ nama: 'ikatA', at: [0.6, 0.34, -0.02], sisi: 1, depan: true, lapis: kepang(J, 1) }],
    dua: () => [
      { nama: 'ikatB', at: [-0.62, 0.34, -0.02], sisi: -1, depan: true, lapis: kepang(J, -1) },
      { nama: 'ikatA', at: [0.62, 0.34, -0.02], sisi: 1, depan: true, lapis: kepang(J, 1) },
    ],
  };
  return { belakang: r.belakang ?? belakang, cambang, depan: r.depan ?? depan, ikat: ikat ? IKAT[ikat]() : [], pendek: pj <= 0.15 };
}
/** Janggut: lebat 0 = hanya di dagu, 1 = menutup rahang sampai cambang. panjang 1 = sampai dada. */
export function jenggotRupa({ warna, panjang = 0.3, lebat = 0.6, ujung = 'bulat' }) {
  const y = -0.2 - 1.05 * panjang,
    x = lerp(0.2, 0.57, lebat),
    ya = lerp(0.02, 0.42, lebat),
    w = lerp(0.16, 0.42, lebat),
    tip =
      ujung === 'belah'
        ? [
            [w * 0.5, y],
            [0.05, lerp(-0.2, y, 0.55)],
          ]
        : ujung === 'runcing'
          ? [
              [w * 0.36, lerp(-0.1, y, 0.6)],
              [0, y],
            ]
          : ujung === 'kepang'
            ? [
                [w * 0.6, -0.26],
                [0.1, -0.34],
              ]
            : [
                [w * 0.8, lerp(-0.1, y, 0.72)],
                [0, y],
              ];
  const p = S.curve(
      cerminkan([
        [0, 0.03],
        ...(lebat > 0.25
          ? [
              [0.2, 0.15],
              [x * 0.8, 0.2],
            ]
          : [[0.1, 0.02]]),
        [x, ya],
        [x * 0.94, Math.min(0, ya - 0.2)],
        ...tip,
      ]),
      true,
      5,
    ),
    L = [
      {
        p: ujung === 'kepang' ? p : S.bulu(p, 0.045, 0.12, 4),
        c: warna,
        c2: shade(warna, -0.2),
        h: 0.9,
        r: 0.14,
        stroke: [-0.55, -0.2, 0.2, 0.55].map((k) => ({
          p: S.curve(
            [
              [k * w, -0.06],
              [k * w * 0.8, lerp(-0.1, y, 0.5)],
              [k * w * 0.5, lerp(-0.1, y, 0.8)],
            ],
            false,
          ),
          w: 0.016,
          c: shade(warna, 0.3),
        })),
      },
    ];
  if (ujung === 'kepang')
    for (const s of lebat > 0.6 ? [-0.13, 0.13] : [0]) {
      const n = Math.max(2, Math.round(-y / 0.16));
      for (let i = 1; i < n; i++)
        L.push({
          p: S.ellipse(s, -0.3 - (i - 1) * 0.14, 0.085 * (1 - 0.06 * i), 0.09, 18),
          c: i % 2 ? warna : shade(warna, 0.12),
          c2: shade(warna, -0.2),
          h: 1,
          r: 0.05,
        });
    }
  return L;
}
export function kumisRupa({ panjang: p = 1, tebal: t = 1, arah: a = -0.4 }, c) {
  const x = 0.22 * p,
    y = 0.09 * a * p,
    h = 0.03 * t;
  return [
    {
      p: S.curve(
        [
          [0, h],
          [x * 0.45, h * 1.5],
          [x, y + 0.01],
          [x * 0.5, -h * 0.9],
          [0, -h * 0.5],
          [-x * 0.5, -h * 0.9],
          [-x, y + 0.01],
          [-x * 0.45, h * 1.5],
        ],
        true,
        6,
      ),
      c,
      h: 0.9,
      r: 0.05,
    },
  ];
}

// ---------- busana
/** lengan: [panjang kain 0..1 dari bahu ke pergelangan, lebar di ujung] */
export const LENGAN = {
    panjang: [1, 1],
    siku: [0.52, 1.1],
    pendek: [0.3, 1.16],
    tanpa: [0.02, 1],
    lebar: [0.96, 1.75],
    lonceng: [0.7, 1.9],
  },
  LEHER = ['syal', 'tanpa', 'v', 'tinggi', 'bulu', 'kelepak'],
  BAWAHAN = { celana: [1, 1], longgar: [1, 1.4], selutut: [0.5, 1.15], cawat: [0.1, 1], ketat: [1, 0.86] },
  ALAS = ['sepatu', 'bot', 'sandal', 'telanjang'];
/** Lapisan badan baju untuk tiap potongan. u = ukuran, x(k, y) = lebar baju di ketinggian y kali k. */
export function isiAtasan(nama, u, q, c1) {
  const B = u.baju,
    hem = B.bawah,
    ly = u.leherY,
    by = u.bahuY,
    pr = u.perut,
    g = shade(c1, -0.42),
    dl = q.dalaman ?? q.aksen,
    W = (y) =>
      y > pr
        ? lerp(B.pinggang, B.dada, Math.min(1, (y - pr) / (by - pr)))
        : y > 0
          ? lerp(B.pinggul, B.pinggang, y / pr)
          : lerp(B.pinggul, B.keliman, y / hem),
    ga = (p, w, c, x = {}) => ({ p: S.curve(p, false), w, c, dent: 0.5, ...x }),
    pinggir = (k, dari = ly, ke = hem) =>
      Array.from({ length: 9 }, (_, i) => {
        const y = lerp(dari, ke, i / 8);
        return [k(i / 8, y), y];
      }),
    lipat = (X) =>
      X.map((x) =>
        ga(
          [
            [x * B.keliman, hem + 0.04],
            [x * lerp(B.pinggul, B.keliman, 0.5), hem * 0.5],
            [x * B.pinggang * 0.9, pr * 0.3],
          ],
          0.013,
          shade(c1, -0.28),
        ),
      );
  const buka = (lb, lp, la = 0.14) => {
    const ka = pinggir((v, y) => lerp(la, lb * W(y), v ** lp)),
      ki = pinggir((v, y) => -lerp(la, lb * W(y), v ** lp)).reverse();
    return {
      lapis: [{ p: [...ka, ...ki], c: dl, c2: shade(dl, -0.2), h: 0.5, r: 0.06, lip: 0.5 }],
      garis: [ga(ka, 0.032, q.tepi ?? g), ga(ki, 0.032, q.tepi ?? g)],
    };
  };
  const I = {
    mantel: () => {
      const b = buka(0.26, 0.5);
      return { ...b, garis: [...b.garis, ...lipat([-0.72, 0.72])], kancing: false };
    },
    rompi: () => {
      const b = buka(0.34, 0.35, 0.2);
      return { ...b, kancing: false };
    },
    kemeja: () => ({
      garis: [
        ga(
          [
            [0, ly - 0.02],
            [0.004, pr],
            [0, hem],
          ],
          0.014,
          g,
        ),
        ga(
          [
            [0.05, ly - 0.03],
            [0.052, pr],
            [0.05, hem],
          ],
          0.01,
          shade(c1, -0.2),
        ),
      ],
      kancing: true,
    }),
    kaus: () => ({
      garis: [
        ga(
          [
            [-B.keliman, hem + 0.05],
            [0, hem + 0.02],
            [B.keliman, hem + 0.05],
          ],
          0.016,
          g,
          { dash: [0.05, 0.03] },
        ),
      ],
      kancing: false,
    }),
    silang: () => ({
      garis: [
        ga(
          [
            [-0.2, ly - 0.02],
            [0.1, lerp(pr, by, 0.45)],
            [W(pr) * 0.72, pr],
          ],
          0.07,
          q.tepi ?? q.aksen,
          { dent: -0.1 },
        ),
        ga(
          [
            [0.2, ly - 0.02],
            [0.05, lerp(pr, by, 0.62)],
          ],
          0.07,
          q.tepi ?? q.aksen,
          { dent: -0.1 },
        ),
        ga(
          [
            [W(pr) * 0.5, pr * 0.8],
            [W(0) * 0.3, 0],
            [W(hem) * 0.28, hem],
          ],
          0.014,
          g,
        ),
        ...lipat([-0.6]),
      ],
      kancing: false,
    }),
    gamis: () => ({
      garis: [
        ga(
          [
            [0, ly],
            [0.003, lerp(pr, by, 0.3)],
          ],
          0.02,
          g,
        ),
        ...lipat([-0.66, -0.22, 0.24, 0.66]),
        ga(
          [
            [-B.keliman, hem + 0.07],
            [0, hem + 0.04],
            [B.keliman, hem + 0.07],
          ],
          0.05,
          q.tepi ?? q.aksen,
          { dent: 0.1 },
        ),
      ],
      kancing: false,
    }),
    gaun: () => ({
      garis: [
        ...lipat([-0.74, -0.4, -0.08, 0.28, 0.66]),
        ga(
          [
            [-B.keliman, hem + 0.06],
            [0, hem + 0.02],
            [B.keliman, hem + 0.06],
          ],
          0.045,
          q.tepi ?? q.aksen,
          { dent: 0.1 },
        ),
      ],
      kancing: false,
    }),
    zirah: () => ({
      garis: [0.05, 0.28, 0.51, 0.74].flatMap((v, i) => {
        const y = lerp(hem + 0.06, by, v),
          w = W(y);
        return [
          ga(
            Array.from({ length: 13 }, (_, k) => [lerp(-w, w, k / 12), y + (k % 2 ? 0.045 : 0)]),
            0.02,
            g,
            { dent: 0.7 },
          ),
        ];
      }),
      kancing: false,
    }),
    kutang: () => ({
      garis: [
        ga(
          [
            [-W(hem), hem + 0.04],
            [0, hem + 0.01],
            [W(hem), hem + 0.04],
          ],
          0.03,
          q.tepi ?? g,
        ),
      ],
      kancing: false,
    }),
    telanjang: () => ({
      garis: [
        ga(
          [
            [-B.dada * 0.62, by - 0.2],
            [-0.14, by - 0.25],
            [-0.02, by - 0.2],
          ],
          0.014,
          g,
        ),
        ga(
          [
            [B.dada * 0.62, by - 0.2],
            [0.14, by - 0.25],
            [0.02, by - 0.2],
          ],
          0.014,
          g,
        ),
        ga(
          [
            [0, pr * 1.05],
            [0, pr * 0.45],
          ],
          0.01,
          g,
        ),
        ga(
          [
            [-0.02, pr * 0.34],
            [0.02, pr * 0.34],
          ],
          0.022,
          g,
        ),
      ],
      kancing: false,
    }),
    ponco: () => ({
      garis: [
        ga(
          Array.from({ length: 25 }, (_, i) => [lerp(-B.keliman, B.keliman, i / 24), hem + 0.05 + (i % 2 ? 0.07 : 0)]),
          0.022,
          q.tepi ?? q.aksen,
        ),
      ],
      kancing: false,
    }),
  };
  return { lapis: [], garis: [], kancing: true, ...(typeof nama === 'string' ? I[nama]?.() : {}) };
}
/** Tambalan dan keliman robek: pakaian yang sudah dipakai, bukan baru dari toko. */
export function lusuhkan(tepi, n, hem, c1, aksen, W) {
  const k = (x) => 0.5 + 0.5 * Math.sin(x * 23.7) * Math.cos(x * 51.3),
    p = rapatkan(tepi, 0.05).map(([x, y]) => (y < hem + 0.05 ? [x, y + 0.11 * n * k(x)] : [x, y])),
    T = [
      [-0.42, 0.35, 11],
      [0.46, 0.12, -8],
      [0.1, 0.72, 6],
    ]
      .slice(0, Math.ceil(n * 3))
      .map(([x, y, a], i) => {
        const r = 0.085 + 0.02 * i,
          s = Math.sin(a * R),
          c = Math.cos(a * R),
          cx = x * W,
          cy = y * 0.5;
        return {
          p: [
            [-r, -r],
            [r, -r * 0.9],
            [r * 0.95, r],
            [-r, r * 0.9],
          ].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]),
          c: i % 2 ? shade(aksen, -0.2) : mix(c1, '#8a7a5a', 0.55),
          h: 0.5,
          r: 0.03,
          stroke: [],
        };
      });
  return { tepi: p, tambal: T };
}
