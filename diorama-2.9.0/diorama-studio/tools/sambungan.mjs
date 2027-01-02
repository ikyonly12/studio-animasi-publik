// node tools/sambungan.mjs --scene X [--format portrait] [--rinci] : akhir shot N dibandingkan dengan awal shot N+1, lalu kartu shot dicocokkan dengan yang sebenarnya terlihat. Tanpa merender gambar.
// Film harus mengembalikan { atur, cam, orang, monster?, benda? } dari create(). Ukurannya dari titik sendi dan kotak benda; tokoh yang tertutup benda lain tetap dihitung terlihat.
// Bagian hitungan (ukur, nilaiSambungan, nilaiKartu, periksaSambungan) murni three.js, jadi bisa diuji dengan film tiruan tanpa GL.
import './x.mjs';
import { parseArgs } from 'node:util';
import { resolve, join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { keadaan } from '../engine/sutradara.js';
/** Batas [tegur, gagal]. geser: bagian layar. ukuran: selisih nisbi. sendi: derajat. hadap: bagian lebar kepala. Di kerangka, geser 4% dan ukuran 10% saja sudah terlihat berwajah dua; ini patokan dari satu film, bukan hasil uji penonton. */
export const BATAS = {
  lebur: { geser: [0.02, 0.035], ukuran: [0.05, 0.1], sendi: [12, 28], hadap: [0.12, 0.3] },
  sela: { geser: [0.07, 0.14], ukuran: [0.06, 0.15], sendi: [26, 45], hadap: [0.12, 0.3] },
  hanyut: 0.03,
  terang: [0.12, 0.3],
  tangan: 0.4,
  sisi: 0.04,
};
const akar = (o) => {
    while (o.parent) o = o.parent;
    return o;
  },
  tampil = (o) => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  },
  v = new THREE.Vector3(),
  derajat = 180 / Math.PI,
  bulat = (x, d = 2) => +x.toFixed(d),
  persen = (x) => `${Math.round(x * 100)}%`;
/** Kotak benda di layar: [kiri, atas, kanan, bawah] dalam bagian layar (0..1), atau null kalau di belakang kamera atau kosong. */
function kotak(obj, cam) {
  let k = null;
  obj.updateWorldMatrix(true, true);
  obj.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y])
        for (const z of b.min.z === b.max.z ? [b.min.z] : [b.min.z, b.max.z]) {
          v.set(x, y, z).applyMatrix4(o.matrixWorld);
          if (v.clone().applyMatrix4(cam.matrixWorldInverse).z > -cam.near) continue;
          v.project(cam);
          const p = [v.x / 2 + 0.5, 0.5 - v.y / 2];
          k = k ? [Math.min(k[0], p[0]), Math.min(k[1], p[1]), Math.max(k[2], p[0]), Math.max(k[3], p[1])] : [...p, ...p];
        }
  });
  return k;
}
const luas = (k) => Math.max(0, k[2] - k[0]) * Math.max(0, k[3] - k[1]),
  dalam = (k) => luas([Math.max(0, k[0]), Math.max(0, k[1]), Math.min(1, k[2]), Math.min(1, k[3])]) / Math.max(1e-9, luas(k));
const lum = (c) =>
  typeof c === 'string'
    ? (0.2126 * parseInt(c.slice(1, 3), 16) + 0.7152 * parseInt(c.slice(3, 5), 16) + 0.0722 * parseInt(c.slice(5, 7), 16)) / 255
    : 0;
/** Perkiraan terang satu suasana: paparan x jumlah lampu besar. Cuma untuk membandingkan dua frame, bukan terang piksel. */
export const terang = (look) =>
  look
    ? (look.exp ?? 1) *
      ['key', 'fill', 'sky', 'ground'].reduce((s, q) => s + (Array.isArray(look[q]) ? lum(look[q][0]) * look[q][1] : 0), 0)
    : null;
