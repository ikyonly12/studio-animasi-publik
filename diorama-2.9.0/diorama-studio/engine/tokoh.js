// Tokoh umum: satu pabrik boneka untuk pemeran utama dan warga. Beda orang = beda spek, bukan beda kode.
// Badan dan kepala ditaruh di silinder (putar, toleh), jadi semua tokoh bisa menoleh, berbalik tiga perempat, dan berakting sendiri.
import * as S from './shapes.js';
import { Puppet } from './stage.js';
import { shade, mix, ik2, lerp, mixPose, smooth } from './util.js';
import { ukuran, rangka, keBaku, UMUR, SOSOK } from './anatomi.js';
import { pasangTangan, kain } from './tangan.js';
import { ukirWajah, hidungRupa, telingaRupa, rambutRupa, jenggotRupa, kumisRupa, isiAtasan, lusuhkan, LENGAN, BAWAHAN } from './rupa.js';
export { UMUR, SOSOK, ukuran, rangka, faseJalan, jejak } from './anatomi.js';
export { NAMA_TANGAN } from './tangan.js';
const R = Math.PI / 180,
  clamp01 = (v) => Math.max(0, Math.min(1, v));

/** Lengan ke sudut sendi [bahu, siku, telapak]. q = {to: [x, y] di ruang badan, bend, wrist} atau [bahu, siku] derajat. */
export function lengan(x, q) {
  if (q?.to) {
    const [a, c] = ik2(x, 0.86, q.to[0], q.to[1], 0.4, 0.5, q.bend ?? (x > 0 ? 1 : -1));
    return [a, c, (q.wrist ?? 0) * R - a - c];
  }
  return q ? [q[0] * R, q[1] * R, 0] : [8 * Math.sign(x) * R, 10 * R, 0];
}

/** Lebur dua sasaran tangan {to, bend, wrist}. Yang dicampur letak tangannya, bukan sudut sendi, jadi lengan tidak pernah berputar lewat belakang badan. */
export const campurTangan = (a, b, k) =>
  k <= 0
    ? a
    : k >= 1
      ? b
      : !a?.to || !b?.to
        ? Array.isArray(a) && Array.isArray(b) && a.length === b.length
          ? a.map((v, i) => lerp(v, b[i], k))
          : k < 0.5
            ? a
            : b
        : {
            to: [lerp(a.to[0], b.to[0], k), lerp(a.to[1], b.to[1], k)],
            bend: lerp(a.bend, b.bend, k),
            wrist: lerp(a.wrist ?? 0, b.wrist ?? 0, k),
          };
const OBJEK = ['susul', 'tanda', 'langkah'],
  campurAngka = (a, b, k) => {
    const o = {};
    for (const n of OBJEK)
      if (a[n] || b[n]) {
        const x = a[n] ?? {},
          y = b[n] ?? {};
        o[n] = Object.fromEntries(
          [...new Set([...Object.keys(x), ...Object.keys(y)])].map((q) => [
            q,
            lerp(x[q] ?? (n === 'langkah' ? y[q] : 0), y[q] ?? (n === 'langkah' ? x[q] : 0), k),
          ]),
        );
      }
    return o;
  };
/** Lebur dua pose tokoh; angka dan daftar dicampur, tangan lewat campurTangan. */
export const campurPose = (a, b, k) => {
  const { lenA: a1, lenB: a2, ...x } = a,
    { lenA: b1, lenB: b2, ...y } = b;
  return { ...mixPose(x, y, k), ...campurAngka(x, y, k), lenA: campurTangan(a1, b1, k), lenB: campurTangan(a2, b2, k) };
};

/** Motif kain untuk baju; daftar garis di atas bentuk badan selebar w. */
const MOTIF = {
  polos: () => [],
  garis: (w, a) =>
    [0.05, 0.25, 0.45, 0.65].map((y) => ({
      p: S.curve(
        [
          [-w, y + 0.03],
          [0, y - 0.03],
          [w, y + 0.03],
        ],
        false,
      ),
      w: 0.055,
      c: a,
      dent: 0.2,
    })),
  kotak: (w, a) => [
    ...[0.08, 0.36, 0.64].map((y) => ({
      p: [
        [-w, y],
        [w, y],
      ],
      w: 0.045,
      c: a,
      dent: 0.2,
    })),
    ...[-0.4, -0.13, 0.13, 0.4].map((x) => ({
      p: [
        [x * 1.15, -0.15],
        [x * 0.7, 0.98],
      ],
      w: 0.045,
      c: a,
      dent: 0.2,
    })),
  ],
  zig: (w, a) =>
    [0.12, 0.3].map((y, k) => ({
      p: Array.from({ length: 13 }, (_, i) => [-w + (i * w) / 6, y + (i % 2 ? 0.09 : 0)]),
      w: k ? 0.03 : 0.06,
      c: a,
      dent: -0.2,
    })),
  bunga: (w, a, b) =>
    [
      [-0.3, 0.2],
      [0.05, 0.08],
      [0.32, 0.3],
      [-0.12, 0.45],
      [0.2, 0.62],
      [-0.28, 0.72],
    ].flatMap(([x, y]) =>
      [0, 1, 2].map((i) => ({
        p: [
          [x - 0.06 * Math.cos(i * 1.05), y - 0.06 * Math.sin(i * 1.05)],
          [x + 0.06 * Math.cos(i * 1.05), y + 0.06 * Math.sin(i * 1.05)],
        ],
        w: 0.04,
        c: i ? a : b,
        dent: 0.2,
      })),
    ),
};

