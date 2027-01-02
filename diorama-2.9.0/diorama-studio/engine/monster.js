// MONSTER: lawan bertubuh besar dari kain. Badan, lengan panjang ber-IK, cakar, mata menyala, dan mulut bergigi, dibuat bisa disetel untuk cerita lain.
// TOKOH.naga = monster({ warna: '#4f7a5f', perut: '#c9b27a', mata: '#ffd84a', tepi: 'sisik', moncong: true, sayap: '#8a3f3a', ekor: true, tanduk: true, besar: 1.1 }). Geraknya datang dari emosi, tatap, letak, dan aksi, sama seperti tokoh lain.
import * as S from './shapes.js';
import { Puppet } from './stage.js';
import { bangunMakhluk } from './makhluk.js';
import { shade, mix, rng, ik2, clamp, mulutMonster } from './util.js';
const el = S.ellipse,
  cv = S.curve,
  rr = S.rrect,
  cap = S.capsule,
  R = Math.PI / 180;
/** Watak tepi badan: bulu runcing, sisik bergelombang, batu patah-patah, atau licin. */
const TEPI = {
  bulu: (p, a, j, s) => S.bulu(p, a, j, s),
  sisik: (p, a, j, s) => S.bulu(p, a * 0.5, j * 1.5, s),
  batu: (p, a, j, s) => S.bulu(p, a * 0.55, j * 3.4, s),
  daun: (p, a, j, s) => S.bulu(p, a * 1.3, j * 1.5, s),
  licin: (p) => p,
};
const tambal = (x, y, a, b, c, rot = 0) => ({
  p: S.move(rr(-a, -b, a * 2, b * 2, 0.06), x, y, 1, rot),
  c,
  h: 0.4,
  r: 0.06,
  lip: 0.4,
  stroke: {
    p: S.move(rr(-a + 0.05, -b + 0.05, a * 2 - 0.1, b * 2 - 0.1, 0.05), x, y, 1, rot),
    close: true,
    w: 0.022,
    c: '#f3e2b8',
    dash: [0.07, 0.05],
  },
});
const silang = (pts, c = '#f3e2b8', w = 0.03, l = 0.09) =>
  pts.slice(1).flatMap(([x, y], i) => {
    const [a, b] = pts[i],
      d = Math.hypot(x - a, y - b) || 1,
      nx = (-(y - b) / d) * l,
      ny = ((x - a) / d) * l,
      mx = (x + a) / 2,
      my = (y + b) / 2;
    return [
      {
        p: [
          [mx - nx, my - ny],
          [mx + nx, my + ny],
        ],
        w,
        c,
        dent: -0.2,
      },
    ];
  });