/** Potret keadaan film sesudah atur(). bahan = argumen studio.render kalau ada ({ scene, look }), dipakai untuk memilih dunia yang aktif dan membaca cahaya. */
export function ukur(film, bahan = {}) {
  const cam = film.cam,
    hasil = { tokoh: {}, benda: {}, terang: terang(bahan.look) };
  cam.updateMatrixWorld();
  const aktif = (o) => {
    const a = akar(o);
    return a.isScene && (!bahan.scene || a === bahan.scene) && tampil(o);
  };
  const boneka = { ...film.orang, ...film.monster };
  for (const [nama, b] of Object.entries(boneka)) {
    if (!b?.root || !aktif(b.root)) continue;
    b.root.updateWorldMatrix(true, true);
    const muka = b.j?.muka ?? b.j?.kepala ?? b.root,
      k = kotak(muka, cam);
    if (!k) continue;
    const p = [(k[0] + k[2]) / 2, (k[1] + k[3]) / 2],
      sendi = {};
    for (const [n, j] of Object.entries(b.j ?? {}))
      if (!b.sets?.[n] && !/^(mata|pupil|alis|sklera|kelopak|pipi|mulut|kerut|telinga|kuping|cambang)/.test(n) && tampil(j))
        sendi[n] = j.rotation.z * derajat;
    const kep = b.j?.kepala?.getWorldPosition(new THREE.Vector3()),
      hid = (b.j?.hidung ?? b.j?.moncong)?.getWorldPosition(new THREE.Vector3()),
      lebar = Math.max(1e-6, k[2] - k[0]);
    let hadap = null;
    if (kep && hid) {
      const a = kep.project(cam).x,
        c = hid.project(cam).x;
      hadap = (c - a) / 2 / lebar;
    }
    hasil.tokoh[nama] = {
      p,
      tinggi: k[3] - k[1],
      kotak: k,
      terlihat: dalam(k),
      sendi,
      hadap,
      dunia: b.root.getWorldPosition(new THREE.Vector3()).toArray(),
      monster: !film.orang?.[nama],
    };
  }
  for (const [nama, o] of Object.entries(film.benda ?? {})) {
    const g = o?.root ?? o;
    if (!g?.isObject3D || !aktif(g)) continue;
    const k = kotak(g, cam);
    if (!k) continue;
    let pegang = null;
    for (const [siapa, b] of Object.entries(boneka)) {
      for (let q = g.parent; q && !pegang; q = q.parent) {
        const n = Object.entries(b.j ?? {}).find(([, j]) => j === q);
        if (n) pegang = `${siapa}.${n[0]}`;
      }
      if (pegang) break;
    }
    if (!pegang) {
      const c = g.getWorldPosition(new THREE.Vector3());
      let d0 = BATAS.tangan;
      for (const siapa of Object.keys(hasil.tokoh))
        for (const n of ['lenAT', 'lenBT']) {
          const j = boneka[siapa].j?.[n];
          if (!j) continue;
          const d = j.getWorldPosition(new THREE.Vector3()).distanceTo(c);
          if (d < d0) {
            d0 = d;
            pegang = `${siapa}.${n}`;
          }
        }
    }
    hasil.benda[nama] = { p: [(k[0] + k[2]) / 2, (k[1] + k[3]) / 2], tinggi: k[3] - k[1], terlihat: dalam(k), pegang };
  }
  return hasil;
}
const tampak = (q) => !!q && q.terlihat > 0.25,
  nisbi = (a, b) => Math.max(a, b) / Math.max(1e-6, Math.min(a, b)) - 1;
