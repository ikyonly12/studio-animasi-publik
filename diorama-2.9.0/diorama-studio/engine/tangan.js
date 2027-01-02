// Tangan kain: tiga jari dan satu jempol, dua lapis. Lapis belakang di balik benda, lapis depan (jari) di atas benda, jadi benda benar-benar digenggam.
// Ruang gambar: pergelangan di (0, 0), jari ke -y, jempol di sisi -x. Titik pegang selalu PEGANG, sama untuk semua bentuk.
import * as THREE from 'three';
import * as S from './shapes.js';
import { shade, mix, smooth } from './util.js';
export const PEGANG = [0, -0.11];
const cap = S.capsule,
  cv = S.curve;
const kulit = (w) => {
  const t = { c: w.k1, h: 0.75, r: 0.045, lip: 0.45, drop: 0.7, dropR: 0.5 },
    gelap = shade(w.k1, -0.1),
    garis = shade(w.k2, -0.28);
  const jari = (x0, y0, x1, y1, r = 0.043, c = w.k1) => ({ p: cap(x0, y0, x1, y1, r, r * 0.9), ...t, c }),
    telapak = (x, y, rx, ry, c = w.k1) => ({ p: S.ellipse(x, y, rx, ry, 26), ...t, c, c2: w.k2, r: 0.09 }),
    lipat = (P, q = 0.013) => ({ p: P, w: q, c: garis, dent: 0.8 });
  return { t, gelap, garis, jari, telapak, lipat, kuku: mix(w.k1, '#fff3e0', 0.35) };
};
/** Tiap bentuk = { belakang: lapis, depan: lapis }; salah satu boleh kosong. */
export const BENTUK = {
  // menggantung santai: jari rapat sedikit menekuk, ujungnya bertangga
  lepas: (w) => {
    const { jari, telapak, lipat } = kulit(w);
    return {
      depan: [
        jari(0.062, -0.11, 0.05, -0.215),
        jari(-0.05, -0.12, -0.062, -0.225, 0.043),
        jari(0.004, -0.12, -0.008, -0.25, 0.045),
        { ...telapak(0, -0.075, 0.105, 0.1), stroke: [] },
        jari(-0.075, -0.05, -0.115, -0.15, 0.041),
        {
          stroke: [
            lipat([
              [0.03, -0.135],
              [0.025, -0.2],
            ]),
            lipat([
              [-0.034, -0.145],
              [-0.036, -0.205],
            ]),
          ],
        },
      ],
    };
  },
  // telapak terbuka, jari mekar: menyapa, kaget, menolak
  buka: (w) => {
    const { jari, telapak, lipat } = kulit(w);
    return {
      depan: [
        jari(0.055, -0.1, 0.135, -0.235, 0.044),
        jari(0.0, -0.11, 0.012, -0.275, 0.046),
        jari(-0.05, -0.1, -0.105, -0.24, 0.044),
        jari(-0.07, -0.045, -0.2, -0.105, 0.043),
        telapak(0, -0.075, 0.108, 0.1),
        {
          stroke: [
            lipat(
              cv(
                [
                  [-0.05, -0.035],
                  [-0.03, -0.085],
                  [-0.055, -0.12],
                ],
                false,
              ),
            ),
          ],
        },
      ],
    };
  },
  // kepal: bola kain dengan tiga gulungan jari dan jempol melintang
  kepal: (w) => {
    const { jari, telapak, gelap, lipat } = kulit(w);
    return {
      depan: [
        telapak(0, -0.085, 0.122, 0.112),
        jari(-0.062, -0.15, -0.058, -0.1, 0.045),
        jari(0.006, -0.162, 0.008, -0.105, 0.047),
        jari(0.072, -0.148, 0.068, -0.1, 0.043),
        jari(-0.092, -0.052, 0.035, -0.082, 0.041, mix(w.k1, gelap, 0.15)),
        {
          stroke: [
            lipat([
              [-0.028, -0.12],
              [-0.026, -0.17],
            ]),
            lipat([
              [0.041, -0.12],
              [0.04, -0.168],
            ]),
          ],
        },
      ],
    };
  },
  // tunjuk: kepal dengan satu jari panjang di sisi jempol
  tunjuk: (w) => {
    const { jari, telapak, lipat } = kulit(w);
    return {
      depan: [
        jari(-0.055, -0.1, -0.06, -0.305, 0.045),
        telapak(0.004, -0.082, 0.112, 0.1),
        jari(0.016, -0.15, 0.014, -0.105, 0.045),
        jari(0.074, -0.138, 0.068, -0.098, 0.042),
        jari(-0.09, -0.045, 0.012, -0.085, 0.039),
        {
          stroke: [
            lipat([
              [0.046, -0.118],
              [0.045, -0.162],
            ]),
          ],
        },
      ],
    };
  },
  // genggam: batang atau gagang melintang di titik pegang; tiga jari melingkar menutupnya
  genggam: (w) => {
    const { jari, telapak, lipat } = kulit(w);
    return {
      belakang: [telapak(0, -0.08, 0.112, 0.105), jari(-0.07, -0.06, -0.118, -0.125, 0.04)],
      depan: [
        telapak(0.004, -0.05, 0.1, 0.062),
        jari(-0.06, -0.06, -0.062, -0.155, 0.044),
        jari(0.006, -0.06, 0.006, -0.17, 0.046),
        jari(0.07, -0.06, 0.068, -0.152, 0.042),
        {
          stroke: [
            lipat([
              [-0.028, -0.085],
              [-0.028, -0.155],
            ]),
            lipat([
              [0.039, -0.085],
              [0.038, -0.155],
            ]),
          ],
        },
      ],
    };
  },
  // pegang: benda lebar (cangkir, buku, roti); punggung tangan dan jari terentang di depan benda, jempol di baliknya
  pegang: (w) => {
    const { jari, telapak, lipat } = kulit(w);
    return {
      belakang: [jari(-0.05, -0.05, -0.165, -0.13, 0.044), telapak(0, -0.06, 0.09, 0.075)],
      depan: [
        jari(0.055, -0.07, 0.1, -0.2, 0.042),
        jari(0.0, -0.08, 0.012, -0.232, 0.045),
        jari(-0.052, -0.07, -0.075, -0.205, 0.043),
        telapak(0.002, -0.052, 0.1, 0.075),
        {
          stroke: [
            lipat([
              [0.03, -0.1],
              [0.04, -0.15],
            ]),
            lipat([
              [-0.028, -0.1],
              [-0.032, -0.15],
            ]),
          ],
        },
      ],
    };
  },
  // tadah: dilihat dari samping, cekungan terbuka ke sisi jempol; jadi menghadap atas saat tangan mendatar
  tadah: (w) => {
    const { t, jari, lipat } = kulit(w);
    return {
      belakang: [jari(0.02, -0.17, -0.07, -0.272, 0.04), jari(0.0, -0.04, -0.115, -0.03, 0.041)],
      depan: [
        {
          p: cv(
            [
              [-0.05, 0.005],
              [0.06, 0.01],
              [0.118, -0.07],
              [0.105, -0.18],
              [0.03, -0.262],
              [-0.055, -0.3],
              [-0.088, -0.268],
              [-0.03, -0.215],
              [0.012, -0.15],
              [0.005, -0.085],
              [-0.045, -0.055],
            ],
            true,
            6,
          ),
          ...t,
          c2: w.k2,
          r: 0.07,
          stroke: [
            lipat(
              cv(
                [
                  [0.045, -0.215],
                  [0.0, -0.25],
                  [-0.045, -0.272],
                ],
                false,
              ),
            ),
            lipat(
              cv(
                [
                  [0.075, -0.16],
                  [0.04, -0.205],
                  [0.0, -0.23],
                ],
                false,
              ),
            ),
          ],
        },
      ],
    };
  },
};
export const NAMA_TANGAN = Object.keys(BENTUK);
/** Letak benda per bentuk: tadah menaruh benda di cekungan, pegang menjauhkan pusat benda lebar supaya bendanya tetap terlihat, yang lain tepat di titik pegang. x negatif = sisi jempol. */
const GESER = { tadah: [-0.055, -0.13], pegang: [0, -0.2] };