/** Ukuran wajah boneka lama. Umur dan sosok hanya mengganti angka di sini, jadi semua ekspresi dan bentuk mulut tetap sama. */
const MUKA = { mataY: 0.47, alisY: 0.72, hidungY: 0.33, mulutY: 0.17, mataS: 1, pipiS: 1, alisS: 1 };
/** Kepala, wajah, rambut, topi. Dipakai boneka lama dan boneka lentur. */
function pasangKepala(P, b, q, o, halus, M = MUKA) {
  const k1 = q.kulit,
    k2 = q.kulit2 ?? shade(k1, -0.13),
    hair = q.warnaRambut;
  const rr = typeof q.rambut === 'object' && q.rambut ? rambutRupa(q.rambut, hair) : null,
    hijab = q.rambut === 'kerudung',
    pendek = q.rambut === 'cepak',
    kc = q.warnaKerudung ?? P.terra;
  const blk = rr
    ? rr.belakang
    : hijab
      ? [
          {
            p: S.curve([
              [-0.78, 0.5],
              [-0.56, 1.12],
              [0, 1.32],
              [0.56, 1.12],
              [0.78, 0.5],
              [0.74, 0.0],
              [0.62, -0.32],
              [0, -0.42],
              [-0.62, -0.32],
              [-0.74, 0.0],
            ]),
            c: kc,
            c2: shade(kc, -0.2),
            h: 0.9,
            r: 0.2,
          },
        ]
      : q.rambut === 'botak'
        ? [{ p: S.ellipse(0, 0.6, 0.62, 0.5, 36), c: k2, h: 0.9, r: 0.2 }]
        : pendek
          ? [
              {
                p: S.curve([
                  [-0.67, 0.56],
                  [-0.5, 1.12],
                  [0, 1.27],
                  [0.5, 1.12],
                  [0.67, 0.56],
                  [0.5, 0.24],
                  [0, 0.16],
                  [-0.5, 0.24],
                ]),
                c: hair,
                c2: shade(hair, -0.2),
                h: 0.9,
                r: 0.2,
              },
            ]
          : [
              {
                p: S.curve([
                  [-0.74, 0.52],
                  [-0.5, 1.12],
                  [0, 1.28],
                  [0.5, 1.12],
                  [0.74, 0.52],
                  ...(q.rambut === 'sanggul'
                    ? [
                        [0.6, 0.12],
                        [0, 0.06],
                        [-0.6, 0.12],
                      ]
                    : [
                        [0.72, 0.02],
                        [0.5, -0.1],
                        [0, -0.05],
                        [-0.5, -0.1],
                        [-0.72, 0.02],
                      ]),
                ]),
                c: hair,
                c2: shade(hair, -0.2),
                h: 0.9,
                r: 0.2,
              },
            ];
  if (q.rambut === 'sanggul')
    b.part(
      'sanggul',
      'kepala',
      [0, 1.2, -0.12],
      [
        {
          p: S.scallop(0, 0.12, 0.3, 0.27, 7, 0.08),
          c: hair,
          c2: shade(hair, -0.15),
          h: 1,
          r: 0.18,
          stroke: [0.12, 0.2].map((r) => ({ p: S.ellipse(0, 0.12, r, r * 0.9, 24, 0.4, 5.2), w: 0.02, c: shade(hair, 0.25) })),
        },
        { p: S.capsule(-0.36, 0.2, 0.36, 0.06, 0.025), c: P.mustard, h: 0.8, r: 0.02 },
      ],
      o,
    );
  if (rr)
    for (const k of rr.ikat) {
      b.part(k.nama, 'kepala', k.at, k.lapis, o);
      b.j[k.nama].userData.sisi = k.sisi;
      b.j[k.nama].userData.at = k.at;
      b.j[k.nama].userData.depan = k.depan;
    }
  b.part('rambutB', 'kepala', [0, 0, -0.1], blk, o);
  b.part(
    'muka',
    'kepala',
    [0, 0, 0],
    [
      {
        p: S.curve(
          M.muka ?? [
            [-0.6, 0.62],
            [-0.42, 1.02],
            [0, 1.14],
            [0.42, 1.02],
            [0.6, 0.62],
            [0.55, 0.25],
            [0.3, -0.02],
            [0, -0.09],
            [-0.3, -0.02],
            [-0.55, 0.25],
          ],
        ),
        c: k1,
        c2: k2,
        h: 1,
        r: 0.32,
        seam: 0,
      },
    ],
    o,
  );
  for (const [n, s] of [
    ['B', -1],
    ['A', 1],
  ]) {
    if (!hijab) {
      b.part(
        'kuping' + n,
        'kepala',
        [s * 0.62, 0.46, -0.01],
        q.telinga
          ? telingaRupa(q.telinga, s, k2)
          : [
              { p: S.ellipse(0, 0, 0.12, 0.15, 24), c: k2, h: 0.8, r: 0.1 },
              { stroke: { p: S.ellipse(0, 0, 0.055, 0.08, 12, 0.6, 4.6), w: 0.02, c: shade(k2, -0.3), dent: 0.6 } },
            ],
        o,
      );
    }
    if (!hijab && q.rambut !== 'botak') {
      const y0 = pendek ? 0.3 : q.rambut === 'sanggul' ? 0.22 : 0;
      b.part(
        'cambang' + n,
        'kepala',
        [s * 0.66, 0, 0.012],
        rr
          ? rr.cambang(s)
          : [
              {
                p: S.curve(
                  [
                    [0, 0.95],
                    [0.3, 0.98],
                    [0.42, 0.76],
                    [pendek ? 0.24 : 0.4, y0 + 0.3],
                    [pendek ? 0.16 : 0.4, y0 + 0.06],
                    [0.14, y0 - 0.06],
                    [-0.02, y0],
                    [-0.03, 0.6],
                  ].map(([x, y]) => [x * -s, y]),
                ),
                c: hair,
                c2: shade(hair, -0.12),
                h: 0.9,
                r: 0.14,
              },
            ],
        o,
      );
    }
  }
  b.part('fitur', 'kepala', [0, 0, 0.03]);
  for (const n of ['B', 'A']) {
    b.part(
      'pipi' + n,
      'fitur',
      [0, 0.27, -0.006],
      [
        {
          p: S.ellipse(0, 0, 0.1, 0.065, 20),
          c: q.pipi ?? (q.wajah ? mix(k1, P.terra, 0.5) : P.terra),
          h: 0.15,
          line: false,
          lip: false,
          burn: 0,
          drop: 0,
        },
      ],
      halus,
    );
    b.part('mata' + n, 'fitur', [0, M.mataY, 0]);
    b.part(
      'sklera' + n,
      'mata' + n,
      [0, 0, 0],
      [{ p: S.ellipse(0, 0, 0.135, 0.165, 28), c: '#fff4dc', h: 0.6, r: 0.08, burn: 0.12, lip: false }],
      o,
    );
    b.part(
      'pupil' + n,
      'mata' + n,
      [0, 0, 0.012],
      [
        M.iris && { p: S.ellipse(0, 0, 0.1, 0.118, 24), c: M.iris, c2: shade(M.iris, -0.3), h: 0.5, r: 0.06, lip: false, burn: 0 },
        { p: S.ellipse(0, 0, M.iris ? 0.058 : 0.078, M.iris ? 0.07 : 0.095, 24), c: '#2a1712', h: 0.9, r: 0.07, lip: false, burn: 0 },
        { p: S.ellipse(-0.025, 0.035, 0.026, 0.026, 12), c: '#fff8e8', h: 0, line: false, lip: false, burn: 0, drop: 0, cut: 0 },
      ].filter(Boolean),
      halus,
    );
    const kel = mix(k1, k2, 0.8),
      lid = (g) => [
        { p: S.ellipse(0, 0, 0.15, 0.18, 28), c: kel, h: 0.5, r: 0.12, lip: false, line: 0.45, burn: 0.15 },
        {
          stroke: [
            {
              p: S.ellipse(0, g ? -0.09 : 0.07, 0.11, 0.1, 14, g ? 0.35 : Math.PI + 0.35, g ? Math.PI - 0.35 : Math.PI * 2 - 0.35),
              w: 0.036,
              c: '#2a1712',
            },
          ],
        },
      ],
      turun = (y0) => [{ p: S.ellipse(0, 0, 0.15, 0.18, 22, y0, Math.PI - y0), c: kel, h: 0.5, r: 0.08, lip: false, line: 0.5 }];
    b.swap(
      'kelopak' + n,
      'mata' + n,
      [0, 0, 0.024],
      {
        buka: [{ p: S.ellipse(0, 0, 0.004, 0.004, 8), c: k1, line: false, lip: false }],
        kedip: lid(false),
        riang: lid(true),
        sayu: turun(0.35),
        separuh: turun(-0.1),
      },
      halus,
    );
    if (q.keriput)
      b.part(
        'kerut' + n,
        'mata' + n,
        [0, -0.2, 0.004],
        [
          {
            ink: true,
            stroke: [
              {
                p: S.curve(
                  [
                    [-0.1, 0.0],
                    [0, -0.035],
                    [0.1, 0.0],
                  ],
                  false,
                ),
                w: 0.018,
                c: shade(k2, -0.3),
                dent: 0.8,
              },
            ],
          },
        ],
        halus,
      );
    b.part(
      'alis' + n,
      'fitur',
      [0, M.alisY, 0.03],
      [
        {
          p: S.curve([
            [-0.13, -0.02],
            [0, 0.045],
            [0.13, -0.01],
            [0.12, -0.05],
            [0, -0.005],
            [-0.12, -0.06],
          ]),
          c: q.warnaAlis ?? (hijab ? P.plum : hair),
          h: 0.8,
          r: 0.03,
          lip: 0.4,
        },
      ],
      o,
    );
  }
  b.part(
    'hidung',
    'fitur',
    [0, M.hidungY, 0.035],
    q.hidungRupa
      ? hidungRupa(q.hidungRupa, q.hidung ?? mix(k2, P.terra, 0.3))
      : [{ p: S.ellipse(0, 0, 0.075, 0.06, 24), c: q.hidung ?? mix(k2, P.terra, 0.3), h: 1.1, r: 0.07, lip: 0.5 }],
    o,
  );
  const D = '#5a1712',
    T = '#fff1d8',
    G = '#d9695a',
    m = { h: 0.2, line: 0.8, lip: 0.4 },
    open = (w, h, t = true) => [
      {
        p: S.curve([
          [-w, 0.03],
          [0, 0.05],
          [w, 0.03],
          [w * 0.75, -h * 0.7],
          [0, -h],
          [-w * 0.75, -h * 0.7],
        ]),
        c: D,
        ...m,
        burn: 0.1,
      },
      { p: S.ellipse(0, -h * 0.74, w * 0.52, h * 0.24, 20), c: G, h: 0.5, r: 0.04, line: false, lip: false },
      t && { p: S.rrect(-w * 0.55, -0.02, w * 1.1, 0.055, 0.02), c: T, h: 0.4, r: 0.03, line: 0.5, lip: false },
    ];
  const ln = (pts, w = 0.034) => [{ ink: true, stroke: [{ p: S.curve(pts, false), w, c: '#3a1512', dent: 0.8 }] }];
  b.swap(
    'mulut',
    'fitur',
    [0, M.mulutY, 0.02],
    {
      diam: ln([
        [-0.09, 0],
        [0, -0.006],
        [0.09, 0],
      ]),
      M: ln(
        [
          [-0.075, 0],
          [0, 0.006],
          [0.075, 0],
        ],
        0.04,
      ),
      senyum: ln([
        [-0.14, 0.03],
        [0, -0.035],
        [0.14, 0.03],
      ]),
      sedih: ln(
        [
          [-0.12, -0.05],
          [0, 0.03],
          [0.12, -0.05],
        ],
        0.038,
      ),
      gigil: ln(
        [
          [-0.13, 0.01],
          [-0.085, -0.025],
          [-0.04, 0.012],
          [0.0, -0.025],
          [0.045, 0.012],
          [0.09, -0.025],
          [0.13, 0.01],
        ],
        0.036,
      ),
      A: open(0.14, 0.2),
      A2: open(0.13, 0.13),
      E: open(0.15, 0.12),
      I: open(0.16, 0.075),
      O: open(0.085, 0.15, false),
      O2: open(0.07, 0.1, false),
      U: open(0.055, 0.09, false),
      kaget: open(0.09, 0.2, false),
      tawa: open(0.19, 0.19),
    },
    halus,
  );
  if (q.kumis)
    b.part(
      'kumis',
      'fitur',
      [0, M.mulutY < 0.15 ? 0.215 : 0.235, 0.03],
      typeof q.kumis === 'object'
        ? kumisRupa(q.kumis, q.kumis.warna ?? hair)
        : [
            {
              p: S.curve([
                [0, 0.035],
                [0.1, 0.045],
                [0.22, -0.035],
                [0.1, -0.02],
                [0, -0.012],
                [-0.1, -0.02],
                [-0.22, -0.035],
                [-0.1, 0.045],
              ]),
              c: q.warnaKumis ?? hair,
              h: 0.9,
              r: 0.05,
            },
          ],
      o,
    );
  // bingkai depan: poni, atau lubang kerudung
  if (rr) b.part('poni', 'kepala', [0, 0, 0.065], rr.depan.length ? rr.depan : undefined, o);
  else if (hijab)
    b.part(
      'poni',
      'kepala',
      [0, 0, 0.075],
      [
        {
          p: [
            S.curve([
              [-0.74, 0.5],
              [-0.53, 1.09],
              [0, 1.27],
              [0.53, 1.09],
              [0.74, 0.5],
              [0.66, 0.0],
              [0.42, -0.24],
              [0, -0.34],
              [-0.42, -0.24],
              [-0.66, 0.0],
            ]),
            S.curve([
              [-0.53, 0.5],
              [-0.38, 0.86],
              [0, 0.96],
              [0.38, 0.86],
              [0.53, 0.5],
              [0.46, 0.18],
              [0.24, 0.0],
              [0, -0.05],
              [-0.24, 0.0],
              [-0.46, 0.18],
            ]),
          ],
          c: kc,
          c2: shade(kc, -0.12),
          h: 0.9,
          r: 0.12,
          seam: 0.04,
        },
      ],
      o,
    );
  else if (pendek)
    b.part(
      'poni',
      'kepala',
      [0, 0, 0.065],
      [
        {
          p: S.curve(
            [
              [-0.62, 0.68],
              [-0.47, 1.07],
              [-0.1, 1.24],
              [0.12, 1.4],
              [0.16, 1.22],
              [0.46, 1.07],
              [0.62, 0.68],
              [0.5, 0.82],
              [0.32, 0.92],
              [0.1, 0.86],
              [-0.14, 0.95],
              [-0.34, 0.86],
              [-0.5, 0.86],
            ],
            true,
            5,
          ),
          c: hair,
          c2: shade(hair, 0.1),
          h: 0.9,
          r: 0.12,
        },
      ],
      o,
    );
  else if (q.rambut === 'sanggul')
    b.part(
      'poni',
      'kepala',
      [0, 0, 0.065],
      [
        {
          p: S.curve(
            [
              [-0.63, 0.6],
              [-0.48, 1.07],
              [0, 1.22],
              [0.48, 1.07],
              [0.63, 0.6],
              [0.48, 0.84],
              [0, 1.0],
              [-0.48, 0.84],
            ],
            true,
            6,
          ),
          c: hair,
          c2: shade(hair, 0.08),
          h: 0.9,
          r: 0.12,
          stroke: [-0.3, -0.1, 0.1, 0.3].map((x) => ({
            p: S.curve(
              [
                [x * 1.4, 0.92],
                [x, 1.08],
                [x * 0.3, 1.18],
              ],
              false,
            ),
            w: 0.016,
            c: shade(hair, 0.35),
          })),
        },
      ],
      o,
    );
  else if (q.rambut === 'bob')
    b.part(
      'poni',
      'kepala',
      [0, 0, 0.065],
      [
        {
          p: S.curve(
            [
              [-0.63, 0.66],
              [-0.46, 1.06],
              [0, 1.2],
              [0.46, 1.06],
              [0.63, 0.66],
              [0.52, 0.72],
              [0.4, 0.84],
              [0.24, 0.77],
              [0.08, 0.87],
              [-0.1, 0.78],
              [-0.28, 0.86],
              [-0.46, 0.74],
            ],
            true,
            5,
          ),
          c: hair,
          c2: shade(hair, 0.08),
          h: 0.9,
          r: 0.12,
        },
      ],
      o,
    );
  else b.part('poni', 'kepala', [0, 0, 0.065]);
  const h = q.warnaTopi,
    TOPI = {
      tanggui: () => [
        {
          p: S.curve([
            [-1.12, 0.02],
            [-0.8, 0.26],
            [-0.34, 0.46],
            [0, 0.52],
            [0.34, 0.46],
            [0.8, 0.26],
            [1.12, 0.02],
            [0.6, -0.06],
            [0, -0.1],
            [-0.6, -0.06],
          ]),
          c: h,
          c2: shade(h, -0.18),
          h: 1,
          r: 0.22,
          stroke: [
            ...[-0.9, -0.62, -0.34, -0.1, 0.1, 0.34, 0.62, 0.9].map((x) => ({
              p: S.curve(
                [
                  [x, -0.02],
                  [x * 0.66, 0.24],
                  [x * 0.12, 0.5],
                ],
                false,
              ),
              w: 0.018,
              c: shade(h, -0.35),
              dent: 0.6,
            })),
            ...[0.1, 0.25, 0.38].map((y, i) => ({
              p: S.curve(
                [
                  [-1 + i * 0.24, y - 0.02],
                  [0, y + 0.03 + i * 0.02],
                  [1 - i * 0.24, y - 0.02],
                ],
                false,
              ),
              w: 0.022,
              c: i === 1 ? P.terra : shade(h, 0.35),
              dash: i === 1 ? undefined : [0.05, 0.04],
            })),
          ],
        },
        { p: S.ellipse(0, 0.52, 0.07, 0.05, 16), c: P.terra, h: 1, r: 0.04 },
      ],
      caping: () => [
        {
          p: S.curve(
            [
              [-0.95, -0.02],
              [-0.4, 0.34],
              [0, 0.66],
              [0.4, 0.34],
              [0.95, -0.02],
              [0, -0.1],
            ],
            true,
            5,
          ),
          c: h,
          c2: shade(h, -0.2),
          h: 1,
          r: 0.2,
          stroke: [-0.7, -0.4, -0.12, 0.12, 0.4, 0.7].map((x) => ({
            p: [
              [x, -0.05],
              [x * 0.08, 0.6],
            ],
            w: 0.018,
            c: shade(h, -0.35),
            dent: 0.6,
          })),
        },
      ],
      peci: () => [
        {
          p: S.curve(
            [
              [-0.5, -0.02],
              [-0.45, 0.34],
              [0, 0.42],
              [0.45, 0.34],
              [0.5, -0.02],
              [0, -0.08],
            ],
            true,
            5,
          ),
          c: h,
          c2: shade(h, -0.2),
          h: 1,
          r: 0.14,
          stroke: [
            {
              p: S.curve(
                [
                  [-0.48, 0.06],
                  [0, 0.0],
                  [0.48, 0.06],
                ],
                false,
              ),
              w: 0.05,
              c: P.mustard,
            },
          ],
        },
      ],
      ikat: () => [
        {
          p: S.curve(
            [
              [-0.63, -0.18],
              [-0.56, 0.08],
              [0, 0.17],
              [0.56, 0.08],
              [0.63, -0.18],
              [0.3, -0.04],
              [0, 0.0],
              [-0.3, -0.04],
            ],
            true,
            6,
          ),
          c: h,
          c2: shade(h, -0.2),
          h: 1,
          r: 0.1,
          stroke: [-0.4, -0.15, 0.1, 0.35].map((x) => ({
            p: [
              [x, -0.02],
              [x + 0.06, 0.12],
            ],
            w: 0.03,
            c: P.cream,
          })),
        },
        { p: S.leaf(0.5, 0.02, 0.86, 0.26, 0.09), c: h, h: 0.9, r: 0.06 },
        { p: S.leaf(0.5, 0.02, 0.88, -0.02, 0.08), c: shade(h, -0.12), h: 0.9, r: 0.06 },
      ],
    };
  if (q.topi && !TOPI[q.topi]) throw new Error(`Topi "${q.topi}" tidak ada. Ada: ${Object.keys(TOPI)}`);
  const yTopi = q.topiY ?? (q.topi === 'ikat' ? 0.9 : 0.94);
  b.part('topi', 'kepala', [0, yTopi, 0.1], q.topiLapis ?? (q.topi ? TOPI[q.topi]() : undefined), o);
  return { hijab, pendek, yTopi };
}

