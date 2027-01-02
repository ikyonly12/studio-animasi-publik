// node tools/baru.mjs --scene NAMA --format portrait|landscape --tokoh gadis,serigala --tempat desa,hutan,desa [--shot 16] : berkas film kosong yang tinggal diisi. Tidak ada tokoh, tempat, atau gerak contoh di dalamnya.
// tempat = urutan take. Tempat yang didatangi lagi ditulis lagi. Panjang shot awalnya cuma tebakan yang berirama; ubah sesuai isinya, detik lain ikut sendiri.
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { catat } from './catat.mjs';
export function kerangkaKosong({ scene, format, tokoh, tempat, shot = 16 }) {
  const n = Math.max(shot, tempat.length),
    bagi = tempat.map((_, i) => Math.floor(n / tempat.length) + (i < n % tempat.length ? 1 : 0)),
    urut = tempat.flatMap((q, i) => Array.from({ length: bagi[i] }, (_, k) => [q, k === 0])),
    utama = tokoh[0],
    unik = [...new Set(tempat)];
  const blok = urut
    .map(
      ([q, baru], i) => `  { // ${i + 1}
    lama: 0, tempat: '${q}', kutip: '', gambar: '',
    ${i ? `sebab: ['', ${i}, '', ''],${baru ? " lebur: ''," : ''}` : ''}
    kata: [[0.3, 'narator', '']],
    kenapa: '', berubah: '', lihat: '', ukuran: '', aksi: [], dunia: {} }`,
    )
    .join(',\n');
  return `// ${scene}: diisi dari atas ke bawah. Panduan satu halaman: references/cepat.md. Cek: node tools/cek.mjs --scene ${scene}
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm, patung } from '../engine/film.js';
import { rancang } from '../engine/rancang.js'; // references/set.md
import { bahan, SILUET } from '../engine/bahan.js';
import { monster } from '../engine/monster.js'; // hanya kalau naskahnya punya lawan bukan manusia: references/aksi.md
import { genggam } from '../engine/benda.js';

// Semua isi berkas ini lahir dari scenes/${scene}.naskah.md. Caranya: references/dari-naskah.md. Hindari membuka film lain untuk ditiru.

// TAHAP 1: CERITA. Isi ini, ASAL, dan SHOT, lalu cek. Hindari menggambar dulu.
const CERITA0 = {
  masalah: '', taruhan: '', andai: '', tanya: '', harga: '', balasan: '',
  // Taruhan diucapkan tanpa "what if"? Tunjuk: buktiTaruhan: { kutipan: 'kata persis dari kalimatnya', risiko: 'yang hilang kalau gagal' },
  tokoh: '', lawan: '${tokoh[1] ?? ''}' }; // tokoh = sebutan persis di narasi; lawan = kunci tokohnya
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: '' };
/** Sebutannya di naskah, disalin persis. Yang tidak ada di naskah: 'tambahan: kenapa perlu' (paling banyak dua). Benda di tangan ditambah di sini juga. */
export const ASAL = { ${[...tokoh, ...new Set(tempat)].map((n) => `${n}: ''`).join(', ')} };
/** Temuan di scenes/${scene}.riset.md yang melahirkannya: 'T3 T7: apa yang jadi terlihat karena temuan itu'. Kerjakan risetnya dulu: references/riset-kisah.md. Benda di tangan ditambah di sini juga. */
export const RISET = { ${[...tokoh, ...new Set(tempat)].map((n) => `${n}: ''`).join(', ')} };
/** kutip = kata-kata naskah yang digambar shot ini, disalin persis. Jumlah, panjang, dan urutan shot ikut ceritanya: tambah atau buang bloknya.
 *  Semua detik di dalam satu blok dihitung dari AWAL SHOT ITU. Tambahkan di shot yang tepat: tujuan: true (kalimat pertamanya menyebut apa yang dikejar), lawan: true (lawan terlihat), balikan: [detik, 'apa'], puncak: [detik, 'perubahan yang terlihat'].
 *  sebab: ['makanya|tapi|sementara|lalu', nomor shot, 'kenapa', 'bukti: nama yang berubah di shot itu dan masih terlihat di awal shot ini'].
 *  ukuran dibiarkan '' = mesin memilih dari kenapa. Boleh juga: serong, sudut, lensa, gerak, sisi, jarak, kuasa, benda, emosi, warna, suasana, rasa, tatap: { ${utama}: 'nama' }, letak: { ${utama}: [x, 0, z] }, pegang: { benda: '${utama}.A' }, bunyi: [[detik, 'nama', keras]].
 *  aksi: [[detik, 'gerak', { siapa, ke, kata: 'kata kerja di kutip yang menyuruh gerak ini' }]] (references/aksi.md); dunia: { bagian: [detik, 'keadaan'] } (references/set.md). */
export const SHOT = [
${blok}];
export const RIWAYAT = {};

// Turunan. Hindari ditulis tangan.
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: '${scene}', fps: 30, bahasa: 'en', format: '${format}', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./${scene}.suara.json', import.meta.url));

// TAHAP 2: GAMBAR, setelah naskah disetujui. Satu bagian, satu lembar gambar, lalu bagian berikutnya. Tulis lembar rancangannya dulu (references/dari-naskah.md). Yang kosong tampil sebagai kardus.
export const TOKOH = {
${tokoh.map((q, i) => `  ${q}: { umur: 'dewasa', sosok: 'netral', baju: '${['#8d8d8d', '#b5b5b5', '#6a6a6a', '#a0a0a0', '#777777'][i % 5]}' }`).join(',\n')} }; // abu-abu sengaja: belum dirancang. Badan, muka, rambut, baju: references/tokoh.md
/** Letak kaki tiap tokoh per tempat: [x, 0, z]. x ke kanan, z ke kamera. Tokoh yang tidak ditulis tidak hadir di tempat itu. */
export const LETAK = {
${unik
  .map(
    (q, u) =>
      `  ${q}: { ${tokoh
        .filter((_, i) => !i || u || unik.length === 1)
        .map((k, i) => `${k}: [${[-0.7, 0.75, -1.5, 1.6][i] ?? 0}, 0, ${[0.3, 0, -0.9, -1.1][i] ?? -2}]`)
        .join(', ')} }`,
  )
  .join(',\n')} };
/** Satu rancang() per tempat, dari kata-kata naskah: references/set.md. Yang belum ada tampil sebagai kardus. */
export const TEMPAT = {};
export const BENDA = {};
export const POSE = {};
export const MAIN = {};
/** Kosong = kamera dihitung dari kartu. Isi KAM[nomor take] hanya untuk take yang butuh lintasan khusus. */
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, TOKOH, LETAK, POSE, KAM });