/** Sisi jempol dari arah tangan w (radian, 0 = jari ke bawah, positif = berputar ke luar badan untuk tangan ini). -1 = ke dalam. Saat jari mendatar jempolnya di atas, saat tangan terangkat jempolnya ke arah kepala. Nilai di antaranya = tangan sedang memuntir (terlihat menipis). */
export function sisiJempol(w) {
  const T = Math.PI * 2,
    a = w - Math.floor((w + Math.PI * 0.75) / T) * T,
    g = Math.PI / 180,
    naik = smooth((a - 38 * g) / (9 * g)),
    balik = smooth((a - 221 * g) / (4 * g));
  return -1 + 2 * naik * (1 - balik);
}

/** Pasang semua bentuk tangan ke sendi `induk`. Kembali { atur(nama, w), pegang, gantung }. s = 1 (A) atau -1 (B). */
export function pasangTangan(b, n, s, induk, w, o, besar = 1) {
  const bl = b.part('tanganBlk' + n, induk, [0, 0, -0.006]),
    dp = b.part('tanganDpn' + n, induk, [0, 0, 0.034]),
    set = {};
  bl.scale.setScalar(besar);
  dp.scale.setScalar(besar);
  for (const [nama, f] of Object.entries(BENTUK)) {
    const q = f(w);
    set[nama] = [];
    for (const [lapis, g] of [
      ['belakang', bl],
      ['depan', dp],
    ])
      if (q[lapis]) {
        const m = b.k.piece(`${b.name}.tangan.${nama}.${lapis}`, q[lapis], o),
          c = b.k.piece(`${b.name}.tangan.${nama}.${lapis}`, q[lapis], o);
        c.geometry = cermin(c.geometry);
        m.visible = c.visible = false;
        g.add(m, c);
        set[nama].push([m, c]);
      }
  }
  // pegang ikut putaran telapak; gantung titiknya sama tapi selalu tegak lurus dunia (lentera, ember, tas)
  const pegang = b.part('pegang' + n, induk, [0, PEGANG[1] * besar, 0.012]),
    gantung = b.part('gantung' + n, induk, [0, PEGANG[1] * besar, 0.012]);
  return {
    pegang,
    gantung,
    atur(nama, arah, balik = 1) {
      if (!set[nama]) throw new Error(`${b.name}: tangan "${nama}" tidak ada. Ada: ${NAMA_TANGAN.join(', ')}`);
      const j = sisiJempol(arah * s) * s * balik,
        sx = Math.max(0.5, Math.abs(j));
      for (const k in set)
        for (const [m, c] of set[k]) {
          m.visible = k === nama && j <= 0;
          c.visible = k === nama && j > 0;
          m.scale.x = c.scale.x = sx;
        }
      const [x, y] = GESER[nama] ?? PEGANG;
      for (const g of [pegang, gantung]) g.position.set(-x * Math.sign(j || -1) * besar, y * besar, 0.012);
    },
  };
}
/** Salinan geometri yang dicerminkan kiri-kanan dengan urutan segitiga dibalik, supaya mukanya tetap menghadap kamera dan kena cahaya. */
export function cermin(g) {
  const c = g.clone(),
    p = c.attributes.position,
    ix = Array.from(c.index.array);
  for (let i = 0; i < p.count; i++) p.setX(i, -p.getX(i));
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  c.setIndex(ix);
  c.userData.cermin = true;
  return c;
}
/** Kain yang bisa ditekuk: kisi n x m di atas satu kepingan. ubah(f) memindahkan tiap titik (x, y diam) -> [x, y, z]. */
export function kain(mesh, n = 8, m = 14) {
  const g0 = mesh.geometry;
  g0.computeBoundingBox();
  const B = g0.boundingBox,
    w = B.max.x - B.min.x,
    h = B.max.y - B.min.y,
    g = new THREE.PlaneGeometry(w, h, n, m);
  g.translate(B.min.x + w / 2, B.min.y + h / 2, 0);
  mesh.geometry = g;
  mesh.frustumCulled = false;
  const p = g.attributes.position,
    d = p.array.slice();
  return {
    mesh,
    ubah(f) {
      for (let i = 0; i < p.count; i++) {
        const q = f(d[i * 3], d[i * 3 + 1]);
        p.setXYZ(i, q[0], q[1], q[2] ?? 0);
      }
      p.needsUpdate = true;
    },
  };
}