/** Pipi, tanda emosi, dan kain/rambut yang menyusul gerak. Semua kembali ke keadaan diam kalau posenya tidak menyebutnya. */
function tambahanWajah(b, p, M, t) {
  const j = b.j,
    td = p.tanda ?? {},
    su = p.susul ?? {},
    merah = clamp01(td.merah ?? 0),
    rona = clamp01(Math.max(p.pipi ?? 0, merah)),
    pucat = clamp01(td.pucat ?? 0);
  for (const n of ['A', 'B']) {
    const g = M.pipiS * (1 + 0.28 * rona) * (1 - 0.85 * pucat);
    j['mata' + n].scale.x *= M.mataS;
    j['mata' + n].scale.y = M.mataSy ?? M.mataS;
    j['alis' + n].scale.x *= M.alisS;
    j['alis' + n].scale.y = M.alisSy ?? M.alisS;
    if (M.mataR) j['mata' + n].rotation.z = (n === 'A' ? 1 : -1) * M.mataR;
    j['pipi' + n].scale.x *= g;
    j['pipi' + n].scale.y = g * (1 + 0.2 * rona);
  }
  const ayun = (g, a, py) => {
    if (!g) return;
    g.rotation.z = a;
    g.position.x += py * Math.sin(a);
    g.position.y = py * (1 - Math.cos(a));
  };
  const ar = su.rambut ?? 0;
  ayun(j.rambutB, ar, 0.95);
  ayun(j.cambangA, ar * 1.15, 0.95);
  ayun(j.cambangB, ar * 1.15, 0.95);
  if (j.sanggul) j.sanggul.rotation.z = ar * 0.7;
  for (const n of ['ikatA', 'ikatB']) {
    const g = j[n];
    if (!g) continue;
    const d = g.userData,
      sn = Math.sin(b._hd),
      cs = Math.cos(b._hd);
    g.position.x = d.at[0] * (Math.abs(d.sisi) < 1 ? 0.4 + 0.6 * cs : cs) - sn * (d.depan ? 0.06 : Math.abs(d.sisi) < 1 ? 0.5 : 0.2);
    if (d.depan) g.position.z = d.sisi * sn > 0.45 ? -0.09 : d.at[2];
    g.rotation.z = ar * 1.2;
  }
  if (su.topi) j.topi.rotation.z += su.topi;
  if (rona || pucat || b._rona) {
    b._rona = true;
    const c = [1, lerp(1, 0.8, merah) + 0.1 * pucat, lerp(1, 0.72, merah) + 0.3 * pucat];
    for (const n of ['muka', 'kupingA', 'kupingB']) j[n]?.children[0]?.material.uniforms.uTint.value.setRGB(...c);
  }
  if (!j.airmataA) return;
  for (const n of ['cambangA', 'cambangB']) if (j[n] && j[n].scale.x < 0.12) j[n].visible = false; // seiris rambut setipis benang di sisi kepala
  const air = clamp01(td.airmata ?? 0),
    ker = clamp01(td.keringat ?? 0),
    pecah = (x) => x - Math.floor(x);
  for (const [n, s] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const g = j['airmata' + n],
      alur = clamp01((air - 0.35) / 0.65);
    g.visible = air > 0.01;
    const [bibir, benang, m1, m2] = g.children;
    bibir.scale.setScalar(Math.max(0.02, Math.min(1, air / 0.35)));
    benang.visible = m1.visible = m2.visible = alur > 0.02;
    benang.scale.y = Math.max(0.02, alur);
    for (const [m, q] of [
      [m1, 0],
      [m2, 0.5],
    ]) {
      const k = pecah(t * 0.5 + q + (s > 0 ? 0 : 0.23));
      m.position.y = -0.02 - 0.23 * k * alur;
      m.scale.setScalar((0.55 + 0.45 * k) * Math.min(1, k * 6, (1 - k) * 8 + 0.15));
    }
    const h = j['keringat' + n],
      v = clamp01(ker * 2 - (s > 0 ? 0 : 1)),
      k = pecah(t * 0.3 + (s > 0 ? 0 : 0.4)),
      a = s * 0.92 + b._hd;
    h.visible = v > 0.02 && Math.cos(a) > 0.12;
    h.position.set(Math.sin(a) * 0.57, 0.76 - 0.2 * k, 0.05);
    h.scale.set(v * Math.max(0.35, Math.cos(a) / 0.6), v, 1);
  }
}

/** Wajah di silinder: hd = arah kepala (radian). M = MUKA lama kecuali boneka lentur. */
function poseWajah(b, p, hd, naik, hijab, yTopi, M = MUKA, t = 0) {
  const j = b.j,
    sn = Math.sin(hd),
    eye = p.mata2 ?? [0, 0];
  const pasang = (n, phi, r, batas = 0) => {
    const a = phi + hd,
      k = Math.cos(a);
    j[n].position.x = Math.sin(a) * r;
    j[n].scale.x = Math.max(0.02, Math.min(1.08, k / Math.cos(phi)));
    j[n].visible = k > batas;
  };
  for (const [n, s] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const m1 = hijab ? 0.88 : 1;
    pasang('mata' + n, s * 0.5 * (M.mataJ ?? 1), 0.53 * m1, 0.05);
    pasang('alis' + n, s * 0.48 * (M.mataJ ?? 1), 0.55 * m1, 0.03);
    pasang('pipi' + n, s * 0.8, 0.5 * m1, 0.05);
    j['pupil' + n].position.set(eye[0] * 0.05, eye[1] * 0.055, 0.012);
    const d = -s * sn;
    if (j['kuping' + n]) j['kuping' + n].position.set(s * 0.62 * Math.cos(hd), 0.46 + naik * 0.4, d > 0.12 ? 0.022 : -0.01);
    if (j['cambang' + n]) {
      const g = j['cambang' + n];
      g.visible = d > 0.03;
      g.scale.x = Math.max(0.02, d);
      g.position.x = s * (0.6 + 0.05 * d);
    }
    b.show('kelopak' + n, p.mata ?? 'buka');
  }
  pasang('mulut', 0, 0.43);
  if (j.kumis) pasang('kumis', 0, 0.46);
  j.hidung.position.x = sn * (hijab ? 0.5 : 0.58);
  j.muka.scale.x = 1 - 0.05 * Math.abs(sn);
  j.rambutB.position.x = -sn * (hijab ? 0.06 : 0.13);
  if (j.sanggul) j.sanggul.position.x = -sn * 0.34;
  j.poni.position.set(sn * (hijab ? 0.12 : 0.07), naik * 0.35, hijab ? 0.075 : 0.065);
  if (hijab || M.rapi) j.poni.scale.x = 1 - (hijab ? 0.12 : 0.15) * Math.abs(sn);
  j.topi.position.set(sn * 0.05, yTopi + (p.topiY ?? 0) + naik * 0.25, 0.1);
  j.topi.rotation.z = (p.topiR ?? 0) * R;
  const al = p.alis ?? [0, 0];
  j.alisA.position.y = j.alisB.position.y = M.alisY + al[0] * 0.07;
  j.alisA.rotation.z = -al[1] * R + (M.alisR ?? 0);
  j.alisB.rotation.z = al[1] * R - (M.alisR ?? 0);
  b.show('mulut', p.mulut ?? 'diam');
  tambahanWajah(b, p, M, t);
}

const MAHKOTA = (c) => [
  {
    p: S.curve(
      [
        [-0.52, 0],
        [-0.6, 0.42],
        [-0.33, 0.24],
        [-0.18, 0.56],
        [0, 0.28],
        [0.18, 0.56],
        [0.33, 0.24],
        [0.6, 0.42],
        [0.52, 0],
        [0, -0.07],
      ].flatMap((q) => [q, q]),
      true,
      3,
    ),
    c,
    c2: shade(c, -0.3),
    h: 1,
    r: 0.09,
    stroke: [
      {
        p: S.curve(
          [
            [-0.52, 0.09],
            [0, 0.03],
            [0.52, 0.09],
          ],
          false,
        ),
        w: 0.035,
        c: shade(c, -0.45),
        dent: 0.6,
      },
    ],
  },
  ...[
    [-0.32, 0.13, '#c4404a'],
    [0, 0.1, '#3f8a92'],
    [0.32, 0.13, '#c4404a'],
  ].map(([x, y, k]) => ({ p: S.ellipse(x, y, 0.06, 0.06, 16), c: k, h: 1.2, r: 0.05 })),
  ...[
    [-0.6, 0.44],
    [-0.18, 0.58],
    [0.18, 0.58],
    [0.6, 0.44],
  ].map(([x, y]) => ({ p: S.ellipse(x, y, 0.055, 0.055, 14), c: shade(c, 0.35), h: 1.1, r: 0.05 })),
];
/** Pakaian tambahan di boneka mana pun. jenggot dan jubah = warna; pakai = [{ nama, induk: 'badan' | 'dada' | 'kepala', at, lapis }] untuk rancangan sendiri. Hiasan kepala tidak boleh menutup mata: bingkai.mjs menolaknya. */
function busana(b, { jenggot, jubah, pakai }) {
  if (!jenggot && !jubah && !pakai.length) return b;
  const o = { craft: { ppu: 200, edgeW: 0.014, lipW: 0.016 } },
    u = b.ukuran,
    sk = u ? u.bahu / 0.41 : 1;
  b.spek = { ...b.spek, jenggot, jubah };
  const wj = jenggot;
  if (jenggot)
    b.part(
      'jenggot',
      'kepala',
      [0, u ? -0.05 : 0, 0.034],
      typeof jenggot === 'object'
        ? jenggotRupa({ warna: b.spek.warnaRambut, ...jenggot })
        : [
            {
              p: S.bulu(
                S.curve(
                  [
                    [-0.57, 0.42],
                    [-0.45, 0.2],
                    [-0.2, 0.17],
                    [0, 0.03],
                    [0.2, 0.17],
                    [0.45, 0.2],
                    [0.57, 0.42],
                    [0.51, 0.0],
                    [0.28, -0.32],
                    [0, -0.5],
                    [-0.28, -0.32],
                    [-0.51, 0.0],
                  ],
                  true,
                  5,
                ),
                0.05,
                0.13,
                4,
              ),
              c: wj,
              c2: shade(wj, -0.2),
              h: 0.9,
              r: 0.14,
              stroke: [-0.28, -0.1, 0.1, 0.28].map((x) => ({
                p: S.curve(
                  [
                    [x, 0.08],
                    [x * 0.8, -0.1],
                    [x * 0.5, -0.32],
                  ],
                  false,
                ),
                w: 0.018,
                c: shade(wj, 0.3),
              })),
            },
          ],
      o,
    );
  if (jubah && typeof jubah === 'object') {
    const { warna, panjang: pj = 1, lebar: lb = 1, tepi, kerah } = jubah,
      y = (v) => lerp(0, -1.42 * pj, v);
    if (!warna) throw new Error('jubah: butuh warna');
    b.part(
      'jubah',
      'badan',
      [0, u.leherY - 0.03, -0.075],
      [
        {
          p: S.curve(
            [
              [-0.42, 0],
              [0, 0.08],
              [0.42, 0],
              [0.78 * lb, y(0.5)],
              [0.92 * lb, y(0.96)],
              [0.45 * lb, y(1.03)],
              [0, y(0.97)],
              [-0.45 * lb, y(1.03)],
              [-0.92 * lb, y(0.96)],
              [-0.78 * lb, y(0.5)],
            ],
            true,
            6,
          ),
          c: warna,
          c2: shade(warna, -0.28),
          h: 0.9,
          r: 0.24,
          seam: 0.05,
          stroke: [
            ...[-0.5, -0.2, 0.2, 0.5].map((x) => ({
              p: S.curve(
                [
                  [x * 0.6, -0.1],
                  [x * 1.1 * lb, y(0.56)],
                  [x * 1.4 * lb, y(0.94)],
                ],
                false,
              ),
              w: 0.02,
              c: shade(warna, -0.4),
              dent: 0.7,
            })),
            ...(tepi
              ? [
                  {
                    p: S.curve(
                      [
                        [-0.9 * lb, y(0.9)],
                        [-0.45 * lb, y(0.97)],
                        [0, y(0.91)],
                        [0.45 * lb, y(0.97)],
                        [0.9 * lb, y(0.9)],
                      ],
                      false,
                    ),
                    w: 0.07,
                    c: tepi,
                    dent: 0.1,
                  },
                ]
              : []),
          ],
        },
      ],
      o,
    );
    b.j.jubah.scale.set(sk, (u.leherY + u.H - 0.12) / 1.42, 1);
    if (kerah)
      b.part(
        'kerahJubah',
        'dada',
        [0, u.leherY - u.perut - 0.06, 0.036],
        [
          {
            p: S.bulu(
              S.curve(
                [
                  [-0.44, 0.02],
                  [-0.2, 0.14],
                  [0, 0.17],
                  [0.2, 0.14],
                  [0.44, 0.02],
                  [0.36, -0.13],
                  [0, -0.06],
                  [-0.36, -0.13],
                ].map(([x, v]) => [x * sk, v]),
                true,
                5,
              ),
              0.05,
              0.09,
              3,
            ),
            c: kerah,
            c2: shade(kerah, -0.2),
            h: 1,
            r: 0.1,
          },
        ],
        o,
      );
  } else if (jubah) {
    b.part(
      'jubah',
      'badan',
      [0, u ? u.leherY - 0.03 : 1.0, -0.075],
      [
        {
          p: S.curve(
            [
              [-0.42, 0],
              [0, 0.08],
              [0.42, 0],
              [0.78, -0.7],
              [0.9, -1.36],
              [0.45, -1.46],
              [0, -1.38],
              [-0.45, -1.46],
              [-0.9, -1.36],
              [-0.78, -0.7],
            ],
            true,
            6,
          ),
          c: jubah,
          c2: shade(jubah, -0.28),
          h: 0.9,
          r: 0.24,
          seam: 0.05,
          stroke: [-0.5, -0.2, 0.2, 0.5].map((x) => ({
            p: S.curve(
              [
                [x * 0.6, -0.1],
                [x * 1.1, -0.8],
                [x * 1.4, -1.35],
              ],
              false,
            ),
            w: 0.02,
            c: shade(jubah, -0.4),
            dent: 0.7,
          })),
        },
      ],
      o,
    );
    b.j.jubah.scale.set(sk, u ? (u.leherY + u.H - 0.12) / 1.42 : 1, 1);
  }
  for (const { nama, induk = 'badan', at = [0, 0, 0.05], lapis } of pakai) {
    if (!b.j[induk] || !nama || b.j[nama])
      throw new Error(`pakai: butuh nama yang belum dipakai dan induk yang ada (badan, dada, kepala); dapat "${nama}" di "${induk}"`);
    b.part(nama, induk, at, lapis, o);
  }
  const lama = b.pose;
  b.pose = (p = {}, t = 0) => {
    lama(p, t);
    const s = Math.sin((p.toleh ?? 0) * R);
    if (b.j.jenggot) {
      b.j.jenggot.position.x = s * 0.2;
      b.j.jenggot.scale.x = 1 - 0.1 * Math.abs(s);
    }
    if (b.j.jubah) b.j.jubah.rotation.z = (p.susul?.kain ?? 0) * 1.3 + 0.025 * Math.sin(t * 2.2 + (b.fase ?? 0));
    return b;
  };
  b.pose();
  return b;
}

