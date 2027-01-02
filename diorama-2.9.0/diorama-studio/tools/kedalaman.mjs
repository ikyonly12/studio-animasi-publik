// node tools/kedalaman.mjs --scene X : tiap tempat punya depan, tengah, dan jauh yang benar-benar masuk layar, dan tidak ada dua tempat yang rasanya sama.
// Diukur dari kamera film itu sendiri, bukan dari daftar bagian: set yang kaya tapi di luar bingkai tetap dihitung datar.
import './x.mjs';
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { milik, SINGKIR } from '../engine/halang.js';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]),
  persen = (x) => `${Math.round(x * 100)}%`,
  v = new THREE.Vector3(),
  LUAR = /langit|tanah|lantai|buka|^dunia\.|bintik|bintang|butir|sinar|lidah|^film\.|^aksi\.|^cahaya/;
/** Jarak dihitung dari tokoh yang dilihat, sepanjang arah kamera. Satuannya lebar bahu: 1 satuan kira-kira satu langkah. */
export const BATAS = { depan: -0.5, tengah: 5, lapis: 4, rentang: 6, luasDepan: 0.012, luasJauh: 0.05, tinggi: 0.12, sifat: 2 };
const warnaHex = (c) => {
  const n = parseInt(String(c ?? '#888888').slice(1, 7), 16) || 0,
    r = (n >> 16) / 255,
    g = ((n >> 8) & 255) / 255,
    b = (n & 255) / 255,
    x = Math.max(r, g, b),
    m = Math.min(r, g, b),
    d = x - m;
  return {
    L: 0.2126 * r + 0.7152 * g + 0.0722 * b,
    S: x ? d / x : 0,
    H: !d ? 0 : 60 * (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4),
  };
};
/** Semua keping set yang masuk layar di saat ini: { nama, jarak (dari tokoh), luas, atas, bawah, kiri, kanan }. */
export function kepingLayar(film, W, pusat) {
  const cam = film.cam,
    K = [],
    orang = Object.values({ ...film.orang, ...film.monster }),
    bawa = Object.values(film.benda ?? {}),
    arah = cam.getWorldDirection(new THREE.Vector3()),
    p0 = v.set(...pusat).clone(),
    dasar = p0.clone().sub(cam.position).dot(arah);
  W.scene.updateMatrixWorld();
  W.scene.traverseVisible((m) => {
    const k = m.userData.key;
    if (
      !m.isMesh ||
      !k ||
      m.layers.mask === SINGKIR ||
      LUAR.test(k) ||
      orang.some((q) => milik(m, q.root)) ||
      bawa.some((g) => milik(m, g))
    )
      return;
    m.geometry.boundingBox ?? m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox;
    let x0 = 9,
      x1 = -9,
      y0 = 9,
      y1 = -9,
      d = 0,
      n = 0;
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y]) {
        const w = new THREE.Vector3(x, y, 0).applyMatrix4(m.matrixWorld),
          q = w.clone().sub(cam.position).dot(arah);
        if (q < cam.near) return;
        d += q;
        n++;
        w.project(cam);
        x0 = Math.min(x0, w.x);
        x1 = Math.max(x1, w.x);
        y0 = Math.min(y0, w.y);
        y1 = Math.max(y1, w.y);
      }
    const X0 = Math.max(-1, x0),
      X1 = Math.min(1, x1),
      Y0 = Math.max(-1, y0),
      Y1 = Math.min(1, y1);
    if (X1 <= X0 || Y1 <= Y0) return;
    const nama = k.startsWith('depan.') ? 'depan' : k.split('.').pop();
    K.push({
      nama,
      kunci: k,
      jarak: d / n - dasar,
      luas: (0.72 * (X1 - X0) * (Y1 - Y0)) / 4,
      atas: (1 - Y1) / 2,
      bawah: (1 - Y0) / 2,
      kiri: (X0 + 1) / 2,
      kanan: (X1 + 1) / 2,
      puncak: (1 - y1) / 2,
    });
  });
  return K;
}
export function nilaiLapisan(K) {
  const B = BATAS,
    D = K.filter((q) => q.jarak < B.depan && q.luas >= B.luasDepan),
    T = K.filter((q) => q.jarak >= B.depan && q.jarak < B.tengah && q.luas > 0.004),
    J = K.filter((q) => q.jarak >= B.tengah && q.luas > 0.004),
    jarak = K.filter((q) => q.luas > 0.004)
      .map((q) => q.jarak)
      .sort((a, b) => a - b),
    pita = jarak.reduce((o, d) => (o.length && d - o.at(-1) < 0.7 ? o : [...o, d]), []),
    puncak = [...new Map([...T, ...J].map((q) => [q.nama, Math.max(-0.2, q.puncak)])).values()],
    rata = puncak.reduce((a, b) => a + b, 0) / (puncak.length || 1),
    ragam = Math.sqrt(puncak.reduce((a, b) => a + (b - rata) ** 2, 0) / (puncak.length || 1));
  return {
    depan: [...new Set(D.map((q) => q.nama))],
    tengah: [...new Set(T.map((q) => q.nama))],
    jauh: [...new Set(J.map((q) => q.nama))],
    luasJauh: J.reduce((a, q) => a + q.luas, 0),
    pita: pita.length,
    rentang: jarak.length ? jarak.at(-1) - jarak[0] : 0,
    ragam,
    tertutup: Math.min(
      1,
      K.filter((q) => q.jarak > 0 && q.atas < 0.45).reduce(
        (a, q) => a + (Math.max(0, q.kanan - q.kiri) * Math.max(0, Math.min(0.45, q.bawah) - q.atas)) / 0.45,
        0,
      ),
    ),
  };
}
/** Sifat satu tempat, untuk dibandingkan dengan tempat sebelum dan sesudahnya. */
export function sifatTempat(W, n) {
  const s = W.spek ?? {},
    l = warnaHex(s.langit),
    t = warnaHex(
      typeof s.lantai === 'object' && !Array.isArray(s.lantai) ? s.lantai.c : Array.isArray(s.lantai) ? s.lantai[0]?.c : undefined,
    );
  return {
    tertutup: n.tertutup,
    tinggi: n.ragam,
    terang: l.L,
    warna: l.S > 0.12 ? l.H : null,
    lantai: s.dalamAir ? 'air' : (s.lantai?.bahan ?? '-'),
    terangLantai: t.L,
    undak: (s.undak ?? []).length > 0,
    air: !!s.air || !!s.dalamAir,
    suasana: s.suasana,
  };
}
export function bedaSifat(a, b) {
  const o = [],
    h =
      a.warna === null || b.warna === null
        ? a.warna === b.warna
          ? 0
          : 60
        : Math.min(Math.abs(a.warna - b.warna), 360 - Math.abs(a.warna - b.warna));
  if (Math.abs(a.tertutup - b.tertutup) > 0.2) o.push('sempit atau terbuka');
  if (Math.abs(a.terang - b.terang) > 0.15) o.push('terang langit');
  if (h > 32) o.push('warna langit');
  if (a.lantai !== b.lantai || Math.abs(a.terangLantai - b.terangLantai) > 0.16) o.push('lantai');
  if (a.undak !== b.undak || a.air !== b.air) o.push('bentuk tanah');
  if (Math.abs(a.tinggi - b.tinggi) > 0.07) o.push('irama tinggi rendah');
  return o;
}
export function periksaKedalaman(film, F) {
  const { SHOT, ADEGAN, meta } = F,
    gagal = [],
    saran = [],
    tabel = [];
  if (!film.SET || !SHOT) return { gagal, saran, tabel };
  const T = new Map();
  ADEGAN.forEach(([a, tempat], i) => {
    const W = film.SET[tempat];
    if (!W?.scene || !W.rancangan) return;
    const b = ADEGAN[i + 1]?.[0] ?? meta.duration,
      dekat = ['dekat', 'detail'].includes(SHOT[i].ukuran);
    for (const u of i ? [0.3, 0.7] : [0.85]) {
      const t = a + u * (b - a);
      film.atur(Math.round(t * meta.fps));
      film.cam.updateMatrixWorld();
      const n = daftar(SHOT[i].lihat).find((x) => film.peran?.titik(x, t, i)),
        p = (n && film.peran.titik(n, t, i)) ?? [0, 1.5, 0],
        N = nilaiLapisan(kepingLayar(film, W, p)),
        skor =
          (N.depan.length ? 2 : 0) +
          Math.min(2, N.tengah.length) +
          (N.luasJauh > BATAS.luasJauh ? 2 : 0) +
          Math.min(4, N.pita) * 0.5 +
          (dekat ? -1 : 0);
      const q = T.get(tempat) ?? { shot: [], skor: -9 };
      q.shot.push(i + 1);
      if (skor > q.skor) Object.assign(q, { skor, N, di: i + 1, W });
      T.set(tempat, q);
    }
  });
  for (const [n, q] of T) {
    const N = q.N,
      k = [];
    tabel.push({ tempat: n, shot: q.di, ...N });
    if (!N.depan.length)
      k.push(`tidak ada yang lewat di DEPAN tokoh: taruh satu benda milik tempat ini di z 0,8 sampai 2, x di luar 1,3, atau pakai depan`);
    if (N.tengah.length < 2)
      k.push(
        `TENGAH-nya cuma ${N.tengah.length} macam benda (${N.tengah.join(', ') || 'kosong'}): minimal dua di z -0,5 sampai -4, jaraknya berbeda-beda`,
      );
    if (!N.jauh.length || N.luasJauh < BATAS.luasJauh)
      k.push(
        `tidak ada yang JAUH: satu bentuk besar yang pucat di z di bawah -8 (jauh: true), atau dinding belakang yang benar-benar di belakang`,
      );
    if (N.pita < BATAS.lapis)
      k.push(`cuma ${N.pita} jarak yang berbeda (minimal ${BATAS.lapis}): semuanya berdiri di garis yang sama, sebar z-nya`);
    if (N.rentang < BATAS.rentang) k.push(`dari benda terdekat ke terjauh cuma ${N.rentang.toFixed(1)} satuan (minimal ${BATAS.rentang})`);
    if (N.ragam < BATAS.tinggi && N.tengah.length + N.jauh.length >= 2)
      k.push(
        `puncak bendanya hampir rata (selisih ${persen(N.ragam)} layar): campur yang menjulang, yang setinggi pinggang, dan yang menggantung, atau pakai undak`,
      );
    if (k.length) gagal.push(`tempat "${n}" masih datar (dilihat di shot ${q.di}): ${k.join('; ')}`);
  }
  const urut = ADEGAN.map((x) => x[1]).filter((n, i, L) => T.has(n) && n !== L[i - 1]),
    sudah = new Set();
  for (let i = 1; i < urut.length; i++) {
    const a = urut[i - 1],
      b = urut[i],
      kunci = [a, b].sort().join('|');
    if (a === b || sudah.has(kunci)) continue;
    sudah.add(kunci);
    const d = bedaSifat(sifatTempat(T.get(a).W, T.get(a).N), sifatTempat(T.get(b).W, T.get(b).N));
    if (d.length < BATAS.sifat)
      gagal.push(
        `"${a}" lalu "${b}" rasanya tempat yang sama: cuma beda ${d.join(', ') || 'nama'}. Ubah minimal ${BATAS.sifat}: sempit atau terbuka, terang, warna langit, lantai, bentuk tanah (undak, air), tinggi rendah bendanya`,
      );
  }
  return { gagal, saran, tabel };
}
export const cetakLapisan = (T) =>
  T.map(
    (x) =>
      `${x.tempat} (shot ${x.shot})  DEPAN ${x.depan.join(', ') || '-'} | TENGAH ${x.tengah.join(', ') || '-'} | JAUH ${x.jauh.join(', ') || '-'} | ${x.pita} jarak, rentang ${x.rentang.toFixed(1)}, langit tertutup ${persen(x.tertutup)}`,
  ).join('\n');
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' }, format: { type: 'string' } } });
  if (!/^[\w-]+$/.test(a.scene ?? '') || !(await import('node:fs')).existsSync(join(AKAR, 'scenes', `${a.scene}.js`))) {
    console.error('Pakai: node tools/kedalaman.mjs --scene NAMA [--format portrait|landscape]');
    process.exit(2);
  }
  const F = await import(pathToFileURL(join(AKAR, 'scenes', `${a.scene}.js`))),
    { createStudio } = await import('../engine/node-host.js'),
    [w, h] = (a.format ?? F.meta?.format) === 'landscape' ? [160, 90] : [90, 160],
    r = periksaKedalaman(F.create(createStudio({ width: w, height: h })), F);
  console.log(cetakLapisan(r.tabel));
  for (const x of r.gagal) console.log('GAGAL ', x);
  process.exit(r.gagal.length ? 1 : 0);
}
