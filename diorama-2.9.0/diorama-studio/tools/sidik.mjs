// Sidik jari potongan render: potongan lama dipakai lagi HANYA kalau semua yang menentukan gambarnya sama.
// Film dari tools/baru.mjs: sidiknya per potongan (riwayat shot sampai take berikutnya, kamera tiap frame, subtitle, ucapan). Film lain, atau yang memakai tabel SHOT di luar pola: satu sidik untuk seluruh film. Kalau ragu, dibuat ulang.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { keadaanShot } from '../engine/film.js';
export const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const sha = (...x) => {
  const h = createHash('sha256');
  for (const q of x) h.update(q);
  return h.digest('hex').slice(0, 16);
};
/** Semua berkas yang benar-benar dipakai sebuah berkas, lewat import dan new URL, sampai ke ujung. Nama yang mirip tidak ikut. */
export function pakai(berkas, lihat = new Set()) {
  const f = resolve(berkas);
  if (lihat.has(f)) return lihat;
  lihat.add(f);
  if (!/\.m?js$/.test(f)) return lihat;
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/(?:from\s*|import\s*\(?\s*|new URL\(\s*)(['"`])(\.{1,2}\/[^'"`$]*)\1/g)) {
    const q = resolve(dirname(f), m[2]);
    if (/\.\w+$/.test(q) && existsSync(q)) pakai(q, lihat);
  }
  return lihat;
}
/** Buang komentar dan pisahkan isi; null kalau ada tanda / yang tidak bisa dipastikan (lebih baik membuat ulang daripada salah baca). */
export function kodeSaja(s) {
  let o = '',
    i = 0;
  while (i < s.length) {
    const c = s[i],
      d = s[i + 1];
    if (c === '/' && d === '/') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && d === '*') {
      const j = s.indexOf('*/', i + 2);
      if (j < 0) return null;
      i = j + 2;
      o += ' ';
      continue;
    }
    if (c === '/' && /[=(,:;!&|?{}[\n]\s*$/.test(o.slice(-20) || '\n')) return null;
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < s.length && s[j] !== c) {
        if (c === '`' && s[j] === '$' && s[j + 1] === '{') return null;
        j += s[j] === '\\' ? 2 : 1;
      }
      o += s.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    o += c;
    i++;
  }
  return o;
}
/** Ambil satu pernyataan "awal ... ;" dengan menghitung kurung. */
function cabut(s, awal) {
  const a = s.indexOf(awal);
  if (a < 0) return [s, null];
  let d = 0,
    i = a;
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === "'" || c === '"' || c === '`') {
      const q = c;
      i++;
      while (i < s.length && s[i] !== q) i += s[i] === '\\' ? 2 : 1;
      continue;
    }
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) d--;
    else if (c === ';' && !d) break;
  }
  return [s.slice(0, a) + s.slice(i + 1), s.slice(a, i + 1)];
}
const TABEL = [
    'const CERITA0 =',
    'export const PEMBUKA =',
    'export const SHOT =',
    'export const RIWAYAT =',
    'export const MUSIC =',
    'export const LAFAL =',
    'export const POSE =',
    'export const KAM =',
    'export const { meta, CERITA,',
    'export const { TAKE, SHOTS,',
    'export const camera = kameraKartu(',
    'export const create = (studio, o) => buatFilm(studio, {',
  ],
  TERLARANG =
    /\b(SHOT|ADEGAN|NASKAH|UCAP|TAKE|SHOTS|BEATS|SUBS|KARTU|CUE|CERITA0?|ALUR|PINDAH|MUSIC|RIWAYAT|PEMBUKA|LAFAL|POSE|KAM|camera)\b/;
/** Isi tabel dihitung dari nilainya, jadi harus data biasa. Fungsi, NaN, dan Infinity hilang di JSON dan akan lolos tanpa ketahuan. */
const polos = (v) =>
  v === null || typeof v !== 'object'
    ? typeof v !== 'function' && typeof v !== 'symbol' && (typeof v !== 'number' || Number.isFinite(v))
    : Object.values(v).every(polos);