// TAHAP 3: MUSIK, setelah gambar disetujui: references/audio.md.
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, bagian: [] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
      options: {
        scene: { type: 'string' },
        format: { type: 'string' },
        tokoh: { type: 'string' },
        tempat: { type: 'string' },
        naskah: { type: 'string' },
        shot: { type: 'string', default: '16' },
      },
    }),
    pisah = (s) =>
      (s ?? '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    tokoh = pisah(a.tokoh),
    tempat = pisah(a.tempat),
    sah = (x) => /^[a-z][a-zA-Z0-9_]*$/.test(x);
  if (
    !/^[a-z][\w-]*$/.test(a.scene ?? '') ||
    !['portrait', 'landscape'].includes(a.format) ||
    !tokoh.length ||
    !tempat.length ||
    ![...tokoh, ...tempat].every(sah) ||
    !(+a.shot >= 1 && +a.shot <= 40)
  ) {
    console.error(
      'Pakai: node tools/baru.mjs --scene nama-film --format portrait|landscape --tokoh gadis,serigala --tempat desa,hutan,desa --naskah berkas.txt [--shot 16]\nNama tokoh dan tempat: huruf kecil di depan, tanpa spasi atau tanda hubung.',
    );
    process.exit(2);
  }
  const f = join(dirname(fileURLToPath(import.meta.url)), '..', 'scenes', a.scene + '.js');
  if (existsSync(f)) {
    console.error(`scenes/${a.scene}.js sudah ada, tidak ditimpa.`);
    process.exit(1);
  }
  const fn = f.replace(/\.js$/, '.naskah.md');
  if (a.naskah) {
    if (!existsSync(a.naskah)) {
      console.error(`Berkas naskah ${a.naskah} tidak ada.`);
      process.exit(2);
    }
    writeFileSync(fn, readFileSync(a.naskah, 'utf8'));
  }
  const fr = f.replace(/\.js$/, '.riset.md');
  if (!existsSync(fr))
    writeFileSync(fr, '# Riset kisah asli. Cara dan bentuknya: references/riset-kisah.md\n## Sumber\n\n## Temuan\n\n## Beda dari naskah\n');
  writeFileSync(f, kerangkaKosong({ scene: a.scene, format: a.format, tokoh, tempat, shot: +a.shot }));
  catat(a.scene, 'dibuat', { format: a.format }, { mulai: true });
  console.log(
    `scenes/${a.scene}.js dibuat.${a.naskah ? ` Naskahnya disimpan di scenes/${a.scene}.naskah.md.` : ` Simpan naskahnya, kata demi kata, di scenes/${a.scene}.naskah.md.`} Isi scenes/${a.scene}.riset.md dulu (references/riset-kisah.md), lalu CERITA0, PEMBUKA.masalah, ASAL, RISET, dan SHOT, lalu: node tools/cek.mjs --scene ${a.scene}`,
  );
}