/**
 * spek = { kulit, kulit2, baju, baju2, aksen, motif: polos|garis|kotak|zig|bunga, lebar, tinggi, kaki, kancing,
 *   rambut: cepak|bob|sanggul|kerudung|botak, warnaRambut, topi: tanggui|caping|peci|ikat|null, warnaTopi, kumis, keriput, sepatu,
 *   tubuh: 'lentur' | umur: anak|remaja|dewasa|lansia | sosok: netral|feminin|maskulin | belakang: true (salah satu saja sudah memakai boneka lentur, lihat references/anatomi.md),
 *   jenggot: warna, jubah: warna, mahkota: warna, pakai: [{ nama, induk, at, lapis }] (kostum rancangan sendiri), proporsi: boneka | biasa,
 *   sarung: warna kain panjang (berdiri dan berjalan tanpa celana), aksenSarung, hidung: warna, topiLapis: lapisan gambar untuk penutup kepala buatan sendiri, topiY }
 */
export function tokoh(kit, id, { jenggot, jubah, mahkota, pakai = [], ...spek } = {}) {
  return busana(buatTokoh(kit, id, mahkota ? { ...spek, topiLapis: MAHKOTA(mahkota), topiY: spek.topiY ?? 0.92 } : spek), {
    jenggot,
    jubah,
    pakai,
  });
}
function buatTokoh(kit, id, spek = {}) {
  if (spek.tubuh && spek.tubuh !== 'lentur')
    throw new Error(`Tubuh "${spek.tubuh}" tidak ada. Ada: lentur (atau kosongkan untuk boneka lama)`);
  if (spek.tubuh || spek.umur || spek.sosok || spek.belakang) return tokohLentur(kit, id, spek);
  const P = kit.sty.pal,
    q = {
      kulit: P.skin,
      baju: P.teal,
      aksen: P.cream,
      motif: 'polos',
      lebar: 1,
      tinggi: 1,
      kaki: false,
      kancing: true,
      rambut: 'cepak',
      warnaRambut: P.plum,
      topi: null,
      warnaTopi: P.mustard,
      sepatu: P.plum,
      ...spek,
    };
  const k1 = q.kulit,
    k2 = q.kulit2 ?? shade(k1, -0.13),
    c1 = q.baju,
    c2 = q.baju2 ?? shade(c1, -0.2),
    hair = q.warnaRambut,
    b = new Puppet(kit, id),
    o = { craft: { ppu: q.ppu ?? 220, edgeW: 0.014, lipW: 0.016, burnR: 0.1 } },
    halus = { craft: { ...o.craft, sil: 0 } },
    L = q.lebar;
  if (!['cepak', 'bob', 'sanggul', 'kerudung', 'botak'].includes(q.rambut)) throw new Error(`Rambut "${q.rambut}" tidak ada`);
  if (!MOTIF[q.motif]) throw new Error(`Motif "${q.motif}" tidak ada. Ada: ${Object.keys(MOTIF)}`);
  b.spek = q;
  b.part('hips', null, [0, 0.62, 0]);
  if (q.kaki)
    for (const [n, x, z] of [
      ['kakiB', -0.17, -0.05],
      ['kakiA', 0.17, -0.02],
    ]) {
      const c = shade(k2, n === 'kakiB' ? -0.12 : 0);
      b.part(n, 'hips', [x, 0, z], [{ p: S.capsule(0, 0.02, 0, -0.26, 0.12, 0.105), c, h: 0.8, r: 0.1 }], o);
      b.part(n + '2', n, [0, -0.26, 0.004], [{ p: S.capsule(0, 0, 0, -0.26, 0.105, 0.095), c, h: 0.8, r: 0.1 }], o);
      b.part(
        n + 'S',
        n + '2',
        [0, -0.26, 0.008],
        [
          {
            p: S.curve([
              [-0.12, 0.08],
              [-0.13, -0.07],
              [0.05, -0.1],
              [0.24, -0.07],
              [0.22, 0.03],
              [0.1, 0.09],
            ]),
            c: q.sepatu,
            h: 0.8,
            r: 0.1,
          },
        ],
        o,
      );
    }
  if (q.sarung) {
    const c = q.sarung,
      a = q.aksenSarung ?? q.aksen;
    for (const [n, x] of [
      ['tapakB', -0.16],
      ['tapakA', 0.16],
    ])
      b.part(
        n,
        'hips',
        [x, -0.55, -0.03],
        [
          {
            p: S.curve([
              [-0.12, 0.05],
              [-0.12, -0.06],
              [0.05, -0.08],
              [0.22, -0.06],
              [0.2, 0.03],
              [0.06, 0.08],
            ]),
            c: k2,
            h: 0.8,
            r: 0.08,
          },
        ],
        o,
      );
    b.part(
      'sarung',
      'hips',
      [0, 0.1, -0.014],
      [
        {
          p: S.curve(
            [
              [-0.42 * L, 0],
              [0, 0.05],
              [0.42 * L, 0],
              [0.47 * L, -0.34],
              [0.5 * L, -0.62],
              [0, -0.68],
              [-0.5 * L, -0.62],
              [-0.47 * L, -0.34],
            ],
            true,
            6,
          ),
          c,
          c2: shade(c, -0.2),
          h: 0.9,
          r: 0.2,
          seam: 0.045,
          stroke: [
            ...[-0.3, -0.1, 0.1, 0.3].map((x) => ({
              p: S.curve(
                [
                  [x * L * 0.8, -0.08],
                  [x * L, -0.4],
                  [x * L * 1.1, -0.6],
                ],
                false,
              ),
              w: 0.014,
              c: shade(c, -0.35),
              dent: 0.7,
            })),
            { p: Array.from({ length: 19 }, (_, i) => [(-0.45 + i * 0.05) * L, -0.5 + (i % 2 ? 0.05 : 0)]), w: 0.026, c: a },
          ],
        },
      ],
      o,
    );
  }
  b.part('badan', 'hips', [0, 0, 0]);
  const arm = (n, x, z, back) => {
    const c = back ? shade(c1, -0.14) : c1;
    b.part(
      n,
      'badan',
      [x, 0.86, z],
      [{ p: S.capsule(0, 0, 0, -0.4, 0.15, 0.135), c, c2: shade(c, -0.18), h: 0.9, r: 0.13, seam: 0.05 }],
      o,
    );
    b.part(
      n + '2',
      n,
      [0, -0.4, 0.012],
      [
        { p: S.capsule(0, 0, 0, -0.3, 0.14, 0.15), c, c2: shade(c, -0.18), h: 0.9, r: 0.13 },
        { p: S.rrect(-0.16, -0.4, 0.32, 0.12, 0.05), c: q.aksen, h: 0.6, r: 0.06 },
      ],
      o,
    );
    b.part(
      n + 'T',
      n + '2',
      [0, -0.42, -0.004],
      [
        ...[-0.07, 0.0, 0.07].map((v) => ({ p: S.capsule(v, -0.08, v * 1.25, -0.2, 0.042, 0.036), c: k1, h: 0.7, r: 0.04, lip: 0.5 })),
        { p: S.ellipse(0, -0.06, 0.115, 0.11, 24), c: k1, h: 0.8, r: 0.1, lip: 0.6 },
        { p: S.capsule(-0.09, -0.03, -0.155, -0.1, 0.04, 0.034), c: k1, h: 0.7, r: 0.04, lip: 0.5 },
      ],
      o,
    );
  };
  arm('lenB', -0.4 * L, 0, true);
  b.part(
    'ponco',
    'badan',
    [0, 0, 0],
    [
      {
        p: S.curve(
          [
            [-0.3, 0.98],
            [0, 1.03],
            [0.3, 0.98],
            [0.49 * L, 0.5],
            [0.58 * L, 0.02],
            [0.36 * L, -0.13],
            [0, -0.17],
            [-0.36 * L, -0.13],
            [-0.58 * L, 0.02],
            [-0.49 * L, 0.5],
          ],
          true,
          7,
        ),
        c: c1,
        c2,
        h: 1,
        r: 0.34,
        seam: 0.055,
        stroke: MOTIF[q.motif](0.55 * L, q.aksen, q.aksen2 ?? P.mustard),
      },
    ],
    o,
  );
  for (const [n, y] of [
    ['kancing1', 0.62],
    ['kancing2', 0.36],
  ]) {
    b.part(n, 'badan', [0, y, 0.012], [{ p: S.ellipse(0, 0, 0.05, 0.05, 20), c: q.aksen, h: 1, r: 0.05 }], o);
    b.j[n].visible = q.kancing;
  }
  b.part(
    'syal',
    'badan',
    [0, 0.96, 0.03],
    [
      {
        p: S.curve([
          [-0.34, 0.05],
          [0, 0.11],
          [0.34, 0.05],
          [0.3, -0.1],
          [0, -0.15],
          [-0.3, -0.1],
        ]),
        c: q.kerah ?? q.aksen,
        h: 1,
        r: 0.1,
        seam: 0.045,
      },
    ],
    o,
  );
  b.part('kepala', 'badan', [0, 1.08, 0.06]);
  const { hijab, yTopi } = pasangKepala(P, b, q, o, halus);
  arm('lenA', 0.41 * L, 0.075, false);
  b.root.scale.setScalar(q.tinggi);

  /**
   * Pose, derajat kecuali disebut lain. putar = badan, toleh = kepala (0 ke kamera, positif ke kanan layar, sampai 75), dongak -1..1, mata2 = [x, y].
   * lenA dan lenB: [bahu, siku] derajat, {to, bend, wrist}, atau hasil lengan(). gigil 0..1 menambah getar badan. topiY dan topiR menggerakkan topi.
   */
  b.bahu = (n, putar = 0) => (n === 'A' ? 0.41 : -0.4) * L * Math.cos(putar * R);
  b.pose = (p = {}, t = 0) => {
    const j = b.j,
      th = (p.putar ?? 0) * R,
      hd = (p.toleh ?? 0) * R,
      dg = p.dongak ?? 0,
      gg = p.gigil ?? 0,
      gx = gg * 0.012 * Math.sin(t * 71 + (b.fase ?? 0)),
      bob = p.bob ?? 0;
    b.root.position.set(...(p.at ?? [0, 0, 0]));
    j.hips.position.set(gx, 0.62 + bob, 0);
    j.badan.rotation.z = (p.lean ?? 0) * R;
    j.badan.scale.y = 1 + (p.napas ?? 0);
    const dekat = clamp01((Math.abs(th) / R - 30) / 14),
      kn = th >= 0;
    j.lenA.position.set(b.bahu('A', p.putar), 0.86 + (p.angkatBahu ?? 0), kn ? 0.18 - 0.27 * dekat : 0.18);
    j.lenB.position.set(b.bahu('B', p.putar), 0.86 + (p.angkatBahu ?? 0), kn ? 0.18 : 0.18 - 0.27 * dekat);
    j.ponco.scale.x = j.syal.scale.x = 1 - 0.14 * Math.sin(th) ** 2;
    j.syal.position.x = Math.sin(th) * 0.04;
    for (const [n, r] of [
      ['kancing1', 0.28],
      ['kancing2', 0.38],
    ]) {
      j[n].position.x = Math.sin(th) * r * L;
      j[n].scale.x = Math.max(0.05, Math.cos(th));
    }
    if (q.kaki)
      for (const [n, s] of [
        ['kakiA', 1],
        ['kakiB', -1],
      ]) {
        const f = p['telapak' + n[4]] ?? [0, 0, 0];
        j[n].position.x = s * 0.17 * Math.cos(th);
        j[n].position.z = -0.035 - s * 0.03 * Math.sin(th);
        const [a, c] = ik2(0, 0, f[0], 0.12 + f[1] - 0.62 - bob, 0.26, 0.26, kn ? 1 : -1);
        j[n].rotation.z = a;
        j[n + '2'].rotation.z = c;
        j[n + 'S'].rotation.z = f[2] * R - a - c;
        j[n + 'S'].scale.x = 0.66 + 0.34 * Math.max(0, Math.sin(th));
      }
    if (q.sarung) {
      j.sarung.rotation.z = (p.sarung ?? 0) * R;
      j.sarung.scale.set(1 - 0.12 * Math.sin(th) ** 2, (0.7 + bob) / 0.7, 1);
      for (const [n, s] of [
        ['A', 1],
        ['B', -1],
      ]) {
        const f = p['telapak' + n] ?? [0, 0, 0];
        j['tapak' + n].position.set(s * 0.16 * Math.cos(th) + f[0] * 0.7, -0.55 - bob + f[1] * 0.6, -0.03);
        j['tapak' + n].scale.x = kn ? 1 : -1;
      }
    }
    j.kepala.rotation.z = (p.kepala ?? 0) * R;
    j.kepala.position.set(Math.sin(th) * 0.05 - gx * 1.6, 1.08 + (p.angguk ?? 0), 0.06);
    const naik = dg * 0.1;
    j.fitur.position.y = naik;
    poseWajah(b, p, hd, naik, hijab, yTopi, MUKA, t);
    for (const n of ['A', 'B']) {
      const v = p['len' + n],
        [a, c, w] = Array.isArray(v) && v.length === 3 ? v : lengan(b.bahu(n, p.putar), v ?? null);
      j['len' + n].rotation.z = a;
      j['len' + n + '2'].rotation.z = c;
      j['len' + n + 'T'].rotation.z = w;
    }
    return b;
  };
  /** Sasaran tangan dari ruang induk boneka (misal perahu) ke ruang badan, untuk {to}. lean diabaikan, jadi pakai saat badan hampir tegak. */
  b.ke = (x, y) => [(x - b.root.position.x) / q.tinggi, (y - b.root.position.y) / q.tinggi - j0()];
  const j0 = () => b.j.hips.position.y;
  b.pose();
  return b;
}

