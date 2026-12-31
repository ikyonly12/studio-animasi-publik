// node tools/baru.mjs --scene NAMA --format portrait|landscape --tokoh gadis,serigala --tempat desa,hutan,desa [--shot 16] : berkas film kosong yang tinggal diisi. Tidak ada tokoh, tempat, atau gerak contoh di dalamnya.
// tempat = urutan take. Tempat yang didatangi lagi ditulis lagi. Panjang shot awalnya cuma tebakan yang berirama; ubah sesuai isinya, detik lain ikut sendiri.
import { parseArgs } from 'node:util'; import { join, dirname, resolve } from 'node:path'; import { existsSync, writeFileSync } from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { catat } from './catat.mjs';
const BAJU = ['#c4532f', '#3f5f8a', '#5f8a4f', '#8a5a8f', '#c9a24a'];
/** Nama tempat ke latar jadi, supaya film yang baru dibuat pun sudah punya dunia. Yang tidak dikenal dibiarkan kosong dan tampil sebagai kardus. */
const TEBAK = { balai: /istana|balai|aula|takhta|kuil|kastil|benteng|castle|hall|palace|temple/i, kamar: /kamar|rumah|dapur|gubuk|pondok|menara|room|house|tower/i, taman: /taman|kebun|halaman|garden/i, hutan: /hutan|rimba|forest|jungle/i, gua: /gua|goa|sarang|tambang|bawah|cave/i, desa: /desa|pasar|kota|kampung|gerbang|jalan|village|market|town/i, pantai: /pantai|laut|dermaga|pulau|kapal|sea|beach|shore/i, bukit: /bukit|gunung|salju|puncak|es|mountain|snow/i, sungai: /sungai|danau|rawa|telaga|river|lake/i };
export const tebakLatar = (n) => Object.keys(TEBAK).find((k) => TEBAK[k].test(n));
const IRAMA = [4, 3.6, 4.4, 3.2, 4.6, 3.8, 3, 4.2, 5, 3.4];
export function kerangkaKosong({ scene, format, tokoh, tempat, shot = 16 }) {
  const n = Math.max(shot, tempat.length), bagi = tempat.map((_, i) => Math.floor(n / tempat.length) + (i < n % tempat.length ? 1 : 0)), urut = tempat.flatMap((q, i) => Array.from({ length: bagi[i] }, (_, k) => [q, k === 0])), utama = tokoh[0], unik = [...new Set(tempat)];
  const blok = urut.map(([q, baru], i) => `  { // ${i + 1}
    lama: ${IRAMA[i % IRAMA.length]}, tempat: '${q}', gambar: '',
    ${i ? `sebab: ['${i === 1 ? 'makanya' : 'tapi'}', ${i}, ''],${baru ? " lebur: ''," : ''}` : "tujuan: false,"}
    kata: [[0.3, 'narator', '']],
    kenapa: '${i ? 'ungkap' : 'kenalkan'}', berubah: '', lihat: '${utama}', ukuran: '', aksi: [], dunia: {}, reaksi: [1.2, '${utama}', ''] }`).join(',\n');
  return `// ${scene}: diisi dari atas ke bawah. Panduan satu halaman: references/cepat.md. Cek: node tools/cek.mjs --scene ${scene}
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm, patung } from '../engine/film.js';
import { latar } from '../engine/latar.js'; // tempat jadi, untuk papan kasar
import { rancang } from '../engine/rancang.js'; // set milik cerita ini: references/set.md
import { bahan, SILUET } from '../engine/bahan.js';
import { monster } from '../engine/monster.js'; // lawan bertubuh besar dan benda di tangan: references/aksi.md
import { benda } from '../engine/benda.js';

// TAHAP 1: CERITA. Isi ini dan SHOT saja, lalu cek. Jangan menggambar dulu.
const CERITA0 = {
  masalah: '', taruhan: '', andai: '', tanya: '', harga: '', balasan: '',
  // Taruhan diucapkan tanpa "what if"? Tunjuk: buktiTaruhan: { kutipan: 'kata persis dari kalimatnya', risiko: 'yang hilang kalau gagal' },
  tokoh: '', lawan: '${tokoh[1] ?? ''}' }; // tokoh = sebutan persis di narasi; lawan = kunci tokohnya
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: '' };
/** Semua detik di dalam satu blok dihitung dari AWAL SHOT ITU. Tambahkan di shot yang tepat: tujuan: true (kalimat pertamanya menyebut apa yang dikejar), lawan: true (lawan terlihat), balikan: [detik, 'apa'], puncak: [detik, 'perubahan yang terlihat'].
 *  ukuran dibiarkan '' = mesin memilih dari kenapa. Boleh juga: serong, sudut, lensa, gerak, sisi, jarak, kuasa, benda, emosi, warna, suasana, rasa, tatap: { ${utama}: 'nama' }, letak: { ${utama}: [x, 0, z] }, pegang: { benda: '${utama}.A' }, bunyi: [[detik, 'nama', keras]].
 *  aksi: [[detik, 'hantam', { siapa: 'a', ke: 'b', hasil: 'terlempar' }]] (references/aksi.md); dunia: { lampu: [0.9, 'mati'] } (references/set.md). Minimal separuh durasi beraksi, lawan terlihat di 45% shot. */
export const SHOT = [
${blok}];
export const RIWAYAT = {};

// Turunan. Jangan ditulis tangan.
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: '${scene}', fps: 30, bahasa: 'en', format: '${format}', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./${scene}.suara.json', import.meta.url));

// TAHAP 2: GAMBAR, setelah naskah disetujui. Satu bagian, satu lembar gambar, lalu bagian berikutnya. Contoh jadi yang boleh ditiru caranya: scenes/patokan.js. Yang kosong tampil sebagai kardus.
export const TOKOH = {
${tokoh.map((q, i) => `  ${q}: { umur: 'dewasa', sosok: 'netral', baju: '${BAJU[i % BAJU.length]}' }`).join(',\n')} }; // warna sementara, cuma supaya tidak tertukar di papan kasar
/** Letak kaki tiap tokoh per tempat: [x, 0, z]. x ke kanan, z ke kamera. Tokoh yang tidak ditulis tidak hadir di tempat itu. */
export const LETAK = {
${unik.map((q, u) => `  ${q}: { ${tokoh.filter((_, i) => !i || u || unik.length === 1).map((k, i) => `${k}: [${[-0.7, 0.75, -1.5, 1.6][i] ?? 0}, 0, ${[0.3, 0, -0.9, -1.1][i] ?? -2}]`).join(', ')} }`).join(',\n')} };
/** Tempat jadi cuma untuk papan kasar. Ganti mayoritasnya dengan rancang(kit, { kunci, langit, suasana, lantai, bagian: { nama: { lapis: bahan(...), di: [[x, z]] } } }): references/set.md. Nama bagian dipakai di SHOT.dunia. */
export const TEMPAT = {
${unik.map((q, u) => (tebakLatar(q) ? `  ${q}: (kit) => latar(kit, '${tebakLatar(q)}', { kunci: '${q}'${u ? '' : ', lipat: true'} })` : `  // ${q}: (kit) => latar(kit, 'pilih satu', { kunci: '${q}'${u ? '' : ', lipat: true'} })`)).join(',\n').replace(/^( *\/\/.*),$/gm, '$1')}
};
export const BENDA = {};
export const POSE = {};
export const MAIN = {};
/** Kosong = kamera dihitung dari kartu. Isi KAM[nomor take] hanya untuk take yang butuh lintasan khusus. */
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, TOKOH, LETAK, POSE, KAM });