/** Sisa kode film dari baru.mjs setelah tabelnya dicabut (tokoh, tempat, benda, letak, gerak khusus); null = bentuknya tidak dikenal. */
export function sisaKode(teks) {
  let s = kodeSaja(teks);
  if (s === null) return null;
  for (const t of TABEL) {
    const [r, q] = cabut(s, t);
    if (q === null && !/LAFAL|RIWAYAT|PEMBUKA/.test(t)) return null;
    s = r;
  }
  for (let q = 1; q;) [s, q] = cabutAwal(s, /(?:^|[;\n])\s*(?=(?:POSE|KAM)(?:\.\w+|\[[^\]]*\]) = )/);
  return TERLARANG.test(s.replace(/import[^;]*;/g, '')) ? null : s.replace(/\s+/g, ' ');
}
function cabutAwal(s, re) {
  const m = re.exec(s);
  if (!m) return [s, null];
  const a = m.index + m[0].length;
  const [r, q] = cabut(s.slice(a), s.slice(a, a + 6));
  return [s.slice(0, a) + r, q];
}
const BUKAN_GAMBAR = new Set([
  'gambar',
  'sebab',
  'lebur',
  'potong',
  'kata',
  'bunyi',
  'balikan',
  'puncak',
  'tujuan',
  'lawan',
  'kenapa',
  'karena',
  'berubah',
  'ukuran',
  'sudut',
  'serong',
  'lensa',
  'sisi',
  'jarak',
  'kuasa',
  'benda',
  'warna',
  'hubungan',
  'tukar',
]); // kameranya sudah diwakili lintasan tiap frame
/** P = [{ nama, shot, a, b }] dalam frame. Kembali { cara, dasar, kunci: [satu per potongan], berkas }. */
export function sidikFilm(berkas, F, P, ukuran) {
  const f = resolve(berkas),
    G = [...pakai(f)].sort(),
    paket = JSON.parse(readFileSync(join(AKAR, 'package.json'), 'utf8')),
    suara = f.replace(/\.js$/, '.suara.json'),
    nama = (q) => relative(AKAR, q).replace(/\\/g, '/');
  const mesin = [
      ...new Set([
        ...G.filter((q) => q !== f && q !== suara),
        join(AKAR, 'tools/render.mjs'),
        join(AKAR, 'engine/node-host.js'),
        ...pakai(join(AKAR, 'engine/node-host.js')),
      ]),
    ].sort(),
    umum = [ukuran, process.platform, JSON.stringify(paket.dependencies), ...mesin.flatMap((q) => [nama(q), readFileSync(q)])];
  const teks = readFileSync(f, 'utf8'),
    sisa = F.SHOT && F.TAKE && F.UCAP && F.camera && polos([F.SHOT, F.POSE ?? {}, F.LETAK, F.SUBS, F.UCAP]) ? sisaKode(teks) : null,
    daftar = [...mesin, f, ...(existsSync(suara) ? [suara] : [])].map(nama);
  if (sisa === null) {
    const dasar = sha(...umum, teks, existsSync(suara) ? readFileSync(suara) : '');
    return { cara: 'film', dasar, berkas: daftar, kunci: P.map((p) => sha(dasar, String(p.a), String(p.b))) };
  }
  const fps = F.meta.fps,
    dasar = sha(...umum, sisa, JSON.stringify([F.meta.fps, F.meta.format, F.meta.defaultStyle, F.meta.id])),
    Z = keadaanShot(F.SHOT, F.LETAK, F.TOKOH),
    W = F.SHOT.map((s, i) => [
      F.ADEGAN[i][0],
      F.ADEGAN[i][1],
      Object.fromEntries(Object.entries(s).filter(([k]) => !BUKAN_GAMBAR.has(k))),
      Z[i],
    ]);
  const pose = Object.entries(F.POSE ?? {}).flatMap(([n, q]) =>
    Object.entries(q).flatMap(([i, L]) => L.map(([d, ...x]) => [n, F.ADEGAN[i - 1]?.[0] + d, ...x])),
  );
  const pemegang = [...new Set(Z.flatMap((k) => Object.keys(k.pegang)))]; // urutan dan jumlah boneka serta benda ikut dasar lewat sisa
  return {
    cara: 'potongan',
    dasar,
    berkas: daftar,
    kunci: P.map((p) => {
      const a = p.a / fps,
        b = p.b / fps,
        T = F.TAKE.filter((k) => k.sampai > p.a && k.dari < p.b),
        akhir = Math.max(T.at(-1).b, b + 2),
        ambil = F.TAKE.slice(Math.max(0, T[0].no - 1), T.at(-1).no + 2);
      const kam = T.flatMap((k) =>
        Array.from({ length: p.b - p.a }, (_, i) => (p.a + i >= k.dari && p.a + i < k.sampai ? F.camera((p.a + i) / fps, k.no) : 0)),
      );
      return sha(
        dasar,
        JSON.stringify([
          p.a,
          p.b,
          W.filter((w) => w[0] < akhir),
          ambil,
          kam,
          pemegang,
          pose.filter((q) => q[1] < akhir + 1),
          F.SUBS.filter(([x, y]) => y > a - 0.05 && x < b + 0.05),
          F.UCAP.filter((u) => u.b > a - 4 && u.a < b + 4),
          F.meta.duration - 0.3 < b ? F.meta.duration : 0,
        ]),
      );
    }),
  };
}
