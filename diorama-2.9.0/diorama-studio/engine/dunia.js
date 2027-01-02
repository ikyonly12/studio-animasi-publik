// Dunia yang hidup: angin bersama, salju, bingkai depan yang kabur, dan warga kartu yang punya kegiatan lalu bereaksi. Semua fungsi waktu murni dan memakai ulang tekstur.
// Cara pakai dan kapan tidak dipakai: references/cahaya.md, "Dunia hidup".
import * as THREE from 'three';
import * as S from './shapes.js';
import { group } from './stage.js';
import { noise1, hash, clamp, lerp, ramp, spring, shade } from './util.js';
const harusAda = (o, k, apa) => {
  if (!Object.hasOwn(o, k)) throw new Error(`${apa} "${k}" tidak ada. Ada: ${Object.keys(o).join(', ')}`);
  return o[k];
};

/** Satu angin untuk semua benda. Embusan merambat searah angin, jadi pohon kiri melengkung sebelum pohon kanan. Hasil sekitar -0,3 sampai 1,3 kali kuat; tandanya arah. */
export function angin(t, { x = 0, z = 0, kuat = 1, arah = 1, seed = 1 } = {}) {
  const u = t - (x * arah + z * 0.3) * 0.16;
  return (
    arah *
    kuat *
    (0.42 +
      0.34 * noise1(u * 0.55, seed) +
      0.36 * Math.max(0, noise1(u * 0.31, seed + 7)) +
      0.16 * Math.sin(u * 2.3 + seed) +
      0.07 * Math.sin(u * 5.1 + x))
  );
}
/** Lengkungkan benda yang berporos di kakinya (pohon) atau di gantungannya (kain: lentur negatif). Dipanggil tiap frame; menimpa rotation.z. */
export function tiup(t, benda, { lentur = 0.045, miring = 0, ...a } = {}) {
  for (const o of [benda].flat()) {
    const p = o.position;
    o.rotation.z = miring - lentur * angin(t, { ...a, x: p.x, z: p.z });
  }
}
const JATUH = {
  hujan: [
    '#cfe0ee',
    [
      [-0.018, -0.42],
      [0.012, -0.42],
      [0.03, 0.42],
      [0, 0.42],
    ],
    0.25,
  ],
  salju: ['#f4f8fb', S.scallop(0, 0, 0.05, 0.05, 6, 0.2), 0.2],
  abu: ['#ffb060', S.star(0, 0, 0.04, 0.02, 4), 0.9],
  daun: ['#c8873a', S.leaf(-0.1, 0, 0.1, 0, 0.05), 0],
};
/** Salju, abu, atau daun yang ikut angin yang sama. kotak = [x0, x1, y0, y1, z0, z1]; jaga z terdekat 3 satuan dari kamera. Kembalian: (t, banyak 0..1) => void. */
export function jatuhan(kit, scene, { n = 40, jenis = 'salju', kotak = [-4, 4, 0, 7.5, -7, -0.4], laju = 1, seed = 1, ...a } = {}) {
  const [c, p, glow] = harusAda(JATUH, jenis, 'Jatuhan'),
    [x0, x1, y0, y1, z0, z1] = kotak,
    naik = jenis === 'abu' ? -1 : 1;
  const L = Array.from({ length: n }, (_, i) => {
    const m = kit.piece('dunia.' + jenis, [{ p, c, h: 0.5, line: false, lip: false, burn: 0, glow }], {
      craft: { ppu: 90, sil: 0 },
      noShadow: true,
    });
    m.scale.setScalar(0.7 + 0.7 * hash(i, 8, seed));
    scene.add(m);
    return m;
  });
  return (t, k = 1) =>
    L.forEach((m, i) => {
      const u = (((t * naik * laju * (0.13 + 0.08 * hash(i, 3, seed)) * (jenis === 'hujan' ? 9 : 1) + hash(i, 4, seed)) % 1) + 1) % 1,
        z = lerp(z0, z1, hash(i, 2, seed)),
        x = lerp(x0, x1, hash(i, 1, seed)),
        g = angin(t, { ...a, x, z });
      m.visible = k > hash(i, 9, seed);
      m.position.set(x + 0.3 * Math.sin(t * 0.8 + i) + g * (0.35 + u * 1.2), lerp(y1, y0, u) + 0.05 * Math.sin(t * 1.7 + i * 3), z);
      m.rotation.z = jenis === 'hujan' ? -0.06 : (jenis === 'daun' ? 2.2 : 0.5) * Math.sin(t * 1.3 + i * 1.7);
    });
}