/** Bandingkan dua potret. jenis: 'lebur' (juga kain, sobek, bentuk), 'potong', atau 'sela' (batas shot di dalam take). laju = gerak per frame tiap tokoh sebelum dan sesudah, setengah = separuh lama lebur dalam frame. */
export function nilaiSambungan(
  a,
  b,
  { jenis = 'lebur', riwayatBerubah = [], laju, setengah = 0, beraksi = false, terangBeda = jenis === 'sela' } = {},
) {
  const hasil = [],
    tulis = (tingkat, siapa, pesan) => hasil.push({ tingkat, siapa, pesan }),
    B = BATAS[jenis === 'sela' ? 'sela' : 'lebur'];
  const nilai = (x, batas, siapa, lunak, pesan) => {
    if (x >= batas[1] && !lunak) tulis('gagal', siapa, pesan);
    else if (x >= batas[0]) tulis('tegur', siapa, pesan);
  };
  for (const siapa of Object.keys(a.tokoh).filter((n) => tampak(a.tokoh[n]) && tampak(b.tokoh[n]))) {
    const p = a.tokoh[siapa],
      q = b.tokoh[siapa],
      geser = Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1]),
      besar = nisbi(p.tinggi, q.tinggi);
    if (jenis === 'potong') {
      if (geser < 0.06 && besar < 0.2)
        tulis(
          'tegur',
          siapa,
          `letak dan ukurannya hampir sama di kedua sisi potongan keras: terbaca seperti film yang meloncat, bukan kejutan`,
        );
      else if ((p.p[0] - 0.5) * (q.p[0] - 0.5) < 0 && Math.abs(q.p[0] - p.p[0]) > 0.25)
        tulis('tegur', siapa, `pindah sisi layar (${persen(p.p[0])} ke ${persen(q.p[0])}) saat dipotong`);
      continue;
    }
    // Gambar yang dibuka bahan (kain, sobek, bentuk) tidak menumpuk dua gambar: cukup ditegur. Monster juga, kecuali kepalanya utuh di kedua gambar, karena saat itu dobelnya jelas terlihat
    const lunak = beraksi || (p.monster && Math.min(p.terlihat, q.terlihat) < 0.7) || (jenis !== 'lebur' && jenis !== 'sela'),
      akibat = jenis === 'sela' ? 'meloncat dalam satu frame' : jenis === 'lebur' ? 'bisa terlihat dobel' : 'terasa berganti orang';
    nilai(
      geser,
      B.geser,
      siapa,
      lunak,
      `bergeser ${persen(geser)} layar (${p.p.map(persen).join(', ')} ke ${q.p.map(persen).join(', ')}): ${akibat}`,
    );
    nilai(
      besar,
      B.ukuran,
      siapa,
      lunak,
      `ukurannya beda ${persen(besar)} (${persen(p.tinggi)} ke ${persen(q.tinggi)} tinggi layar): ${akibat}`,
    );
    const S = Object.keys(p.sendi)
      .filter((n) => n in q.sendi)
      .map((n) => {
        const d = Math.abs(p.sendi[n] - q.sendi[n]) % 360;
        return [Math.min(d, 360 - d), n];
      })
      .sort((x, y) => y[0] - x[0]);
    if (S.length)
      nilai(
        S[0][0],
        B.sendi,
        siapa,
        lunak,
        `pose beda, terbesar di ${S.filter((s) => s[0] >= B.sendi[0])
          .slice(0, 3)
          .map(([d, n]) => `${n} ${Math.round(d)} derajat`)
          .join(', ')}: ${akibat}`,
      );
    if (p.hadap !== null && q.hadap !== null)
      nilai(Math.abs(p.hadap - q.hadap), B.hadap, siapa, lunak, `wajahnya berganti arah (${arah(p.hadap)} ke ${arah(q.hadap)}): ${akibat}`);
    const l = laju?.[siapa];
    if (l && jenis === 'lebur') {
      const h = Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) * setengah;
      if (h > BATAS.hanyut)
        tulis(
          'tegur',
          siapa,
          `cocok di tengah lebur, tetapi geraknya berbeda sehingga selisih sampai ${persen(h)} layar di ujungnya. Samakan arah dan laju kamera`,
        );
    }
  }
  for (const n of new Set([...Object.keys(a.benda), ...Object.keys(b.benda)])) {
    const p = a.benda[n],
      q = b.benda[n],
      sah = riwayatBerubah.includes(n);
    if (sah) continue;
    const pemilik = (x) => x?.pegang?.split('.')[0];
    if (p?.pegang && !q && tampak(b.tokoh[pemilik(p)]))
      tulis(
        'gagal',
        n,
        `dipegang ${pemilik(p)} di akhir shot, lalu hilang padahal ${pemilik(p)} masih terlihat. Kalau disengaja, tulis di RIWAYAT`,
      );
    else if (q?.pegang && !p && tampak(a.tokoh[pemilik(q)]))
      tulis('gagal', n, `tiba-tiba ada di tangan ${pemilik(q)}. Perlihatkan dia mengambilnya, atau tulis sebabnya di RIWAYAT`);
    else if (p && q && p.pegang !== q.pegang)
      tulis(
        'tegur',
        n,
        `berpindah dari ${p.pegang ?? 'lepas'} ke ${q.pegang ?? 'lepas'} tepat di sambungan. Kalau disengaja, tulis di RIWAYAT`,
      );
  }
  if (a.terang && b.terang) {
    const d = nisbi(a.terang, b.terang);
    if (terangBeda) nilai(d, BATAS.terang, 'cahaya', false, `terang meloncat ${persen(d)} dalam satu frame di tempat yang sama`);
    else if (jenis !== 'potong' && d > 1.2)
      tulis('tegur', 'cahaya', `terang kedua tempat berbeda ${persen(d)}: lebur akan terlihat berkedip`);
  }
  return hasil;
}
const arah = (h) => (h > 0.06 ? 'kanan' : h < -0.06 ? 'kiri' : 'depan');
/** Kartu shot melawan potret awal, tengah, akhir shot itu: `lihat` harus ada di gambar, `sisi` harus cocok dengan proyeksi, benda yang ditulis di tangan harus dipegang. */
export function nilaiKartu(k, potret, { nama = [], keadaanBenda = {} } = {}) {
  const hasil = [],
    tulis = (tingkat, siapa, pesan) => hasil.push({ tingkat, siapa, pesan }),
    di = (n) => potret.map((x) => x.tokoh[n] ?? x.benda[n]).filter(tampak),
    tengah = (n) => {
      const L = di(n)
        .map((q) => q.p[0])
        .sort((a, b) => a - b);
      return L.length ? L[L.length >> 1] : null;
    };
  for (const n of [k?.lihat ?? []].flat())
    if (!nama.includes(n))
      tulis(
        'tegur',
        n,
        `kartu.lihat "${n}" bukan tokoh, monster, atau benda film ini, jadi tidak bisa diperiksa. Yang ada: ${nama.join(', ') || '(kosong)'}`,
      );
    else if (!di(n).length)
      tulis('gagal', n, 'seharusnya dilihat penonton (kartu.lihat), tetapi tidak ada di gambar pada awal, tengah, maupun akhir shot');
  const S = Object.entries(k?.sisi ?? {}),
    X = Object.fromEntries(S.map(([n]) => [n, tengah(n)])),
    urut = { kiri: 0, tengah: 1, kanan: 2 };
  for (const [n, s] of S) {
    const x = X[n];
    if (!nama.includes(n)) {
      tulis('tegur', n, `kartu.sisi menyebut "${n}" yang tidak ada di film. Yang ada: ${nama.join(', ') || '(kosong)'}`);
      continue;
    }
    if (x === null) {
      tulis('gagal', n, `kartu.sisi bilang ${s}, tetapi dia tidak terlihat di shot ini`);
      continue;
    }
    const benar = s === 'kiri' ? x < 0.5 + BATAS.sisi : s === 'kanan' ? x > 0.5 - BATAS.sisi : Math.abs(x - 0.5) < 0.17;
    if (benar) continue;
    const lain = S.filter(([m]) => m !== n && X[m] !== null && S.find((q) => q[0] === m)[1] !== s),
      urutBenar = lain.length > 0 && lain.every(([m, r]) => (x - X[m]) * (urut[s] - urut[r]) > 0);
    tulis(
      urutBenar || s === 'tengah' ? 'tegur' : 'gagal',
      n,
      `kartu.sisi bilang ${s}, sebenarnya di ${persen(x)} dari kiri layar${urutBenar ? ' (urutannya terhadap tokoh lain sudah benar)' : ''}`,
    );
  }
  for (const [n, s] of Object.entries(keadaanBenda)) {
    const L = potret.map((x) => x.benda[n]).filter(Boolean);
    if (!nama.includes(n) || !/di tangan|dipegang|digenggam/i.test(s ?? '')) continue;
    if (!L.some((q) => q.pegang))
      tulis('tegur', n, `RIWAYAT bilang "${s}", tetapi tidak ada tangan yang memegangnya di awal, tengah, maupun akhir shot`);
  }
  return hasil;
}
/** Periksa seluruh film. ambil(n, take?) menata frame n lalu mengembalikan bahan render ({ scene, look }) kalau bisa; bawaannya film.atur. Mengembalikan { hasil, angka }. */
export function periksaSambungan(
  film,
  mod,
  {
    ambil = (n) => {
      (film.atur ?? film.frame)(n);
      return {};
    },
  } = {},
) {
  const { ADEGAN, meta, PINDAH = [], KARTU, RIWAYAT, SHOTS = [] } = mod,
    f = (t) => Math.round(t * meta.fps),
    hasil = [],
    angka = [],
    A = ADEGAN ?? SHOTS.map(([n, a]) => [a, n, '']),
    akhir = f(meta.duration),
    nama = Object.keys({ ...film.orang, ...film.monster, ...film.benda });
  const potret = (n, take) => {
      const bahan = ambil(n, take) ?? {};
      return ukur(film, bahan);
    },
    masuk = (i) =>
      PINDAH.find((p) => Math.abs(p[0] - A[i][0]) < 1e-3) ??
      (A[i][1] !== A[i - 1][1]
        ? [A[i][0], ADEGAN && PINDAH.length ? 'lebur' : 'potong']
        : SHOTS.some((s, k) => k && Math.abs(s[1] - A[i][0]) < 1e-3)
          ? [A[i][0], 'potong']
          : null),
    tepi = (i) => {
      const p = i > 0 && i < A.length ? masuk(i) : null;
      return p && p[1] !== 'potong' ? Math.max(1, f((p[3] ?? (p[1] === 'lebur' ? 0.5 : 0.7)) / 2)) : 0;
    };
  A.forEach(([t, tempat], i) => {
    const n = f(t),
      selesai = i + 1 < A.length ? f(A[i + 1][0]) : akhir;
    if (i) {
      const p = masuk(i),
        jenis = p?.[1] ?? 'sela',
        h = tepi(i),
        take = mod.TAKE?.findIndex((k) => Math.abs(k.a - t) < 1e-3) ?? -1,
        catat = (L) => {
          for (const x of L)
            if (!hasil.some((y) => y.t === t && y.siapa === x.siapa && y.pesan.split(' ')[0] === x.pesan.split(' ')[0]))
              hasil.push({ t, shot: i + 1, jenis, ...x });
        };
      const beraksi = !!(mod.SHOT?.[i]?.aksi || mod.SHOT?.[i - 1]?.aksi) && jenis !== 'sela',
        riwayatBerubah = Object.keys(RIWAYAT ?? {}).filter((b) => Array.isArray(RIWAYAT[b]) && RIWAYAT[b].some((r) => r[0] === i + 1)),
        beda = (x, y, d) =>
          Object.fromEntries(
            Object.keys(x.tokoh)
              .filter((s) => y.tokoh[s])
              .map((s) => [s, [0, 1].map((q) => (y.tokoh[s].p[q] - x.tokoh[s].p[q]) / d)]),
          );
      // Dengan film.aturTake kedua gambar yang bertumpuk diukur di frame yang sama, di awal, tengah, dan akhir lebur. Tanpa itu dipakai frame terakhir sisi lama dan frame pertama sisi baru.
      if (film.aturTake && h && take > 0) {
        for (const m of [n, n - h + 1, n + h - 2])
          catat(nilaiSambungan(potret(m, take - 1), potret(m, take), { jenis, riwayatBerubah, beraksi }));
      } else {
        const a0 = potret(Math.max(0, n - 4)),
          a = potret(n - 1),
          b = potret(n),
          b1 = potret(Math.min(akhir - 1, n + 3)),
          v0 = beda(a0, a, 3),
          v1 = beda(b, b1, 3);
        catat(
          nilaiSambungan(a, b, {
            jenis,
            riwayatBerubah,
            beraksi,
            setengah: h,
            laju: Object.fromEntries(
              Object.keys(v0)
                .filter((s) => v1[s])
                .map((s) => [s, [v0[s], v1[s]]]),
            ),
          }),
        );
      }
    }
    const a = n + (i ? tepi(i) : 0) + 1,
      b = selesai - tepi(i + 1) - 2,
      aksiku = !!mod.SHOT?.[i]?.aksi,
      P = (aksiku ? [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1].map((k) => a + k * (b - a)) : [a, (a + b) / 2, b]).map((x) =>
        potret(Math.max(n, Math.min(akhir - 1, Math.round(x)))),
      );
    angka.push({ shot: i + 1, t, tempat, potret: P });
    if (KARTU?.[i])
      for (const x of nilaiKartu(KARTU[i], P, {
        nama,
        keadaanBenda: Object.fromEntries(
          Object.keys(RIWAYAT ?? {}).map((q) => [q, Array.isArray(RIWAYAT[q]) ? keadaan(RIWAYAT, q, i + 1)?.teks : null]),
        ),
      }))
        hasil.push({ t, shot: i + 1, jenis: 'kartu', ...x });
  });
  return { hasil, angka };
}
export const teksHasil = (x) =>
  `${x.tingkat === 'gagal' ? 'GAGAL ' : 'tegur '} shot ${x.shot} (detik ${x.t}, ${x.jenis === 'sela' ? 'take yang sama' : x.jenis}) ${x.siapa}: ${x.pesan}`;
