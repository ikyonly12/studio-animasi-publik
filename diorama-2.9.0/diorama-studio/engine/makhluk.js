// MAKHLUK: tujuh kerangka lawan selain raksasa. Siluet, anggota badan, wajah, dan cara bergeraknya berbeda; nama sendi dan pose() sama dengan monster.js, jadi semua aksi tetap jalan.
import * as S from './shapes.js';
import { Puppet } from './stage.js';
import { shade, mix, ik2, clamp, ramp, mulutMonster } from './util.js';
const el = S.ellipse,
  cv = S.curve,
  cap = S.capsule,
  R = Math.PI / 180,
  HITAM = '#1a1420';
const daun = (x0, y0, x1, y1, w, b = 0) => S.leaf(x0, y0, x1, y1, w, b),
  garis = (p, c, w = 0.04, d = 0.5) => ({ ink: true, stroke: [{ p, w, c, dent: d }] });
/** Badan per kerangka: { alas, badan, punggung } berupa lapisan dari pusat pinggul. */
const BADAN = {
  ular: (s, t, c) => ({
    alas: [
      [1.75, 0.5, 0.05, 1],
      [1.4, 0.46, 0.78, 2],
      [1.0, 0.42, 1.42, 3],
    ]
      .map(([l, h, y, i]) => [
        {
          p: t(el(0.1 * (i % 2 ? 1 : -1), y, l, h, 40), 0.07, 0.2, i * 5),
          c: shade(c, -0.06 * i),
          c2: shade(c, -0.35),
          h: 1,
          r: 0.34,
          stroke: Array.from({ length: 7 }, (_, k) => {
            const x = -l * 0.75 + k * l * 0.25;
            return {
              p: cv(
                [
                  [x - 0.1, y + h * 0.5],
                  [x, y],
                  [x - 0.1, y - h * 0.5],
                ],
                false,
              ),
              w: 0.03,
              c: shade(c, -0.42),
              dent: 0.6,
            };
          }),
        },
      ])
      .flat()
      .concat([
        {
          p: t(
            cv(
              [
                [1.3, -0.2],
                [2.0, -0.15],
                [2.5, 0.3],
                [2.35, 0.95],
                [2.2, 0.4],
                [1.9, 0.15],
                [1.2, 0.25],
              ],
              true,
              6,
            ),
            0.05,
            0.2,
            9,
          ),
          c: shade(c, -0.12),
          c2: shade(c, -0.4),
          h: 1,
          r: 0.14,
        },
      ]),
    badan: [
      {
        p: t(
          cv(
            [
              [-0.62, 1.2],
              [-0.5, 1.9],
              [-0.34, 2.5],
              [-0.4, 3.0],
              [0.4, 3.0],
              [0.34, 2.5],
              [0.5, 1.9],
              [0.62, 1.2],
            ],
            true,
            6,
          ),
          0.07,
          0.18,
          4,
        ),
        c,
        c2: shade(c, -0.3),
        h: 1,
        r: 0.34,
      },
      {
        p: cv(
          [
            [-0.34, 1.25],
            [-0.28, 1.9],
            [-0.18, 2.5],
            [-0.2, 2.95],
            [0.2, 2.95],
            [0.18, 2.5],
            [0.28, 1.9],
            [0.34, 1.25],
          ],
          true,
          5,
        ),
        c: s.perut,
        c2: shade(s.perut, -0.25),
        h: 0.6,
        r: 0.16,
        stroke: Array.from({ length: 9 }, (_, i) => ({
          p: [
            [-0.28, 1.35 + i * 0.18],
            [0.28, 1.35 + i * 0.18],
          ],
          w: 0.03,
          c: shade(s.perut, -0.4),
          dent: 0.6,
        })),
      },
    ],
  }),
  binatang: (s, t, c) => ({
    alas: [
      {
        p: t(
          cv(
            [
              [-1.15, -0.45],
              [-1.3, 0.5],
              [-0.95, 1.25],
              [0, 1.55],
              [0.95, 1.25],
              [1.3, 0.5],
              [1.15, -0.45],
            ],
            true,
            6,
          ),
          0.14,
          0.2,
          5,
        ),
        c: shade(c, -0.14),
        c2: shade(c, -0.42),
        h: 1,
        r: 0.5,
      },
      ...[1, 2, 3].map((i) => ({
        p: S.move(daun(0, 0, 0.1, 0.6, 0.14), -0.55 + i * 0.28, 1.28 + 0.1 * (2 - Math.abs(2 - i))),
        c: shade(c, -0.35),
        h: 0.9,
        r: 0.06,
      })),
    ],
    badan: [
      {
        p: t(
          cv(
            [
              [-0.85, -0.35],
              [-0.98, 0.5],
              [-0.72, 1.3],
              [0.72, 1.3],
              [0.98, 0.5],
              [0.85, -0.35],
              [0, -0.55],
            ],
            true,
            6,
          ),
          0.13,
          0.19,
          8,
        ),
        c,
        c2: shade(c, -0.3),
        h: 1,
        r: 0.46,
      },
      {
        p: t(
          cv(
            [
              [-0.55, 1.15],
              [-0.62, 0.45],
              [-0.25, -0.1],
              [0, -0.3],
              [0.25, -0.1],
              [0.62, 0.45],
              [0.55, 1.15],
            ],
            true,
            5,
          ),
          0.13,
          0.16,
          12,
        ),
        c: s.perut,
        c2: shade(s.perut, -0.25),
        h: 0.9,
        r: 0.24,
        stroke: [-0.3, -0.1, 0.12, 0.32].map((x, i) => ({
          p: [
            [x, 0.95],
            [x * 0.7, 0.3 - 0.1 * (i % 2)],
          ],
          w: 0.03,
          c: shade(s.perut, -0.3),
          dent: 0.6,
        })),
      },
    ],
  }),
  burung: (s, t, c) => ({
    alas: [-0.5, -0.25, 0, 0.25, 0.5].map((x, i) => ({
      p: daun(x * 0.6, 0.2, x * 2.0, -1.0, 0.2),
      c: i % 2 ? shade(c, -0.2) : s.perut,
      c2: shade(c, -0.45),
      h: 0.8,
      r: 0.08,
    })),
    badan: [
      {
        p: cv(
          [
            [-0.5, -0.25],
            [-0.95, 0.5],
            [-0.82, 1.4],
            [-0.4, 1.95],
            [0.4, 1.95],
            [0.82, 1.4],
            [0.95, 0.5],
            [0.5, -0.25],
          ],
          true,
          7,
        ),
        c,
        c2: shade(c, -0.3),
        h: 1,
        r: 0.5,
      },
      ...[0, 1, 2, 3].flatMap((y) =>
        Array.from({ length: 5 - (y > 2 ? 1 : 0) }, (_, i) => {
          const n = 5 - (y > 2 ? 1 : 0),
            x = (i - (n - 1) / 2) * 0.3;
          return {
            p: S.scallop(x, 1.45 - y * 0.4, 0.19, 0.24, 1, 0),
            c: (i + y) % 2 ? s.perut : shade(s.perut, -0.12),
            c2: shade(s.perut, -0.35),
            h: 0.7,
            r: 0.07,
          };
        }),
      ),
    ],
  }),
  roh: (s, t, c) => ({
    alas: [-0.75, -0.25, 0.25, 0.75].map((x, i) => ({
      p: cv(
        [
          [x - 0.35, 0.9],
          [x - 0.4, 0],
          [x * 1.15 - 0.2, -0.7 - 0.25 * (i % 2)],
          [x * 1.3 + 0.25, -1.15 - 0.15 * (i % 2)],
          [x * 1.1 + 0.2, -0.5],
          [x + 0.38, 0.1],
          [x + 0.35, 0.9],
        ],
        true,
        6,
      ),
      c: shade(c, i % 2 ? -0.16 : -0.04),
      c2: shade(c, 0.3),
      h: 0.7,
      r: 0.14,
      glow: 0.12,
    })),
    badan: [
      {
        p: cv(
          [
            [-0.95, 0.1],
            [-1.0, 0.8],
            [-0.75, 1.5],
            [-0.35, 1.9],
            [0.35, 1.9],
            [0.75, 1.5],
            [1.0, 0.8],
            [0.95, 0.1],
            [0.6, -0.25],
            [0.3, 0.05],
            [0, -0.3],
            [-0.3, 0.05],
            [-0.6, -0.25],
          ],
          true,
          7,
        ),
        c,
        c2: shade(c, 0.2),
        h: 0.9,
        r: 0.34,
        glow: 0.12,
        stroke: [-0.5, -0.17, 0.17, 0.5].map((x) => ({
          p: cv(
            [
              [x * 0.6, 1.5],
              [x, 0.8],
              [x * 1.2, 0.1],
            ],
            false,
          ),
          w: 0.035,
          c: shade(c, -0.3),
          dent: 0.6,
        })),
      },
      {
        p: cv(
          [
            [-0.3, 1.1],
            [-0.16, 0.7],
            [0, 0.5],
            [0.16, 0.7],
            [0.3, 1.1],
            [0, 1.25],
          ],
          true,
          5,
        ),
        c: s.perut,
        h: 0.3,
        r: 0.1,
        glow: 0.7,
        line: false,
        lip: false,
      },
    ],
  }),
  pohon: (s, t, c) => ({
    alas: [
      [-1.5, -0.62],
      [-0.85, -0.68],
      [0.8, -0.68],
      [1.55, -0.6],
      [0, -0.66],
    ].map(([x, y], i) => ({
      p: cv(
        [
          [x * 0.28 - 0.26, 0.5],
          [x * 0.5 - 0.16, -0.1],
          [x - 0.05, y],
          [x + 0.18, y - 0.02],
          [x * 0.55 + 0.2, 0.05],
          [x * 0.28 + 0.28, 0.5],
        ],
        true,
        5,
      ),
      c: shade(c, -0.1 - 0.05 * (i % 2)),
      c2: shade(c, -0.45),
      h: 1,
      r: 0.12,
    })),
    badan: [
      {
        p: S.bulu(
          cv(
            [
              [-0.72, -0.1],
              [-0.58, 0.9],
              [-0.66, 1.9],
              [-0.9, 2.5],
              [-0.5, 2.75],
              [0.5, 2.75],
              [0.9, 2.5],
              [0.66, 1.9],
              [0.58, 0.9],
              [0.72, -0.1],
            ],
            true,
            6,
          ),
          0.06,
          0.34,
          6,
        ),
        c,
        c2: shade(c, -0.35),
        h: 1,
        r: 0.34,
        stroke: [-0.42, -0.22, 0, 0.2, 0.42].map((x, i) => ({
          p: cv(
            [
              [x, 0],
              [x * 0.8 + 0.06 * (i % 2 ? 1 : -1), 0.9],
              [x * 1.1, 1.9],
              [x * 1.3, 2.5],
            ],
            false,
          ),
          w: 0.045,
          c: shade(c, -0.5),
          dent: 0.8,
        })),
      },
      { p: el(0.22, 0.75, 0.2, 0.28, 24), c: shade(c, -0.55), h: 0.3, r: 0.08 },
      ...[
        [-0.5, 0.35],
        [0.45, 1.35],
        [-0.35, 1.6],
      ].map(([x, y]) => ({ p: S.scallop(x, y, 0.16, 0.1, 6, 0.25), c: s.perut, h: 0.9, r: 0.05 })),
    ],
  }),
  sosok: (s, t, c) => ({
    alas: [
      {
        p: cv(
          [
            [-0.5, 0.5],
            [-0.8, -0.5],
            [-1.15, -1.45],
            [1.15, -1.45],
            [0.8, -0.5],
            [0.5, 0.5],
          ],
          true,
          5,
        ),
        c: shade(c, -0.16),
        c2: shade(c, -0.45),
        h: 1,
        r: 0.26,
        stroke: [-0.6, -0.2, 0.2, 0.6].map((x) => ({
          p: cv(
            [
              [x * 0.5, 0.3],
              [x, -0.6],
              [x * 1.35, -1.4],
            ],
            false,
          ),
          w: 0.045,
          c: shade(c, -0.5),
          dent: 0.7,
        })),
      },
      {
        p: cv(
          [
            [-1.15, -1.28],
            [0, -1.18],
            [1.15, -1.28],
            [1.17, -1.47],
            [0, -1.38],
            [-1.17, -1.47],
          ],
          true,
          5,
        ),
        c: s.perut,
        h: 0.7,
        r: 0.06,
      },
    ],
    badan: [
      {
        p: cv(
          [
            [-0.5, -0.1],
            [-0.42, 0.7],
            [-0.74, 1.6],
            [-0.5, 1.98],
            [0.5, 1.98],
            [0.74, 1.6],
            [0.42, 0.7],
            [0.5, -0.1],
          ],
          true,
          6,
        ),
        c,
        c2: shade(c, -0.32),
        h: 1,
        r: 0.3,
      },
      {
        p: [
          [-0.3, 1.95],
          [0, 0.4],
          [0.3, 1.95],
        ],
        c: s.perut,
        c2: shade(s.perut, -0.25),
        h: 0.6,
        r: 0.06,
      },
      {
        p: cv(
          [
            [-0.95, 1.5],
            [-0.6, 2.15],
            [0, 1.98],
            [0.6, 2.15],
            [0.95, 1.5],
            [0, 1.66],
          ],
          true,
          5,
        ),
        c: shade(c, 0.16),
        c2: shade(c, -0.2),
        h: 1,
        r: 0.14,
      },
    ],
  }),
  laba: (s, t, c) => ({
    alas: [
      { p: t(el(0, 0.75, 1.45, 1.05, 44), 0.08, 0.16, 6), c: shade(c, -0.08), c2: shade(c, -0.4), h: 1, r: 0.6 },
      ...[
        [0, 1.3, 0.28],
        [-0.55, 1.05, 0.2],
        [0.55, 1.05, 0.2],
        [-0.95, 0.7, 0.14],
        [0.95, 0.7, 0.14],
      ].map(([x, y, r]) => ({ p: el(x, y, r, r * 0.8, 24), c: s.perut, c2: shade(s.perut, -0.25), h: 0.6, r: 0.08 })),
    ],
    badan: [{ p: t(el(0, 0.35, 0.92, 0.66, 36), 0.07, 0.16, 8), c, c2: shade(c, -0.3), h: 1, r: 0.36 }],
  }),
};
/** Kepala per kerangka, pusatnya 0,0. w, h = setengah lebar dan tinggi. */
const KEPALA = {
  ular: (s, t, w, h) => [
    {
      p: cv(
        [
          [-w, h * 0.35],
          [-w * 0.55, h],
          [w * 0.55, h],
          [w, h * 0.35],
          [w * 0.6, -h * 0.7],
          [0, -h * 1.15],
          [-w * 0.6, -h * 0.7],
        ],
        true,
        6,
      ),
    },
  ],
  binatang: (s, t, w, h) => [
    {
      p: t(
        cv(
          [
            [-w, 0.1],
            [-w * 0.72, h * 0.85],
            [0, h * 0.95],
            [w * 0.72, h * 0.85],
            [w, 0.1],
            [w * 0.62, -h * 0.6],
            [0.3, -h * 1.05],
            [-0.3, -h * 1.05],
            [-w * 0.62, -h * 0.6],
          ],
          true,
          6,
        ),
        0.13,
        0.17,
        21,
      ),
    },
  ],
  burung: (s, t, w, h) => [{ p: el(0, 0, w, h * 1.08, 40) }],
  roh: (s, t, w, h) => [
    {
      p: cv(
        [
          [-w, -h * 0.7],
          [-w * 1.02, h * 0.3],
          [-w * 0.5, h * 1.0],
          [0.1, h * 1.45],
          [w * 0.55, h * 0.95],
          [w * 1.02, h * 0.3],
          [w, -h * 0.7],
          [0, -h],
        ],
        true,
        7,
      ),
      glow: 0.12,
    },
  ],
  pohon: (s, t, w, h) => [
    {
      p: S.bulu(
        cv(
          [
            [-w * 0.95, -h],
            [-w * 1.1, 0],
            [-w * 0.9, h],
            [w * 0.9, h],
            [w * 1.1, 0],
            [w * 0.95, -h],
          ],
          true,
          5,
        ),
        0.07,
        0.3,
        17,
      ),
    },
  ],
  sosok: (s, t, w, h) => [
    {
      p: cv(
        [
          [-w * 0.9, h * 0.5],
          [-w * 0.5, h],
          [w * 0.5, h],
          [w * 0.9, h * 0.5],
          [w * 0.7, -h * 0.5],
          [0, -h * 1.15],
          [-w * 0.7, -h * 0.5],
        ],
        true,
        6,
      ),
    },
  ],
  laba: (s, t, w, h) => [{ p: t(el(0, 0, w, h, 34), 0.06, 0.15, 15) }],
};
const KAKI = { binatang: [0.72, 0.5, 0.3, 0.24], burung: [0.34, 0.6, 0.1, 0.08] };
export function bangunMakhluk(kit, id, s, tepi) {
  if (s.bentuk === 'roh' || s.bentuk === 'sosok') tepi = (p) => p;
  const G = s.G,
    nm = s.bentuk,
    b = new Puppet(kit, id),
    o = { craft: { ppu: 105, edgeW: 0.026, lipW: 0.026, burnR: 0.2 }, mat: { even: s.even ?? 0.5 } },
    c = s.c,
    c2 = shade(c, -0.3),
    [bx, by] = G.bahu,
    [A1, A2, tb] = G.lengan,
    B = BADAN[nm](s, tepi, c),
    [w, h] = s.kepala,
    mr = s.mata,
    K = KAKI[nm];
  b.spek = s;
  b.monster = true;
  b.part('hips', null, [0, G.pinggul, 0]);
  b.part('badanAlas', 'hips', [0, 0, -0.16], B.alas, o);
  if (nm === 'laba')
    for (const q of [-1, 1])
      for (const i of [0, 1, 2])
        b.part(
          `tungkai${q}${i}`,
          'badanAlas',
          [q * (0.8 + 0.12 * i), 0.65 - 0.1 * i, -0.05 - 0.05 * i],
          [
            {
              p: cv(
                [
                  [0, 0.09],
                  [q * (0.8 + 0.2 * i), 1.05 - 0.3 * i],
                  [q * (1.5 + 0.28 * i), 0.1],
                  [q * (1.75 + 0.3 * i), -1.65 + 0.1 * i],
                  [q * (1.38 + 0.28 * i), 0.05],
                  [q * (0.78 + 0.18 * i), 0.82 - 0.3 * i],
                  [0, -0.09],
                ],
                true,
                6,
              ),
              c: shade(c, -0.1 * i),
              c2: shade(c, -0.45),
              h: 1,
              r: 0.07,
            },
          ],
          o,
        );
  for (const [n, q] of [
    ['kakiB', -1],
    ['kakiA', 1],
  ]) {
    const x = q * (K?.[0] ?? 0.5);
    b.part(
      n,
      'hips',
      [x, 0, -0.1],
      K ? [{ p: cap(0, 0, 0, -K[1], K[2], K[3], 8), c: nm === 'burung' ? s.gading : shade(c, -0.16), c2, h: 0.9, r: K[3] * 0.6 }] : null,
      o,
    );
    b.part(
      n + '2',
      n,
      [0, -(K?.[1] ?? 0.5), 0.01],
      K
        ? nm === 'burung'
          ? [
              { p: cap(0, 0, 0, -0.42, 0.09, 0.07, 6), c: s.gading, h: 0.9, r: 0.05 },
              ...[-0.3, 0, 0.3].map((v) => ({ p: daun(0, -0.38, v, -0.66, 0.08), c: s.gading, c2: '#a88f62', h: 0.9, r: 0.04 })),
            ]
          : [
              { p: tepi(cap(0, 0, 0, -0.34, 0.26, 0.26, 8), 0.07, 0.16, 5), c: shade(c, -0.16), c2, h: 0.9, r: 0.16 },
              { p: el(0, -0.38, 0.34, 0.17, 24), c: shade(c, -0.26), h: 0.9, r: 0.1 },
            ]
        : null,
      o,
    );
  }
  if (s.ekor)
    b.part(
      'ekor',
      'badanAlas',
      [0.7, 0.3, -0.08],
      [
        {
          p: tepi(
            cv(
              [
                [-0.2, -0.16],
                [0.7, -0.1],
                [1.5, 0.5],
                [1.7, 1.4],
                [1.35, 0.75],
                [0.7, 0.3],
                [-0.2, 0.22],
              ],
              true,
              6,
            ),
            0.08,
            0.17,
            41,
          ),
          c: shade(c, -0.1),
          c2,
          h: 1,
          r: 0.18,
        },
      ],
      o,
    );
  if (s.sayap && nm !== 'burung')
    for (const q of [-1, 1])
      b.part(
        'sayap' + q,
        'badanAlas',
        [q * bx * 0.6, by, -0.06],
        [
          {
            p: cv(
              [
                [0, -0.3],
                [q * 0.5, 0.75],
                [q * 1.4, 1.75],
                [q * 2.5, 1.85],
                [q * 2.25, 1.0],
                [q * 2.45, 0.1],
                [q * 1.6, -0.55],
                [q * 0.5, -0.8],
              ],
              true,
              5,
            ),
            c: s.sayap,
            c2: shade(s.sayap, -0.35),
            h: 0.8,
            r: 0.14,
          },
        ],
        o,
      );
  b.part('badan', 'hips', [0, 0, 0], B.badan, o);
  const lengan = (n, q, z) => {
    const x = q * bx,
      sayap = nm === 'burung',
      ranting = nm === 'pohon';
    if (G.buntung) {
      b.part(n, 'badan', [x, by, z]);
      b.part(n + '2', n, [0, -A1, 0]);
      b.part(n + 'T', n + '2', [0, -A2, 0]);
      return;
    }
    b.part(
      n,
      'badan',
      [x, by, z],
      sayap
        ? [
            {
              p: cv(
                [
                  [-0.12, 0.15],
                  [0.16, 0.12],
                  [0.2, -A1],
                  [-0.14, -A1],
                ],
                true,
                4,
              ),
              c,
              c2: shade(c, -0.2),
              h: 1,
              r: 0.12,
            },
            ...Array.from({ length: 5 }, (_, i) => ({
              p: daun(q * 0.05, -0.15 - i * 0.26, q * -0.75, -0.55 - i * 0.28, 0.15),
              c: i % 2 ? shade(c, -0.15) : shade(c, 0.1),
              c2: shade(c, -0.4),
              h: 0.8,
              r: 0.06,
            })),
          ]
        : [
            {
              p: tepi(cap(0, 0.05, 0, -A1, 0.38 * tb, 0.27 * tb, 9), 0.1 * Math.sqrt(tb), 0.17, 11),
              c,
              c2: shade(c, -0.22),
              h: 1,
              r: 0.22 * tb + 0.02,
            },
            ...(nm === 'sosok'
              ? [
                  {
                    p: cv(
                      [
                        [-0.3, -A1 * 0.5],
                        [0.3, -A1 * 0.5],
                        [0.52, -A1 - 0.2],
                        [-0.52, -A1 - 0.2],
                      ],
                      true,
                      4,
                    ),
                    c: shade(c, 0.05),
                    c2: shade(c, -0.35),
                    h: 0.9,
                    r: 0.1,
                  },
                ]
              : []),
          ],
      o,
    );
    b.part(
      n + '2',
      n,
      [0, -A1, 0.03],
      sayap
        ? Array.from({ length: 7 }, (_, i) => ({
            p: daun(q * 0.05, 0.1 - i * 0.16, q * (-0.85 + i * 0.1), -0.5 - i * 0.26, 0.16),
            c: i % 2 ? shade(c, -0.2) : mix(c, s.perut, 0.35),
            c2: shade(c, -0.45),
            h: 0.8,
            r: 0.06,
          }))
        : [
            {
              p: tepi(cap(0, 0, 0, -A2 + 0.15, 0.27 * tb, 0.24 * tb, 9), 0.09 * Math.sqrt(tb), 0.16, 13),
              c: nm === 'sosok' ? s.perut : c,
              c2: shade(c, -0.28),
              h: 1,
              r: 0.18 * tb + 0.02,
            },
            ...(ranting
              ? [
                  [-0.35, 0.5],
                  [0.3, 0.75],
                ].map(([v, y]) => ({ p: daun(0, -y, v * 1.6, -y - 0.45, 0.07), c: s.perut, h: 0.8, r: 0.04 }))
              : []),
          ],
      o,
    );
    const jari = {
        binatang: [
          [-0.16, 0.24],
          [0, 0.28],
          [0.16, 0.24],
        ],
        roh: [
          [-0.2, 0.7],
          [-0.07, 0.85],
          [0.07, 0.85],
          [0.2, 0.7],
        ],
        pohon: [
          [-0.42, 0.55],
          [-0.14, 0.8],
          [0.16, 0.75],
          [0.4, 0.5],
        ],
        sosok: [
          [-0.15, 0.42],
          [-0.05, 0.52],
          [0.06, 0.52],
          [0.16, 0.42],
        ],
        laba: [[-0.03, 0.42]],
        burung: [[0, 0.5]],
      }[nm],
      keras = nm === 'binatang' || nm === 'laba';
    b.part(
      n + 'T',
      n + '2',
      [0, -A2 + 0.12, 0.02],
      [
        ...jari.map(([v, l]) => ({
          p: daun(v * 0.4, 0, v, -l, nm === 'binatang' ? 0.07 : 0.06 + 0.02 * tb),
          c: sayap ? shade(c, -0.25) : keras ? s.gading : nm === 'sosok' ? shade(s.perut, 0.1) : c,
          c2: shade(c, -0.35),
          h: 0.9,
          r: 0.04,
        })),
        ...(sayap || nm === 'laba'
          ? []
          : [
              {
                p: tepi(el(0, 0, 0.34 * tb + 0.04, 0.26 * tb + 0.05, 24), 0.06 * tb, 0.16, 17),
                c: nm === 'sosok' ? shade(s.perut, 0.1) : shade(c, -0.06),
                h: 1,
                r: 0.14 * tb + 0.02,
              },
            ]),
      ],
      o,
    );
  };
  lengan('lenB', -1, 0.28);
  b.part(
    'puntung',
    'badan',
    [-bx, by, 0.26],
    [{ p: S.scallop(0, 0, 0.3 * tb + 0.08, 0.28 * tb + 0.08, 8, 0.2), c: s.isi, c2: '#d9cdb0', h: 1, r: 0.14 }],
    o,
  );
  if (s.rambut)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.24;
      b.part(
        'helai' + i,
        'badan',
        [x * 0.7, G.leher + h * 0.7, i % 2 ? 0.16 : -0.1],
        [
          {
            p: daun(0, 0.1, x * 0.9, -1.5 - 0.35 * (i % 3), 0.15, 0.06 * ((i % 3) - 1)),
            c: mix(s.rambut, '#ffffff', 0.08 * (i % 3)),
            c2: shade(s.rambut, -0.35),
            h: 0.8,
            r: 0.08,
          },
        ],
        o,
      );
      b.j['helai' + i].visible = i % 2 === 0 || Math.abs(x) > 0.7;
    }
  b.part('kepala', 'badan', [0, G.leher, 0.24]);
  if (nm === 'pohon')
    b.part(
      'tajuk',
      'kepala',
      [0, h * 0.9, -0.05],
      [
        [-0.95, 0.3, 0.55],
        [-0.35, 0.75, 0.65],
        [0.4, 0.8, 0.62],
        [0.98, 0.28, 0.52],
        [0, 0.25, 0.6],
      ].map(([x, y, r], i) => ({
        p: S.scallop(x, y, r, r * 0.8, 9, 0.18),
        c: i % 2 ? s.perut : shade(s.perut, -0.18),
        c2: shade(s.perut, -0.45),
        h: 1,
        r: 0.18,
      })),
      o,
    );
  if (s.telinga)
    for (const q of [-1, 1])
      b.part(
        'telinga' + q,
        'kepala',
        [q * w * 0.62, h * 0.66, -0.04],
        [
          {
            p:
              s.telinga === 'bundar'
                ? el(q * 0.1, 0.16, 0.26, 0.26, 24)
                : s.telinga === 'kulai'
                  ? daun(0, 0, q * 0.62, -0.5, 0.2)
                  : tepi(
                      [
                        [-0.24, -0.1],
                        [q * 0.14, 0.72],
                        [0.26, -0.1],
                      ],
                      0.05,
                      0.15,
                      7,
                    ),
            c: shade(c, -0.08),
            c2,
            h: 1,
            r: 0.1,
          },
        ],
        o,
      );
  if (s.tanduk)
    for (const q of [-1, 1])
      b.part(
        'tanduk' + q,
        'kepala',
        [q * w * 0.5, h * 0.7, 0.01],
        [
          {
            p: cv(
              [
                [-0.13, 0],
                [q * 0.3, 0.3],
                [q * 0.62, 0.3],
                [q * 0.85, 0.72],
                [q * 0.72, 0.12],
                [q * 0.35, 0.02],
                [0.13, -0.08],
              ],
              true,
              5,
            ),
            c: s.gading,
            c2: '#a88f62',
            h: 1,
            r: 0.08,
          },
        ],
        o,
      );
  if (nm === 'burung')
    b.part(
      'jambul',
      'kepala',
      [0, h * 0.9, -0.03],
      [-0.4, -0.14, 0.14, 0.4].map((v, i) => ({
        p: daun(v * 0.3, -0.1, v * 1.2, 0.62 - Math.abs(v) * 0.5, 0.11),
        c: i % 2 ? s.perut : shade(c, 0.12),
        c2,
        h: 0.9,
        r: 0.05,
      })),
      o,
    );
  b.part(
    'muka',
    'kepala',
    [0, 0, 0],
    KEPALA[nm](s, tepi, w, h).map((l) => ({
      c: shade(nm === 'sosok' ? s.perut : c, 0.07),
      c2: shade(nm === 'sosok' ? s.perut : c, -0.18),
      h: 1,
      r: 0.3,
      ...l,
    })),
    o,
  );
  b.part('fitur', 'kepala', [0, 0, 0.05]);
  if (s.mahkota)
    b.part(
      'mahkota',
      'kepala',
      [0, h * 0.9, 0.06],
      [
        {
          p: [
            [-0.42, -0.1],
            [-0.5, 0.3],
            [-0.24, 0.12],
            [0, 0.5],
            [0.24, 0.12],
            [0.5, 0.3],
            [0.42, -0.1],
          ],
          c: s.mahkota,
          c2: shade(s.mahkota, -0.3),
          h: 1,
          r: 0.07,
        },
      ],
      o,
    );
  // Wajah: jenis mata dan mulutnya ikut kerangka, jadi lawan dari dua film tidak pernah punya muka yang sama.
  const mj = s.mataJenis,
    ex = w * (nm === 'burung' ? 0.46 : 0.42),
    ey = h * (nm === 'laba' ? 0.18 : 0.22),
    sat = mj === 'satu';
  for (const [n, q] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const putih = mj === 'bulat' ? '#fbf3df' : mj === 'kosong' ? HITAM : s.sinar,
      rx = mr * (mj === 'sipit' ? 1.15 : mj === 'kosong' ? 0.95 : 1),
      ry = mr * (mj === 'sipit' ? 0.5 : mj === 'kosong' ? 1.35 : 1);
    b.part(
      'mata' + n,
      'fitur',
      [sat ? 0 : q * ex, ey, 0],
      sat && q < 0
        ? null
        : [
            {
              p: el(0, 0, rx * (mj === 'sipit' ? 1.08 : 1.22), ry * (mj === 'sipit' ? 1.12 : 1.22), 26),
              c: mj === 'bulat' ? shade(s.sinar, -0.1) : mj === 'kosong' ? shade(c, -0.45) : HITAM,
              h: 0.5,
              r: 0.07,
              lip: false,
            },
            {
              p: el(0, 0, rx, ry, 30),
              c: putih,
              c2: shade(putih, -0.1),
              h: 0.6,
              r: 0.08,
              glow: mj === 'bulat' ? 0.3 : mj === 'kosong' ? 0 : 0.85,
              lip: false,
              line: 0.4,
              burn: 0.1,
            },
          ],
      o,
    );
    b.part(
      'pupil' + n,
      'mata' + n,
      [0, 0, 0.02],
      sat && q < 0
        ? null
        : [
            {
              p:
                mj === 'kosong'
                  ? el(0, 0, mr * 0.3, mr * 0.3, 18)
                  : mj === 'celah'
                    ? el(0, 0, mr * 0.2, mr * 0.7, 18)
                    : mj === 'sipit'
                      ? el(0, 0, mr * 0.28, mr * 0.36, 18)
                      : el(0, 0, mr * 0.5, mr * 0.5, 22),
              c: mj === 'kosong' ? s.sinar : '#160d14',
              h: 0.5,
              r: 0.04,
              lip: false,
              burn: 0,
              glow: mj === 'kosong' ? 1 : 0,
            },
          ],
      o,
    );
    b.part(
      'alis' + n,
      'fitur',
      [sat ? 0 : q * ex, ey + mr, 0.04],
      mj === 'kosong' || (sat && q < 0)
        ? null
        : [
            {
              p: tepi(
                cv(
                  [
                    [-0.28, -0.04],
                    [0, 0.07],
                    [0.28, -0.04],
                    [0, -0.06],
                  ],
                  true,
                  5,
                ),
                0.04,
                0.13,
                23,
              ),
              c: c2,
              h: 1,
              r: 0.05,
            },
          ],
      o,
    );
  }
  if (mj === 'banyak')
    b.part(
      'mataKecil',
      'fitur',
      [0, ey, 0.01],
      [
        [-0.72, 0.28],
        [-0.28, 0.5],
        [0.28, 0.5],
        [0.72, 0.28],
      ].map(([x, y]) => ({ p: el(x * w, y * h + 0.05, mr * 0.42, mr * 0.42, 18), c: s.sinar, h: 0.6, r: 0.05, glow: 0.85, lip: false })),
      o,
    );
  const mw = w * 0.5,
    my = -h * (nm === 'burung' ? 0.12 : 0.45),
    G0 = s.gading,
    taring = (n, W, y, t, a) =>
      Array.from({ length: n }, (_, i) => {
        const x = -W + ((i + 0.5) * 2 * W) / n;
        return {
          p: [
            [x - (W / n) * 0.7, y],
            [x + (W / n) * 0.7, y],
            [x, y + a * t],
          ],
          c: G0,
          h: 0.7,
          r: 0.03,
          line: 0.7,
          lip: 0.4,
        };
      });
  const lubang = (H, L = mw) => ({
      p: cv(
        [
          [-L, 0.08],
          [0, 0.13],
          [L, 0.08],
          [L * 0.8, -H * 0.75],
          [0, -H],
          [-L * 0.8, -H * 0.75],
        ],
        true,
        6,
      ),
      c: '#2a0f1c',
      h: 0.3,
      r: 0.06,
      lip: 0.5,
    }),
    busur = (d, L = mw) =>
      garis(
        cv(
          [
            [-L, d],
            [0, -d],
            [L, d],
          ],
          false,
        ),
        '#1c0d16',
        0.06,
        0,
      );
  const M = {
    ular: (H) => [
      lubang(H * 1.2, mw * 0.9),
      ...taring(2, mw * 0.62, 0.08, 0.16 + H * 0.5, -1),
      {
        ink: true,
        stroke: [
          {
            p: cv(
              [
                [0, -H * 0.6],
                [0.04, -H - 0.25],
                [-0.05, -H - 0.42],
              ],
              false,
            ),
            w: 0.05,
            c: '#c8455a',
          },
          {
            p: cv(
              [
                [0.04, -H - 0.25],
                [0.16, -H - 0.42],
              ],
              false,
            ),
            w: 0.05,
            c: '#c8455a',
          },
        ],
      },
    ],
    binatang: (H) => [
      {
        p: cv(
          [
            [-0.4, 0.3],
            [0, 0.42],
            [0.4, 0.3],
            [0.46, -0.1],
            [0, -0.22],
            [-0.46, -0.1],
          ],
          true,
          5,
        ),
        c: s.perut,
        c2: shade(s.perut, -0.2),
        h: 1,
        r: 0.2,
      },
      { ...lubang(H + 0.12, 0.4), p: S.move(lubang(H + 0.12, 0.4).p, 0, -0.1) },
      ...taring(4, 0.32, -0.02, 0.16, -1),
      {
        p: cv(
          [
            [-0.18, 0.4],
            [0.18, 0.4],
            [0, 0.18],
          ],
          true,
          4,
        ),
        c: HITAM,
        h: 0.8,
        r: 0.07,
      },
    ],
    burung: (H) => [
      {
        p: cv(
          [
            [-0.16, -0.08],
            [0.16, -0.08],
            [0, -0.34 - H],
          ],
          true,
          4,
        ),
        c: shade(G0, -0.2),
        h: 0.8,
        r: 0.06,
      },
      {
        p: cv(
          [
            [-0.26, 0.16],
            [0, 0.3],
            [0.26, 0.16],
            [0.12, -0.16],
            [0, -0.42],
            [-0.12, -0.16],
          ],
          true,
          5,
        ),
        c: G0,
        c2: '#b8893a',
        h: 1,
        r: 0.1,
      },
    ],
    roh: (H) => [{ p: el(0, -H * 0.5, 0.13 + H * 0.22, 0.1 + H * 0.8, 26), c: HITAM, h: 0.3, r: 0.05, lip: 0.4 }],
    pohon: (H) => [
      {
        p: [
          [-mw, 0.06],
          [-mw * 0.5, -0.04],
          [-mw * 0.2, 0.1],
          [mw * 0.2, -0.02],
          [mw * 0.6, 0.1],
          [mw, 0],
          [mw * 0.7, -H],
          [mw * 0.2, -H * 0.7],
          [-mw * 0.3, -H * 1.1],
          [-mw * 0.8, -H * 0.6],
        ],
        c: '#1f120c',
        h: 0.3,
        r: 0.05,
      },
    ],
    sosok: (H) => [
      {
        p: cv(
          [
            [-0.2, 0.05],
            [0, 0.08],
            [0.2, 0.05],
            [0.12, -H * 0.8],
            [-0.12, -H * 0.8],
          ],
          true,
          4,
        ),
        c: '#2a0f1c',
        h: 0.3,
        r: 0.05,
      },
    ],
    laba: (H) => [
      ...[-1, 1].map((q) => ({
        p: cv(
          [
            [q * 0.12, 0.1],
            [q * (0.34 + H * 0.4), -0.1],
            [q * (0.16 + H * 0.3), -0.5],
            [q * (0.14 + H * 0.1), -0.14],
          ],
          true,
          5,
        ),
        c: G0,
        c2: '#8a6a3a',
        h: 1,
        r: 0.05,
      })),
    ],
  }[nm];
  const paruh = nm === 'burung' || nm === 'laba';
  b.swap(
    'mulut',
    'fitur',
    [0, my, 0.02],
    {
      tutup: paruh ? M(0) : nm === 'binatang' ? [M(0)[0], M(0).at(-1), S0()] : [busur(0.03)],
      seringai: M(0.18),
      buka: M(0.34),
      raung: M(0.56),
      lemas: paruh ? M(0.1) : nm === 'binatang' ? [M(0)[0], M(0).at(-1), busur(-0.07, 0.28)] : [busur(-0.07)],
    },
    o,
  );
  function S0() {
    return garis(
      cv(
        [
          [-0.3, -0.06],
          [0, 0.0],
          [0.3, -0.06],
        ],
        false,
      ),
      '#1c0d16',
      0.05,
      0,
    );
  }
  lengan('lenA', 1, 0.34);
  b.part(
    'punuk',
    'badan',
    [0, 0, 0.3],
    B.badan.slice(0, 1).map((l) => ({ ...l, c: shade(c, -0.08) })),
    o,
  );
  b.root.scale.setScalar(s.skala);
  // Titik tangan di aksi.js ditulis untuk raksasa (bahu 1,02 dan 2,87); di sini dikecilkan ke kerangka ini.
  const fx = (bx + A1 + A2) / 3.62,
    fy = (G.pinggul + by) / 2.87,
    kakiDepan = nm === 'binatang' || nm === 'laba',
    [L1, L2] = [A1, A2 + 0.15];
  b.pose = (p = {}, t = 0) => {
    const j = b.j,
      hd = p.hadap ?? 0,
      sn = 1 + 0.018 * Math.sin(t * 2.6),
      q0 = p.lenA?.to ?? [1.5, 1.15],
      q1 = p.lenB?.to ?? [-1.5, 1.15],
      melayang = nm === 'roh' ? 0.22 + 0.12 * Math.sin(t * 1.9) : 0;
    b.root.position.set(...(p.at ?? [0, 0, 0]));
    b.root.scale.setScalar(s.skala * (p.skala ?? 1));
    j.hips.position.y = G.pinggul + (p.bob ?? 0) * (nm === 'ular' ? 0.4 : 1) + melayang;
    j.badan.scale.set(1 / sn, sn, 1);
    let jx = 0,
      jy = 0;
    if (G.buntung) {
      const a = q0[0] - 1.5,
        e = q1[0] + 1.5,
        d = Math.abs(a) > Math.abs(e) ? a : e;
      jx = clamp(d * 0.55, -1.3, 1.3);
      jy = clamp((Math.max(q0[1], q1[1]) - 1.2) * 0.22, -0.5, 0.45);
    }
    const lean = (p.lean ?? 0) * (nm === 'ular' ? 1.5 : 1) + (nm === 'ular' ? 5 * Math.sin(t * 1.5) - jx * 16 : 0);
    j.badan.rotation.z = lean * R;
    if (nm === 'roh') j.badanAlas.rotation.z = -0.5 * lean * R + 0.05 * Math.sin(t * 2.2);
    if (nm === 'sosok') j.badanAlas.rotation.z = 0.25 * lean * R;
    j.kepala.rotation.z = (p.kepala ?? 0) * R - (nm === 'ular' ? lean * R * 0.7 : 0);
    j.kepala.position.set(hd * 0.24 + jx * 0.2, G.leher + jy + (p.angguk ?? 0), 0.24);
    j.fitur.position.set(hd * w * 0.24, (p.dongak ?? 0) * 0.14, 0.05);
    j.fitur.scale.x = 1 - 0.18 * Math.abs(hd);
    j.fitur.visible = !p.punggung;
    j.punuk.visible = !!p.punggung;
    for (const n of ['A', 'B']) {
      const e = clamp(p.buka ?? 1, 0.03, 1.3);
      j['mata' + n].scale.set(Math.min(1.12, 0.7 + 0.3 * e), e, 1);
      j['pupil' + n].position.set((p.mata?.[0] ?? hd * 0.7) * mr * 0.38, (p.mata?.[1] ?? 0) * mr * (mj === 'sipit' ? 0.12 : 0.38), 0.02);
    }
    const al = p.alis ?? [0, 18];
    for (const [n, q] of [
      ['A', 1],
      ['B', -1],
    ]) {
      j['alis' + n].position.y = ey + mr * (mj === 'sipit' ? 0.7 : 1) + al[0] * 0.1 - (1 - clamp(p.buka ?? 1)) * mr * 0.6;
      j['alis' + n].rotation.z = sat ? 0 : q * al[1] * R;
    }
    for (const q of [-1, 1]) if (j['sayap' + q]) j['sayap' + q].rotation.z = q * ((p.kepak ?? 0) * 0.55 + 0.06 * Math.sin(t * 1.8));
    if (j.ekor) j.ekor.rotation.z = 0.14 * Math.sin(t * 2.1);
    if (nm === 'laba')
      for (const q of [-1, 1])
        for (const i of [0, 1, 2])
          j[`tungkai${q}${i}`].rotation.z =
            0.05 * Math.sin(t * 7 + i * 2 + q) * (0.4 + Math.min(2, Math.abs((p.kakiA?.[1] ?? 0) + (p.kakiB?.[1] ?? 0)) * 6)) -
            (p.bob ?? 0) * q * 0.3;
    if (!G.buntung)
      for (const [n, q] of [
        ['lenA', 1],
        ['lenB', -1],
      ]) {
        const v = p[n] ?? { to: [q * 1.5, 1.15] };
        let tx = v.to[0] * fx,
          ty = v.to[1] * fy;
        if (kakiDepan) {
          const gerak = ramp(Math.hypot(v.to[0] - q * 1.5, v.to[1] - 1.15), 0.35, 1.0),
            x0 = q * bx * (nm === 'laba' ? 2.6 : 1.05),
            y0 = 0.14;
          tx = x0 + (tx - x0) * gerak;
          ty = y0 + (ty - y0) * gerak;
        }
        const L = -lean * R,
          yy = ty - j.hips.position.y,
          X = tx * Math.cos(L) - yy * Math.sin(L),
          Y = tx * Math.sin(L) + yy * Math.cos(L),
          [a, d] = ik2(q * bx, by, X, Y, L1, L2, (v.bend ?? q) * (nm === 'laba' ? -1 : 1));
        j[n].rotation.z = a;
        j[n + '2'].rotation.z = d;
        j[n + 'T'].rotation.z = kakiDepan ? 0 : (v.wrist ?? 0) * R * 0.5;
      }
    j.lenB.visible = !p.tanpaB;
    j.puntung.visible = !!p.tanpaB;
    if (K)
      for (const [n, q] of [
        ['kakiA', 1],
        ['kakiB', -1],
      ]) {
        const v = p[n] ?? [q * 0.66, 0],
          x = q * K[0];
        const [a, d] = ik2(
          x,
          0,
          x + (v[0] - q * 0.66) * 0.7,
          (nm === 'burung' ? 0.55 : 0.5) + v[1] * 0.7 - j.hips.position.y,
          K[1],
          nm === 'burung' ? 0.5 : 0.42,
          nm === 'burung' ? -q : q,
        );
        j[n].rotation.z = a;
        j[n + '2'].rotation.z = d;
      }
    if (s.rambut) for (let i = 0; i < 8; i++) j['helai' + i].rotation.z = 0.08 * Math.sin(t * (1.5 + (i % 3) * 0.3) + i * 0.9);
    b.show('mulut', mulutMonster(p.mulut));
    return b;
  };
  b.lengan = [{ p: tepi(cap(0, 1.1, 0, -1.0, 0.36 * tb, 0.26 * tb, 9), 0.1 * tb, 0.17, 11), c, c2: shade(c, -0.25), h: 1, r: 0.2 * tb }];
  b.gantung = { A: b.j.lenAT, B: b.j.lenBT };
  b.pose();
  return b;
}