// Bingkai depan. Digambar dalam ruang layar: tinggi gambar = -1..1, x = 0 di tepi dan positif ke dalam. Selalu di tepi, jadi portrait dan landscape memakai kepingan yang sama.
const tusuk = (x, y, a, n, p) =>
  Array.from({ length: n }, (_, i) => {
    const u = i / n,
      s = i % 2 ? 1 : -1,
      X = x + Math.cos(a) * u * p,
      Y = y + Math.sin(a) * u * p,
      b = a + s * 0.75,
      l = 0.13 * (1.1 - u * 0.6);
    return {
      p: S.leaf(X, Y, X + Math.cos(b) * l, Y + Math.sin(b) * l, 0.022),
      c: i % 3 ? '#3b6a62' : '#2d5450',
      h: 0.8,
      r: 0.03,
      line: 0.5,
    };
  });
const batang = (x, y, a, p, w, c = '#6a4326') => ({
  p: S.capsule(x, y, x + Math.cos(a) * p, y + Math.sin(a) * p, w, w * 0.45),
  c,
  c2: shade(c, -0.25),
  h: 0.9,
  r: 0.03,
});
const LD = {
  // tepi = tempat menempel, lebar = seberapa jauh masuk ke gambar
  ranting: {
    tepi: 'atas',
    lebar: 0.62,
    isi: (salju) => [
      batang(-0.12, 0.1, -0.42, 0.7, 0.03),
      ...tusuk(0.02, 0.05, -0.42, 18, 0.62),
      batang(0.16, -0.03, -1.25, 0.34, 0.018),
      ...tusuk(0.17, -0.05, -1.25, 11, 0.34),
      batang(0.02, 0.05, -1.5, 0.42, 0.018),
      ...tusuk(0.02, 0.0, -1.5, 13, 0.42),
      ...(salju
        ? [
            [0.1, 0.03, 0.1],
            [0.3, -0.06, 0.09],
            [0.45, -0.13, 0.06],
            [0.06, -0.18, 0.06],
            [0.24, -0.2, 0.05],
          ].map(([x, y, r]) => ({ p: S.scallop(x, y, r, r * 0.42, 7, 0.2), c: '#eef4f8', c2: '#c2d0de', h: 0.9, r: 0.04, line: 0.5 }))
        : []),
    ],
  },
  dahan: {
    tepi: 'atas',
    lebar: 0.6,
    isi: () => [
      batang(-0.12, 0.1, -0.4, 0.66, 0.028),
      batang(0.12, 0, -1.2, 0.36, 0.016),
      ...Array.from({ length: 22 }, (_, i) => {
        const u = i / 22,
          cab = i % 3 === 2,
          x = cab ? 0.12 + 0.13 * u : -0.05 + 0.62 * u,
          y = cab ? -0.33 * u : 0.07 - 0.26 * u,
          a = -1.3 + (i % 2 ? 1.1 : -0.7) + 0.5 * hash(i, 3),
          l = 0.13 + 0.05 * hash(i, 4);
        return {
          p: S.leaf(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.04),
          c: ['#6f9a3c', '#4d7630', '#83a548'][i % 3],
          h: 0.8,
          r: 0.04,
          line: 0.6,
          stroke: {
            p: [
              [x, y],
              [x + Math.cos(a) * l * 0.8, y + Math.sin(a) * l * 0.8],
            ],
            w: 0.008,
            c: '#35521f',
          },
        };
      }),
    ],
  },
  rumput: {
    tepi: 'bawah',
    lebar: 0.5,
    isi: (salju) => [
      ...Array.from({ length: 24 }, (_, i) => {
        const x = -0.1 + (0.6 * i) / 24,
          t = (0.5 - 0.6 * Math.max(0, x)) * (0.45 + 0.85 * hash(i, 1)),
          m = (hash(i, 2) - 0.4) * 0.34;
        return {
          p: S.leaf(x, -0.3, x + m, t, 0.019, m * 0.35),
          c: ['#6f8a3c', '#4f6e32', '#8a9a48'][i % 3],
          c2: '#3c5426',
          h: 0.8,
          r: 0.03,
          line: 0.6,
        };
      }),
      ...(salju ? [{ p: S.scallop(0.14, -0.13, 0.42, 0.16, 11, 0.12), c: '#e9f0f6', c2: '#b9c8d8', h: 0.9, r: 0.08 }] : []),
    ],
  },
  kusen: {
    tepi: 'tegak',
    lebar: 0.13,
    isi: () => [
      {
        p: S.rrect(-0.3, -1.3, 0.4, 2.6, 0.01),
        c: '#7a4c2a',
        c2: '#5a3520',
        h: 0.9,
        r: 0.05,
        stroke: [-0.02, 0.03, 0.065].map((x, i) => ({
          p: S.curve(
            [
              [x, -1.25],
              [x + 0.008, -0.4 + i * 0.2],
              [x - 0.006, 0.5],
              [x, 1.25],
            ],
            false,
          ),
          w: 0.006,
          c: '#3e2413',
          dent: 0.7,
        })),
      },
      { p: S.rrect(0.085, -1.3, 0.03, 2.6, 0.01), c: '#9a6538', h: 0.9, r: 0.015 },
    ],
  },
  tirai: {
    tepi: 'tegak',
    lebar: 0.24,
    isi: () => [
      {
        p: S.curve(
          [
            [-0.3, 1.3],
            [0.2, 1.3],
            [0.215, 0.6],
            [0.15, 0.0],
            [0.11, -0.3],
            [0.17, -0.8],
            [0.2, -1.3],
            [-0.3, -1.3],
          ],
          true,
          8,
        ),
        c: '#9a4a3c',
        c2: '#6e2f30',
        h: 1,
        r: 0.09,
        seam: 0.022,
        stroke: [-0.02, 0.05, 0.11].map((x) => ({
          p: S.curve(
            [
              [x * 1.3, 1.25],
              [x * 1.25, 0.5],
              [x * 0.75, -0.3],
              [x * 1.2, -1.25],
            ],
            false,
          ),
          w: 0.014,
          c: '#54211f',
          dent: 1,
        })),
      },
      { p: S.rrect(-0.3, -0.36, 0.43, 0.075, 0.02), c: '#e0b25a', h: 0.9, r: 0.03, seam: 0.012 },
    ],
  },
};
export const LATAR_DEPAN = Object.keys(LD);
/**
 * latarDepan(kit, scene, 'ranting', { sisi: 'kiri' | 'kanan' | 'dua', jarak, gelap, masuk, salju, besar }) -> Group.
 * Tiap frame, SESUDAH kamera ditata: ld.userData.set(cam, t, { jaga: [[x, y, z], ...], k }). jaga = pusat kepala yang tidak boleh tertutup; bingkai menyingkir sendiri. k 0..1 = seberapa masuk ke gambar.
 * jarak = satuan di depan kamera. Makin dekat makin kabur (dibatasi maxBlur). gelap 0..1 membuatnya setengah siluet.
 */
