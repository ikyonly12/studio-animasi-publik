// node tools/riset.mjs --scene X [--tautan] : kisah aslinya sudah dibaca belum, dan apakah yang digambar memang lahir dari situ?
// Catatan riset: scenes/X.riset.md (bentuknya di references/riset-kisah.md). Di filmnya: RISET = { NAMA: 'T3 T7: apa yang jadi kelihatan karena temuan itu' } untuk tiap tokoh, tempat, dan benda.
// Yang bisa diperiksa alat: ada sumbernya, lengkap seginya, dan tiap rancangan menunjuk temuan. Benar tidaknya isi temuan cuma bisa dinilai dengan membuka sumbernya.
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { monsterkah } from '../engine/aksi.js';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]),
  nk = (s) =>
    String(s ?? '')
      .trim()
      .split(/\s+/)
      .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
/** Segi yang wajib punya temuan, dan apa yang ditentukannya di layar. */
export const SEGI = {
  cerita: 'urutan kejadian dan akhirnya menurut versi yang dipakai',
  zaman: 'kapan, dan apa yang belum ada waktu itu',
  tempat: 'bentang alam, bangunan, bahan, tumbuhan',
  busana: 'potongan, bahan, warna, penutup kepala, alas kaki',
  rupa: 'ciri badan, rambut, umur, pekerjaan tokohnya',
  benda: 'alat dan benda penting, bentuk dan bahannya',
  makhluk: 'wujud lawannya menurut kisah itu',
};
export const MIN = { sumber: 3, situs: 2, temuan: 10 },
  berkasRiset = (scene, akar = AKAR) => join(akar, 'scenes', `${scene}.riset.md`);