// TAHAP 3: MUSIK, setelah gambar disetujui: references/audio.md.
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, bagian: [] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
`; }
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' }, format: { type: 'string' }, tokoh: { type: 'string' }, tempat: { type: 'string' }, shot: { type: 'string', default: '16' } } }), pisah = (s) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean), tokoh = pisah(a.tokoh), tempat = pisah(a.tempat), sah = (x) => /^[a-z][a-zA-Z0-9_]*$/.test(x);
  if (!/^[a-z][\w-]*$/.test(a.scene ?? '') || !['portrait', 'landscape'].includes(a.format) || !tokoh.length || !tempat.length || ![...tokoh, ...tempat].every(sah) || !(+a.shot >= 1 && +a.shot <= 40)) { console.error('Pakai: node tools/baru.mjs --scene nama-film --format portrait|landscape --tokoh gadis,serigala --tempat desa,hutan,desa [--shot 16]\nNama tokoh dan tempat: huruf kecil di depan, tanpa spasi atau tanda hubung.'); process.exit(2); }
  const f = join(dirname(fileURLToPath(import.meta.url)), '..', 'scenes', a.scene + '.js'); if (existsSync(f)) { console.error(`scenes/${a.scene}.js sudah ada, tidak ditimpa.`); process.exit(1); }
  writeFileSync(f, kerangkaKosong({ scene: a.scene, format: a.format, tokoh, tempat, shot: +a.shot })); catat(a.scene, 'dibuat', { format: a.format }, { mulai: true }); console.log(`scenes/${a.scene}.js dibuat. Isi CERITA0, PEMBUKA.masalah, dan SHOT, lalu: node tools/cek.mjs --scene ${a.scene}`); }