export function latarDepan(
  kit,
  scene,
  jenis,
  { sisi = 'dua', jarak = 2.6, gelap = 0.4, masuk = 0, salju = false, besar = 1, seed = 1, paralaks = 0.5 } = {},
) {
  const J = harusAda(LD, jenis, 'latarDepan'),
    dua = ['kiri', 'kanan'];
  if (sisi !== 'dua' && !dua.includes(sisi)) throw new Error(`latarDepan: sisi "${sisi}" tidak ada. Ada: dua, kiri, kanan`);
  const root = group(scene),
    kn = new THREE.Vector3(),
    v = new THREE.Vector3(),
    skl = new THREE.Vector3(),
    tint =
      '#' +
      [1, 1, 1.1]
        .map((k) =>
          Math.round(clamp((1 - 0.75 * clamp(gelap)) * k) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  const isi = (sisi === 'dua' ? dua : [sisi]).map((s, i) => {
    const h = group(root);
    h.add(
      kit.piece(`depan.${jenis}${salju ? '.salju' : ''}`, J.isi(salju), {
        craft: { ppu: 420, edgeW: 0.007, lipW: 0.007, burnR: 0.05, dropR: 0.02, cut: 0.003 },
        noShadow: true,
        mat: { tint, cermin: true },
      }),
    );
    return { s, h, i };
  });
  root.userData.set = (cam, t, { jaga = [], k = 1, angin: a = {} } = {}) => {
    root.visible = k > 0.003;
    cam.updateMatrixWorld();
    const tn = Math.tan((cam.fov * Math.PI) / 360),
      H = tn * jarak,
      ar = cam.aspect,
      tegak = J.tepi === 'tegak';
    cam.matrixWorld.decompose(root.position, root.quaternion, skl);
    kn.set(1, 0, 0).applyQuaternion(root.quaternion);
    const geser = -0.12 * Math.tanh(paralaks * root.position.dot(kn) * 0.6);
    // Letak kepala di ruang layar ini: x dari tengah, y, dan jari-jarinya.
    const kepala = jaga
      .map((p) => {
        const r = clamp(0.62 / Math.max(0.5, v.set(...p).distanceTo(root.position)) / tn, 0.05, 0.6);
        v.project(cam);
        return { x: v.x * ar, y: v.y, r, ada: v.z < 1 };
      })
      .filter((p) => p.ada);
    for (const { s, h, i } of isi) {
      const d = s === 'kiri' ? 1 : -1,
        sk = besar * (tegak ? 1 : 1 - 0.14 * i),
        lb = J.lebar * sk,
        y = J.tepi === 'atas' ? 1 - 0.05 * i : J.tepi === 'bawah' ? -1 : 0;
      let x = d * geser + masuk - (1 - k) * (lb + 0.15);
      // Wajah dijaga dengan jarak 0,05; mundurnya mulus, tidak pernah meloncat.
      for (const p of kepala) {
        const dekat = tegak ? 1 : 1 - ramp(Math.abs(y - p.y), 0.5 * sk + p.r, 0.75 * sk + p.r),
          lebih = x + lb - (d * p.x + ar - p.r - 0.05);
        x -= (dekat * (lebih + Math.sqrt(lebih * lebih + 0.004))) / 2;
      }
      const w = angin(t, { seed, ...a, x: d * -3 });
      h.position.set(d * (x - ar) * H, y * H, -jarak);
      h.scale.set(d * sk * H * (jenis === 'tirai' ? 1 + 0.05 * w : 1), (tegak ? 1 : sk) * H, 1);
      h.rotation.z = tegak ? 0 : J.tepi === 'atas' ? 0.035 * w : -0.05 * w;
    }
    return root;
  };
  return root;
}

// Warga kartu. Badan dan topi berwarna pucat lalu diwarnai lewat tint, jadi puluhan orang memakai belasan tekstur saja.
const O = { craft: { ppu: 120, edgeW: 0.02, lipW: 0.02 }, mat: { even: 0.85, cermin: true } },
  G = '#2a1712';
const TOPI = {
  kupluk: [
    {
      p: S.curve(
        [
          [-0.58, 0.66],
          [-0.46, 1.12],
          [0, 1.32],
          [0.46, 1.12],
          [0.58, 0.66],
          [0, 0.78],
        ],
        true,
        6,
      ),
      c: '#f2e8d6',
      c2: '#c9bda8',
      h: 1,
      r: 0.18,
    },
    {
      p: S.rrect(-0.6, 0.58, 1.2, 0.2, 0.08),
      c: '#fffaf0',
      h: 0.9,
      r: 0.07,
      stroke: Array.from({ length: 9 }, (_, i) => ({
        p: [
          [-0.5 + i * 0.125, 0.61],
          [-0.5 + i * 0.125, 0.75],
        ],
        w: 0.02,
        c: '#b9ac94',
      })),
    },
    { p: S.scallop(0, 1.34, 0.14, 0.13, 8, 0.2), c: '#fffaf0', h: 1, r: 0.08 },
  ],
  kerudung: [
    {
      p: [
        S.curve(
          [
            [-0.7, 0.45],
            [-0.52, 1.08],
            [0, 1.26],
            [0.52, 1.08],
            [0.7, 0.45],
            [0.6, -0.18],
            [0, -0.34],
            [-0.6, -0.18],
          ],
          true,
          6,
        ),
        S.curve(
          [
            [-0.48, 0.45],
            [-0.36, 0.82],
            [0, 0.93],
            [0.36, 0.82],
            [0.48, 0.45],
            [0.34, 0.08],
            [0, -0.03],
            [-0.34, 0.08],
          ],
          true,
          6,
        ),
      ],
      c: '#efe4d2',
      c2: '#c4b7a2',
      h: 0.9,
      r: 0.13,
      seam: 0.05,
    },
  ],
  lebar: [
    {
      p: S.curve(
        [
          [-0.9, 0.66],
          [-0.5, 0.8],
          [-0.4, 1.18],
          [0, 1.28],
          [0.4, 1.18],
          [0.5, 0.8],
          [0.9, 0.66],
          [0, 0.56],
        ],
        true,
        6,
      ),
      c: '#e6d8bc',
      c2: '#b8a888',
      h: 1,
      r: 0.16,
      stroke: {
        p: S.curve(
          [
            [-0.48, 0.82],
            [0, 0.75],
            [0.48, 0.82],
          ],
          false,
        ),
        w: 0.06,
        c: '#6b4a35',
      },
    },
  ],
  rambut: [
    {
      p: S.curve(
        [
          [-0.62, 0.42],
          [-0.52, 1.02],
          [0, 1.2],
          [0.52, 1.02],
          [0.62, 0.42],
          [0.5, 0.7],
          [0.2, 0.86],
          [-0.15, 0.8],
          [-0.5, 0.68],
        ],
        true,
        6,
      ),
      c: '#d8c8b4',
      c2: '#a89884',
      h: 0.9,
      r: 0.13,
    },
    { p: S.ellipse(0, 1.24, 0.2, 0.17, 20), c: '#d0bfa9', h: 1, r: 0.12 },
  ],
};
const BADAN = [
  [
    { p: S.rrect(-0.27, -0.04, 0.22, 0.4, 0.07), c: '#5a4636', h: 0.8, r: 0.07 },
    { p: S.rrect(0.05, -0.04, 0.22, 0.4, 0.07), c: '#5a4636', h: 0.8, r: 0.07 },
    {
      p: S.curve(
        [
          [-0.26, 1.62],
          [0.26, 1.62],
          [0.46, 1.1],
          [0.56, 0.32],
          [0, 0.24],
          [-0.56, 0.32],
          [-0.46, 1.1],
        ],
        true,
        6,
      ),
      c: '#f0e8da',
      c2: '#c4b9a6',
      h: 1,
      r: 0.26,
      seam: 0.05,
      stroke: [
        {
          p: [
            [0, 0.3],
            [0, 1.5],
          ],
          w: 0.018,
          c: '#8a7c68',
          dent: 0.8,
        },
        ...[0.6, 0.9, 1.2].map((y) => ({
          p: [
            [0.06, y],
            [0.1, y],
          ],
          w: 0.06,
          c: '#8a7c68',
          dent: -0.3,
        })),
      ],
    },
  ],
  [
    {
      p: S.curve(
        [
          [-0.24, 1.62],
          [0.24, 1.62],
          [0.4, 1.12],
          [0.62, 0.02],
          [0, -0.06],
          [-0.62, 0.02],
          [-0.4, 1.12],
        ],
        true,
        6,
      ),
      c: '#f0e8da',
      c2: '#c0b4a0',
      h: 1,
      r: 0.26,
      seam: 0.05,
      stroke: [0.18, 0.3].map((y, k) => ({
        p: Array.from({ length: 11 }, (_, i) => [-0.52 + i * 0.104, y + (i % 2 ? 0.07 : 0)]),
        w: k ? 0.025 : 0.045,
        c: '#8a7c68',
        dent: -0.2,
      })),
    },
    {
      p: S.curve(
        [
          [-0.24, 1.0],
          [0.24, 1.0],
          [0.34, 0.14],
          [0, 0.08],
          [-0.34, 0.14],
        ],
        true,
        5,
      ),
      c: '#fffaf0',
      c2: '#ddd0ba',
      h: 0.6,
      r: 0.08,
      seam: 0.04,
    },
  ],
];
const KULIT = ['#ecbd92', '#d8a074'],
  muka = (c) => [
    {
      p: S.curve(
        [
          [-0.54, 0.5],
          [-0.4, 0.92],
          [0, 1.04],
          [0.4, 0.92],
          [0.54, 0.5],
          [0.36, 0.04],
          [0, -0.06],
          [-0.36, 0.04],
        ],
        true,
        6,
      ),
      c,
      c2: shade(c, -0.14),
      h: 1,
      r: 0.28,
    },
    ...[-0.3, 0.3].map((x) => ({ p: S.ellipse(x, 0.26, 0.1, 0.065, 16), c: '#c4532f', h: 0.1, line: false, lip: false, burn: 0, drop: 0 })),
  ];
const garis = (p) => ({ ink: true, stroke: [{ p: S.curve(p, false), w: 0.034, c: G }] });
const wajah = (jenis) => [
  ...[-0.2, 0.2].flatMap((x) =>
    jenis === 'kedip'
      ? [
          garis([
            [x - 0.08, 0.48],
            [x, 0.45],
            [x + 0.08, 0.48],
          ]),
        ]
      : [
          {
            p: S.ellipse(x, 0.48, jenis === 'kaget' ? 0.125 : 0.085, jenis === 'kaget' ? 0.15 : 0.1, 22),
            c: '#fff4dc',
            h: 0.5,
            r: 0.05,
            lip: false,
          },
          { p: S.ellipse(x, 0.48, 0.05, 0.062, 16), c: G, h: 0.6, r: 0.04, line: false, lip: false },
        ],
  ),
  jenis === 'kaget'
    ? { p: S.ellipse(0, 0.17, 0.075, 0.1, 18), c: '#5a1712', h: 0.3, r: 0.03, lip: false }
    : garis(
        jenis === 'senang'
          ? [
              [-0.11, 0.21],
              [0, 0.14],
              [0.11, 0.21],
            ]
          : [
              [-0.08, 0.18],
              [0, 0.17],
              [0.08, 0.18],
            ],
      ),
];
const LENGAN = [{ p: S.capsule(0, 0, 0, -0.62, 0.13, 0.12), c: '#e8dfcf', c2: '#bcb09c', h: 0.9, r: 0.12 }],
  TANGAN = (c) => [{ p: S.ellipse(0, -0.72, 0.11, 0.115, 20), c, h: 0.9, r: 0.08 }];
const BAWAAN = {
  keranjang: [
    {
      p: S.curve(
        [
          [-0.3, 0],
          [0.3, 0],
          [0.24, -0.34],
          [-0.24, -0.34],
        ],
        true,
        4,
      ),
      c: '#b98a4c',
      c2: '#855a2c',
      h: 0.9,
      r: 0.08,
      stroke: [-0.1, -0.2].map((y) => ({
        p: [
          [-0.27, y],
          [0.27, y],
        ],
        w: 0.02,
        c: '#6b431f',
      })),
    },
    ...[-0.15, 0.02, 0.17].map((x, i) => ({
      p: S.ellipse(x, 0.05, 0.1, 0.09, 18),
      c: ['#c4532f', '#e0a531', '#8a9a48'][i],
      h: 1,
      r: 0.07,
    })),
  ],
  sapu: [
    { p: S.rrect(-0.025, -1.0, 0.05, 1.5, 0.02), c: '#8a5a30', h: 0.8, r: 0.02 },
    {
      p: S.curve(
        [
          [-0.06, -0.92],
          [0.06, -0.92],
          [0.2, -1.4],
          [-0.2, -1.4],
        ],
        true,
        4,
      ),
      c: '#d8b060',
      c2: '#a87c38',
      h: 0.9,
      r: 0.05,
    },
  ],
  kapak: [
    { p: S.rrect(-0.025, -0.9, 0.05, 1.0, 0.02), c: '#8a5a30', h: 0.8, r: 0.02 },
    {
      p: S.curve(
        [
          [0, -0.62],
          [0.26, -0.56],
          [0.3, -0.9],
          [0, -0.84],
        ],
        true,
        4,
      ),
      c: '#a8b0b8',
      c2: '#78828c',
      h: 0.9,
      r: 0.05,
    },
  ],
  lampion: [
    { p: S.rrect(-0.13, -0.42, 0.26, 0.32, 0.05), c: '#ffcf70', c2: '#ff9f3a', h: 0.5, r: 0.06, glow: 0.9 },
    { p: S.rrect(-0.16, -0.12, 0.32, 0.07, 0.02), c: '#73431f', h: 0.9, r: 0.03 },
  ],
};
const s = Math.sin;
/** Kegiatan: g(t, fase, seed) -> { x geser, y angkat, putar badan, kepala, a dan b = sudut lengan (0 menggantung, + ke luar), hadap -1..1 }. Tambah di sini kalau film butuh pekerjaan lain. */
export const KEGIATAN = {
  diam: {
    g: (t, f) => ({
      y: 0.012 * s(t * 2 + f),
      putar: 0.02 * s(t * 0.7 + f),
      kepala: 0.05 * s(t * 0.5 + f * 2),
      hadap: clamp(4 * s(t * 0.23 + f), -1, 1),
    }),
  },
  bincang: {
    g: (t, f, o) => {
      const b = ramp(noise1(t * 0.6, o), -0.1, 0.3);
      return {
        y: 0.02 * b * s(t * 6),
        putar: 0.03 * s(t * 1.1 + f),
        kepala: 0.09 * b * s(t * 4.3 + f),
        a: 0.2 + b * (0.7 + 0.35 * s(t * 3.7 + f)),
        b: 0.15 + 0.2 * b * s(t * 2.9),
        hadap: hash(o, 4) > 0.5 ? 1 : -1,
      };
    },
  },
  pikul: {
    bawa: 'keranjang',
    g: (t, f) => {
      const u = t * 0.42 + f;
      return {
        x: 1.1 * s(u),
        y: 0.05 * Math.abs(s(t * 5 + f)),
        putar: 0.05 * s(t * 5 + f),
        kepala: 0.04 * s(t * 5 + f + 1),
        a: 0.35,
        b: 0.5,
        hadap: clamp(Math.cos(u) * 4, -1, 1),
      };
    },
  },
  sapu: {
    bawa: 'sapu',
    g: (t, f) => {
      const k = s(t * 3 + f);
      return { x: 0.12 * s(t * 0.4 + f), putar: 0.06 * k, kepala: 0.12 + 0.05 * k, a: 0.45 + 0.35 * k, b: 0.35 - 0.3 * k };
    },
  },
  belah: {
    bawa: 'kapak',
    g: (t, f) => {
      const u = (((t * 0.62 + f) % 1) + 1) % 1,
        naik = ramp(u, 0, 0.45) * (1 - ramp(u, 0.6, 0.68)),
        kena = ramp(u, 0.6, 0.68) * (1 - ramp(u, 0.75, 1));
      return { y: -0.05 * kena, putar: -0.12 * naik + 0.1 * kena, kepala: 0.1 - 0.15 * naik, a: 0.6 + 2.1 * naik, b: 0.3 };
    },
  },
  jaga: {
    bawa: 'lampion',
    g: (t, f) => ({
      y: 0.012 * s(t * 2 + f),
      putar: 0.03 * s(t * 0.8 + f),
      kepala: 0.12 * s(t * 0.6 + f),
      a: 0.75 + 0.08 * s(t * 1.7 + f),
      b: 0.12,
      hadap: clamp(4 * s(t * 0.35 + f), -1, 1),
    }),
  },
  hangat: {
    g: (t, f) => ({
      y: 0.015 * s(t * 5 + f),
      putar: 0.05 + 0.015 * s(t * 11 + f),
      kepala: 0.06,
      a: 0.95 + 0.06 * s(t * 9 + f),
      b: -0.75 - 0.06 * s(t * 9 + f),
    }),
  },
};
/** Reaksi: u = detik sejak orang itu sendiri mulai bereaksi, q = kekuatan pribadi 0,75 sampai 1,25. x negatif = menjauh dari sumber. */
export const REAKSI = {
  kaget: (u, q) => ({
    y: 0.22 * q * s(Math.PI * clamp(u / 0.26)),
    putar: -0.16 * q * spring(u, { rise: 0.14, over: 0.3 }),
    kepala: -0.1 * q,
    a: 1.2 * q,
    b: 1.0 * q,
    muka: 'kaget',
  }),
  lihat: (u, q) => ({ y: 0, putar: 0.07 * q, kepala: 0.1 * q, a: 0.2, b: 0.15, muka: 'biasa' }),
  mundur: (u, q) => ({
    x: -0.75 * q * ramp(u, 0.12, 1.3),
    y: 0.06 * Math.abs(s(u * 9)) * (1 - ramp(u, 1.1, 1.4)),
    putar: -0.14 * q,
    kepala: 0.06,
    a: 0.9 * q,
    b: 0.8 * q,
    muka: 'kaget',
  }),
  bubar: (u, q) => ({
    x: -(0.5 + 2.6 * q) * Math.max(0, u - 0.15),
    y: 0.12 * Math.abs(s(u * 10 * q)),
    putar: 0.14,
    kepala: -0.08,
    a: 1.4 + 0.5 * s(u * 13),
    b: 1.4 - 0.5 * s(u * 13),
    muka: 'kaget',
    balik: true,
  }),
  sorak: (u, q) => ({
    y: 0.24 * q * Math.abs(s(u * (5.2 + q))),
    putar: 0.06 * s(u * 5),
    kepala: -0.08,
    a: 2.5 + 0.3 * s(u * 9),
    b: 2.4 - 0.3 * s(u * 8 + 1),
    muka: 'senang',
  }),
  tunduk: (u, q) => ({ y: -0.04, putar: 0.05 * q, kepala: 0.3 * q, a: 0.1, b: 0.1, muka: 'kedip' }),
};
const PALET = ['#8a9fb4', '#b0725a', '#7f8f6a', '#a88a5c', '#8a6f94', '#6f8f90', '#b89a72', '#94707a'],
  WAJAH = ['biasa', 'kaget', 'kedip', 'senang'];
/** Gerak tanpa gambar: pose(i, t) semua orang. Dipakai kerumunan dan tes. */
export function gerakWarga({ orang, reaksi = [], seed = 1 }) {
  if (!orang?.length) throw new Error('kerumunan butuh orang: [{ at: [x, z], kegiatan }, ...]');
  const R = [reaksi]
    .flat()
    .filter(Boolean)
    .slice()
    .sort((a, b) => a.t - b.t);
  R.forEach((r) => {
    harusAda(REAKSI, r.jenis, 'Reaksi');
    if (!Number.isFinite(r.t) || !Array.isArray(r.ke)) throw new Error('Reaksi butuh t (detik) dan ke: [x, z], arah kejadiannya');
  });
  const P = orang.map((o, i) => {
    const h = (k) => hash(i + 1, k, seed);
    return { o, h, K: harusAda(KEGIATAN, o.kegiatan ?? ['diam', 'bincang'][Math.floor(h(1) * 2)], 'Kegiatan'), fase: h(7) * 6.28 };
  });
  const mulai = (i, n = 0) => {
    const p = P[i],
      r = R[n];
    return r.t + 0.05 + 0.24 * p.h(20 + n) + 0.16 * clamp(Math.hypot(p.o.at[0] - r.ke[0], p.o.at[1] - r.ke[1]) / 8);
  };
  const pose = (i, t) => {
    const p = P[i];
    let w = { x: 0, y: 0, putar: 0, kepala: 0, a: 0.15, b: 0.15, hadap: 1, muka: 'biasa', ...p.K.g(t, p.fase, i + seed * 13) };
    if (p.o.hadap) w.hadap = p.o.hadap;
    R.forEach((r, n) => {
      const u = t - mulai(i, n);
      if (u <= 0) return;
      const b = { x: 0, kepala: 0, ...REAKSI[r.jenis](u, 0.75 + 0.5 * p.h(30)) },
        ar = Math.sign(r.ke[0] - p.o.at[0]) || 1,
        k = ramp(u, 0, 0.16) * (r.lama ? 1 - ramp(u, r.lama, r.lama + 0.6) : 1);
      b.x = w.x + b.x * ar;
      b.hadap = b.balik ? -ar : ar;
      const c = { muka: k > 0.5 ? b.muka : w.muka };
      for (const q of ['x', 'y', 'putar', 'kepala', 'a', 'b', 'hadap']) c[q] = lerp(w[q], b[q], k);
      w = c;
    });
    return w;
  };
  return { P, R, mulai, pose };
}
/**
 * kerumunan(kit, scene, { orang: [{ at: [x, z], kegiatan, baju, topi, warnaTopi, tinggi, hadap }], reaksi: [{ t, jenis, ke: [x, z], lama? }], seed }) -> { orang, pose(i, t), mulai(i, reaksi ke-n), set(t, tegak?) }. tegak = 0..1 atau (i) => 0..1, untuk bangkit dari lipatan kertas.
 * Serempak tapi tidak kompak: tiap orang terlambat 0,05 sampai 0,45 detik (yang dekat sumber cenderung lebih dulu), kuatnya beda, lalu kembali ke pekerjaannya setelah `lama` detik (tanpa lama: bertahan).
 */
export function kerumunan(kit, scene, opsi) {
  const { P, mulai, pose } = gerakWarga(opsi),
    seed = opsi.seed ?? 1;
  const B = P.map(({ o, h, K }) => {
    const topi = o.topi ?? Object.keys(TOPI)[Math.floor(h(2) * 4)],
      kv = Math.floor(h(3) * 2),
      baju = o.baju ?? PALET[Math.floor(h(4) * 8)],
      tb = Math.floor(h(5) * 2),
      sk = o.tinggi ?? 0.92 + 0.16 * h(6);
    harusAda(TOPI, topi, 'Topi warga');
    const pasang = (key, l, tint, at, par) => {
        const m = kit.piece('warga.' + key, l, { craft: O.craft, mat: { ...O.mat, ...(tint ? { tint } : {}) }, at });
        par.add(m);
        return m;
      },
      root = group(scene, [o.at[0], 0, o.at[1]]),
      badan = group(root),
      lenB = group(badan, [-0.36, 1.42, -0.03]),
      lenA = group(badan, [0.36, 1.42, 0.06]),
      kepala = group(badan, [0.05, 1.58, 0.05]);
    pasang('badan' + tb, BADAN[tb], baju, [0, 0, 0], badan);
    for (const l of [lenB, lenA]) {
      pasang('lengan', LENGAN, shade(baju, -0.06), [0, 0, 0], l);
      pasang('tangan' + kv, TANGAN(KULIT[kv]), null, [0, 0, 0.01], l);
    }
    const mk = pasang('muka' + kv, muka(KULIT[kv]), null, [0, 0, 0], kepala);
    pasang('topi.' + topi, TOPI[topi], o.warnaTopi ?? shade(baju, topi === 'rambut' ? -0.45 : 0.12), [0, 0, 0.03], kepala);
    const W = WAJAH.map((n) => pasang('wajah.' + n, wajah(n), null, [0, 0, 0.02], kepala)),
      bawa = K.bawa ? pasang('bawa.' + K.bawa, BAWAAN[K.bawa], null, [0, -0.72, 0.05], lenA) : null;
    return { root, sk, W, bawa, tegak: K.bawa !== 'kapak', j: { badan, kepala, muka: mk, lenA, lenB } };
  });
  return {
    orang: B,
    pose,
    mulai,
    set(t, tegak = 1) {
      B.forEach((b, i) => {
        const k = typeof tegak === 'function' ? tegak(i) : tegak;
        b.root.visible = k > 0.004;
        b.root.rotation.x = (-(1 - k) * Math.PI) / 2;
        const q = pose(i, t),
          f = P[i].fase,
          hd = Math.abs(q.hadap) < 0.12 ? 0.12 * (Math.sign(q.hadap) || 1) : q.hadap;
        b.root.position.set(P[i].o.at[0] + q.x, (0.07 + q.y) * b.sk, P[i].o.at[1]);
        b.root.scale.set(b.sk * hd, b.sk, b.sk);
        b.j.badan.rotation.z = -q.putar;
        b.j.badan.scale.y = 1 + 0.012 * s(t * 2.6 + f);
        b.j.kepala.rotation.z = -q.kepala;
        b.j.lenA.rotation.z = q.a;
        b.j.lenB.rotation.z = -q.b;
        if (b.bawa && b.tegak) b.bawa.rotation.z = q.putar - q.a + 0.06 * s(t * 2.1 + f);
        const m = q.muka === 'biasa' && (t + f + seed) % 3.1 < 0.12 ? 'kedip' : q.muka;
        b.W.forEach((x, n) => {
          x.visible = WAJAH[n] === m;
        });
      });
    },
  };
}
/** Satu orang saja, bentuknya sama dengan kerumunan: warga(kit, scene, { at, kegiatan, ... }, reaksi). */
export const warga = (kit, scene, orang, reaksi = [], seed = 1) => kerumunan(kit, scene, { orang: [orang], reaksi, seed });