/** Wajah per umur dan sosok. Anak: pipi penuh, mata besar dan rendah. Dewasa: rahang turun, mata lebih kecil dan lebih tinggi. Lansia: rahang kendur, garis kulit. */
const WAJAH = {
  anak: {
    mataY: 0.44,
    alisY: 0.7,
    hidungY: 0.3,
    mulutY: 0.145,
    mataS: 1.04,
    pipiS: 1.28,
    alisS: 0.9,
    muka: [
      [-0.6, 0.6],
      [-0.43, 1.01],
      [0, 1.14],
      [0.43, 1.01],
      [0.6, 0.6],
      [0.59, 0.22],
      [0.36, -0.04],
      [0, -0.1],
      [-0.36, -0.04],
      [-0.59, 0.22],
    ],
  },
  remaja: {
    mataY: 0.47,
    alisY: 0.72,
    hidungY: 0.32,
    mulutY: 0.15,
    mataS: 0.94,
    pipiS: 0.95,
    alisS: 0.95,
    muka: [
      [-0.59, 0.64],
      [-0.42, 1.03],
      [0, 1.14],
      [0.42, 1.03],
      [0.59, 0.64],
      [0.54, 0.26],
      [0.28, -0.05],
      [0, -0.13],
      [-0.28, -0.05],
      [-0.54, 0.26],
    ],
  },
  dewasa: {
    mataY: 0.5,
    alisY: 0.74,
    hidungY: 0.32,
    mulutY: 0.13,
    mataS: 0.84,
    pipiS: 0.85,
    alisS: 1.02,
    muka: [
      [-0.59, 0.66],
      [-0.42, 1.03],
      [0, 1.14],
      [0.42, 1.03],
      [0.59, 0.66],
      [0.54, 0.25],
      [0.29, -0.09],
      [0, -0.17],
      [-0.29, -0.09],
      [-0.54, 0.25],
    ],
  },
  lansia: {
    mataY: 0.49,
    alisY: 0.73,
    hidungY: 0.31,
    mulutY: 0.12,
    mataS: 0.8,
    pipiS: 0.95,
    alisS: 1.1,
    muka: [
      [-0.57, 0.66],
      [-0.42, 1.03],
      [0, 1.14],
      [0.42, 1.03],
      [0.57, 0.66],
      [0.55, 0.24],
      [0.4, -0.07],
      [0.12, -0.15],
      [-0.12, -0.15],
      [-0.4, -0.07],
      [-0.55, 0.24],
    ],
  },
};
const DIAM = [0, 0, 0];