/** Letak dan ukuran tiap tokoh per shot, untuk mengisi atau membetulkan kartu. */
export const teksAngka = (angka) =>
  angka
    .map(({ shot, t, tempat, potret }) => {
      const N = [...new Set(potret.flatMap((p) => [...Object.keys(p.tokoh), ...Object.keys(p.benda)]))];
      return (
        `  ${shot} ${tempat} (${t}): ` +
        N.map((n) => {
          const q = potret.map((p) => p.tokoh[n] ?? p.benda[n]);
          return `${n} ${q.map((x) => (tampak(x) ? `${persen(x.p[0])}` : '-')).join('>')} besar ${q.map((x) => (tampak(x) ? persen(x.tinggi) : '-')).join('>')}${q.some((x) => x?.pegang) ? ' di ' + [...new Set(q.map((x) => x?.pegang).filter(Boolean))].join('>') : ''}`;
        }).join('; ')
      );
    })
    .join('\n');
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
      options: {
        scene: { type: 'string' },
        berkas: { type: 'string' },
        format: { type: 'string', default: 'portrait' },
        rinci: { type: 'boolean', default: false },
      },
    }),
    root = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
    berkas = a.berkas ? resolve(a.berkas) : join(root, 'scenes', `${a.scene}.js`);
  if ((!a.berkas && !/^[\w-]+$/.test(a.scene ?? '')) || !existsSync(berkas)) {
    console.error('Pakai --scene NAMA yang ada di scenes/, atau --berkas JALUR');
    process.exit(2);
  }
  if (!['portrait', 'landscape'].includes(a.format)) {
    console.error('--format harus landscape atau portrait');
    process.exit(2);
  }
  const mod = await import(pathToFileURL(berkas)),
    { createStudio } = await import('../engine/node-host.js'),
    [W, H] = a.format === 'landscape' ? [160, 90] : [90, 160],
    st = createStudio({ width: W, height: H }),
    film = mod.create(st);
  if (!film.cam || !film.atur || !film.orang) {
    console.error('Film ini tidak mengembalikan { atur, cam, orang }.');
    process.exit(2);
  }
  if (!film.benda)
    console.log('info   film.benda belum ada, jadi benda di tangan tidak diperiksa. Kembalikan benda: { nama: Object3D } dari create()');
  // atur() mengembalikan fungsi penggambar. Dipanggil dengan render tiruan supaya cahaya dan dunia aktif terbaca tanpa menggambar.
  let bahan = {};
  st.render = (o) => {
    bahan = o;
  };
  const { hasil, angka } = periksaSambungan(film, mod, {
    ambil: (n, take) => {
      bahan = {};
      const g = take === undefined ? film.atur(n) : film.aturTake(take, n);
      if (typeof g === 'function') g();
      return bahan;
    },
  });
  for (const x of hasil) console.log(teksHasil(x));
  if (a.rinci || mod.KARTU) console.log('LETAK (awal>tengah>akhir, dari kiri layar) DAN BESAR (tinggi layar)\n' + teksAngka(angka));
  const g = hasil.filter((x) => x.tingkat === 'gagal').length;
  console.log(
    g
      ? `${g} sambungan atau kartu perlu diperbaiki.`
      : hasil.length
        ? `Tidak ada yang gagal; ${hasil.length} teguran perlu dilihat di gambar (tools/lembar.mjs --sambungan).`
        : 'Semua sambungan cocok. Tetap lihat gambarnya: node tools/lembar.mjs --scene X --sambungan',
  );
  process.exit(g ? 1 : 0);
}
