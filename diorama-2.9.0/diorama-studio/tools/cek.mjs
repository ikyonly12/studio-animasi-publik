// node tools/cek.mjs --scene X [--tahap naskah|gambar] : satu perintah untuk semua pemeriksaan sebelum render. Dicetak yang terbesar dulu, paling banyak delapan, lalu satu kalimat: apa langkah berikutnya, atau BERHENTI.
// Tanpa --tahap: naskah sampai lolos dan disetujui. Rincian satu alat tetap bisa dibuka lewat perintah yang disebut di tiap baris.
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { bacaKeras } from './naskah.mjs';
import { tulisAman, bacaJson } from './awasi.mjs';
import { catat, bacaStatus } from './catat.mjs';
import { cap } from './gerbang.mjs';
import { cetakTabel } from './asli.mjs';
import { cetakSebab } from './sebab.mjs';
import { semuaNaskah } from './semua.mjs';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  MAKS = 14;
/** Kesalahan yang sama di banyak shot dijadikan satu baris, supaya satu sebab tidak terbaca sebagai enam belas pekerjaan. Nama yang berbeda tetap disebut satu per satu. */
export function ringkas(L) {
  const m = new Map();
  for (const x of L) {
    const k = x.replace(/\d+([.,]\d+)?/g, '#').replace(/"[^"]*"/g, '""');
    (m.get(k) ?? m.set(k, []).get(k)).push(x);
  }
  return [...m.values()].map((v) =>
    v.length === 1 ? v[0] : `${v[0]}  [sama di ${v.length} tempat: ${[...new Set(v.map(ciri).filter(Boolean))].join(', ')}]`,
  );
}
const ciri = (x, _, v) => {
  const n = x.match(/\d+([.,]\d+)?/)?.[0],
    nama = (y) => (y.match(/"[^"]*"/g) ?? []).join(' ');
  return [n, v.some((y) => nama(y) !== nama(v[0])) ? nama(x) : ''].filter(Boolean).join(' ');
};
/** Umur tiap masalah, bukan umur daftarnya: A+B lalu A+C tetap dihitung dua kali untuk A. Angka pecahan boleh berubah (4,9 jadi 5,2 detik masih masalah yang sama); nomor shot dan nama tetap membedakan. */
export const idMasalah = (x) =>
  x
    .replace(/\s*\[sama di .*$/, '')
    .replace(/\d+[.,]\d+/g, '#')
    .trim();
export function putaran(lama, gagal) {
  const umur = {};
  for (const k of new Set(gagal.map(idMasalah))) umur[k] = (lama?.umur?.[k] ?? 0) + 1;
  return { umur, kali: Math.max(0, ...Object.values(umur)), macet: Object.keys(umur).filter((k) => umur[k] >= 3) };
}
/** Baris alat yang menggagalkan film. LIHAT = wajah terpotong, tertutup, atau tempat kosong; sampai versi 2.3.0 baris ini cuma terhitung saran, jadi wajah tertutup bunga pun lolos. */
export const TOLAK = /^(GAGAL|LIHAT)\s+/;
/** Kamera datar: selalu menghadap lurus, satu lensa, tinggi kamera itu-itu saja, muka besar cuma 3% durasi. Di film bertabel SHOT ini menggagalkan. */
export const DATAR = /^TEGUR.*(menghadap lurus|tinggi kamera hanya|satu lensa saja|muka di atas 35%|durasi berukuran|durasi dekat)/;
/** Paling banyak dua cacat yang diizinkan pembuat film sendiri: status.mjs --izinkan 3:naga --catat "kata pembuat film". */
export const bolehkan = (G, izin = []) =>
  G.filter((x) => !izin.slice(0, 2).some(({ shot, siapa }) => new RegExp(`^\\w+: ${shot}-[^ ]+.*\\b${siapa}\\b`).test(x)));
const jalan = (nama, arg) =>
  new Promise((ok) => {
    const p = spawn(process.execPath, [join(AKAR, 'tools', nama + '.mjs'), ...arg], { cwd: AKAR });
    let o = '';
    p.stdout.on('data', (x) => (o += x));
    p.stderr.on('data', (x) => (o += x));
    p.on('close', (kode) => ok({ nama, kode, o }));
  });
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
      options: { scene: { type: 'string' }, tahap: { type: 'string', default: 'naskah' }, format: { type: 'string' } },
    }),
    f = join(AKAR, 'scenes', `${a.scene}.js`);
  if (!/^[\w-]+$/.test(a.scene ?? '') || !existsSync(f) || !['naskah', 'gambar'].includes(a.tahap)) {
    console.error('Pakai: node tools/cek.mjs --scene NAMA [--tahap naskah|gambar]');
    process.exit(2);
  }
  const mulai = Date.now(),
    IZIN = bacaStatus(a.scene).izin ?? [];
  const Q = await semuaNaskah(a.scene, { orang: a.tahap === 'gambar' });
  if (!Q.F) {
    for (const x of Q.gagal) console.log('GAGAL  ' + x);
    process.exit(1);
  }
  const { F, asli, sbb, gagal: g0, saran: s0 } = Q;
  let gagal = ringkas(g0),
    saran = ringkas(s0);
  const mentah = [...g0];
  if (a.tahap === 'gambar' && !gagal.length) {
    if (F.SHOT) {
      const { belumDigambar } = await import('../engine/film.js');
      const L = belumDigambar(F);
      gagal.push(...L);
      mentah.push(...L);
    }
    const fmt = ['--scene', a.scene, '--format', a.format ?? F.meta.format ?? 'portrait'],
      hasil = [];
    for (const kelompok of [['praproduksi'], ['ragam', 'sambungan'], ['bingkai', 'terang']]) {
      if (hasil.some((h) => h.nama === 'praproduksi' && /berhenti di detik|tidak bisa dibangun/.test(h.o))) break;
      hasil.push(
        ...(await Promise.all(
          kelompok.map((n) =>
            jalan(
              n,
              n === 'praproduksi'
                ? [...fmt, '--tahap', 'gambar']
                : n === 'terang'
                  ? ['--scene', a.scene, '--size', fmt[3] === 'landscape' ? '320x180' : '180x320']
                  : fmt,
            ),
          ),
        )),
      );
    } // dua sekaligus: laptop 4 GB tetap lega
    for (const { nama, kode, o } of hasil) {
      const L = o
          .split(/\r?\n/)
          .map((x) =>
            F.SHOT && F.meta.tempo !== 'pelan' && nama === 'ragam' && DATAR.test(x.trim()) ? x.trim().replace(/^TEGUR/, 'GAGAL') : x.trim(),
          ),
        G = bolehkan(
          L.filter((x) => TOLAK.test(x)).map((x) => `${nama}: ${x.replace(TOLAK, '')}`),
          IZIN,
        );
      gagal.push(...ringkas(G));
      mentah.push(...G);
      if (kode !== 0 && !G.length)
        gagal.push(`${nama}: berhenti dengan kesalahan. ${L.find((x) => /Error:/.test(x)) ?? L.filter(Boolean).at(-1) ?? ''}`);
      saran.push(...ringkas(L.filter((x) => /^(tegur|TEGUR|saran|PERIKSA)\b/.test(x)).map((x) => `${nama}: ${x}`)));
    }
  }
  // Yang tidak ditampilkan belum sempat dikerjakan, jadi umurnya belum dihitung. Daftar utuhnya disimpan.
  const simpan = join(AKAR, 'out', `${a.scene}.cek.json`),
    lama = bacaJson(simpan, {}),
    p = { ...putaran(lama[a.tahap], gagal.slice(0, MAKS)), rinci: mentah, saran };
  tulisAman(simpan, JSON.stringify({ ...lama, [a.tahap]: p }, null, 1));
  catat(a.scene, `cek-${a.tahap}`, { gagal: gagal.length, macet: p.macet.length, detik: Math.round((Date.now() - mulai) / 1000) });
  for (const x of gagal.slice(0, MAKS)) console.log('GAGAL  ' + x);
  if (gagal.length > MAKS) console.log(`       dan ${gagal.length - MAKS} lagi; biasanya ikut hilang setelah yang di atas dibetulkan`);
  if (gagal.length && mentah.length > gagal.length) console.log(`       daftar utuh per shot: out/${a.scene}.cek.json`);
  if (!gagal.length) {
    for (const x of saran.slice(0, 12)) console.log('saran  ' + x);
    if (saran.length)
      console.log(
        `${saran.length} saran. Tidak mengunci, tetapi tiga yang terburuk pasti terlihat waktu menilai lembarnya (mutu/mutu.mjs lihat). Semuanya: out/${a.scene}.cek.json`,
      );
  }
  if (gagal.length) {
    console.log(
      p.macet.length
        ? `\nBERHENTI. Ini sudah ${p.kali} kali tidak hilang:\n${p.macet.map((x) => '  - ' + x).join('\n')}\nCara yang sama tidak akan mengubah hasilnya. Kalau alatnya yang tampak salah, kirim berkas filmnya dan baris ini ke Claude.`
        : '\nBetulkan SEMUA baris di atas dalam satu kali sunting, baru jalankan lagi.',
    );
    process.exit(1);
  }
  if (a.tahap === 'naskah')
    console.log(
      (asli.tabel.length
        ? `SEBAB DAN AKIBAT. Baca keras-keras: kalau kata KARENA-nya terdengar dipaksakan, ubah kejadiannya:\n${cetakSebab(sbb.tabel)}\n\nKESESUAIAN, baca satu per satu. GAMBAR harus menunjukkan yang ditulis NASKAH:\n${cetakTabel(asli.tabel)}\n\n`
        : '') +
        bacaKeras(F) +
        '\n\nBERHENTI. Bentuk naskahnya lolos. Baca narasinya sekali; kalau ada pertanyaan di atas yang tidak terjawab, ubah kalimatnya satu kali. Persetujuan naskah dicatat dengan: node tools/status.mjs --scene ' +
        a.scene +
        ' --setuju naskah. Saran tidak wajib.',
    );
  else {
    cap(a.scene, IZIN);
    console.log(
      `\nBERHENTI memeriksa angka. Sekarang lihat gambarnya: node tools/lembar.mjs --scene ${a.scene} --per-shot 2 --size 270x480`,
    );
  }
}