const ASAL_UMUM = /(^|\.)(google|bing|duckduckgo|example|localhost)\./;
export function bacaRiset(teks) {
  const S = {},
    T = {},
    beda = [],
    aneh = [];
  let bab = '';
  for (const b of String(teks ?? '')
    .replace(/\r/g, '')
    .split('\n')) {
    const j = b.match(/^##\s+(.+)/);
    if (j) {
      bab = j[1].trim().toLowerCase();
      continue;
    }
    const k = b.split('|').map((x) => x.trim());
    if (/^S\d+$/.test(k[0])) S[k[0]] = { nama: k[1] ?? '', alamat: k[2] ?? '', isi: k[3] ?? '' };
    else if (/^T\d+$/.test(k[0])) T[k[0]] = { segi: (k[1] ?? '').toLowerCase(), isi: k[2] ?? '', dari: (k[3] ?? '').match(/S\d+/g) ?? [] };
    else if (/^[ST]\d*\s*\|/.test(b)) aneh.push(b.slice(0, 50));
    else if (/^beda/.test(bab) && /^\s*[-*]\s+\S/.test(b)) beda.push(b.replace(/^\s*[-*]\s+/, ''));
  }
  return { S, T, beda, aneh };
}
const situs = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
};
export function periksaRiset(F, teks) {
  const gagal = [],
    saran = [],
    { SHOT, TOKOH = {}, RISET = {}, meta } = F,
    nama = meta?.id ?? 'X';
  if (!SHOT) return { gagal, saran };
  if (!String(teks ?? '').trim())
    return {
      gagal: [
        `scenes/${nama}.riset.md belum ada. Sebelum merancang apa pun, cari dan BACA kisah aslinya (minimal ${MIN.sumber} sumber), lalu catat temuannya: references/riset-kisah.md. Tanpa internet, bahannya diberikan pembuat film`,
      ],
      saran,
    };
  const { S, T, beda, aneh } = bacaRiset(teks),
    sumber = Object.entries(S),
    temuan = Object.entries(T);
  for (const x of aneh) gagal.push(`baris ini tidak terbaca: "${x}". Bentuknya: S1 | nama | alamat | isinya, atau T1 | segi | temuan | S1`);
  if (sumber.length < MIN.sumber) gagal.push(`baru ${sumber.length} sumber, minimal ${MIN.sumber}`);
  for (const [k, s] of sumber) {
    const h = situs(s.alamat);
    if (!h && nk(s.alamat) < 4)
      gagal.push(`${k}: tulis alamat halaman yang benar-benar dibuka, atau judul buku, pengarang, dan halamannya`);
    else if (h && ASAL_UMUM.test(h)) gagal.push(`${k}: ${h} bukan sumber. Tulis halaman yang dibaca`);
    if (nk(s.isi) < 6) gagal.push(`${k}: tulis dalam satu kalimat apa yang dikatakan sumber ini`);
  }
  const H = sumber.map(([, s]) => situs(s.alamat) ?? s.nama.toLowerCase());
  if (sumber.length >= MIN.sumber && new Set(H).size < MIN.situs)
    gagal.push(`semua sumber dari satu tempat (${H[0]}): cari yang lain supaya bisa dibandingkan`);
  const al = sumber.map(([, s]) => s.alamat);
  if (new Set(al).size < al.length) gagal.push('ada sumber yang alamatnya sama persis');
  if (temuan.length < MIN.temuan) gagal.push(`baru ${temuan.length} temuan, minimal ${MIN.temuan}`);
  const isi = new Map();
  for (const [k, t] of temuan) {
    if (!SEGI[t.segi]) gagal.push(`${k}: segi "${t.segi}" tidak ada. Pilih: ${Object.keys(SEGI).join(', ')}`);
    if (nk(t.isi) < 5) gagal.push(`${k}: temuannya terlalu pendek untuk dipakai menggambar`);
    if (!t.dari.length) gagal.push(`${k}: sebutkan sumbernya (S1, S2)`);
    for (const s of t.dari) if (!S[s]) gagal.push(`${k}: sumber ${s} tidak ada di daftar`);
    const q = t.isi.toLowerCase();
    if (isi.has(q)) gagal.push(`${k}: sama persis dengan ${isi.get(q)}`);
    isi.set(q, k);
  }
  const adaMonster = Object.values(TOKOH).some((q) => monsterkah(q));
  for (const s of Object.keys(SEGI))
    if ((s !== 'makhluk' || adaMonster) && !temuan.some(([, t]) => t.segi === s)) gagal.push(`belum ada temuan tentang ${s}: ${SEGI[s]}`);
  if (!beda.length)
    gagal.push(
      'bagian "## Beda dari naskah" kosong. Tulis apa yang di naskah pembuat film lain dari kisah aslinya, atau "- tidak ada". Yang digambar tetap naskah pembuat film',
    );
  const Z = new Set(Object.keys(TOKOH).filter((n) => !TOKOH[n]?.patung && !TOKOH[n]?.babak));
  for (const s of SHOT) {
    if (s.tempat) Z.add(s.tempat);
    for (const n of Object.keys(s.pegang ?? {})) Z.add(n);
  }
  const kosong = [],
    pendek = [],
    tunjuk = {};
  for (const n of Z) {
    const r = RISET[n];
    if (!String(r ?? '').trim()) {
      kosong.push(n);
      continue;
    }
    const K = String(r).match(/T\d+/g) ?? [];
    if (!K.length) gagal.push(`RISET.${n}: tunjuk temuannya, misalnya 'T3 T7: ...'`);
    for (const k of K) if (!T[k]) gagal.push(`RISET.${n}: ${k} tidak ada di catatan riset`);
    if (nk(String(r).replace(/T\d+/g, '')) < 5) pendek.push(n);
    const c = [...new Set(K)].sort().join();
    (tunjuk[c] ??= []).push(n);
  }
  if (kosong.length)
    gagal.push(
      `RISET belum diisi untuk: ${kosong.join(', ')}. Tulis RISET.NAMA = 'T3 T7: apa yang jadi terlihat di gambar karena temuan itu'`,
    );
  if (pendek.length) gagal.push(`RISET ${pendek.join(', ')}: tulis apa yang jadi terlihat di gambar karena temuan itu, minimal lima kata`);
  for (const [c, L] of Object.entries(tunjuk))
    if (c && L.length > 2)
      gagal.push(`RISET ${L.join(', ')} menunjuk temuan yang persis sama (${c}): masing-masing butuh alasannya sendiri`);
  for (const b of beda) if (!/^tidak ada\b/i.test(b)) saran.push(`BEDA DARI KISAH ASLI: ${b}`);
  return { gagal, saran, jumlah: { sumber: sumber.length, temuan: temuan.length } };
}
/** Alamat yang dikarang biasanya tidak ada. Tanpa internet, diam saja. */
export async function periksaTautan(teks, { lama = 6000 } = {}) {
  const { S } = bacaRiset(teks),
    o = [];
  await Promise.all(
    Object.entries(S).map(async ([k, s]) => {
      if (!situs(s.alamat)) return;
      try {
        const r = await fetch(s.alamat, {
          signal: AbortSignal.timeout(lama),
          redirect: 'follow',
          headers: { 'user-agent': 'Mozilla/5.0' },
        });
        if (r.status === 404 || r.status === 410) o.push({ k, mati: true, teks: `${k}: halamannya tidak ada (${r.status}): ${s.alamat}` });
      } catch (e) {
        if (/ENOTFOUND/.test(String(e?.cause?.code)))
          o.push({ k, mati: false, teks: `${k}: alamatnya tidak bisa dihubungi dari sini, buka sendiri: ${s.alamat}` });
      }
    }),
  );
  return o;
}
export const cekRiset = (F, scene, akar = AKAR) => {
  const f = berkasRiset(scene, akar);
  return periksaRiset(F, existsSync(f) ? readFileSync(f, 'utf8') : '');
};
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' }, tautan: { type: 'boolean', default: false } } });
  if (!/^[\w-]+$/.test(a.scene ?? '')) {
    console.error('Pakai: node tools/riset.mjs --scene NAMA [--tautan]');
    process.exit(2);
  }
  const F = await import(pathToFileURL(join(AKAR, 'scenes', `${a.scene}.js`))),
    r = cekRiset(F, a.scene),
    f = berkasRiset(a.scene);
  if (a.tautan && existsSync(f)) for (const x of await periksaTautan(readFileSync(f, 'utf8'))) (x.mati ? r.gagal : r.saran).push(x.teks);
  for (const x of r.gagal) console.log('GAGAL ', x);
  for (const x of r.saran) console.log('saran ', x);
  console.log(
    r.gagal.length
      ? `\n${r.gagal.length} hal: risetnya belum cukup untuk merancang.`
      : `\n${r.jumlah.sumber} sumber, ${r.jumlah.temuan} temuan, dan semua rancangan menunjuk temuannya.`,
  );
  process.exit(r.gagal.length ? 1 : 0);
}
