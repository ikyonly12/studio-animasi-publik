// RANCANG: set milik cerita ini sendiri, dan set itu BERUBAH karena kejadian. Penulis menulis bagian-bagiannya (siluet + bahan), letaknya, dan keadaannya; mesin mengurus lipatan pembuka, cahaya, goyang, serpihan, dan perpindahan keadaan.
// TEMPAT.balai = (kit) => rancang(kit, { langit, lantai: { bahan: 'kayu' }, bagian: { pintu: { lapis: bahan(...), di: [[0, -5]] } } }); lalu di SHOT: dunia: { pintu: [1.7, 'hancur'] }. Panduan: references/set.md.
import * as THREE from 'three';
import * as S from './shapes.js';
import { bukaan } from './buka.js';
import { latarDepan, jatuhan, angin } from './dunia.js';
import { bahan, didalam } from './bahan.js';
import { shade, hash, ramp, lerp, clamp, noise1, spring } from './util.js';
const R = Math.PI / 180,
  BAGIAN = [
    'lapis',
    'di',
    'gantung',
    'nyala',
    'ayun',
    'apung',
    'keadaan',
    'awal',
    'biar',
    'jauh',
    'ppu',
    'serpih',
    'bertahap',
    'terang',
    'jenisBuka',
    'api',
  ],
  ISI = [
    'kunci',
    'langit',
    'langitAwal',
    'lantai',
    'lipat',
    'suasana',
    'ubah',
    'bagian',
    'kabut',
    'jatuh',
    'depan',
    'air',
    'dalamAir',
    'lamps',
    'butir',
    'bintang',
    'bulan',
    'undak',
    'jalur',
  ];