const KENAL = [
  'ciri',
  'bentuk',
  'mataJenis',
  'telinga',
  'warna',
  'perut',
  'mata',
  'besarMata',
  'tambal',
  'tepi',
  'tanduk',
  'rambut',
  'ekor',
  'sayap',
  'moncong',
  'mahkota',
  'gading',
  'isi',
  'besar',
  'kepala',
  'seed',
];
/** Dari kata penulis ke angka badan. */
/** Delapan kerangka. Siluetnya beda, bukan warnanya: pinggul = tinggi pinggul, bahu [x, y], lengan [atas, bawah, tebal], leher = tinggi pusat kepala dari pinggul, kaki = ada tidaknya, tinggi dan muka dipakai kamera. */
export const BENTUK_MONSTER = {
  raksasa: {
    arti: 'tubuh besar berkaki dua: ogre, troll, golem',
    pinggul: 1.25,
    bahu: [1.02, 1.62],
    lengan: [1.3, 1.3, 1],
    leher: 2.12,
    kepala: [0.9, 0.7],
    tinggi: 4.1,
  },
  ular: {
    arti: 'badan melingkar, leher panjang, tanpa tangan: ular, naga air, lintah',
    pinggul: 0.5,
    bahu: [0.5, 1.8],
    lengan: [0.9, 0.9, 0.3],
    leher: 3.05,
    kepala: [0.78, 0.56],
    tinggi: 4.1,
    buntung: true,
  },
  binatang: {
    arti: 'berkaki empat: serigala, harimau, banteng, kadal besar',
    pinggul: 0.95,
    bahu: [0.72, 0.92],
    lengan: [0.85, 0.85, 0.85],
    leher: 1.5,
    kepala: [0.92, 0.74],
    tinggi: 3.0,
    rebah: true,
  },
  burung: {
    arti: 'bersayap dan berparuh: garuda, gagak, burung hantu',
    pinggul: 1.15,
    bahu: [0.8, 1.35],
    lengan: [1.35, 1.4, 1],
    leher: 2.0,
    kepala: [0.66, 0.6],
    tinggi: 3.7,
  },
  roh: {
    arti: 'melayang, badannya menipis ke bawah: hantu, kabut, arwah laut',
    pinggul: 1.3,
    bahu: [0.72, 1.35],
    lengan: [1.35, 1.35, 0.5],
    leher: 1.95,
    kepala: [0.68, 0.78],
    tinggi: 3.9,
  },
  pohon: {
    arti: 'batang, akar, dan ranting: penunggu hutan, akar hidup',
    pinggul: 0.7,
    bahu: [0.72, 2.2],
    lengan: [1.25, 1.35, 0.55],
    leher: 2.25,
    kepala: [0.72, 0.74],
    tinggi: 4.3,
  },
  sosok: {
    arti: 'tinggi kurus berjubah: penyihir raksasa, dewa, ratu',
    pinggul: 1.5,
    bahu: [0.72, 1.72],
    lengan: [1.3, 1.25, 0.6],
    leher: 2.3,
    kepala: [0.56, 0.66],
    tinggi: 4.3,
  },
  laba: {
    arti: 'badan bulat rendah, banyak kaki: laba-laba, kepiting, serangga',
    pinggul: 1.1,
    bahu: [0.7, 0.55],
    lengan: [1.15, 1.2, 0.4],
    leher: 0.95,
    kepala: [0.74, 0.58],
    tinggi: 2.6,
  },
};
/** Ciri = bagian yang digambar sendiri dari naskah: lonceng di leher, jangkar di punggung, jubah robek. Tanpa ini semua lawan akan terlihat saudara. */
export const TEMPAT_CIRI = {
  kepala: 'kepala',
  muka: 'fitur',
  badan: 'badan',
  punggung: 'badanAlas',
  tanganA: 'lenAT',
  tanganB: 'lenBT',
  lenganA: 'lenA',
  lenganB: 'lenB',
};
function pasangCiri(b, ciri = []) {
  ciri.forEach(({ nama, di, at = [0, 0, 0.1], lapis }, i) =>
    b.part('ciri' + i + nama, TEMPAT_CIRI[di], at, lapis, { craft: { ppu: 120 }, mat: { even: 0.5 } }),
  );
  return b;
}
const periksaCiri = (q) => {
  const L = q.ciri ?? [];
  if (L.length < 2)
    throw new Error(
      `monster: butuh minimal dua ciri yang digambar sendiri dari naskah: ciri: [{ nama, karena: 'hubungannya dengan cerita', di: ${Object.keys(TEMPAT_CIRI).join(' | ')}, at: [x, y, z], lapis: [{ p, c }] }]. Kerangkanya cuma tulang; yang membuat dia milik ceritamu adalah cirinya`,
    );
  for (const c of L)
    if (!c.nama || !TEMPAT_CIRI[c.di] || !c.lapis?.length || (c.karena ?? '').trim().split(/\s+/).length < 3)
      throw new Error(
        `monster: ciri "${c.nama ?? '?'}" butuh nama, di (${Object.keys(TEMPAT_CIRI).join(', ')}), lapis, dan karena (hubungannya dengan cerita, minimal tiga kata)`,
      );
};
function lengkap(q) {
  if (!q.bentuk || !BENTUK_MONSTER[q.bentuk])
    throw new Error(
      `monster: bentuk ${q.bentuk ? `"${q.bentuk}" tidak ada` : 'belum dipilih'}. Ambil dari naskah, lalu pilih yang siluetnya paling dekat: ${Object.entries(
        BENTUK_MONSTER,
      )
        .map(([n, b]) => `${n} (${b.arti})`)
        .join('; ')}. Lawan yang manusia biasa ditulis sebagai TOKOH biasa, bukan monster`,
    );
  q = { ...q };
  for (const [k, d] of Object.entries({ mahkota: '#e8b23c', rambut: '#3a4a48', sayap: '#7a3f3a' })) if (q[k] === true) q[k] = d;
  for (const k of ['warna', 'perut', 'mata', 'mahkota', 'rambut', 'sayap', 'gading'])
    if (q[k] && !/^#[0-9a-f]{6}$/i.test(q[k]))
      throw new Error(`monster: ${k} harus warna seperti '#c98f2a', bukan ${JSON.stringify(q[k])}`);
  const asing = Object.keys(q).filter((k) => !KENAL.includes(k));
  if (asing.length) throw new Error(`monster: "${asing.join(', ')}" tidak dikenal. Ada: ${KENAL.join(', ')}`);
  if (q.tepi && !TEPI[q.tepi]) throw new Error(`monster: tepi "${q.tepi}" tidak ada. Ada: ${Object.keys(TEPI).join(', ')}`);
  const c = q.warna ?? '#5d6b4c';
  return {
    c,
    perut: q.perut ?? shade(c, 0.3),
    tambal: q.tambal ?? [mix(c, '#7a4a86', 0.5), mix(c, '#c08a3a', 0.6)],
    bentuk: q.bentuk,
    G: BENTUK_MONSTER[q.bentuk],
    mataJenis:
      q.mataJenis ??
      { ular: 'celah', burung: 'bulat', roh: 'kosong', laba: 'banyak', sosok: 'bulat', pohon: 'sipit', binatang: 'celah' }[q.bentuk] ??
      'celah',
    telinga: q.telinga ?? (q.bentuk === 'binatang' ? 'tegak' : null),
    kepala: q.kepala ?? BENTUK_MONSTER[q.bentuk].kepala,
    mata: q.besarMata ?? 0.22,
    sinar: q.mata ?? '#ffe25c',
    tanduk: q.tanduk ?? false,
    rambut: q.rambut,
    ekor: q.ekor,
    sayap: q.sayap,
    moncong: q.moncong,
    mahkota: q.mahkota,
    gading: q.gading ?? '#f3e2b8',
    isi: q.isi ?? '#fbf3df',
    skala: q.besar ?? 1,
    seed: q.seed ?? 7,
    even: 0.5,
    garis: q.tepi ?? 'bulu',
  };
}
/** Pabrik untuk TOKOH. tinggi dipakai kamera dan tatapan. */
export function monster(spek = {}) {
  periksaCiri(spek);
  const s = lengkap(spek),
    f = (kit, id = 'monster') => bangun(kit, `monster.${id}`, spek);
  f.tinggi = s.G.tinggi * s.skala;
  f.monster = true;
  f.spek = spek;
  f.bentuk = s.bentuk;
  f.bahu = [s.G.bahu[0], s.G.pinggul + s.G.bahu[1]];
  f.faktor = s.bentuk === 'raksasa' ? [1, 1] : [(s.G.bahu[0] + s.G.lengan[0] + s.G.lengan[1]) / 3.62, f.bahu[1] / 2.87];
  f.skala = s.skala;
  f.kepalaY = (s.G.pinggul + s.G.leher + 0.08) * s.skala;
  f.mukaR = Math.max(...s.kepala) * 1.2 * s.skala;
  return f;
}
/** Monster kain. Kaki di y = 0, tinggi sekitar 4,4 sebelum skala. Lengan panjang memakai IK: {to: [x, y] di ruang akar, bend, wrist}. */
function bangun(kit, id, spek) {
  const s = lengkap(spek),
    tepi = TEPI[s.garis];
  if (s.bentuk !== 'raksasa') return pasangCiri(bangunMakhluk(kit, id, s, tepi), spek.ciri);
  const b = new Puppet(kit, id),
    o = { craft: { ppu: s.ppu ?? 105, edgeW: 0.026, lipW: 0.026, burnR: 0.2 }, mat: { even: s.even ?? 0.5 } },
    c = s.c,
    c2 = shade(c, -0.3),
    A1 = 1.3,
    A2 = 1.3;
  b.spek = s;
  b.monster = true;
  b.part('hips', null, [0, 1.25, 0]);
  for (const [n, x] of [
    ['kakiB', -0.62],
    ['kakiA', 0.62],
  ]) {
    b.part(
      n,
      'hips',
      [x, 0, -0.12],
      [{ p: tepi(cap(0, 0, 0, -0.62, 0.44, 0.34, 8), 0.1, 0.17, 3), c: shade(c, -0.12), c2, h: 0.9, r: 0.2 }],
      o,
    );
    b.part(
      n + '2',
      n,
      [0, -0.62, 0.01],
      [
        { p: tepi(cap(0, 0, 0, -0.45, 0.33, 0.28, 8), 0.08, 0.16, 5), c: shade(c, -0.12), c2, h: 0.9, r: 0.18 },
        {
          p: cv(
            [
              [-0.4, -0.5],
              [-0.36, -0.72],
              [0.36, -0.72],
              [0.42, -0.5],
              [0, -0.34],
            ],
            true,
            5,
          ),
          c: shade(c, -0.2),
          h: 0.9,
          r: 0.12,
        },
        ...[-0.26, 0, 0.26].map((x) => ({
          p: [
            [x - 0.08, -0.64],
            [x + 0.08, -0.64],
            [x, -0.84],
          ],
          c: s.gading,
          h: 0.8,
          r: 0.04,
        })),
      ],
      o,
    );
  }
  b.part('badanAlas', 'hips', [0, 0, -0.16]);
  if (s.ekor) {
    const e = typeof s.ekor === 'number' ? s.ekor : 1;
    b.part(
      'ekor',
      'badanAlas',
      [0.5, 0.1, -0.05],
      [
        {
          p: tepi(
            cv(
              [
                [-0.3, -0.35],
                [0.5, -0.75],
                [1.3, -0.6],
                [1.8, 0.1],
                [2.25 * e, 0.95],
                [1.5, 0.35],
                [1.0, 0.0],
                [0.4, 0.15],
                [-0.2, 0.45],
              ],
              true,
              6,
            ),
            0.09,
            0.18,
            41,
          ),
          c: shade(c, -0.14),
          c2,
          h: 1,
          r: 0.24,
          stroke: [0.4, 0.8, 1.2, 1.6].map((x) => ({
            p: [
              [x, -0.55 + 0.2 * x],
              [x + 0.12, -0.1 + 0.12 * x],
            ],
            w: 0.03,
            c: shade(c, -0.45),
            dent: 0.6,
          })),
        },
        {
          p: [
            [2.0 * e, 0.62],
            [2.25 * e + 0.02, 1.5],
            [2.5 * e, 0.72],
            [2.28 * e, 0.8],
          ],
          c: s.gading,
          h: 1,
          r: 0.06,
        },
      ],
      o,
    );
  }
  if (s.sayap)
    for (const q of [-1, 1])
      b.part(
        'sayap' + q,
        'badanAlas',
        [q * 0.55, 1.75, -0.06],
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
                [q * 1.75, 0.3],
                [q * 1.6, -0.55],
                [q * 0.95, -0.1],
                [q * 0.5, -0.8],
              ].flatMap((p, i) => ([3, 5, 7].includes(i) ? [p, p] : [p])),
              true,
              5,
            ),
            c: s.sayap === true ? shade(c, 0.08) : s.sayap,
            c2: shade(s.sayap === true ? c : s.sayap, -0.35),
            h: 0.8,
            r: 0.14,
            seam: 0.06,
            stroke: [
              [2.5, 1.85],
              [2.45, 0.1],
              [1.6, -0.55],
            ].map(([x, y]) => ({
              p: cv(
                [
                  [0, 0],
                  [q * x * 0.5, y * 0.55 + 0.4],
                  [q * x * 0.97, y * 0.97],
                ],
                false,
              ),
              w: 0.07,
              c: shade(c, -0.25),
              dent: -0.3,
            })),
          },
        ],
        o,
      );
  b.part(
    'badan',
    'hips',
    [0, 0, 0],
    [
      {
        p: tepi(
          cv(
            [
              [-0.95, 0.0],
              [-1.3, 0.8],
              [-1.22, 1.6],
              [-0.62, 2.2],
              [0.62, 2.2],
              [1.22, 1.6],
              [1.3, 0.8],
              [0.95, 0.0],
              [0.45, -0.34],
              [-0.45, -0.34],
            ],
            true,
            6,
          ),
          0.2,
          0.2,
          s.seed ?? 7,
        ),
        c,
        c2,
        h: 1,
        r: 0.6,
      },
      {
        p: tepi(
          cv(
            [
              [-0.62, 0.15],
              [-0.74, 0.8],
              [-0.4, 1.35],
              [0.4, 1.35],
              [0.74, 0.8],
              [0.62, 0.15],
              [0, -0.1],
            ],
            true,
            5,
          ),
          0.07,
          0.16,
          9,
        ),
        c: s.perut,
        c2: shade(s.perut, -0.2),
        h: 0.7,
        r: 0.3,
        stroke: [0.3, 0.6, 0.9].map((y) => ({
          p: cv(
            [
              [-0.55, y + 0.05],
              [0, y - 0.05],
              [0.55, y + 0.05],
            ],
            false,
          ),
          w: 0.03,
          c: shade(s.perut, -0.35),
          dent: 0.6,
        })),
      },
      tambal(-0.86, 1.32, 0.26, 0.2, s.tambal[0], 0.3),
      tambal(0.82, 0.55, 0.22, 0.26, s.tambal[1], -0.2),
      {
        stroke: silang(
          cv(
            [
              [0.35, 1.95],
              [0.62, 1.6],
              [0.78, 1.2],
            ],
            false,
            3,
          ),
        ),
      },
    ],
    o,
  );
  const lengan = (n, x, z, gelap) => {
    const q = gelap ? shade(c, -0.12) : c;
    b.part(
      n,
      'badan',
      [x, 1.62, z],
      [{ p: tepi(cap(0, 0.05, 0, -A1, 0.4, 0.27, 9), 0.13, 0.17, 11), c: q, c2: shade(q, -0.2), h: 1, r: 0.26 }],
      o,
    );
    b.part(
      n + '2',
      n,
      [0, -A1, 0.03],
      [
        { p: tepi(cap(0, 0, 0, -A2 + 0.2, 0.28, 0.3, 9), 0.12, 0.16, 13), c: q, c2: shade(q, -0.25), h: 1, r: 0.22 },
        tambal(0.02, -0.5, 0.16, 0.14, s.tambal[n === 'lenA' ? 0 : 1], 0.2),
      ],
      o,
    );
    b.part(
      n + 'T',
      n + '2',
      [0, -A2 + 0.1, 0.02],
      [
        ...[-0.3, -0.1, 0.1, 0.3].map((v, i) => ({
          p: cv(
            [
              [v * 0.8 - 0.09, -0.12],
              [v * 1.2 - 0.06, -0.42],
              [v * 1.75, -0.76 + Math.abs(v) * 0.35],
              [v * 1.3 + 0.08, -0.38],
              [v * 0.8 + 0.09, -0.12],
            ],
            true,
            4,
          ),
          c: s.gading,
          c2: '#c9b080',
          h: 0.9,
          r: 0.06,
        })),
        { p: tepi(el(0, -0.1, 0.4, 0.32, 24), 0.08, 0.16, 17), c: shade(q, -0.08), h: 1, r: 0.2 },
        {
          p: cv(
            [
              [-0.36, 0.0],
              [-0.62, -0.18],
              [-0.66, -0.44],
              [-0.46, -0.24],
              [-0.28, -0.14],
            ],
            true,
            4,
          ),
          c: s.gading,
          h: 0.9,
          r: 0.05,
        },
      ],
      o,
    );
  };
  lengan('lenB', -1.02, s.lenZ ?? 0.3, false);
  b.part(
    'puntung',
    'badan',
    [-1.02, 1.62, 0.28],
    [
      { p: S.scallop(-0.05, 0, 0.36, 0.34, 8, 0.2), c: s.isi, c2: '#d9cdb0', h: 1, r: 0.2 },
      ...[
        [-0.3, 0.12],
        [-0.36, -0.12],
        [-0.12, -0.3],
      ].map(([x, y]) => ({ p: S.scallop(x, y, 0.15, 0.14, 6, 0.2), c: s.isi, h: 1, r: 0.1 })),
    ],
    o,
  );
  if (s.rambut)
    for (let i = 0; i < 10; i++) {
      const x = -0.9 + i * 0.2,
        dl = i % 2;
      b.part(
        'helai' + i,
        'badan',
        [x * 0.8, 2.75 - Math.abs(x) * 0.35, dl ? 0.34 : -0.14],
        [
          {
            p: S.leaf(0, 0.1, x * 0.5, -(dl ? 1.5 : 2.6) - 0.3 * (i % 3), dl ? 0.13 : 0.2, 0.08 * ((i % 3) - 1)),
            c: mix(s.rambut, i % 3 ? '#1d3a3c' : '#5f8a70', 0.25),
            c2: shade(s.rambut, -0.35),
            h: 0.8,
            r: 0.1,
            stroke: {
              p: [
                [0, 0],
                [x * 0.45, -1.2],
              ],
              w: 0.02,
              c: shade(s.rambut, 0.25),
              dent: 0.6,
            },
          },
        ],
        o,
      );
      b.j['helai' + i].visible = !dl || Math.abs(x) > 0.55;
    }
  b.part('kepala', 'badan', [0, 2.12, 0.24]);
  if (s.tanduk)
    for (const q of [-1, 1])
      b.part(
        'tanduk' + q,
        'kepala',
        [q * 0.6, 0.42, -0.03],
        [
          {
            p: cv(
              [
                [-0.16, 0],
                [q * 0.05, 0.36],
                [q * 0.32, 0.62],
                [q * 0.2, 0.28],
                [0.16, 0],
              ],
              true,
              5,
            ),
            c: s.gading,
            c2: '#a88f62',
            h: 1,
            r: 0.1,
            stroke: [0.12, 0.24, 0.36].map((y) => ({
              p: [
                [-0.1 + q * y * 0.3, y],
                [0.14 + q * y * 0.4, y],
              ],
              w: 0.02,
              c: '#8a7048',
            })),
          },
        ],
        o,
      );
  const w = s.kepala[0],
    h = s.kepala[1];
  b.part(
    'muka',
    'kepala',
    [0, 0, 0],
    [
      {
        p: tepi(
          cv(
            [
              [-w, 0.05],
              [-w * 0.8, h * 0.8],
              [0, h],
              [w * 0.8, h * 0.8],
              [w, 0.05],
              [w * 0.82, -h * 0.75],
              [0, -h],
              [-w * 0.82, -h * 0.75],
            ],
            true,
            6,
          ),
          0.14,
          0.17,
          21,
        ),
        c: shade(c, 0.07),
        c2: shade(c, -0.18),
        h: 1,
        r: 0.36,
      },
    ],
    o,
  );
  b.part('fitur', 'kepala', [0, 0, 0.05]);
  if (s.moncong)
    b.part(
      'moncong',
      'fitur',
      [0, -h * 0.28, 0],
      [
        {
          p: cv(
            [
              [-w * 0.6, 0.12],
              [-w * 0.4, 0.34],
              [w * 0.4, 0.34],
              [w * 0.6, 0.12],
              [w * 0.62, -0.34],
              [0, -0.56],
              [-w * 0.62, -0.34],
            ],
            true,
            5,
          ),
          c: shade(c, 0.16),
          c2: shade(c, -0.08),
          h: 1,
          r: 0.26,
        },
        ...[-1, 1].map((q) => ({ p: el(q * w * 0.2, 0.2, 0.07, 0.05, 14), c: '#1c0d16', h: 0.3, lip: false })),
      ],
      o,
    );
  if (s.mahkota)
    b.part(
      'mahkota',
      'kepala',
      [0, h * 0.9, 0.02],
      [
        {
          p: [
            [-0.55, -0.12],
            [-0.62, 0.34],
            [-0.36, 0.14],
            [-0.2, 0.44],
            [0, 0.18],
            [0.2, 0.44],
            [0.36, 0.14],
            [0.62, 0.34],
            [0.55, -0.12],
          ],
          c: s.mahkota,
          c2: shade(s.mahkota, -0.3),
          h: 1,
          r: 0.08,
        },
      ],
      o,
    );
  const mr = s.mata;
  for (const [n, q] of [
    ['A', 1],
    ['B', -1],
  ]) {
    b.part(
      'mata' + n,
      'fitur',
      [q * w * 0.42, h * 0.22, 0],
      [
        { p: el(0, 0, mr * 1.24, mr * 1.24, 26), c: '#1a1420', h: 0.5, r: 0.08, lip: false },
        { p: el(0, 0, mr, mr, 30), c: s.sinar, c2: shade(s.sinar, -0.12), h: 0.6, r: 0.1, glow: 0.85, lip: false, line: 0.4, burn: 0.1 },
      ],
      o,
    );
    b.part(
      'pupil' + n,
      'mata' + n,
      [0, 0, 0.02],
      [
        {
          p: s.rambut ? el(0, 0, mr * 0.3, mr * 0.3, 18) : el(0, 0, mr * 0.24, mr * 0.62, 18),
          c: '#160d14',
          h: 0.5,
          r: 0.04,
          lip: false,
          burn: 0,
        },
      ],
      o,
    );
    b.part(
      'alis' + n,
      'fitur',
      [q * w * 0.42, h * 0.22 + mr * 0.95, 0.04],
      [
        {
          p: tepi(
            cv(
              [
                [-0.32, -0.04],
                [0, 0.09],
                [0.32, -0.04],
                [0.28, -0.14],
                [0, -0.05],
                [-0.28, -0.14],
              ],
              true,
              5,
            ),
            0.06,
            0.13,
            23,
          ),
          c: c2,
          h: 1,
          r: 0.07,
        },
      ],
      o,
    );
  }
  const gigi = (n, W, y, t, arah) =>
      Array.from({ length: n }, (_, i) => {
        const x = -W + ((i + 0.5) * 2 * W) / n,
          d = (W / n) * 0.92;
        return {
          p: [
            [x - d, y],
            [x + d, y],
            [x + 0.02, y + arah * t * (i % 2 ? 0.7 : 1)],
          ],
          c: s.gading,
          h: 0.7,
          r: 0.03,
          line: 0.7,
          lip: 0.4,
        };
      }),
    mw = w * 0.72;
  const buka = (H, n) => [
    {
      p: cv(
        [
          [-mw, 0.1],
          [0, 0.16],
          [mw, 0.1],
          [mw * 0.86, -H * 0.7],
          [0, -H],
          [-mw * 0.86, -H * 0.7],
        ],
        true,
        6,
      ),
      c: '#2a0f1c',
      h: 0.3,
      r: 0.06,
      lip: 0.6,
    },
    { p: el(0, -H * 0.72, mw * 0.5, H * 0.24, 20), c: '#8a4a62', h: 0.5, r: 0.06, line: false, lip: false },
    ...gigi(n, mw * 0.86, 0.1, H * 0.36 + 0.06, -1),
    ...gigi(n - 2, mw * 0.62, -H * 0.8, H * 0.3 + 0.05, 1),
  ];
  b.swap(
    'mulut',
    'fitur',
    [0, -h * 0.36, 0.02],
    {
      tutup: [
        {
          ink: true,
          stroke: [
            {
              p: cv(
                [
                  [-mw, 0.06],
                  [-mw * 0.4, -0.03],
                  [mw * 0.4, -0.03],
                  [mw, 0.06],
                ],
                false,
              ),
              w: 0.06,
              c: '#1c0d16',
            },
          ],
        },
        ...gigi(3, mw * 0.55, -0.02, 0.16, 1),
      ],
      seringai: buka(0.2, 7),
      buka: buka(0.42, 7),
      raung: buka(0.66, 8),
      lemas: [
        {
          ink: true,
          stroke: [
            {
              p: cv(
                [
                  [-mw * 0.7, -0.08],
                  [0, 0.06],
                  [mw * 0.7, -0.08],
                ],
                false,
              ),
              w: 0.06,
              c: '#1c0d16',
            },
          ],
        },
      ],
    },
    o,
  );
  lengan('lenA', 1.02, (s.lenZ ?? 0.3) + 0.06, false);
  b.part(
    'punuk',
    'badan',
    [0, 0, 0.1],
    [
      {
        p: tepi(
          cv(
            [
              [-0.9, 0.05],
              [-1.18, 0.8],
              [-1.05, 1.6],
              [-0.55, 2.1],
              [0.55, 2.1],
              [1.05, 1.6],
              [1.18, 0.8],
              [0.9, 0.05],
              [0, -0.3],
            ],
            true,
            6,
          ),
          0.12,
          0.2,
          31,
        ),
        c: shade(c, -0.05),
        c2: shade(c, -0.35),
        h: 1,
        r: 0.6,
      },
      ...[1.75, 1.3, 0.85, 0.4].map((y, i) => ({
        p: [
          [-0.2 + i * 0.02, y - 0.2],
          [0.2 - i * 0.02, y - 0.2],
          [0, y + 0.3 - i * 0.04],
        ],
        c: s.gading,
        c2: '#a88f62',
        h: 1,
        r: 0.07,
      })),
      tambal(-0.55, 1.25, 0.24, 0.2, s.tambal[1], 0.3),
      tambal(0.6, 0.6, 0.2, 0.22, s.tambal[0], -0.2),
    ],
    o,
  );
  b.root.scale.setScalar(s.skala);
  /** p: at, lean, bob, kepala, hadap -1..1, dongak, lenA, lenB, kakiA/B [x, y], mulut, alis [naik, miring derajat], mata [x, y], buka 0..1 (kelopak), tanpaB, punggung. */
  b.pose = (p = {}, t = 0) => {
    const j = b.j,
      hd = p.hadap ?? 0,
      f = b.fase ?? 0,
      sn = 1 + 0.018 * Math.sin(t * 2.6 + f);
    b.root.position.set(...(p.at ?? [0, 0, 0]));
    b.root.scale.setScalar(s.skala * (p.skala ?? 1));
    j.hips.position.y = 1.25 + (p.bob ?? 0);
    j.badan.rotation.z = (p.lean ?? 0) * R;
    j.badan.scale.set(1 / sn, sn, 1);
    j.kepala.rotation.z = (p.kepala ?? 0) * R;
    j.kepala.position.set(hd * 0.34, 2.12 + (p.angguk ?? 0), 0.24);
    j.fitur.position.set(hd * 0.24, (p.dongak ?? 0) * 0.14, 0.05);
    j.fitur.scale.x = 1 - 0.18 * Math.abs(hd);
    j.fitur.visible = !p.punggung;
    j.punuk.visible = !!p.punggung;
    for (const n of ['A', 'B']) {
      const e = clamp(p.buka ?? 1, 0.03, 1.3);
      j['mata' + n].scale.set(Math.min(1.12, 0.7 + 0.3 * e), e, 1);
      j['pupil' + n].position.set((p.mata?.[0] ?? hd * 0.7) * mr * 0.4, (p.mata?.[1] ?? 0) * mr * 0.4, 0.02);
    }
    const al = p.alis ?? [0, 18];
    for (const [n, q] of [
      ['A', 1],
      ['B', -1],
    ]) {
      j['alis' + n].position.y = h * 0.22 + mr * 0.95 + al[0] * 0.12 - (1 - clamp(p.buka ?? 1)) * mr * 0.7;
      j['alis' + n].rotation.z = q * al[1] * R;
    }
    if (s.sayap) for (const q of [-1, 1]) j['sayap' + q].rotation.z = q * ((p.kepak ?? 0) * 0.55 + 0.06 * Math.sin(t * 1.8 + f));
    if (s.ekor) j.ekor.rotation.z = 0.12 * Math.sin(t * 1.6 + f) + (p.ekor ?? 0);
    for (const [n, x, z] of [
      ['lenA', 1.02, 0],
      ['lenB', -1.02, 0],
    ]) {
      const v = p[n] ?? { to: [x * 1.5, 0.9 + 0.05 * Math.sin(t * 1.7 + x)], bend: Math.sign(x) },
        L = -(p.lean ?? 0) * R,
        tx = v.to[0],
        ty = v.to[1] - j.hips.position.y,
        X = tx * Math.cos(L) - ty * Math.sin(L),
        Y = tx * Math.sin(L) + ty * Math.cos(L),
        [a, q] = ik2(x, 1.62, X, Y, A1, A2 + 0.2, v.bend ?? Math.sign(x));
      j[n].rotation.z = a;
      j[n + '2'].rotation.z = q;
      j[n + 'T'].rotation.z = (v.wrist ?? 0) * R;
    }
    j.lenB.visible = !p.tanpaB;
    j.puntung.visible = !!p.tanpaB;
    for (const [n, x] of [
      ['kakiA', 0.62],
      ['kakiB', -0.62],
    ]) {
      const q = p[n] ?? [x * 1.08, 0];
      const [a, d] = ik2(x, 0, q[0], 0.66 + q[1] - j.hips.position.y, 0.62, 0.001 + 0.6, Math.sign(x));
      j[n].rotation.z = a;
      j[n + '2'].rotation.z = d;
    }
    if (s.rambut)
      for (let i = 0; i < 10; i++) {
        if (i === 1 || i === 9) j['helai' + i].position.x = Math.sign(i - 5) * 0.98 + hd * 0.34;
        j['helai' + i].rotation.z = 0.07 * Math.sin(t * (1.5 + (i % 3) * 0.3) + i * 0.9) * (p.angin ?? 1) + (p.kibar ?? 0) * R;
      }
    b.show('mulut', mulutMonster(p.mulut));
    return b;
  };
  b.lengan = [
    { p: tepi(cap(0, 0, 0, -1.3, 0.4, 0.28, 9), 0.12, 0.17, 11), c, c2: shade(c, -0.2), h: 1, r: 0.26 },
    { p: tepi(cap(0, -1.3, 0.1, -2.35, 0.28, 0.3, 9), 0.12, 0.16, 13), c, c2: shade(c, -0.25), h: 1, r: 0.22 },
    ...[-0.3, -0.1, 0.1, 0.3].map((v) => ({
      p: cv(
        [
          [0.1 + v * 0.8 - 0.09, -2.5],
          [0.1 + v * 1.2 - 0.06, -2.8],
          [0.1 + v * 1.75, -3.12 + Math.abs(v) * 0.35],
          [0.1 + v * 1.3 + 0.08, -2.76],
          [0.1 + v * 0.8 + 0.09, -2.5],
        ],
        true,
        4,
      ),
      c: s.gading,
      h: 0.9,
      r: 0.06,
    })),
    { p: S.scallop(0, 0.18, 0.42, 0.28, 9, 0.2), c: s.isi, c2: '#d9cdb0', h: 1, r: 0.18 },
  ].map((l) => ({ ...l, p: S.move(l.p, 0, 1.3) }));
  b.gantung = { A: b.j.lenAT, B: b.j.lenBT };
  b.pose();
  return pasangCiri(b, spek.ciri);
}
