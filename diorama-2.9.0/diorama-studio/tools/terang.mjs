// node tools/terang.mjs --scene X [--per-shot 3] [--size 180x320] [--at 1,2.5] : render kecil lalu ukur wajah tiap shot. Menegur wajah yang gelap, terbakar, atau menyatu dengan latarnya.
// Film harus mengembalikan { frame, cam, orang, monster? }. Penunjuk tempat melihat, bukan hakim: siluet yang disengaja boleh dibiarkan.
import './x.mjs';
import { parseArgs } from 'node:util';
import { resolve, join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
export const BATAS = { gelap: 0.24, silau: 0.88, putih: 0.05, bedaTerang: 0.07, bedaWarna: 0.13 };
const tengah = (a) => {
  const s = Float64Array.from(a).sort();
  return s.length ? s[s.length >> 1] : 0;
};
/** Kulit yang memang gelap dinilai terhadap warnanya sendiri, supaya tidak dipaksa disinari sampai pucat. */
export const faktorKulit = (c) => {
  const m = /^#([0-9a-f]{6})$/i.exec(c ?? '');
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  return Math.max(0.45, Math.min(1, (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 / 0.72));
};
/** Ukur satu wajah. rgba baris atas dulu; muka dan kepala = [x0, y0, x1, y1] piksel dari kiri atas. Latar diukur di cincin di luar kepala, jadi rambut tidak dihitung sebagai latar. */
export function nilaiWajah(rgba, W, H, muka, kepala = muka, kulit) {
  const gelap = BATAS.gelap * faktorKulit(kulit);
  const ambil = ([x0, y0, x1, y1], dalam, luar) => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0) / 2,
      ry = (y1 - y0) / 2,
      o = [[], [], [], []];
    for (let y = Math.max(0, Math.floor(cy - ry * luar)); y < Math.min(H, cy + ry * luar); y++)
      for (let x = Math.max(0, Math.floor(cx - rx * luar)); x < Math.min(W, cx + rx * luar); x++) {
        const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
        if (d < dalam || d > luar) continue;
        const i = (y * W + x) * 4,
          r = rgba[i] / 255,
          g = rgba[i + 1] / 255,
          b = rgba[i + 2] / 255;
        o[0].push(r);
        o[1].push(g);
        o[2].push(b);
        o[3].push(0.299 * r + 0.587 * g + 0.114 * b);
      }
    return o;
  };
  const A = ambil(muka, 0, 0.8),
    B = ambil(kepala, 1.08, 1.5);
  if (A[3].length < 12 || B[3].length < 12) return null;
  const a = A.map(tengah),
    b = B.map(tengah),
    terang = a[3],
    latar = b[3],
    putih = A[3].filter((v) => v > 0.97).length / A[3].length,
    beda = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / Math.sqrt(3),
    masalah = [];
  if (terang < gelap)
    masalah.push(
      `wajah gelap (${terang.toFixed(2)}, minimal ${gelap.toFixed(2)}): tambah lampu beralasan di depan atas, atau naikkan look.fill`,
    );
  if (terang > BATAS.silau || putih > BATAS.putih)
    masalah.push(`wajah terbakar (${terang.toFixed(2)}, putih ${Math.round(putih * 100)}%): kecilkan kuat lampu atau jauhkan`);
  if (Math.abs(terang - latar) < BATAS.bedaTerang && beda < BATAS.bedaWarna)
    masalah.push(
      `wajah menyatu dengan latar (${terang.toFixed(2)} lawan ${latar.toFixed(2)}): gelapkan atau kaburkan latar, beri rim, atau geser kamera`,
    );
  return { terang: +terang.toFixed(3), latar: +latar.toFixed(3), putih: +putih.toFixed(3), beda: +beda.toFixed(3), masalah };
}
const v = new THREE.Vector3(),
  akar = (o) => {
    while (o.parent) o = o.parent;
    return o;
  };