/** Boneka lentur: leher, dada, pinggul terpisah di dalam satu kain yang menekuk (bukan lempeng bertumpuk, jadi tidak ada celah). Angkanya dari anatomi.js. */
function tokohLentur(kit, id, spek) {
  const P = kit.sty.pal,
    u = ukuran(spek),
    { umur, sosok } = u,
    tua = umur === 'lansia';
  const q = {
    kulit: P.skin,
    baju: P.teal,
    aksen: P.cream,
    motif: 'polos',
    tinggi: 1,
    kancing: true,
    rambut: sosok === 'feminin' ? (tua ? 'sanggul' : 'bob') : 'cepak',
    warnaRambut: tua ? '#cfc7ba' : P.plum,
    keriput: tua,
    topi: null,
    warnaTopi: P.mustard,
    sepatu: P.plum,
    ...spek,
    umur,
    sosok,
  };
  if (typeof q.rambut !== 'object' && !['cepak', 'bob', 'sanggul', 'kerudung', 'botak'].includes(q.rambut))
    throw new Error(
      `Rambut "${q.rambut}" tidak ada. Isi angka { panjang, lebat, poni, belah, tepi, ikat }, atau kata: cepak, bob, sanggul, kerudung, botak`,
    );
  if (typeof q.motif !== 'function' && !MOTIF[q.motif]) throw new Error(`Motif "${q.motif}" tidak ada. Ada: ${Object.keys(MOTIF)}`);
  const k1 = q.kulit,
    k2 = q.kulit2 ?? shade(k1, -0.13),
    polos = q.atasan === 'telanjang',
    c1 = polos ? k1 : q.baju,
    c2 = q.baju2 && !polos ? q.baju2 : shade(c1, -0.2),
    [pjC, lbC] = BAWAHAN[q.bawahan ?? 'celana'],
    celana = q.celana === false ? null : (q.celana ?? mix(polos ? shade(q.baju, -0.2) : c2, '#3a2a3a', 0.5)),
    rok = q.sarung ?? q.rok,
    b = new Puppet(kit, id),
    o = { craft: { ppu: q.ppu ?? 220, edgeW: 0.013, lipW: 0.015, burnR: 0.09 } },
    halus = { craft: { ...o.craft, sil: 0 } },
    M = ukirWajah(
      {
        ...MUKA,
        ...WAJAH[umur],
        ...(umur === 'anak'
          ? {}
          : sosok === 'maskulin'
            ? { alisS: WAJAH[umur].alisS * 1.15 }
            : sosok === 'feminin'
              ? { alisS: WAJAH[umur].alisS * 0.88 }
              : {}),
        rapi: typeof q.rambut === 'object',
      },
      q,
    ),
    alas = q.alas ?? 'sepatu';
  b.spek = q;
  b.ukuran = u;
  b._hd = 0;
  const K = {},
    B = u.baju,
    r0 = u.tebal,
    [La, Lb] = u.lengan,
    hT = 0.11 * u.tangan;
  b.part('poros', null, DIAM);
  b.part('hips', 'poros', [0, u.H, 0]);
  b.part('pinggul', 'hips', DIAM);
  // kaki: paha dan betis bercelana, sepatu melebar ke arah hadap
  const pj = u.kaki[0],
    sk = u.sepatu;
  for (const [n, z] of [
    ['B', -0.05],
    ['A', -0.03],
  ]) {
    const kaki = celana ?? shade(k2, n === 'B' ? -0.1 : 0),
      c = celana && n === 'B' ? shade(kaki, -0.12) : kaki,
      w = u.paha * lbC,
      kl = shade(k2, n === 'B' ? -0.1 : 0),
      cs = alas === 'telanjang' || alas === 'sandal' ? kl : q.sepatu;
    b.part(
      'kaki' + n,
      'hips',
      [0, 0, z],
      celana && pjC < 0.5
        ? [
            { p: S.capsule(0, 0, 0, -pj, u.paha * 0.92, u.paha * 0.82), c: kl, h: 0.8, r: 0.09 },
            { p: S.capsule(0, 0.02, 0, -pj * pjC * 2, u.paha * 1.1, u.paha * 1.1), c, h: 0.9, r: 0.08 },
          ]
        : [{ p: S.capsule(0, 0, 0, -pj, w, w * 0.88), c, h: 0.8, r: 0.09 }],
      o,
    );
    b.part(
      'kaki' + n + '2',
      'kaki' + n,
      [0, -pj, 0.004],
      [
        celana && pjC < 1
          ? { p: S.capsule(0, 0, 0, -pj + 0.02, u.paha * 0.8, u.paha * 0.66), c: kl, h: 0.8, r: 0.09 }
          : { p: S.capsule(0, 0, 0, -pj + 0.02, w * 0.88, w * (lbC > 1 ? 0.95 : 0.74)), c, h: 0.8, r: 0.09 },
        celana && pjC >= 0.5 && pjC < 1 && { p: S.capsule(0, 0.02, 0, -0.03, w * 0.94, w * 0.98), c, h: 0.9, r: 0.06 },
        alas === 'bot' && {
          p: S.capsule(0, -pj * 0.35, 0, -pj + 0.02, u.paha * 0.95, u.paha * 0.86),
          c: cs,
          c2: shade(cs, -0.2),
          h: 1,
          r: 0.07,
          stroke: [
            {
              p: [
                [-u.paha, -pj * 0.33],
                [u.paha, -pj * 0.33],
              ],
              w: 0.05,
              c: shade(cs, 0.2),
            },
          ],
        },
      ].filter(Boolean),
      o,
    );
    b.part(
      'kaki' + n + 'S',
      'kaki' + n + '2',
      [0, -pj, 0.008],
      [
        {
          p: S.curve(
            [
              [-0.095, 0.045],
              [-0.125, -0.03],
              [-0.105, -0.092],
              [0, -0.1],
              [0.105, -0.092],
              [0.125, -0.03],
              [0.095, 0.045],
              [0, 0.07],
            ].map(([x, y]) => [x * sk, y < 0 ? y * u.mataKaki * 10 : y * sk]),
          ),
          c: cs,
          c2: shade(cs, -0.2),
          h: 0.9,
          r: 0.08,
          stroke:
            alas === 'telanjang'
              ? [-0.05, 0, 0.05].map((x) => ({
                  p: [
                    [x, -0.05 * sk],
                    [x * 1.1, -0.092 * sk],
                  ],
                  w: 0.01,
                  c: shade(cs, -0.35),
                  dent: 0.7,
                }))
              : alas === 'sandal'
                ? [
                    {
                      p: [
                        [-0.1 * sk, -0.088 * sk],
                        [0.1 * sk, -0.088 * sk],
                      ],
                      w: 0.03,
                      c: q.sepatu,
                    },
                    {
                      p: S.curve(
                        [
                          [-0.1 * sk, -0.03],
                          [0, 0.03],
                          [0.1 * sk, -0.03],
                        ],
                        false,
                      ),
                      w: 0.028,
                      c: q.sepatu,
                    },
                  ]
                : [
                    {
                      p: [
                        [-0.1 * sk, -0.068 * u.mataKaki * 10],
                        [0.1 * sk, -0.068 * u.mataKaki * 10],
                      ],
                      w: 0.014,
                      c: shade(cs, 0.3),
                      dent: 0.6,
                    },
                  ],
        },
      ],
      o,
    );
    K['s' + n] = kain(b.j['kaki' + n + 'S'].children[0], 8, 4);
  }
  // rok/sarung: satu kain yang bentuknya ditarik kedua kaki, plus lutut dan dua lipatan yang muncul saat melangkah
  const rA = 0.05,
    rB = -(u.H - 0.085),
    lr = B.pinggul * 0.98,
    lk = Math.max(B.pinggul * 1.12, u.panggul + 0.17);
  if (rok) {
    const a = q.aksenSarung ?? q.aksen,
      W = (y) => lerp(lr, lk, smooth((rA - y) / (rA - rB)));
    const tepi = [rA, rA - (rA - rB) * 0.3, rA - (rA - rB) * 0.65, rB].map((y) => [W(y), y]);
    K.W = W;
    b.part(
      'sarung',
      'hips',
      [0, 0, -0.012],
      [
        {
          p: S.curve(
            [
              [0, rA + 0.02],
              ...tepi,
              [0, rB - 0.03],
              ...tepi
                .slice()
                .reverse()
                .map(([x, y]) => [-x, y]),
            ],
            true,
            6,
          ),
          c: rok,
          c2: shade(rok, -0.2),
          h: 0.9,
          r: 0.18,
          seam: 0.04,
          stroke: [
            ...[-0.62, -0.22, 0.22, 0.62].map((x) => ({
              p: S.curve(
                [
                  [x * lr * 0.85, rA - 0.08],
                  [x * lr * 1.05, (rA + rB) / 2],
                  [x * lk, rB + 0.03],
                ],
                false,
              ),
              w: 0.013,
              c: shade(rok, -0.34),
              dent: 0.7,
            })),
            { p: Array.from({ length: 23 }, (_, i) => [(-1 + i / 11) * lk * 0.94, rB + 0.09 + (i % 2 ? 0.045 : 0)]), w: 0.024, c: a },
          ],
        },
      ],
      o,
    );
    K.rok = kain(b.j.sarung.children[0], 12, 16);
    b.part(
      'lututKain',
      'hips',
      [0, 0, -0.008],
      [
        {
          p: S.ellipse(0, 0, 0.12, 0.15, 26),
          c: shade(rok, -0.05),
          c2: shade(rok, -0.13),
          h: 1.1,
          r: 0.12,
          line: false,
          lip: false,
          burn: 0,
          drop: 0,
          cut: 0,
        },
      ],
      halus,
    );
    for (const n of ['lipatA', 'lipatB']) {
      b.part(
        n,
        'hips',
        [0, 0, -0.006],
        [{ p: S.leaf(0, 0, 0, -1, 0.028), c: shade(rok, -0.42), h: 0.2, r: 0.02, line: false, lip: false, burn: 0, drop: 0, cut: 0.004 }],
        { craft: { ...halus.craft, ppu: 120 } },
      );
      K[n] = kain(b.j[n].children[0], 1, 14);
    }
  }
  b.part('badan', 'hips', DIAM);
  b.part('dada', 'badan', [0, u.perut, 0]);
  // lengan baju pendek, lebar, atau tanpa kain: kulit di bawah, kain di atasnya, semuanya satu kepingan jadi tetap melengkung bersama
  const lenganBaju = (c, uj, s) => {
    const nm = polos ? 'tanpa' : (q.lengan ?? (q.atasan === 'rompi' || q.atasan === 'mantel' ? 'panjang' : null));
    if (!nm || (nm === 'panjang' && q.atasan !== 'rompi')) return null;
    const [pj, lb] = LENGAN[nm],
      kl = s < 0 ? shade(k1, -0.1) : k1,
      ck = q.atasan === 'rompi' ? (s < 0 ? shade(q.dalaman ?? q.aksen, -0.12) : (q.dalaman ?? q.aksen)) : c,
      y = uj * pj,
      r1 = r0 * 0.98 * lb,
      tp = q.tepi ?? q.aksen;
    return [
      { p: S.capsule(0, 0, 0, uj - 0.02, r0 * (pj < 0.1 ? 0.92 : 0.8), r0 * 0.72, 14), c: kl, c2: shade(kl, -0.14), h: 0.8, r: 0.09 },
      ...(pj < 0.1
        ? []
        : [
            {
              p: S.curve(
                [
                  [-r0, 0.02],
                  [-r0 * 0.7, r0 * 0.74],
                  [0, r0],
                  [r0 * 0.7, r0 * 0.74],
                  [r0, 0.02],
                  [lerp(r0, r1, 0.45), y * 0.55],
                  [r1, y],
                  [0, y - 0.03],
                  [-r1, y],
                  [-lerp(r0, r1, 0.45), y * 0.55],
                ],
                true,
                7,
              ),
              c: ck,
              c2: shade(ck, -0.16),
              h: 0.9,
              r: 0.1,
              stroke: [
                {
                  p: S.curve(
                    [
                      [-r1 * 0.97, y + 0.035],
                      [0, y + 0.005],
                      [r1 * 0.97, y + 0.035],
                    ],
                    false,
                  ),
                  w: 0.04,
                  c: tp,
                  dent: 0.2,
                },
              ],
            },
          ]),
    ];
  };
  // lengan: ruas atas, ruas bawah yang ikut memuntir, manset, tangan dua lapis
  // satu kain utuh dari bahu ke manset yang melengkung di siku, jadi tidak ada engsel
  const arm = (n, s) => {
    const c = s < 0 ? shade(c1, -0.12) : c1,
      uj = -(La + Lb - hT) + 0.045,
      lipat = (x, y) => ({
        p: S.curve(
          [
            [x * r0 * 0.95, y + 0.012],
            [x * r0 * 0.55, y],
            [x * r0 * 0.2, y - 0.01],
          ],
          false,
        ),
        w: 0.011,
        c: shade(c, -0.3),
        dent: 0.7,
      });
    b.part(
      n,
      'dada',
      [s * u.bahu, u.bahuY - u.perut, 0.18],
      lenganBaju(c, uj, s) ?? [
        {
          p: S.capsule(0, 0, 0, uj + 0.02, r0, r0 * 0.9, 14),
          c,
          c2: shade(c, -0.16),
          h: 0.9,
          r: 0.1,
          stroke: [lipat(-1, -La + 0.035), lipat(1, -La + 0.035), lipat(-1, -La - 0.03), lipat(1, -La - 0.03)],
        },
        { p: S.rrect(-r0 * 1.04, uj - 0.05, r0 * 2.08, 0.085, 0.035), c: q.aksen, h: 0.6, r: 0.045 },
      ],
      o,
    );
    K[n] = kain(b.j[n].children[0], 6, 44);
    b.part(n + '2', n, [0, -La, 0.012]);
    b.part(n + 'T', n + '2', [0, -(Lb - hT), -0.02]);
    K['t' + n] = pasangTangan(b, n[3], s, n + 'T', { k1, k2 }, o, u.tangan * 0.98);
  };
  arm('lenB', -1);
  // baju: satu kain dari kerah ke keliman; dada, badan, dan pinggul menariknya bersama
  const ler = 0.2 * u.kepala + 0.02,
    hem = B.bawah,
    G = [
      [ler, u.leherY - 0.01],
      [u.bahu * 0.93, u.bahuY + r0 * 0.62],
      [B.dada, u.bahuY - r0 * 1.1],
      [B.pinggang, u.perut * 0.96],
      [B.pinggul, 0],
      [B.keliman, hem],
      [B.keliman * 0.5, hem - 0.028],
    ],
    tepiBaju = S.curve(
      [
        [0, u.leherY + 0.03],
        ...G,
        [0, hem - 0.038],
        ...G.slice()
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
      true,
      7,
    );
  const isi = q.atasan ? isiAtasan(q.atasan, u, q, c1) : null,
    motif = polos
      ? []
      : (typeof q.motif === 'function' ? q.motif : MOTIF[q.motif])(0.55, q.aksen, q.aksen2 ?? P.mustard).map((m) => ({
          ...m,
          w: m.w * 0.82,
          p: m.p.map(([x, y]) => [(x * B.keliman) / 0.55, lerp(hem, u.leherY, (y + 0.15) / 1.15)]),
        })),
    garis = (p, w, c, x = {}) => ({ p: S.curve(p, false), w, c, dent: 0.5, ...x });
  const potongan = isi
    ? [...isi.garis]
    : umur === 'anak'
      ? [
          garis(
            [
              [-B.keliman, hem + 0.07],
              [0, hem + 0.035],
              [B.keliman, hem + 0.07],
            ],
            0.02,
            shade(c1, 0.3),
            { dash: [0.05, 0.035] },
          ),
        ]
      : sosok === 'feminin'
        ? [
            garis(
              [
                [-B.pinggang - 0.05, u.perut * 0.93],
                [0, u.perut * 0.87],
                [B.pinggang + 0.05, u.perut * 0.93],
              ],
              0.06,
              q.sabuk ?? shade(c1, -0.42),
              { dent: -0.2 },
            ),
          ]
        : sosok === 'maskulin'
          ? [
              garis(
                [
                  [0, u.leherY],
                  [0.004, u.bahuY - 0.1],
                  [0, u.perut + 0.02],
                ],
                0.014,
                shade(c1, -0.45),
              ),
              garis(
                [
                  [-B.dada, 0.05],
                  [0, 0.02],
                  [B.dada, 0.05],
                ],
                0.055,
                q.sabuk ?? shade(c1, -0.5),
                { dent: -0.2 },
              ),
            ]
          : [];
  if (!isi && umur !== 'anak' && q.motif === 'polos')
    potongan.push(
      ...[-0.62, 0.1, 0.58].map((x, i) =>
        garis(
          [
            [x * B.keliman, hem + 0.05],
            [x * B.keliman * 0.93, hem * 0.45],
            [x * B.pinggul * 0.8, u.perut * (0.3 + 0.12 * i)],
          ],
          0.012,
          shade(c1, -0.26),
          { dent: 0.8 },
        ),
      ),
    );
  if (q.sabuk && typeof q.sabuk === 'object') {
    const { warna, lebar = 0.08, gesper } = q.sabuk,
      y = u.perut * (sosok === 'feminin' ? 0.86 : 0.34),
      w = lerp(B.pinggul, B.pinggang, y / u.perut) * 1.06;
    if (!warna) throw new Error(`${id}: sabuk butuh warna`);
    potongan.push(
      garis(
        [
          [-w, y + 0.015],
          [0, y - 0.02],
          [w, y + 0.015],
        ],
        lebar,
        warna,
        { dent: -0.2 },
      ),
    );
    if (gesper)
      potongan.push({
        p: [
          [-0.045, y - 0.02],
          [0.045, y - 0.02],
        ],
        w: lebar * 1.35,
        c: gesper,
        dent: -0.3,
      });
  }
  if (q.hias) {
    if (typeof q.hias !== 'function') throw new Error(`${id}: hias harus fungsi ({ lebar, leher, bahu, pinggang, keliman }) => [lapisan]`);
  }
  const rusak = q.lusuh ? lusuhkan(tepiBaju, q.lusuh, hem, c1, q.aksen, B.pinggul) : null,
    garisBaju = rusak?.tepi ?? tepiBaju,
    atasKain = [
      ...(isi?.lapis ?? []),
      ...(rusak?.tambal ?? []),
      ...(q.hias
        ? q.hias({ lebar: B.dada, leher: u.leherY, bahu: u.bahuY, pinggang: u.perut, keliman: hem, lebarKeliman: B.keliman })
        : []),
    ];
  const dasar = { c: c1, c2, h: 1, r: 0.26, seam: 0.045 };
  b.part('ponco', 'badan', DIAM, [{ p: garisBaju, ...dasar, stroke: [...motif, ...potongan] }, ...atasKain], o);
  K.depan = kain(b.j.ponco.children[0], 8, 18);
  if (q.belakang) {
    b.part(
      'punggung',
      'badan',
      DIAM,
      [
        {
          p: garisBaju,
          ...dasar,
          c: shade(c1, -0.05),
          stroke: [
            ...motif,
            ...(isi ? [] : sosok === 'maskulin' ? potongan.slice(1) : potongan),
            garis(
              [
                [0, u.leherY],
                [0.006, u.perut],
                [0, hem],
              ],
              0.015,
              shade(c1, -0.4),
            ),
            ...[-1, 1].map((s) =>
              garis(
                [
                  [s * u.bahu * 0.62, u.bahuY + 0.02],
                  [s * u.bahu * 0.44, u.bahuY - 0.16],
                  [s * u.bahu * 0.5, u.perut * 1.1],
                ],
                0.012,
                shade(c1, -0.26),
              ),
            ),
          ],
        },
      ],
      o,
    );
    K.punggung = kain(b.j.punggung.children[0], 8, 18);
  }
  const kY = [lerp(u.bahuY, u.perut, 0.22), lerp(u.bahuY, u.perut, 0.86)];
  kY.forEach((y, i) => {
    b.part('kancing' + (i + 1), 'badan', [0, y, 0.012], [{ p: S.ellipse(0, 0, 0.038, 0.038, 20), c: q.aksen, h: 1, r: 0.04 }], o);
  });
  // leher kain masuk ke dalam kerah dan ke balik dagu, jadi sambungannya tidak pernah terbuka
  b.part('leher', 'dada', [0, u.leherY - u.perut, -0.006]);
  const ll = 0.16 * u.kepala + 0.01;
  b.part(
    'batangLeher',
    'leher',
    [0, 0, 0],
    [{ p: S.capsule(0, -0.05, 0, u.leher + 0.1, ll, ll * 0.94), c: k2, c2: shade(k2, -0.12), h: 0.8, r: 0.1 }],
    o,
  );
  K.leher = kain(b.j.batangLeher.children[0], 2, 6);
  const kerahBaju = () => {
    const n = q.leherBaju ?? (polos ? 'tanpa' : 'syal'),
      ck = q.kerah ?? q.aksen,
      X = (L, k = 0.72) => S.curve(L.map(([x, y]) => [x * ler, y * ler * k]));
    if (n === 'syal') return null;
    const kulit = {
      p: X([
        [-0.98, 0.34],
        [0, 0.6],
        [0.98, 0.34],
        [0.7, -0.4],
        [0, n === 'v' ? -1.75 : -0.72],
        [-0.7, -0.4],
      ]),
      c: k2,
      c2: shade(k2, -0.08),
      h: 0.6,
      r: 0.05,
      lip: 0.4,
      line: polos ? 0.2 : 1,
    };
    return {
      tanpa: [kulit],
      v: [
        kulit,
        {
          ink: true,
          stroke: [
            {
              p: [
                [-0.98 * ler, 0.24 * ler],
                [0, -1.28 * ler],
                [0.98 * ler, 0.24 * ler],
              ],
              w: 0.035,
              c: ck,
            },
          ],
        },
      ],
      tinggi: [
        {
          p: X([
            [-1.0, 1.1],
            [0, 1.25],
            [1.0, 1.1],
            [1.12, -0.5],
            [0, -0.8],
            [-1.12, -0.5],
          ]),
          c: ck,
          c2: shade(ck, -0.2),
          h: 1,
          r: 0.06,
          stroke: [
            {
              p: [
                [0, 0.8 * ler],
                [0, -0.5 * ler],
              ],
              w: 0.014,
              c: shade(ck, -0.4),
            },
          ],
        },
      ],
      bulu: [
        {
          p: S.bulu(
            X([
              [-1.75, 0.2],
              [-0.9, 0.85],
              [0, 0.95],
              [0.9, 0.85],
              [1.75, 0.2],
              [1.4, -0.9],
              [0, -0.8],
              [-1.4, -0.9],
            ]),
            0.045,
            0.08,
            3,
          ),
          c: ck,
          c2: shade(ck, -0.2),
          h: 1,
          r: 0.1,
        },
      ],
      kelepak: [
        kulit,
        ...[-1, 1].map((v) => ({
          p: [
            [0, -0.55],
            [v * 1.05, 0.5],
            [v * 1.45, -0.2],
            [v * 0.85, -1.15],
          ].map(([x, y]) => [x * ler, y * ler * 0.72]),
          c: ck,
          c2: shade(ck, -0.15),
          h: 1,
          r: 0.05,
        })),
      ],
    }[n];
  };
  b.part(
    'syal',
    'dada',
    [0, u.leherY - u.perut - 0.02, 0.03],
    kerahBaju() ?? [
      {
        p: S.curve(
          [
            [-1.32, 0.3],
            [0, 0.62],
            [1.32, 0.3],
            [1.18, -0.5],
            [0, -0.85],
            [-1.18, -0.5],
          ].map(([x, y]) => [x * ler, y * ler * 0.72]),
        ),
        c: q.kerah ?? q.aksen,
        h: 1,
        r: 0.08,
        seam: 0.034,
      },
    ],
    o,
  );
  b.part('kepala', 'leher', [0, u.leher, 0.066]);
  b.j.kepala.scale.set(u.kepala * M.kepala[0], u.kepala * M.kepala[1], u.kepala);
  const { hijab, pendek, yTopi } = pasangKepala(P, b, { ...q }, o, halus, M);
  if (q.belakang) rambutBelakang(b, P, q, k2, o);
  // air mata dan keringat: manik kaca kecil dengan benang tipis
  const manik = (r) => [
    {
      p: S.curve([
        [0, r * 1.7],
        [r * 0.75, r * 0.35],
        [r * 0.8, -r * 0.55],
        [0, -r],
        [-r * 0.8, -r * 0.55],
        [-r * 0.75, r * 0.35],
      ]),
      c: '#c4ecfb',
      c2: '#7fc1e2',
      h: 1.4,
      r: 0.05,
      glow: 0.22,
      lip: 0.7,
      burn: 0.12,
    },
    { p: S.ellipse(-r * 0.25, 0, r * 0.2, r * 0.28, 10), c: '#ffffff', h: 0, line: false, lip: false, burn: 0, drop: 0, cut: 0, glow: 0.5 },
  ];
  for (const [n, s] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const g = b.part('airmata' + n, 'mata' + n, [s * 0.03, -0.17, 0.036]),
      k = (nm, l, z) => {
        const m = b.k.piece(`${id}.${nm}`, l, halus);
        m.position.z = z;
        g.add(m);
        return m;
      };
    k('air.bibir', manik(0.05), 0.004);
    k(
      'air.benang',
      [{ p: S.capsule(0, 0, 0, -0.24, 0.016, 0.022), c: '#a5dcf2', h: 0.8, r: 0.02, line: 0.25, lip: false, burn: 0, glow: 0.12 }],
      0,
    );
    k('air.manik', manik(0.044), 0.006);
    k('air.manik', manik(0.044), 0.006);
    g.visible = false;
    b.part('keringat' + n, 'fitur', [0, 0.85, 0.05], manik(0.062), halus).visible = false;
  }
  arm('lenA', 1);
  b.root.scale.setScalar(q.tinggi);

  let ra = null,
    m = 1,
    su = {},
    cat = null;
  const pecut = (x, y, a, px = 0, py = 0) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      X = x - px,
      Y = y - py;
    return [px + X * c - Y * s, py + X * s + Y * c];
  };
  // letak kaki pada kedalaman d di bawah pinggul (ruang hips); dipakai baju, rok, dan lipatan
  const kakiDi = (n, y) => {
    const k = ra.kaki[n];
    return y > k.lutut[1]
      ? lerp(k.S[0], k.lutut[0], clamp01((k.S[1] - y) / Math.max(1e-3, k.S[1] - k.lutut[1])))
      : lerp(k.lutut[0], k.tumit[0], Math.min(1.1, (k.lutut[1] - y) / Math.max(1e-3, k.lutut[1] - k.tumit[1])));
  };
  const kainBaju = (x, y) => {
    const sn = Math.sin(ra.yaw),
      sd = Math.sin(ra.yawD),
      wd = smooth((y - u.perut * 0.62) / (u.perut * 0.62)),
      wp = 1 - smooth(y / (u.perut * 0.6)),
      X = x * (1 - 0.15 * lerp(sn * sn, sd * sd, wd));
    let r = pecut(X, y, ra.dada * wd, 0, u.perut);
    if (wp > 0) {
      let e = pecut(X, y, ra.pinggul.r - ra.badan);
      if (y < 0) {
        const v = y / hem,
          W = lerp(B.pinggul, B.keliman, clamp01(v)),
          L = Math.min(kakiDi('A', y), kakiDi('B', y)) - u.paha * 1.05,
          Q = Math.max(kakiDi('A', y), kakiDi('B', y)) + u.paha * 1.05,
          k = (x / W + 1) / 2,
          d = Math.max(0, Q - W * 0.96) * k + Math.min(0, L + W * 0.96) * (1 - k);
        e = [e[0] + d * v + (su.kain ?? 0) * -y * v, e[1]];
      }
      r = [lerp(r[0], e[0], wp), lerp(r[1], e[1], wp)];
    }
    const gm = u.bungkuk * R * sd;
    return [r[0] - gm * 0.22 * Math.exp(-(((y - u.bahuY * 0.9) / 0.2) ** 2)), r[1], 0];
  };
  const kainRok = (x, y) => {
    const W = K.W(y),
      v = clamp01((rA - y) / (rA - rB)),
      cs = Math.cos(ra.yaw),
      xa = kakiDi('A', y),
      xb = kakiDi('B', y),
      mg = W - u.panggul * cs,
      tarik = smooth(v / 0.22),
      k = (x / W + 1) / 2,
      X = lerp(Math.min(xa, xb) - mg, Math.max(xa, xb) + mg, k),
      at = pecut(x * (1 - 0.12 * Math.sin(ra.yaw) ** 2), y, ra.pinggul.r);
    let ny = y - rB > 0 ? y : y;
    const angkat = (n) => {
        const d = (X - ra.kaki[n].tumit[0]) / 0.17;
        return Math.max(0, ra.kaki[n].tuju[1] - u.mataKaki) * Math.exp(-d * d);
      },
      turun = ra.pinggul.y - u.H;
    ny = y - turun * v + (angkat('A') + angkat('B')) * 0.75 * v ** 3 + 0.12 * Math.abs(xa - xb) * v ** 3 * (0.5 - Math.abs(k - 0.5));
    return [lerp(at[0], X + (su.kain ?? 0) * -y * v * 0.8, tarik), lerp(at[1], ny, tarik), 0];
  };
  const pasangLengan = (n) => {
    const j = b.j,
      l = ra.lengan[n],
      c = j['len' + n + '2'].rotation.z,
      P0 = Lb - hT,
      A = La * l.f,
      B = P0 * l.f2,
      puntir = Math.max(-1.1, Math.min(1.1, l.puntir + l.w * 0.5)) * m,
      sc = Math.sin(c),
      cc = Math.cos(c),
      ac = Math.abs(c),
      rl = Math.min(A, B, r0 * (0.75 + 0.55 * ac)) * 0.9;
    j['len' + n + '2'].position.y = -A;
    j['len' + n + 'T'].position.y = -B;
    // garis tengah: lurus, lengkung di sekitar siku, lurus. Sisi dalam lipatan dirapatkan supaya kainnya tidak saling menembus
    K['len' + n].ubah((x, y) => {
      const v = -y,
        q = v <= La ? v * l.f : A + (v - La) * l.f2,
        e = q - A;
      let X, Y, tx, ty;
      if (e <= -rl) {
        X = 0;
        Y = -q;
        tx = 0;
        ty = -1;
      } else if (e >= rl) {
        X = sc * e;
        Y = -A - cc * e;
        tx = sc;
        ty = -cc;
      } else {
        const k = (e + rl) / (2 * rl),
          p = (1 - k) * (1 - k) * rl,
          w = k * k * rl;
        X = sc * w;
        Y = -A + p - cc * w;
        tx = k * sc;
        ty = -(1 - k) - k * cc;
        const g = Math.hypot(tx, ty) || 1;
        tx /= g;
        ty /= g;
      }
      const bw = clamp01((v - La) / P0),
        dekat = Math.exp(-((e / (r0 * 1.5)) ** 2)),
        dalam = x * c > 0 ? 1 - 0.42 * dekat * clamp01(ac / 1.8) : 1 + 0.1 * dekat * clamp01(ac / 1.8),
        xx = x * dalam * (1 - 0.1 * Math.abs(puntir) * Math.sin(bw * Math.PI));
      return [X - ty * xx, Y + tx * xx, 0.012 * smooth((e + rl) / (2 * rl))];
    });
  };
  // dipanggil ulang redam.js sesudah sudut lengan diganti, supaya benda gantung tetap tegak
  b.lenganKini = () => ra?.lengan;
  b.segar = () => {
    for (const n of ['A', 'B']) {
      pasangLengan(n);
      let a = b.j.badan.rotation.z + b.j.dada.rotation.z;
      for (const x of ['', '2', 'T']) a += b.j['len' + n + x].rotation.z;
      b.j['gantung' + n].rotation.z = -a + (su.benda ?? 0) * m;
    }
  };
  b.bahu = (n) => (n === 'A' ? 1 : -1) * 0.41;
  b.pegang = { A: b.j.pegangA, B: b.j.pegangB };
  b.gantung = { A: b.j.gantungA, B: b.j.gantungB };

  /** Pose lama tetap sah. Tambahan: pinggul [geser, miring], dada [miring, putar], leher [miring, maju], berat, lengkung, langkah, tanganA/B, balik, susul, tanda, pipi. Lihat references/anatomi.md. */
  b.pose = (p = {}, t = 0) => {
    const j = b.j,
      lk = clamp01(+(p.balik ?? 0));
    if (lk > 0 && !q.belakang) throw new Error(`${id}: pose balik butuh spek belakang: true`);
    if (p.sarung) p = { ...p, pinggul: [p.pinggul?.[0] ?? 0, (p.pinggul?.[1] ?? 0) + p.sarung] };
    const blk = lk > 0.5,
      hdg = p.toleh ?? 0,
      hd = hdg * R,
      gg = p.gigil ?? 0,
      gx = gg * 0.012 * Math.sin(t * 71 + (b.fase ?? 0));
    m = blk ? -1 : 1;
    ra = cerminRangka((cat = rangka(u, p)), m);
    su = p.susul ?? {};
    b._hd = hd;
    b.rangkaKini = cat;
    b.root.position.set(...(p.at ?? DIAM));
    b.root.scale.setScalar(q.tinggi);
    j.poros.rotation.y = (blk ? lk - 1 : lk) * Math.PI;
    j.hips.position.set(ra.pinggul.x + gx, ra.pinggul.y, 0);
    j.pinggul.rotation.z = ra.pinggul.r;
    j.badan.rotation.z = ra.badan;
    j.badan.scale.y = 1 + (p.napas ?? 0);
    j.dada.rotation.z = ra.dada;
    j.leher.rotation.z = ra.leher;
    const sd = Math.sin(ra.yawD),
      dg = Math.abs(ra.yawD) / R,
      kn = sd >= 0;
    for (const [n, s] of [
      ['A', 1],
      ['B', -1],
    ]) {
      const l = ra.lengan[n],
        g = j['len' + n],
        jauh = s > 0 === (kn === m > 0) ? clamp01(p['len' + n]?.to ? (dg - 30) / 14 : (dg - 12) / 14) : 0,
        xh = Math.abs(cat.titik['pegang' + n][0] - cat.pinggul.x),
        dlm = blk ? 1 - smooth((xh - B.dada * 0.8) / 0.2) : 0,
        depan = p['depan' + n] ? 0 : 1;
      g.position.set(l.S[0], l.S[1], blk ? 0.03 : 0.18 - 0.27 * jauh * depan);
      g.rotation.z = l.a;
      j['len' + n + '2'].rotation.z = l.c;
      j['len' + n + '2'].position.z = blk ? 0.012 - 0.1 * dlm : 0.012;
      j['len' + n + 'T'].rotation.z = l.w;
      K['tlen' + n].atur(p['tangan' + n] ?? 'lepas', cat.lengan[n].arah - cat.badan, m);
    }
    b.segar();
    for (const [n, s] of [
      ['A', 1],
      ['B', -1],
    ]) {
      const k = ra.kaki[n],
        g = j['kaki' + n],
        g2 = j['kaki' + n + '2'],
        gs = j['kaki' + n + 'S'],
        sn = Math.sin(ra.yaw);
      g.position.set(k.S[0], k.S[1], (rok ? -0.075 : -0.035) + k.z);
      g.rotation.z = k.a;
      g.children[0].scale.y = k.f;
      g2.position.y = -pj * k.f;
      g2.rotation.z = k.c;
      g2.children[0].scale.y = k.f;
      gs.position.y = -pj * k.f;
      gs.rotation.z = k.r - k.a - k.c;
      const e = Math.max(-1, Math.min(1, sn * 1.5 + s * m * 0.12));
      K['s' + n].ubah((x, y) => [
        x * (0.86 + (x * e > 0 ? 1.0 : -0.12) * Math.abs(e)),
        y - (x * e > 0 ? Math.max(0, y) * Math.abs(e) * 0.45 * clamp01(Math.abs(x) / 0.08) : 0),
        0,
      ]);
    }
    if (rok) {
      K.rok.ubah(kainRok);
      const d = kakiDi('A', -u.H * 0.8) - kakiDi('B', -u.H * 0.8),
        dr = 2 * u.panggul * Math.cos(ra.yaw) * m,
        jarak = clamp01(Math.abs(d - dr) / ((0.16 * u.H) / 0.95)),
        dep = ra.kaki.A.tekuk > ra.kaki.B.tekuk ? 'A' : 'B',
        kt = ra.kaki[dep],
        tk = clamp01((kt.tekuk - 0.25) / 0.7) * clamp01(Math.abs(Math.sin(ra.yaw)) * 2.5 + Math.abs(p.berat ?? 0));
      j.lututKain.visible = tk > 0.03;
      j.lututKain.position.set(kt.lutut[0], kt.lutut[1] + 0.02, -0.008);
      j.lututKain.scale.set(0.75 + 0.25 * tk, 0.4 + 0.6 * tk, 1);
      j.lututKain.rotation.z = kt.a * 0.8;
      for (const [n, s] of [
        ['A', 1],
        ['B', -1],
      ]) {
        const g = j['lipat' + n],
          kk = Math.max(jarak, n === dep ? tk : 0);
        g.visible = kk > 0.05;
        if (g.visible) {
          const sisi = Math.sign(kakiDi(n, -u.H * 0.7) - kakiDi(n === 'A' ? 'B' : 'A', -u.H * 0.7)) || 1;
          K['lipat' + n].ubah((x, y) => {
            const Y = lerp(rA - 0.1, rB + 0.13, -y),
              Q = kainRok(0, Y);
            return [lerp(Q[0], kakiDi(n, Y) - sisi * 0.055, smooth(-y * 1.6)) + x * kk * 1.25, Q[1], 0];
          });
        }
      }
    }
    K.depan.ubah(kainBaju);
    if (K.punggung) K.punggung.ubah(kainBaju);
    if (q.belakang) {
      j.ponco.visible = !blk;
      j.punggung.visible = blk;
    }
    kY.forEach((y, i) => {
      const g = j['kancing' + (i + 1)],
        e = kainBaju(0, y);
      g.visible = q.kancing && (isi?.kancing ?? true) && !blk;
      g.position.set(e[0] + sd * B.pinggang * 0.62, e[1], 0.012);
      g.scale.x = Math.max(0.05, Math.cos(ra.yawD));
    });
    j.syal.scale.x = 1 - 0.14 * sd * sd;
    j.syal.position.x = sd * 0.03;
    j.syal.rotation.z = ra.leher * 0.5 + (su.kain ?? 0) * 0.25;
    const kp = ra.kepala,
      naik = (p.dongak ?? 0) * 0.1;
    j.kepala.rotation.z = kp.r;
    j.kepala.position.set(kp.x - gx * 1.6, kp.y + (p.angguk ?? 0) * u.kepala, 0.066 + kp.z);
    j.fitur.position.y = naik;
    K.leher.ubah((x, y) => {
      const v = clamp01(y / Math.max(0.03, kp.y));
      return [x + kp.x * v * v, y < 0 ? y : y * Math.max(0.3, kp.y / u.leher), 0];
    });
    poseWajah(b, p, hd * m, naik, hijab, yTopi, M, t);
    if (q.belakang) {
      for (const n of ['fitur', 'muka', 'poni']) j[n].visible = !blk;
      j.tengkuk.visible = blk;
      j.muka.position.x = 0;
      j.muka.scale.y = 1;
      if (j.sanggul) j.sanggul.visible = !blk;
      if (blk) {
        for (const n of ['cambangA', 'cambangB']) if (j[n]) j[n].visible = false;
        const am = Math.sin(hd * m),
          pr = q.rambut === 'kerudung' ? 0 : smooth((Math.abs(hdg) - 14) / 36),
          sg = Math.sign(am);
        j.muka.visible = pr > 0.02;
        j.muka.position.x = sg * 0.17 * pr;
        j.muka.scale.y = 0.8;
        j.rambutB.position.x = sg * 0.07 * pr;
        j.tengkuk.position.x = -sg * 0.04 * pr;
        /* menoleh dari belakang: seiris pipi muncul di sisi arah pandang */ for (const n of ['A', 'B'])
          if (j['kuping' + n]) j['kuping' + n].position.z = (n === 'A' ? 1 : -1) * sg * pr > 0.3 ? 0.004 : -0.01;
        if (su.rambut) {
          j.tengkuk.rotation.z = su.rambut * 0.6;
          j.tengkuk.position.x += 0.95 * Math.sin(su.rambut * 0.6);
        } else j.tengkuk.rotation.z = 0;
      }
    }
    return b;
  };
  /** Titik di ruang induk boneka -> satuan baku untuk {to}. Kalau p diberikan, geseran dan kemiringan badan pose itu ikut dihitung, jadi tangan tepat di titiknya. */
  b.ke = (x, y, p) => {
    const g = p?.at ?? [b.root.position.x, b.root.position.y],
      r = p ? rangka(u, p) : { pinggul: { x: 0, y: u.H }, badan: 0 };
    return keBaku(u, pecut((x - g[0]) / q.tinggi - r.pinggul.x, (y - g[1]) / q.tinggi - r.pinggul.y, -r.badan));
  };
  /** Untuk kamera: letak kepala dan tinggi di ruang induk pada pose p, siap dipakai bidik({ kepala, tinggi }). */
  b.ukur = (p = {}) => {
    const r = rangka(u, p),
      a = p.at ?? DIAM,
      k = q.tinggi,
      dunia = ([x, y]) => [a[0] + x * k, a[1] + y * k, a[2] ?? 0];
    return {
      kepala: dunia(r.titik.pusatKepala),
      tinggiKepala: u.tinggiKepala * k,
      tinggi: u.tinggiTotal * k,
      pinggul: dunia(r.titik.pinggul),
      dada: dunia(r.titik.dada),
      pegangA: dunia(r.titik.pegangA),
      pegangB: dunia(r.titik.pegangB),
      tapak: { A: r.kaki.A.tapak, B: r.kaki.B.tapak },
      telapakA: dunia(r.kaki.A.tuju),
      telapakB: dunia(r.kaki.B.tuju),
    };
  };
  b.pose();
  return b;
}
/** Rangka dicerminkan kiri-kanan untuk tampak belakang. */
function cerminRangka(r, m) {
  if (m > 0) return r;
  const v = ([x, y]) => [-x, y],
    kaki = {},
    lengan = {};
  for (const n of ['A', 'B']) {
    const k = r.kaki[n],
      l = r.lengan[n];
    kaki[n] = { ...k, S: v(k.S), lutut: v(k.lutut), tumit: v(k.tumit), tuju: v(k.tuju), a: -k.a, c: -k.c, r: -k.r };
    lengan[n] = { ...l, S: v(l.S), a: -l.a, c: -l.c, w: -l.w };
  }
  return {
    ...r,
    yaw: -r.yaw,
    yawD: -r.yawD,
    badan: -r.badan,
    dada: -r.dada,
    leher: -r.leher,
    pinggul: { x: -r.pinggul.x, y: r.pinggul.y, r: -r.pinggul.r },
    kepala: { ...r.kepala, r: -r.kepala.r, x: -r.kepala.x },
    kaki,
    lengan,
  };
}
/** Kepala dari belakang: rambut penuh menutup wajah, tengkuk terlihat untuk rambut pendek. */
function rambutBelakang(b, P, q, k2, o) {
  const h = q.warnaRambut,
    kc = q.warnaKerudung ?? P.terra,
    helai = (X, y0, y1, c) =>
      X.map((x) => ({
        p: S.curve(
          [
            [x * 0.35, y0],
            [x, (y0 + y1) / 2 + 0.1],
            [x * 1.04, y1],
          ],
          false,
        ),
        w: 0.018,
        c,
        dent: 0.6,
      })),
    tengkuk = {
      p: S.curve([
        [-0.5, 0.5],
        [0, 0.6],
        [0.5, 0.5],
        [0.42, 0.1],
        [0.22, -0.05],
        [0, -0.08],
        [-0.22, -0.05],
        [-0.42, 0.1],
      ]),
      c: k2,
      c2: shade(k2, -0.12),
      h: 0.9,
      r: 0.2,
    };
  const B = {
    bob: () => [
      {
        p: S.curve([
          [-0.72, 0.52],
          [-0.5, 1.08],
          [0, 1.25],
          [0.5, 1.08],
          [0.72, 0.52],
          [0.73, 0.02],
          [0.52, -0.11],
          [0.26, -0.06],
          [0, -0.13],
          [-0.26, -0.06],
          [-0.52, -0.11],
          [-0.73, 0.02],
        ]),
        c: h,
        c2: shade(h, -0.16),
        h: 1,
        r: 0.3,
        stroke: helai([-0.5, -0.26, 0, 0.26, 0.5], 1.12, 0.02, shade(h, 0.22)),
      },
    ],
    cepak: () => [
      tengkuk,
      {
        p: S.curve(
          [
            [-0.66, 0.6],
            [-0.5, 1.1],
            [0, 1.27],
            [0.14, 1.36],
            [0.2, 1.24],
            [0.5, 1.1],
            [0.66, 0.6],
            [0.56, 0.24],
            [0.3, 0.16],
            [0.14, 0.08],
            [0, 0.15],
            [-0.14, 0.08],
            [-0.3, 0.16],
            [-0.56, 0.24],
          ],
          true,
          6,
        ),
        c: h,
        c2: shade(h, -0.16),
        h: 1,
        r: 0.28,
        stroke: helai([-0.42, -0.15, 0.15, 0.42], 1.1, 0.34, shade(h, 0.22)),
      },
    ],
    sanggul: () => [
      tengkuk,
      {
        p: S.curve([
          [-0.67, 0.56],
          [-0.5, 1.1],
          [0, 1.26],
          [0.5, 1.1],
          [0.67, 0.56],
          [0.5, 0.22],
          [0, 0.12],
          [-0.5, 0.22],
        ]),
        c: h,
        c2: shade(h, -0.16),
        h: 1,
        r: 0.28,
        stroke: [-0.5, -0.25, 0.25, 0.5].map((x) => ({
          p: S.curve(
            [
              [x, 0.26],
              [x * 0.9, 0.7],
              [x * 0.3, 1.0],
            ],
            false,
          ),
          w: 0.018,
          c: shade(h, 0.22),
          dent: 0.6,
        })),
      },
      {
        p: S.scallop(0, 0.98, 0.3, 0.27, 7, 0.08),
        c: shade(h, 0.06),
        c2: shade(h, -0.15),
        h: 1.1,
        r: 0.16,
        stroke: [0.1, 0.18].map((r) => ({ p: S.ellipse(0, 0.98, r, r * 0.9, 24, 0.4, 5.2), w: 0.02, c: shade(h, 0.28) })),
      },
    ],
    kerudung: () => [
      {
        p: S.curve([
          [-0.76, 0.5],
          [-0.55, 1.11],
          [0, 1.31],
          [0.55, 1.11],
          [0.76, 0.5],
          [0.74, 0.0],
          [0.6, -0.36],
          [0, -0.52],
          [-0.6, -0.36],
          [-0.74, 0.0],
        ]),
        c: kc,
        c2: shade(kc, -0.2),
        h: 1,
        r: 0.3,
        seam: 0.045,
        stroke: helai([-0.42, 0, 0.42], 0.75, -0.34, shade(kc, -0.3)),
      },
    ],
    botak: () => [
      {
        ...tengkuk,
        p: S.curve([
          [-0.62, 0.6],
          [-0.44, 1.02],
          [0, 1.15],
          [0.44, 1.02],
          [0.62, 0.6],
          [0.5, 0.16],
          [0.24, -0.05],
          [0, -0.09],
          [-0.24, -0.05],
          [-0.5, 0.16],
        ]),
        stroke: [0.3, 0.38].map((y) => ({
          p: S.curve(
            [
              [-0.22, y],
              [0, y - 0.035],
              [0.22, y],
            ],
            false,
          ),
          w: 0.016,
          c: shade(k2, -0.25),
          dent: 0.7,
        })),
      },
    ],
  };
  const rr = typeof q.rambut === 'object' ? rambutRupa(q.rambut, h) : null;
  b.part('tengkuk', 'kepala', [0, 0, 0.085], rr ? [tengkuk, ...rr.belakang] : B[q.rambut](), o).visible = false;
}
