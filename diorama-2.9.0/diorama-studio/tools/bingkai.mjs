// node tools/bingkai.mjs --scene X [--langkah 0.2] [--format portrait|landscape] : periksa wajah dan komposisi sepanjang film tanpa merender gambar.
// CACAT: wajah terpotong tepi, tertutup subtitle, terlalu besar, tertutup benda atau tokoh lain. SARAN (mungkin disengaja): tertutup tangan sendiri, terlalu kecil, ruang kepala, tombol aplikasi, sisi layar tertukar.
// Film harus mengembalikan { atur, cam, orang, monster? } dari create(). Ini penunjuk tempat melihat, bukan hakim.
import './x.mjs';
import { parseArgs } from 'node:util';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
/** Letak tombol dan judul aplikasi video pendek di portrait, [x0, y0, x1, y1] pecahan layar dari kiri atas. Perkiraan kerja, belum diukur dari aplikasinya. */
export const TOMBOL = [0.84, 0.44, 1, 0.84];
/** Tinggi muka / tinggi layar yang masih terbaca di ponsel. */
export const MUKA_KECIL = { tegak: 0.09, datar: 0.13 };
import { menutup, titikWajah, hiasanKepala, milik as ada, SINGKIR } from '../engine/halang.js';
export { menutup };
/** Benda yang jadi `lihat` sebuah shot diperiksa TIAP FRAME di sekitar detik yang menentukan (reaksi, balikan, puncak, serah terima), karena di sanalah gangguan dua frame pun merusak maknanya. Tangan pemegangnya tidak dihitung menutup. */
export function periksaBukti(film, { SUBS = [], ADEGAN = [], meta, KARTU = [], CERITA }, { W = 9, H = 16, jendela = 0.3 } = {}) {
  const o = [],
    tegak = W < H,
    subY = tegak ? [-0.62, -0.38] : [-0.95, -0.72],
    v = new THREE.Vector3(),
    kotak = new THREE.Box3(),
    mata = new THREE.Vector3(),
    arr = (x) => (x == null ? [] : [x].flat()),
    detik = [
      ...(CERITA?.balikan ?? []).map((x) => x[0]),
      ...(CERITA?.puncak ? [CERITA.puncak[0]] : []),
      ...KARTU.filter((k) => k?.reaksi).map((k) => k.reaksi[0]),
      ...(film.peran?.serah ?? []).map((s) => s.t),
    ];
  KARTU.forEach((k, i) => {
    const a = ADEGAN[i]?.[0],
      b = ADEGAN[i + 1]?.[0] ?? meta.duration;
    for (const n of arr(k?.lihat).filter((x) => film.benda?.[x]))
      for (const d of [...new Set(detik)].filter((x) => x >= a && x < b)) {
        const kena = {};
        for (let f = Math.ceil(Math.max(a, d - jendela) * meta.fps); f < Math.min(b, d + jendela) * meta.fps; f++) {
          film.atur(f);
          const g = film.benda[n];
          if (!g.visible) {
            (kena['tidak ada di gambar'] ??= []).push(f);
            continue;
          }
          let akar = g;
          while (akar.parent) akar = akar.parent;
          akar.updateMatrixWorld();
          film.cam.updateMatrixWorld();
          film.cam.getWorldPosition(mata);
          kotak.setFromObject(g);
          const c = kotak.getCenter(new THREE.Vector3()),
            r = kotak.getSize(new THREE.Vector3()),
            T = [
              [0, 0],
              [0.3, 0],
              [-0.3, 0],
              [0, 0.3],
              [0, -0.3],
            ].map(([x, y]) => c.clone().add(new THREE.Vector3(x * r.x, y * r.y, 0)));
          v.copy(c).project(film.cam);
          if (Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.97 || v.z > 1) {
            (kena['di luar layar'] ??= []).push(f);
            continue;
          }
          if (SUBS.some(([s, e]) => f / meta.fps >= s && f / meta.fps < e) && v.y > subY[0] && v.y < subY[1] && Math.abs(v.x) < 0.8)
            (kena['tertutup subtitle'] ??= []).push(f);
          const milik = Object.values({ ...film.orang, ...film.monster }).find((q) => ada(g, q.root)),
            kartu = [];
          akar.traverseVisible((m) => {
            if (m.isMesh && !ada(m, g) && !(milik && ada(m, milik.root))) kartu.push(m);
          });
          if (!film.peran?.pemegang(n, f / meta.fps, i).serah && T.filter((p) => kartu.some((m) => menutup(m, mata, p))).length >= 3)
            (kena['tertutup benda lain'] ??= []).push(f);
        }
        for (const [apa, L] of Object.entries(kena))
          if (L.length >= 2)
            o.push({
              shot: `${i + 1}-${ADEGAN[i][1]}`,
              siapa: n,
              kode: 'bukti',
              jenis: apa,
              tingkat: 'cacat',
              dari: +(L[0] / meta.fps).toFixed(2),
              ke: +(L.at(-1) / meta.fps).toFixed(2),
              min: 0,
              teks: `${i + 1}-${ADEGAN[i][1]} detik ${(L[0] / meta.fps).toFixed(2)} sampai ${(L.at(-1) / meta.fps).toFixed(2)} (${L.length} frame): ${n} ${apa} tepat saat menentukan`,
            });
      }
  });
  return o;
}
/** saran: true ikut mengembalikan temuan yang mungkin disengaja. Tiap hasil: { shot, siapa, jenis, kode, tingkat: 'cacat' | 'saran', dari, ke, min, teks }. */
export function periksaBingkai(
  film,
  { SHOT, SHOTS, SUBS = [], ADEGAN, meta, KARTU, CERITA, UCAP = [], PINDAH },
  { langkah = 0.2, W = 9, H = 16, saran = false } = {},
) {
  const daftar = { ...film.orang, ...film.monster },
    atur = film.atur ?? film.frame,
    hasil = [],
    tukar = [],
    v = new THREE.Vector3(),
    tegak = W < H,
    letak = new Map(),
    namaDari = (o) => {
      for (; o; o = o.parent) if (o.userData.key) return o.userData.key;
      return 'benda';
    };
  const akar = (o) => {
      while (o.parent) o = o.parent;
      return o;
    },
    tempatDi = (t, shot) => {
      let r = shot;
      for (const [a, x] of ADEGAN ?? []) if (t >= a - 1e-6) r = x;
      return r;
    };
  for (const [nama, a, b] of SHOTS)
    for (let t = a + 0.05; t < b - 0.02; t += langkah) {
      atur(Math.round(t * meta.fps));
      film.cam.updateMatrixWorld();
      const aktif = Object.entries(daftar).filter(([, q]) => {
          for (let o = q.root; o; o = o.parent) if (!o.visible) return false;
          return akar(q.root).isScene;
        }),
        mata = film.cam.getWorldPosition(new THREE.Vector3()),
        kini = [];
      for (const S of new Set(aktif.map(([, q]) => akar(q.root)))) S.updateMatrixWorld(); // atur() tidak merender, jadi letak benda diam belum dihitung
      const dunia = film.dunia?.(Math.round(t * meta.fps));
      for (const [siapa, q] of aktif) {
        if ((dunia && akar(q.root) !== dunia) || q.j.tengkuk?.visible) continue;
        /* membelakangi kita: tidak ada wajah yang bisa terpotong */ q.root.updateWorldMatrix(true, true);
        const m = q.j.muka ?? q.j.kepala,
          kotak = [1e9, 1e9, -1e9, -1e9];
        let depan = false;
        m.traverse((o) => {
          if (!o.isMesh) return;
          o.geometry.computeBoundingBox();
          const bb = o.geometry.boundingBox;
          for (const x of [bb.min.x, bb.max.x])
            for (const y of [bb.min.y, bb.max.y]) {
              v.set(x, y, 0).applyMatrix4(o.matrixWorld).project(film.cam);
              if (v.z < 1) depan = true;
              kotak[0] = Math.min(kotak[0], v.x);
              kotak[1] = Math.min(kotak[1], v.y);
              kotak[2] = Math.max(kotak[2], v.x);
              kotak[3] = Math.max(kotak[3], v.y);
            }
        });
        if (!depan) continue;
        const [x0, y0, x1, y1] = kotak,
          L = (x1 - x0) * (y1 - y0),
          px = Math.max(0, Math.min(1, x1) - Math.max(-1, x0)),
          py = Math.max(0, Math.min(1, y1) - Math.max(-1, y0)),
          terlihat = (px * py) / L,
          tinggi = (y1 - y0) / 2,
          sub = SUBS.some(([s, e]) => t >= s && t < e),
          subY = tegak ? [-0.62, -0.4] : [-0.95, -0.72];
        if (terlihat < 0.03) continue;
        const iS = (ADEGAN ?? []).findLastIndex(([x]) => t >= x - 1e-6);
        if (
          (SHOT?.[iS]?.aksi ?? []).some(
            ([d, j, o]) => j === 'tenggelam' && (o?.siapa ?? [SHOT[iS].lihat].flat()[0]) === siapa && t >= ADEGAN[iS][0] + d + 0.3,
          )
        )
          continue;
        /* ditelan tanah: memang harus tertutup */ const tulis = (kode, jenis, tingkat = 'cacat') =>
          hasil.push({ t: +t.toFixed(2), shot: ADEGAN ? `${iS + 1}-${ADEGAN[iS][1]}` : nama, siapa, kode, jenis, tingkat, terlihat });
        const kt = KARTU?.[iS],
          awalShot = ADEGAN?.[iS]?.[0] ?? a,
          masuk = iS > 0 && t - awalShot < ((PINDAH ?? []).some((q) => Math.abs(q[0] - awalShot) < 1e-3 && q[1] === 'lebur') ? 1.25 : 0.75),
          pokok = !kt?.lihat || [kt.lihat].flat().includes(siapa) || UCAP.some((u) => u.siapa === siapa && t >= u.a && t < u.b),
          masukMuka =
            !!SHOT?.[iS]?.aksi &&
            kt?.reaksi &&
            t >= kt.reaksi[0] - 0.6 &&
            kt.reaksi[1] !== siapa; /* kamera sedang masuk ke muka yang bereaksi: lawannya boleh keluar bingkai */ // yang cuma lewat di pinggir, atau yang sedang masuk bingkai saat kameranya pindah, boleh terpotong
        if (terlihat < 0.9) tulis('potong', 'wajah terpotong', pokok && !masuk && !masukMuka ? 'cacat' : 'saran');
        {
          const H = hiasanKepala(q),
            M = ['mataA', 'mataB'].filter((x) => q.j[x]?.visible).map((x) => q.j[x].getWorldPosition(new THREE.Vector3()));
          if (H.length && M.some((p) => H.some((m) => menutup(m, mata, p, 0.9995)))) tulis('hiasan', 'matanya tertutup hiasan kepala');
        }
        if (sub && y0 < subY[1] && y1 > subY[0] && y0 + (y1 - y0) * 0.35 < subY[1]) tulis('subtitle', 'subtitle menutup wajah');
        if (tinggi > 0.55) tulis('besar', 'wajah terlalu besar', pokok && !masukMuka ? 'cacat' : 'saran');
        // Penghalang: garis pandang ke mata, mulut, dan pipi yang ada di dalam layar.
        const T = titikWajah(q, m).filter((p) => {
            v.copy(p).project(film.cam);
            return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
          }),
          kena = {};
        let tutup = 0;
        if (T.length) {
          const kartu = [];
          akar(q.root).traverseVisible((o) => {
            if (o.isMesh && o.layers.mask !== SINGKIR && !ada(o, q.j.kepala)) kartu.push(o);
          });
          for (const p of T) {
            const o = kartu.find((x) => menutup(x, mata, p));
            if (!o) continue;
            tutup++;
            const lain = aktif.find(([, z]) => z !== q && ada(o, z.root)),
              bawa = Object.entries(film.benda ?? {}).find(([, g]) => ada(o, g)),
              n = bawa ? bawa[0] : ada(o, q.root) ? 'tangan sendiri' : lain ? lain[0] : namaDari(o);
            kena[n] = (kena[n] ?? 0) + 1;
          }
          const lain = Object.entries(kena).filter(([n]) => n !== 'tangan sendiri'),
            mataKena = ['mataA', 'mataB']
              .filter((x) => q.j[x]?.visible)
              .some((x) => {
                const p = q.j[x].getWorldPosition(new THREE.Vector3());
                return kartu.some(
                  (o) => (!ada(o, q.root) || Object.values(film.benda ?? {}).some((g) => ada(o, g))) && menutup(o, mata, p),
                );
              });
          if (tutup / T.length < 0.5 && lain.length && mataKena && pokok && !masuk) tulis('mata', `matanya tertutup ${lain[0][0]}`);
          if (tutup / T.length >= 0.5) {
            const n = Object.entries(kena).sort((x, y) => y[1] - x[1])[0][0],
              sendiri = n === 'tangan sendiri';
            tulis(sendiri ? 'tangan' : 'halang', `wajah tertutup ${n}`, sendiri ? 'saran' : 'cacat');
          }
        }
        if (tinggi < MUKA_KECIL[tegak ? 'tegak' : 'datar']) tulis('kecil', 'wajah terlalu kecil untuk ponsel', 'saran');
        const atasMuka = (1 - y1) / 2;
        if (terlihat > 0.9 && tinggi > 0.12) {
          if (atasMuka < 0.03) tulis('ruang-sempit', 'kepala menempel tepi atas', 'saran');
          else if (atasMuka > 0.5) tulis('ruang-lega', 'ruang di atas kepala terlalu banyak', 'saran');
        }
        if (tegak) {
          const X0 = (x0 + 1) / 2,
            X1 = (x1 + 1) / 2,
            Y0 = atasMuka,
            Y1 = (1 - y0) / 2,
            luas =
              Math.max(0, Math.min(X1, TOMBOL[2]) - Math.max(X0, TOMBOL[0])) *
              Math.max(0, Math.min(Y1, TOMBOL[3]) - Math.max(Y0, TOMBOL[1]));
          if (luas / ((X1 - X0) * (Y1 - Y0)) > 0.2) tulis('tombol', 'wajah di bawah tombol aplikasi', 'saran');
        }
        if (terlihat > 0.5) kini.push([siapa, (x0 + x1) / 2, q.root.getWorldPosition(new THREE.Vector3()).x]);
      }
      // Garis 180 derajat: urutan dua tokoh di layar berbalik di tempat yang sama. Di dalam satu shot, tokoh yang memang menyeberang tidak dihitung.
      const di = tempatDi(t, nama);
      kini.forEach(([p, xp, wp], i) =>
        kini.slice(i + 1).forEach(([q, xq, wq]) => {
          const d = xp - xq,
            k = `${di}|${p}|${q}`,
            l = letak.get(k);
          if (Math.abs(d) < 0.15) return;
          if (l && l.s !== Math.sign(d) && (l.shot !== nama || l.w === Math.sign(wp - wq)))
            tukar.push({
              shot: nama,
              siapa: `${p}+${q}`,
              kode: 'garis',
              jenis: 'sisi layar tertukar',
              tingkat: 'saran',
              dari: +t.toFixed(2),
              ke: +t.toFixed(2),
              min: 1,
              teks: `${nama} detik ${t.toFixed(2)}: ${p} dan ${q} bertukar sisi layar di tempat yang sama (garis 180 derajat)`,
            });
          letak.set(k, { s: Math.sign(d), w: Math.sign(wp - wq), shot: nama });
        }),
      );
    }
  // Gabungkan yang berurutan; di bawah 0,3 detik dianggap sekadar lewat.
  const g = [];
  for (const h of hasil) {
    const p = g.find((q) => q.siapa === h.siapa && q.shot === h.shot && q.jenis === h.jenis && h.t - q.ke < langkah * 1.6);
    if (p) {
      p.ke = h.t;
      p.min = Math.min(p.min, h.terlihat);
    } else g.push({ shot: h.shot, siapa: h.siapa, jenis: h.jenis, kode: h.kode, tingkat: h.tingkat, dari: h.t, ke: h.t, min: h.terlihat });
  }
  // Wajah pendukung yang terpenggal lebih dari sedetik, atau tokoh penting di bawah tombol aplikasi, terlihat seperti salah bingkai walau bukan pokok shot.
  for (const q of g)
    if (
      q.tingkat === 'saran' &&
      SHOT &&
      ((q.kode === 'potong' && q.min < 0.6 && q.min > 0.12 && q.ke - q.dari >= 1) ||
        (q.kode === 'tombol' && q.ke - q.dari >= 1.2) ||
        (q.kode === 'kecil' && q.dari < 0.8 && q.ke > 2.6 && !CERITA?.pembukaJauh))
    )
      q.tingkat = q.kode === 'kecil' ? 'saran' : 'cacat';
  if (film.peran && KARTU) tukar.push(...periksaBukti(film, { SHOTS, SUBS, ADEGAN, meta, KARTU, CERITA }, { W, H }));
  return [
    ...g
      .filter((q) => q.ke - q.dari >= 0.3)
      .map((q) => ({
        ...q,
        teks: `${q.shot} detik ${q.dari} sampai ${q.ke}: ${q.siapa} ${q.kode === 'potong' ? `wajah terpotong sampai ${Math.round(100 - q.min * 100)}%` : q.jenis}`,
      })),
    ...tukar,
  ].filter((q) => saran || q.tingkat === 'cacat');
}
/** Tempat yang nyaris kosong: benda berbeda yang masuk layar di shot lebar dan sedang, tanpa langit, lantai, tokoh, dan butiran. */
export const ISI_MINIMAL = 5;
export function periksaIsi(film, { SHOT, ADEGAN, meta }) {
  if (!film.SET || !SHOT) return [];
  const hasil = new Map(),
    v = new THREE.Vector3(),
    orang = Object.values({ ...film.orang, ...film.monster }),
    bawa = Object.values(film.benda ?? {});
  ADEGAN.forEach(([a, tempat], i) => {
    if (!['lebar', 'sedang', '', undefined].includes(SHOT[i].ukuran) || ['detail', 'reaksi'].includes(SHOT[i].kenapa)) return;
    const b = ADEGAN[i + 1]?.[0] ?? meta.duration,
      W = film.SET[tempat];
    film.atur(Math.round((a + Math.max(0.3, Math.min(0.7 * (b - a), (SHOT[i].reaksi?.[0] ?? 99) - 0.25))) * meta.fps));
    if (!W?.scene) return;
    W.scene.updateMatrixWorld();
    film.cam.updateMatrixWorld();
    const K = new Set();
    W.scene.traverseVisible((m) => {
      const k = m.userData.key;
      if (
        !m.isMesh ||
        !k ||
        m.layers.mask === SINGKIR ||
        /langit|tanah|lantai|^dunia\.|bintik|bintang/.test(k) ||
        orang.some((q) => ada(m, q.root)) ||
        bawa.some((g) => ada(m, g))
      )
        return;
      m.geometry.boundingBox ?? m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox;
      let x0 = 9,
        x1 = -9,
        y0 = 9,
        y1 = -9;
      for (const x of [bb.min.x, bb.max.x])
        for (const y of [bb.min.y, bb.max.y]) {
          v.set(x, y, 0).applyMatrix4(m.matrixWorld).project(film.cam);
          if (v.z >= 1) return;
          x0 = Math.min(x0, v.x);
          x1 = Math.max(x1, v.x);
          y0 = Math.min(y0, v.y);
          y1 = Math.max(y1, v.y);
        }
      if (Math.min(1, x1) - Math.max(-1, x0) > 0.08 && Math.min(1, y1) - Math.max(-1, y0) > 0.08) K.add(k);
    });
    if (K.size < ISI_MINIMAL && !(hasil.get(tempat)?.n <= K.size)) hasil.set(tempat, { n: K.size, shot: i + 1 });
  });
  // Tiap tempat butuh set rancangan sendiri. Dunia yang meyakinkan lahir dari benda yang cuma ada di cerita ini.
  const kunciSet = (W) => {
      const K = new Set();
      W?.scene?.traverse((m) => {
        const k = m.userData.key ?? '';
        if (k.startsWith('set.')) K.add(k);
      });
      return K.size;
    },
    tempatnya = [...new Set(ADEGAN.map((x) => x[1]))],
    jadi = tempatnya.filter((n) => kunciSet(film.SET[n]) < 3),
    kurang =
      tempatnya.length >= 3 && meta.tempo !== 'pelan' && jadi.length > 0
        ? [
            {
              shot: '-',
              siapa: jadi.join(', '),
              kode: 'jadi',
              jenis: 'tempat jadi',
              tingkat: 'cacat',
              dari: 0,
              ke: 0,
              min: 1,
              teks: `${jadi.length} dari ${tempatnya.length} tempat belum punya benda rancangan sendiri: ${jadi.join(', ')}. Rancang dengan rancang(kit, ...) dan minimal tiga bagian yang cuma ada di cerita ini (references/set.md)`,
            },
          ]
        : [];
  return [
    ...kurang,
    ...[...hasil].map(([tempat, { n, shot }]) => ({
      shot: `${shot}-${tempat}`,
      siapa: tempat,
      kode: 'kosong',
      jenis: 'tempat kosong',
      tingkat: 'cacat',
      dari: 0,
      ke: 0,
      min: 1,
      teks: `${shot}-${tempat}: tempat "${tempat}" nyaris kosong, cuma ${n} macam benda di layar (minimal ${ISI_MINIMAL}). Tambah benda yang disebut atau disiratkan naskah`,
    })),
  ];
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
    options: { scene: { type: 'string' }, langkah: { type: 'string', default: '0.2' }, format: { type: 'string', default: 'portrait' } },
  });
  if (!a.scene) {
    console.error('Pakai --scene NAMA');
    process.exit(2);
  }
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
    [W, H] = a.format === 'landscape' ? [320, 180] : [180, 320];
  const mod = await import(pathToFileURL(join(root, 'scenes', a.scene + '.js'))),
    { createStudio } = await import('../engine/node-host.js'),
    film = mod.create(createStudio({ width: W, height: H }));
  if (!film.orang || !film.cam) {
    console.error('Film ini tidak mengembalikan orang dan cam.');
    process.exit(2);
  }
  const h = [...periksaBingkai(film, mod, { langkah: +a.langkah, W, H, saran: true }), ...periksaIsi(film, mod)],
    c = h.filter((x) => x.tingkat === 'cacat');
  for (const x of c) console.log('LIHAT ', x.teks);
  for (const x of h) if (x.tingkat === 'saran') console.log('saran ', x.teks);
  console.log(
    c.length
      ? `${c.length} tempat perlu dilihat di gambar, ${h.length - c.length} saran. cek.mjs menghitung semuanya GAGAL dan render penuh ditolak sampai dibetulkan.`
      : `Semua wajah utuh. ${h.length} saran.`,
  );
  process.exit(0);
}