/** Keadaan yang dikenal semua bagian tanpa ditulis. Angka putar dalam derajat; lempar = [ke samping, ke atas, putaran]. */
export const KEADAAN = {
  utuh: {},
  nyala: { nyala: 1 },
  mati: { nyala: 0 },
  redup: { nyala: 0.35 },
  membara: { nyala: 1.7 },
  hilang: { skala: 0 },
  tersembunyi: { skala: 0 },
  terbuka: { putarY: 100 },
  miring: { putar: 14 },
  roboh: { rebah: 1, serpih: 'debu' },
  tergantung: { putar: -8 },
  goyang: { goyang: 1 },
  terangkat: { geser: [0, 1.4, 0] },
  tenggelam: { geser: [0, -2.4, 0] },
  hancur: { lempar: [2.2, 4.6, 260], serpih: 'serpih' },
  terlempar: { lempar: [3, 5, 300] },
  terbakar: { nyala: 1.5, serpih: 'bara' },
  membeku: { tint: '#bfe6f5' },
  jadiEmas: { tint: '#ffc94a' },
  layu: { tint: '#8a7a5a', putar: 10, skala: 0.86 },
  retak: { putar: 5, serpih: 'batu' },
  tumbuh: { skala: 1.6 },
};
const LANTAI = {
  kayu: ['#7d5638', 0.42],
  tanah: ['#8a7a58'],
  salju: ['#a9b9cc'],
  rumput: ['#6f8a4a'],
  batu: ['#4d5f66'],
  pasir: ['#d3b27c'],
  lumpur: ['#3f4c42'],
  ubin: ['#6a5a5a'],
  es: ['#a9cfdd'],
  air: ['#1d3a40'],
};
function lapisLantai({ bahan: b = 'tanah', c, c2, seed = 5 }) {
  if (!LANTAI[b]) throw new Error(`rancang: lantai "${b}" tidak ada. Ada: ${Object.keys(LANTAI).join(', ')}`);
  c ??= LANTAI[b][0];
  c2 ??= shade(c, 0.14);
  const a = (i, k) => hash(i + 1, k, seed),
    dasar = { p: S.rrect(-8.8, -14, 17.6, 22, 0.01), c, h: 0.15, r: 0.2, line: false, lip: false };
  if (b === 'kayu')
    return [
      {
        ...dasar,
        stroke: [
          ...Array.from({ length: 41 }, (_, i) => ({
            p: [
              [-8.6 + i * 0.43, -13.9],
              [-8.6 + i * 0.43, 7.9],
            ],
            w: 0.035,
            c: shade(c, -0.5),
          })),
          ...Array.from({ length: 140 }, (_, i) => {
            const x = -8.6 + Math.floor(a(i, 1) * 40) * 0.43 + 0.2,
              y = -13.7 + 21.3 * a(i, 2);
            return {
              p: [
                [x - 0.18, y],
                [x + 0.18, y],
              ],
              w: 0.03,
              c: shade(c, -0.5),
            };
          }),
        ],
      },
    ];
  if (b === 'ubin')
    return [
      dasar,
      ...Array.from({ length: 247 }, (_, i) => [i % 13, Math.floor(i / 13)])
        .filter(([x, y]) => (x + y) % 2)
        .map(([x, y]) => ({ p: S.rrect(-6.5 + x, -13 + y, 0.97, 0.97, 0.05), c: c2, h: 0.4, r: 0.06, line: 0.5, lip: 0.4, drop: 0.2 })),
    ];
  const garis = Array.from({ length: b === 'air' ? 110 : 130 }, (_, i) => {
    const x = -7.6 + 15.2 * a(i, 3),
      y = -13.5 + 21 * a(i, 4),
      l = b === 'air' ? 0.55 : 0.18 + 0.2 * a(i, 5);
    return {
      p: S.curve(
        [
          [x - l, y],
          [x, y + 0.05],
          [x + l, y],
        ],
        false,
      ),
      w: 0.03,
      c: a(i, 6) > 0.5 ? shade(c, 0.24) : shade(c, -0.32),
      dent: b === 'air' ? 0.1 : 0.5,
    };
  });
  return [
    { ...dasar, stroke: garis },
    ...(b === 'air'
      ? []
      : Array.from({ length: 38 }, (_, i) => ({
          p: S.blob(-6.6 + 13.2 * a(i, 7), -12.6 + 19.2 * a(i, 8), 0.6 + 1.2 * a(i, 9), 0.25 + 0.45 * a(i, 10), i + 2, 0.2),
          c: a(i, 11) > 0.5 ? c2 : shade(c, -0.17),
          h: 0.2,
          r: 0.2,
          line: false,
          lip: false,
          drop: 0.15,
        }))),
  ];
}
/** Jalur di lantai (jalan setapak, permadani, parit kering): { c, titik: [[x, z], ...] dari depan ke belakang, lebar }. Menyempit sendiri karena perspektif, jadi mata ditarik masuk. */
const jalurnya = (j, lipat) => {
  if (!j) return [];
  const {
      c = '#c9b184',
      titik = [
        [0, 5],
        [-0.6, 0],
        [1.2, -6],
        [0.4, -13],
      ],
      lebar = 1.2,
    } = j,
    P = S.curve(
      titik.map(([x, z]) => [x, -Math.max(lipat ? -7.6 : -13.6, Math.min(5.6, z))]),
      false,
      8,
    ),
    tepi = (s) =>
      P.map(([x, y], i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [x - ((((s * (b[1] - a[1])) / g) * lebar) / 2) * (0.9 + 0.2 * hash(i, 2)), y + (((s * (b[0] - a[0])) / g) * lebar) / 2];
      });
  return [{ p: [...tepi(1), ...tepi(-1).reverse()], c, c2: shade(c, -0.15), h: 0.3, r: 0.12, line: 0.7, lip: 0.5, drop: 0.2 }];
};
const barisAir = (c, buih) => {
  const Lb = 1.3,
    a = Array.from({ length: 341 }, (_, i) => {
      const x = -17 + i * 0.1;
      return [x, 0.1 + 0.26 * Math.pow(1 - Math.abs(Math.sin((x * Math.PI) / Lb)), 1.5)];
    });
  return [
    { p: [...a, [17, -2.2], [-17, -2.2]], c, c2: shade(c, -0.45), h: 0.8, r: 0.16 },
    {
      stroke: [
        { p: a.map(([x, y]) => [x, y - 0.1]), w: 0.05, c: buih },
        { p: a.map(([x, y]) => [x, y - 0.3]), w: 0.025, c: shade(c, 0.25) },
      ],
    },
  ];
};
/**
 * rancang(kit, isi) -> W untuk TEMPAT.
 * bagian.nama = { lapis (dari bahan() atau lapisan sendiri), di: [[x, z, skala?, { y, balik, putar }], ...], gantung: true (berporos di atas), api: [x, y, besar] = lidah api yang padam saat nyala 0, nyala: { warna, kuat, jari, y } atau true, terang: bagian yang menyala redup menyala lewat glow, ayun, apung, keadaan: { nama: { geser, putar, putarY, skala, nyala, goyang, rebah, lempar, tint, serpih } }, awal, serpih: warna, bertahap: detik antar salinan }.
 * air: { z: [dari, sampai], n, c, tinggi } = ombak bergerak. dalamAir: true = tanpa lantai, dengan sinar dan gelembung.
 */