/** Kotak layar sebuah ruas boneka dalam piksel, atau null kalau di belakang kamera. */
export function kotakLayar(ruas, cam, W, H) {
  const k = [1e9, 1e9, -1e9, -1e9];
  let ada = false,
    belakang = false;
  ruas.updateWorldMatrix(true, true);
  ruas.traverseVisible((o) => {
    if (!o.isMesh) return;
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y]) {
        v.set(x, y, 0).applyMatrix4(o.matrixWorld).project(cam);
        if (v.z >= 1) belakang = true;
        ada = true;
        const X = (v.x * 0.5 + 0.5) * W,
          Y = (0.5 - v.y * 0.5) * H;
        k[0] = Math.min(k[0], X);
        k[1] = Math.min(k[1], Y);
        k[2] = Math.max(k[2], X);
        k[3] = Math.max(k[3], Y);
      }
  });
  return ada && !belakang ? k : null;
}
export function periksaTerang(film, studio, daftar, fps, TOKOH = {}) {
  const { W, H } = studio,
    hasil = [];
  for (const [shot, t] of daftar) {
    const n = Math.round(t * fps);
    film.frame(n);
    const px = studio.read();
    film.atur?.(n);
    film.cam.updateMatrixWorld();
    let s = 0;
    for (let i = 0; i < px.length; i += 4) s += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    const layar = +(s / (px.length / 4) / 255).toFixed(3),
      dunia = film.dunia?.(n),
      wajah = [];
    for (const [siapa, q] of Object.entries({ ...film.orang, ...film.monster })) {
      let tampak = true;
      for (let o = q.root; o; o = o.parent) if (!o.visible) tampak = false;
      const r = akar(q.root);
      if (!tampak || !r.isScene || (dunia && r !== dunia)) continue;
      const m = kotakLayar(q.j.muka ?? q.j.kepala, film.cam, W, H),
        kp = kotakLayar(q.j.kepala ?? q.j.muka, film.cam, W, H);
      if (!m || !kp) continue;
      const L = (m[2] - m[0]) * (m[3] - m[1]),
        masuk = Math.max(0, Math.min(W, m[2]) - Math.max(0, m[0])) * Math.max(0, Math.min(H, m[3]) - Math.max(0, m[1]));
      if (masuk < L * 0.6 || m[3] - m[1] < H * 0.03) continue;
      const x = nilaiWajah(px, W, H, m, kp, TOKOH[siapa]?.kulit);
      if (x) wajah.push({ siapa, ...x });
    }
    hasil.push({ shot, t, layar, wajah });
  }
  return hasil;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
      options: {
        scene: { type: 'string' },
        'per-shot': { type: 'string', default: '3' },
        size: { type: 'string', default: '180x320' },
        at: { type: 'string' },
      },
    }),
    root = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
    file = join(root, 'scenes', `${a.scene}.js`),
    [W, H] = a.size.split('x').map(Number);
  if (!a.scene || !existsSync(file)) {
    console.error(`Adegan "${a.scene ?? ''}" tidak ada di scenes/. Pakai --scene NAMA`);
    process.exit(2);
  }
  if (!(W > 0 && H > 0)) {
    console.error('--size harus seperti 180x320');
    process.exit(2);
  }
  const mod = await import(pathToFileURL(file)),
    { createStudio } = await import('../engine/node-host.js'),
    st = createStudio({ width: W, height: H }),
    film = mod.create(st),
    { fps, duration } = mod.meta;
  if (!film.orang || !film.cam) {
    console.error('Film ini tidak mengembalikan orang dan cam.');
    process.exit(2);
  }
  const G = mod.ADEGAN ? mod.ADEGAN.map(([x, tempat], i) => [`${i + 1}-${tempat}`, x, mod.ADEGAN[i + 1]?.[0] ?? duration]) : mod.SHOTS,
    k = Math.max(1, +a['per-shot']),
    tepi = 0.4; // jauhi pindah tempat: di sana dua gambar bercampur
  const daftar = a.at
    ? a.at.split(',').map((t) => [(G.findLast(([, x]) => +t >= x) ?? G[0])[0], +t])
    : G.flatMap(([n, x, y]) => {
        const p = Math.min(tepi, (y - x) / 4);
        return Array.from({ length: k }, (_, i) => [n, +(x + p + (y - x - 2 * p) * (k === 1 ? 0.5 : i / (k - 1))).toFixed(2)]);
      });
  const h = periksaTerang(film, st, daftar, fps, mod.TOKOH);
  let n = 0;
  for (const x of h) {
    console.log(
      `${x.shot.padEnd(14)} detik ${String(x.t).padEnd(6)} layar ${x.layar.toFixed(2)}  ${x.wajah.map((w) => `${w.siapa} ${w.terang.toFixed(2)}/latar ${w.latar.toFixed(2)}`).join('  ') || '(tidak ada wajah)'}`,
    );
    for (const w of x.wajah)
      for (const m of w.masalah) {
        n++;
        console.log(`  TEGUR ${w.siapa}: ${m}`);
      }
  }
  // Tokoh yang jadi pusat shot dan mukanya tidak terbaca di sebagian besar shot itu: bukan selera lagi.
  const pokok = new Map();
  for (const x of h) {
    const i = parseInt(x.shot, 10) - 1,
      L = [mod.KARTU?.[i]?.lihat ?? []].flat();
    for (const w of x.wajah)
      if (L.includes(w.siapa)) {
        const k = `${x.shot}|${w.siapa}`,
          v = pokok.get(k) ?? pokok.set(k, { n: 0, buruk: [] }).get(k);
        v.n++;
        const parah = w.masalah.find(
          (m) => !m.startsWith('wajah menyatu') || (Math.abs(w.terang - w.latar) < BATAS.bedaTerang / 2 && w.beda < BATAS.bedaWarna / 2),
        );
        if (parah) v.buruk.push(parah);
      }
  }
  for (const [q, v] of pokok)
    if (v.buruk.length >= 2 && v.buruk.length / v.n > 0.6) {
      const [s, siapa] = q.split('|');
      console.log(`GAGAL  ${s}: ${siapa} ${v.buruk[0]}`);
    }
  for (const [i, L] of film.tersisih ?? []) {
    n++;
    console.log(
      `  TEGUR shot ${i + 1}: ${L.length} lampu tidak kebagian tempat (mesin hanya punya 8): ${[...new Set(L.map((l) => l.sebab ?? l.c))].join(', ')}. Beri utama: true pada lampu yang membawa cerita`,
    );
  }
  console.log(
    n
      ? `${n} teguran. Buka gambarnya dulu sebelum mengubah cahaya; siluet yang disengaja boleh dibiarkan.`
      : 'Semua wajah terbaca terhadap latarnya.',
  );
  process.exit(0);
}