export function rancang(kit, isi) {
  const asing = Object.keys(isi).filter((k) => !ISI.includes(k));
  if (asing.length) throw new Error(`rancang: "${asing.join(', ')}" tidak dikenal. Ada: ${ISI.join(', ')}`);
  const {
    kunci = 'set' + (rancang.n = (rancang.n ?? 0) + 1),
    langit = '#8fa6c8',
    langitAwal = '#eee0c2',
    lantai = { bahan: 'tanah' },
    lipat = false,
    suasana,
    ubah,
    bagian = {},
    kabut,
    jatuh,
    depan,
    air,
    dalamAir = false,
    lamps = [],
    bintang = false,
    bulan,
    undak = [],
    jalur,
  } = isi;
  const naikDi = (z) => undak.reduce((y, [zu, t]) => (z <= zu ? Math.max(y, t) : y), 0);
  const scene = new THREE.Scene(),
    W = { scene, isi: {}, suasana, ubah, rancangan: true, spek: isi, naikDi, bagian: Object.keys(bagian) },
    pre = `set.${kunci}.`,
    gerak = [],
    P = {};
  const L = kit.piece('film.langit', [{ p: S.rrect(-42, 0, 84, 34, 0.1), c: '#ffffff', h: 0.02, line: false, lip: false, burn: 0 }], {
    craft: { ppu: 14, sil: 0 },
    noShadow: true,
    mat: { flat: 1 },
  });
  L.position.set(0, dalamAir ? -17 : -6, -24);
  if (dalamAir) L.scale.set(1.3, 1.5, 1);
  scene.add(L);
  const tint = L.material.uniforms.uTint.value,
    C1 = new THREE.Color(langitAwal),
    C2 = new THREE.Color(langit),
    C3 = new THREE.Color();
  tint.set(langit);
  if (lantai && !dalamAir) {
    const Q = [...(Array.isArray(lantai) ? lantai : lapisLantai(lantai)), ...jalurnya(jalur, lipat)];
    if (lipat && !kit.tiruan)
      W.buka = bukaan(kit, scene, {
        kunci: pre + 'buka',
        rect: [-7, -6, 14, 14],
        pusat: [0, 0.2],
        laju: 7.5,
        dasar: shade(Q[0].c, -0.25),
        sketsa: [
          [-2.2, -3.6],
          [2.3, -4.2],
        ],
        warna: Q.map((l) => ({
          ...l,
          line: l.line ?? 1,
          ...(l.stroke ? { stroke: [l.stroke].flat().filter((s) => s.p.every(([x, y]) => Math.abs(x) < 6.9 && y > -5.9 && y < 7.9)) } : {}),
        })).filter((l, i) => !i || l.p.every(([x, y]) => Math.abs(x) < 6.9 && y > -5.9 && y < 7.9)),
      });
    else {
      const g = kit.piece(pre + 'lantai', Q, { craft: { ppu: 56, sil: 0 } });
      g.rotation.x = -Math.PI / 2;
      scene.add(g);
    }
  }
  // Undakan: lantai yang naik di belakang. Sisi depannya terlihat, jadi jarak depan dan belakang terbaca tanpa menebak. Bagian yang berdiri di belakangnya ikut naik sendiri.
  for (const [zu, tg, cu] of undak) {
    if (!(tg > 0 && tg <= 4) || !(zu <= -0.8))
      throw new Error('rancang: undak berisi [z, tinggi, warna?]; z paling dekat -0.8, tinggi 0 sampai 4');
    const c = cu ?? shade(Array.isArray(lantai) ? lantai[0].c : (lantai?.c ?? LANTAI[lantai?.bahan ?? 'tanah'][0]), 0.12),
      A = new THREE.Group(),
      q = kit.piece(
        pre + 'undak' + zu,
        [
          {
            p: S.rrect(-9, 0, 18, 1, 0.01),
            c: shade(c, -0.28),
            c2: shade(c, -0.5),
            h: 0.5,
            r: 0.08,
            stroke: Array.from({ length: 16 }, (_, i) => ({
              p: [
                [-8.6 + i * 1.15 + 0.3 * hash(i, 3), 0.1 + 0.5 * hash(i, 4)],
                [-8.2 + i * 1.15, 0.12 + 0.5 * hash(i, 4)],
              ],
              w: 0.03,
              c: shade(c, -0.55),
            })),
          },
        ],
        { craft: { ppu: 60, sil: 0 } },
      ),
      m = kit.piece(
        pre + 'undakAtas' + zu,
        [
          {
            p: S.rrect(-9, 0, 18, 13 + zu + 0.01, 0.01),
            c,
            c2: shade(c, -0.1),
            h: 0.15,
            r: 0.1,
            line: false,
            lip: false,
            stroke: Array.from({ length: 46 }, (_, i) => {
              const x = -8.4 + 16.8 * hash(i, 5),
                y = 0.2 + (12.4 + zu) * hash(i, 6);
              return {
                p: [
                  [x - 0.2, y],
                  [x + 0.2, y + 0.03],
                ],
                w: 0.03,
                c: i % 2 ? shade(c, 0.2) : shade(c, -0.3),
              };
            }),
          },
        ],
        { craft: { ppu: 50, sil: 0 } },
      );
    q.scale.y = tg;
    m.rotation.x = -Math.PI / 2;
    m.position.y = tg;
    A.add(q, m);
    A.position.z = zu;
    scene.add(A);
    gerak.push((t, g) => {
      A.visible = g > 0.02;
      A.scale.y = Math.max(0.02, g);
    });
  }
  let no = 0;
  for (const [nama, b] of Object.entries(bagian)) {
    const salah = Object.keys(b).filter((k) => !BAGIAN.includes(k));
    if (salah.length) throw new Error(`rancang: bagian "${nama}": "${salah.join(', ')}" tidak dikenal. Ada: ${BAGIAN.join(', ')}`);
    if (['langit', 'air', 'kabut'].includes(nama)) throw new Error(`rancang: "${nama}" nama khusus, pakai nama lain untuk bagian`);
    const jadi = b.lapis;
    if (!jadi?.length) throw new Error(`rancang: bagian "${nama}" butuh lapis: gambar sendiri dari naskah`);
    const kn = pre + nama,
      S0 = { ...KEADAAN, ...b.keadaan };
    P[nama] = { b, S: S0, awal: b.awal ?? 'utuh', salin: [] };
    if (!S0[P[nama].awal]) throw new Error(`rancang: ${nama}.awal "${b.awal}" tidak ada di keadaan`);
    (b.di ?? [[0, -3]]).forEach(([x, z, s = 1, o = {}], i) => {
      const g = new THREE.Group(),
        h = new THREE.Group(),
        q = o.balik ? -1 : 1,
        y = (o.y ?? 0) + (b.gantung ? 0 : naikDi(z)),
        jauh = b.jauh ?? z < -9,
        m = kit.piece(kn, jadi, {
          craft: { ppu: b.ppu ?? (jauh ? 36 : z > -2.5 ? 110 : z < -5 ? 62 : 80) },
          noShadow: jauh,
          mat: { cermin: true, ...(jauh ? { flat: 0.5 } : {}) },
        });
      g.add(h);
      h.add(m);
      if (jauh || b.nyala) m.material.uniforms.uGlow && (m.material.uniforms.uGlow.value = 1);
      g.position.set(x, y, z);
      let lidah = null;
      if (b.api) {
        const [ax, ay, as = 1] = b.api;
        lidah = kit.piece(
          'set.lidah',
          [
            {
              p: S.curve(
                [
                  [0, 0.62],
                  [0.12, 0.36],
                  [0.17, 0.16],
                  [0, 0],
                  [-0.17, 0.16],
                  [-0.1, 0.34],
                ],
                true,
                6,
              ),
              c: '#ffb23e',
              c2: '#ff7a2a',
              h: 0.6,
              r: 0.1,
              glow: 1,
              line: 0.4,
              lip: false,
            },
            {
              p: S.curve(
                [
                  [0, 0.36],
                  [0.07, 0.17],
                  [0, 0.05],
                  [-0.07, 0.17],
                ],
                true,
                5,
              ),
              c: '#fff3b8',
              h: 0.4,
              glow: 1,
              line: false,
              lip: false,
            },
          ],
          { craft: { ppu: 130 }, noShadow: true },
        );
        lidah.position.set(ax, ay, 0.03);
        lidah.userData.s = as;
        h.add(lidah);
      }
      let buka = 1;
      g.userData.set = (k) => {
        buka = k;
        g.userData.buka = k;
      };
      g.userData.biar = !!b.biar;
      if (W.buka && !jauh) W.buka.tambah(g, x, z, { jenis: b.jenisBuka ?? (s > 1.6 || z < -4.5 ? 'dinding' : 'kartu') });
      else scene.add(g);
      g.userData.set(1);
      W.isi[nama] ??= g;
      P[nama].salin.push({ lidah, g, h, m, x, y, z, s, q, i, r: (o.putar ?? 0) * R, seed: ++no });
    });
  }
  if (bulan) {
    const [c, x, y, r = 1.4] = Array.isArray(bulan) ? bulan : ['#f4efd4', -1.8, 8.2];
    const m = kit.piece(
      pre + 'bulan',
      [
        { p: S.ellipse(0, 0, r, r, 44), c, c2: shade(c, -0.12), h: 0.6, r: 0.5, glow: 0.7 },
        ...[
          [-0.35, 0.28, 0.2],
          [0.3, -0.2, 0.26],
          [0.1, 0.5, 0.12],
        ].map(([a, b, k]) => ({
          p: S.ellipse(a * r, b * r, k * r, k * r, 20),
          c: shade(c, -0.16),
          h: 0.2,
          line: false,
          lip: false,
          glow: 0.5,
        })),
      ],
      { craft: { ppu: 60 }, noShadow: true, mat: { flat: 1 } },
    );
    m.position.set(x, y, -22);
    scene.add(m);
  }
  if (bintang)
    for (let i = 0; i < 26; i++) {
      const m = kit.piece('latar.bintang', [{ p: S.star(0, 0, 0.11, 0.05, 5), c: '#fff6d8', h: 0.4, line: false, lip: false, glow: 0.8 }], {
        craft: { ppu: 70, sil: 0 },
        noShadow: true,
        mat: { flat: 1 },
      });
      m.position.set(-8 + 16 * hash(i, 1), 4.6 + 6.5 * hash(i, 2), -21.5);
      scene.add(m);
      gerak.push((t) => m.scale.setScalar(0.8 + 0.35 * Math.sin(t * 2 + i * 1.7)));
    }
  let naikAir = 0,
    tebal = 1;
  const muka = (z) => (air?.tinggi ?? -0.42) + 0.12 * Math.max(0, (air?.z?.[1] ?? 0) - z);
  if (air) {
    const { z: [z0, z1] = [-12, -2], n = 9, c = '#2c5d74', besar = 1 } = air;
    for (let i = 0; i < n; i++) {
      const z = z0 + ((z1 - z0) * i) / Math.max(1, n - 1),
        m = kit.piece(pre + 'air' + (i % 3), barisAir([c, shade(c, -0.14), shade(c, 0.1)][i % 3], '#dcebe6'), {
          craft: { ppu: 46, sil: 0 },
        });
      m.position.set(0, 0, z);
      scene.add(m);
      gerak.push((t, g) => {
        m.visible = g > 0.05;
        m.position.set(
          (((i * 0.37 - t * (0.5 * besar + 0.05 * i)) % 1.3) + 1.3) % 1.3,
          muka(z) + naikAir - 1.4 * (1 - g) + 0.1 * besar * Math.sin(t * (1.4 + 0.3 * besar) + i * 0.8),
          z,
        );
        m.rotation.z = 0.012 * besar * Math.sin(t * 1.4 + i);
      });
    }
  }
  if (kabut) {
    const [c, n = 7] = [kabut].flat();
    for (let i = 0; i < n; i++) {
      const m = kit.piece(
          pre + 'kabut',
          [{ p: S.scallop(0, 0, 3.2, 0.5, 15, 0.2), c, c2: shade(c, -0.12), h: 0.5, r: 0.3, line: 0.3, lip: 0.5, burn: 0.05 }],
          { craft: { ppu: 45, sil: 0 }, noShadow: true, mat: { flat: 0.6 } },
        ),
        x = -4 + 8 * hash(i, 7),
        z = -9 + i * 1.3;
      m.position.set(x, 0.05, z);
      scene.add(m);
      gerak.push((t, g) => {
        m.visible = g > 0.5 && i < n * tebal;
        m.position.x = ((x + t * 0.3 * (i % 2 ? 1 : -1) + 60) % 10) - 5;
      });
    }
  }
  if (dalamAir) {
    [-3.2, -1.4, 0.4, 2.2].forEach((x, i) => {
      const m = kit.piece(
        'set.sinar',
        [
          {
            p: [
              [-0.35, 9],
              [0.35, 9],
              [1.0, 0],
              [-0.7, 0],
            ],
            c: '#9fdcd6',
            c2: '#2f7a86',
            h: 0.1,
            line: false,
            lip: false,
            burn: 0,
            glow: 0.16,
          },
        ],
        { craft: { ppu: 30, sil: 0 }, noShadow: true, mat: { flat: 0.9 } },
      );
      m.scale.y = 1.6;
      scene.add(m);
      gerak.push((t, g, kam) => m.position.set(x + 0.25 * Math.sin(t * 0.8 + i), (kam?.[1] ?? 2) - 7, -9 - i * 0.3));
    });
    for (let i = 0; i < 40; i++) {
      const m = kit.piece(
        'butir.gelembung',
        () => [
          {
            p: [S.ellipse(0, 0, 0.16, 0.16, 24), S.ellipse(0, 0, 0.11, 0.11, 24)],
            c: '#d5f4f0',
            h: 0.6,
            r: 0.03,
            line: false,
            lip: false,
            burn: 0,
            glow: 0.8,
            drop: 0,
          },
        ],
        { noShadow: true, craft: { ppu: 90 } },
      );
      scene.add(m);
      gerak.push((t, g, kam) => {
        const u = (t * (0.25 + 0.2 * hash(i, 3)) + hash(i, 4)) % 1;
        m.position.set(-2.6 + 5.2 * hash(i, 1) + 0.15 * Math.sin(t * 4 + i), (kam?.[1] ?? 2) - 6 + 11 * u, -3 + 4.5 * hash(i, 2));
        m.scale.setScalar(0.35 + 0.8 * hash(i, 5));
      });
    }
  }
  const turun = jatuh ? jatuhan(kit, scene, { n: 45, jenis: jatuh }) : null;
  if (depan) W.depan = latarDepan(kit, scene, depan, { sisi: 'kiri', gelap: 0.35, masuk: 0.02 });
  const nol = { geser: [0, 0, 0], putar: 0, putarY: 0, skala: 1, nyala: 1, goyang: 0, rebah: 0 },
    campur = (a, b, k) => {
      const o = {};
      for (const n in nol) {
        const x = a[n] ?? nol[n],
          y = b[n] ?? nol[n];
        o[n] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : lerp(x, y, k);
      }
      return o;
    },
    T1 = new THREE.Color(),
    T2 = new THREE.Color();
  /** Nama keadaan yang salah ketahuan sebelum render. */
  W.kenal = (nama, k) => {
    if (nama === 'langit') return /^#[0-9a-f]{6}$/i.test(k);
    if (nama === 'air' || nama === 'kabut') return typeof k === 'number';
    return !!P[nama]?.S[k];
  };
  W.pilihan = (nama) => (P[nama] ? Object.keys(P[nama].S) : [...Object.keys(P), 'langit', 'air', 'kabut']);
  /** kini(nama) -> { dari, ke, t0, lama } dari SHOT.dunia, atau null kalau belum pernah berubah. */
  W.update = (t, u = 99, { kini = () => null, kam, butir } = {}) => {
    W.buka?.set(u);
    const g = lipat ? ramp(u, 0.7, 1.8) : 1,
      api = [];
    tint.copy(C1).lerp(C2, g);
    const kl = kini('langit');
    if (kl) {
      const f = (c) => (c ? T1.set(c) : C2);
      tint.copy(f(kl.dari));
      C3.set(kl.ke);
      tint.lerp(C3, ramp(t, kl.t0, kl.t0 + (kl.lama ?? 1.2)));
    }
    const ka = kini('air');
    naikAir = ka ? lerp(ka.dari ?? 0, ka.ke, ramp(t, ka.t0, ka.t0 + (ka.lama ?? 1.5))) : 0;
    const kk = kini('kabut');
    tebal = kk ? lerp(kk.dari ?? 1, kk.ke, ramp(t, kk.t0, kk.t0 + 1)) : 1;
    for (const f of gerak) f(t, g, kam);
    turun?.(t, g);
    for (const [nama, { b, S: Q, awal, salin }] of Object.entries(P)) {
      const k = kini(nama),
        A = Q[k?.dari ?? awal],
        B = k ? Q[k.ke] : null;
      for (const c of salin) {
        const { h, m, i, q, s } = c,
          t0 = (k?.t0 ?? 0) + i * (b.bertahap ?? 0),
          v = B ? t - t0 : 0,
          lama = k?.lama ?? (B?.lempar ? 0.01 : B?.rebah ? 0.5 : 0.28),
          kb = !B ? 0 : B.rebah || B.putar || B.putarY ? clamp(spring(v, { rise: lama, over: 0.08 }), 0, 1.15) : ramp(v, 0, lama),
          X = B ? campur(A, B, v <= 0 ? 0 : kb) : campur(A, A, 0),
          lm = B?.lempar && v > 0 ? B.lempar : !B && A.lempar ? A.lempar : k && A.lempar && v <= 0 ? A.lempar : null;
        let [gx, gy, gz] = X.geser,
          rz = X.putar * R;
        if (lm) {
          const w = B?.lempar ? v : 99,
            a = hash(c.seed, 3),
            vy = lm[1] * (0.75 + 0.5 * a),
            arah = salin.length > 1 ? Math.sign(c.x || (i % 2 ? 1 : -1)) : lm[0] < 0 ? -1 : 1,
            tj = Math.min(w, vy / 5 + 0.05),
            y0 = c.y;
          gx += arah * Math.abs(lm[0]) * (0.6 + 0.7 * hash(c.seed, 5)) * tj;
          gy += Math.max(-y0 + 0.08, vy * tj - 5 * tj * tj);
          gz += 0.7 * Math.min(tj, 0.8);
          rz += arah * lm[2] * R * (0.7 + 0.6 * a) * tj;
        }
        const buka = c.g.userData.buka ?? 1,
          sk = Math.max(0, X.skala),
          gy2 = X.goyang ? 0.09 * X.goyang * Math.sin(t * 7 + c.seed) : 0,
          ay = b.ayun ? -0.02 * b.ayun * angin(t, { x: c.x, z: c.z }) * (b.gantung ? 1.6 : 1) : 0;
        c.g.visible = buka > 0.004 && sk > 0.01;
        h.scale.set(q * s * sk, s * sk * (b.gantung ? Math.max(0.004, buka) : 1), s * sk);
        h.rotation.set(b.gantung ? 0 : (-(1 - buka) * Math.PI) / 2 - X.rebah * 1.45, X.putarY * R * q, c.r + (lm ? rz : rz * q) + gy2 + ay);
        h.position.set(lm ? gx : gx * q, gy + (b.apung ? muka(c.z) + naikAir + 0.05 + 0.1 * Math.sin(t * 1.6 + c.x) : 0), gz);
        if (b.apung) h.rotation.z += 0.03 * Math.sin(t * 1.3 + c.x);
        const uT = m.material.uniforms.uTint?.value;
        if (uT) {
          uT.set(A.tint ?? '#ffffff');
          if (B) {
            T2.set(B.tint ?? '#ffffff');
            uT.lerp(T2, v <= 0 ? 0 : ramp(v, 0, Math.max(lama, 0.6)));
          }
        }
        const ny = b.nyala ? { warna: '#ffae4f', kuat: 2.2, jari: 5.5, y: 0.6, ...(b.nyala === true ? {} : b.nyala) } : null,
          f = 1 + 0.12 * noise1(t * 6, c.seed + 3) + 0.06 * noise1(t * 15, c.seed + 9),
          n = X.nyala * (sk > 0.05 ? 1 : 0);
        if (m.material.uniforms.uGlow && (ny || b.terang)) m.material.uniforms.uGlow.value = Math.max(0, n) * (ny ? f : 1);
        if (c.lidah) {
          c.lidah.visible = n > 0.03;
          const q1 = c.lidah.userData.s;
          c.lidah.scale.set(1.2 * q1 * Math.sqrt(Math.max(0, n)), 1.3 * q1 * Math.max(0.01, n) * f, 1);
          c.lidah.rotation.z = 0.08 * Math.sin(t * 4.3 + c.seed);
        }
        if (ny && n * g > 0.03)
          api.push({
            p: [c.x + gx, c.y + gy + ny.y * s * (b.gantung ? -1 : 1), c.z + gz + 0.6],
            c: ny.warna,
            i: ny.kuat * n * f * g,
            r: ny.jari,
            sebab: nama + i,
            z: c.z,
          });
        if (butir && B?.serpih && v > 0 && v < 2.6)
          butir(t0, {
            jenis: B.serpih,
            at: [c.x, c.y + (b.gantung ? -0.8 : 1.1) * s, c.z + 0.4],
            n: salin.length > 3 ? 8 : 18,
            warna: ['serpih', 'batu', 'debu'].includes(B.serpih) ? b.serpih : undefined,
            seed: c.seed,
          });
      }
    }
    return { gelap: g, lamps: [...api.sort((a, b) => b.z - a.z), ...lamps.map((l) => ({ ...l, i: l.i * g }))] };
  };
  return W;
}
