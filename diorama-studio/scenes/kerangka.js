// KERANGKA: film contoh 10 detik untuk disalin jadi film baru. Empat shot dalam tiga take, dua tempat, dua dissolve, pembuka lipatan kertas, satu ancaman, satu dialog.
// Cara pakai: salin ke scenes/JUDUL.js, ganti meta.id, isi CERITA, ADEGAN, NASKAH dulu, baru tokoh, tempat, dan shot. Urutan berkas ini adalah urutan kerjanya.
// Tokoh dan tempat di sini jangan dipakai ulang. Untuk film panjang, pisahkan jadi JUDUL.js, JUDUL-isi.js (tokoh, benda) dan JUDUL-dunia.js (tempat), seperti beowulf.
import * as THREE from 'three';
import { readFileSync, existsSync } from 'node:fs';
import * as S from '../engine/shapes.js';
import { Kit, Puppet, aim, Titles, visemes, visemeAt, standee, foldBox, group } from '../engine/stage.js';
import { STYLES } from '../engine/styles.js';
import { bukaan } from '../engine/buka.js';
import { tokoh, campurTangan as lebur } from '../engine/tokoh.js';
import { susunTake, takeDi, perekat } from '../engine/pindah.js';
import * as A from '../engine/akting.js';
import { lintasan, pindahFokus, jagaTajam, getar } from '../engine/kamera.js';
import { suasana, naskahWarna, rasa, campurLook, lampu, lentera as cahayaLentera, bulan, pantul, gobo } from '../engine/cahaya.js';
import { latarDepan, kerumunan, jatuhan, tiup } from '../engine/dunia.js';
import { ramp, lin, lerp, lerpV, spring, clamp, track, shade, mix, hash, easeOut } from '../engine/util.js';

// 1. CERITA. Film sungguhan 60 sampai 70 detik; hapus durasiKhusus saat menyalin.
export const meta = { id: 'kerangka', fps: 30, bahasa: 'en', duration: 10, durasiKhusus: 'contoh pendek', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' };
export const CERITA = {
  masalah: 'Tiap musim dingin serigala mengambil satu cahaya dari desa',
  taruhan: 'malam ini tinggal lentera Runa yang menyala',
  andai: 'bagaimana kalau malam ini dia mau lentera Runa',
  tanya: 'beranikah Runa menolak',
  harga: 'dia harus berdiri sendirian di depan serigala',
  balasan: 'lentera kecil itu tetap menyala',
  // Empat baris ini yang membuat cerita tersambung. tokoh: sebutan persis seperti diucapkan. tujuan: id kalimat yang menyatakan apa yang dia kejar.
  tokoh: 'Runa', tujuan: 'r1', lawan: ['serigala', [2, 3, 4]], puncak: [8.6, 'mata serigala menyipit lalu mundur'],
  balikan: [[2.8, 'serigala bangkit di belakang desa'], [8, 'Runa menolak']] };
/** [mulai, tempat, gambar]. Kalau kolom gambar saja belum bercerita, jangan lanjut ke bawah. */
export const ADEGAN = [
  [0, 'desa', 'kertas membalik jadi desa bersalju dari kaki Runa'],
  [2.6, 'desa', 'serigala bangkit di belakang atap, Runa menoleh'],
  [4, 'hutan', 'serigala menunduk ke lentera, Runa memeluknya'],
  [7, 'desa', 'Runa mengangkat lentera, mata serigala mundur di belakangnya']];
/** Sambungan tiap shot mulai dari shot 2: ['tapi' | 'makanya' | 'sementara' | 'lalu', dari shot berapa, sebabnya]. Isi SEBELUM NASKAH. Shot yang tidak ditunjuk siapa pun berarti boleh dibuang. */
export const ALUR = [
  ['makanya', 1, 'ini desa yang cahayanya diambil tiap musim dingin, jadi dia datang lagi'],
  ['makanya', 2, 'yang tersisa cuma lentera Runa, jadi serigala mendekatinya'],
  ['tapi', 3, 'Runa menolak menyerahkannya']];
/** Kartu shot: satu per baris ADEGAN. Isi sebelum menulis kamera. Diperiksa tools/naskah.mjs, tools/sambungan.mjs, dan tools/ragam.mjs. */
export const KARTU = [
  { kenapa: 'kenalkan', karena: 'tiap musim dingin serigala mengambil satu cahaya dari desa ini', berubah: 'kertas kosong sudah jadi desa malam, dan cuma lentera Runa yang dekat dengan kita', lihat: 'runa',
    ukuran: 'lebar', sudut: 'atas', serong: 0, lensa: 'normal', gerak: 'dolly', sisi: { runa: 'tengah' }, jarak: 'jauh', kuasa: 'runa', benda: { lentera: ['taruhan', 'tanam'] }, emosi: 'tenang', warna: 'kertas hangat turun ke malam biru' },
  { kenapa: 'ungkap', karena: 'dunia selesai tegak dan yang bangkit terakhir adalah serigala', berubah: 'kita tahu dia lebih besar dari semua rumah, dan Runa juga sudah melihatnya', lihat: 'serigala',
    ukuran: 'lebar', sudut: 'mata', serong: 0, lensa: 'normal', gerak: 'fokus', sisi: { runa: 'kiri' }, jarak: 'jauh', kuasa: 'serigala', benda: { lentera: 'taruhan' }, reaksi: [3.1, 'runa', 'mata melirik dulu, baru kepala dan badannya menoleh'], emosi: 'kaget', warna: 'malam biru, satu titik jingga' },
  { kenapa: 'tekan', karena: 'yang tersisa cuma lentera Runa, jadi serigala menunduk ke arahnya', berubah: 'lentera pindah dari depan badan ke pelukan Runa', lihat: ['serigala', 'lentera'],
    ukuran: 'dekat', sudut: 'mata', serong: 14, lensa: 'panjang', gerak: 'dolly', sisi: { runa: 'kiri', serigala: 'kanan' }, jarak: 'dekat', kuasa: 'serigala', benda: { lentera: 'taruhan', serigala: 'lawan' }, reaksi: [5.7, 'runa', 'memeluk lentera ke dada'], emosi: 'takut', warna: 'hutan biru dingin' },
  { kenapa: 'reaksi', karena: 'Runa menolak menyerahkan cahaya terakhir itu', berubah: 'Runa berdiri lebih tinggi dengan lentera terangkat, serigala turun ke balik atap', lihat: 'runa',
    ukuran: 'sedang', sudut: 'mata', serong: 18, lensa: 'normal', gerak: 'dolly', sisi: { runa: 'tengah' }, jarak: 'jauh', kuasa: 'runa', benda: { lentera: 'bayar' }, emosi: 'berani', warna: 'jingga lentera menang atas biru' }];
export const RIWAYAT = {
  lentera: [[1, 'di tangan Runa, menyala, di depan badan'], [3, 'di tangan Runa, menyala, dipeluk ke dada', 'serigala mendekat'], [4, 'di tangan Runa, menyala, terangkat tinggi', 'Runa menolak menyerahkannya']],
  'kerah Runa': [[1, 'krem, rapi']] };
/** Pindah tempat: [detik, 'lebur' | 'potong', apa yang disamakan di kedua gambar, lama?]. Tiap ganti tempat wajib ada di sini. Bawaannya lebur 0,5 detik. 'potong' cuma untuk kejutan, paling banyak dua per film.
 *  Di tempat yang sama tidak ada lebur dan tidak ada potong: kameranya yang bergerak. */
export const PINDAH = [
  [4, 'lebur', 'Runa di sepertiga kiri dengan ukuran yang sama, serigala tetap di kanannya'],
  [7, 'lebur', 'kamera sudah merapat ke Runa; pose, ukuran, dan letaknya sama di kedua tempat']];
/** Pembuka lipatan kertas: detik mulai, detik dunia tegak, dan masalah yang sudah terlihat saat itu. Diperiksa tools/naskah.mjs. */
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: 'serigala bangkit terakhir, lebih besar dari semua rumah' };
/** Take: shot berturut-turut di tempat yang sama. SHOTS berisi take, karena alat lain membacanya sebagai "di antara sambungan". */
export const TAKE = susunTake({ meta, ADEGAN, PINDAH });
export const SHOTS = TAKE.map((k) => [k.nama, k.a, k.b]);
export const BEATS = ADEGAN.map(([a, tempat], i) => [`${i + 1}-${tempat}`, a, ADEGAN[i + 1]?.[0] ?? meta.duration]);

// 2. SUARA. [id, siapa, mulai, teks]. Siapa selain narator menggerakkan mulut tokohnya.
export const NASKAH = [
  ['n1', 'narator', 0.3, 'Every winter, the wolf takes one light.'],
  ['n2', 'narator', 3.4, "What if tonight it wants Runa's?"],
  ['r1', 'runa', 7.7, 'No. Not this one.']];
const fs = new URL('./kerangka.suara.json', import.meta.url), SUARA = existsSync(fs) ? JSON.parse(readFileSync(fs, 'utf8')) : {};
export const UCAP = NASKAH.map(([id, siapa, a, teks]) => { const s = SUARA[id], b = a + (s?.dur ?? teks.length * 0.062); return { id, siapa, a, b, teks, mulut: s ? s.mulut.map(([t, m]) => [a + t, m]) : visemes(teks, a, b) }; });
/** Subtitle boleh menyeberangi lebur (n2 di sini sengaja begitu: kalimatnya menjahit dua tempat). Hanya berhenti di potongan keras kalau suaranya sudah selesai, dan tidak pernah menimpa kalimat berikutnya. */
const KERAS = TAKE.filter((k) => k.masuk === 'potong').map((k) => k.a);
export const SUBS = UCAP.map((u, i) => [u.a - 0.05, Math.min(Math.max(u.b + 0.35, u.a + 1.2), (UCAP[i + 1]?.a ?? 1e9) - 0.05, ...KERAS.map((b) => b - 0.02).filter((b) => b > u.a && (u.siapa !== 'narator' || b >= u.b - 0.1))), u.teks]);
// Bunyi ditulis dari kejadian cerita, detiknya = saat kontak. Periksa: node tools/bunyi.mjs --scene kerangka
export const CUE = [
  { t: 0.1, bunyi: 'gelombang-kertas', keras: 0.9, sebab: 'desa membuka dari kertas' },
  { t: 0.7, bunyi: 'kartu', keras: 0.9, pan: -0.3, stem: 'efek', sebab: 'rumah pertama tegak' },
  { t: 1.0, bunyi: 'kartu', keras: 0.75, pan: 0.3, stem: 'efek', sebab: 'rumah kedua tegak' },
  { t: 1.35, bunyi: 'kartu', keras: 0.85, stem: 'efek', sebab: 'rumah belakang tegak' },
  { t: 1.2, bunyi: 'angin', keras: 0.3, lama: 2.9, ekor: 0.9, sebab: 'desa menjadi malam bersalju' },
  { t: 2.35, bunyi: 'geram', keras: 1, jarak: 'sedang', pan: 0.1, sebab: 'serigala bangkit di belakang atap' },
  { t: 3.05, bunyi: 'napas', keras: 0.7, pan: -0.15, sebab: 'Runa kaget' },
  { t: 3.5, bunyi: 'angin', keras: 0.4, lama: 2.5, ekor: 0.6, ruang: 'hutan', sebab: 'hutan terdengar sebelum terlihat' },
  { t: 4.45, bunyi: 'langkah-salju', keras: 0.8, pan: 0.4, sebab: 'serigala mendekat' },
  { t: 4.9, bunyi: 'geram', keras: 0.75, pan: 0.35, sebab: 'moncongnya sampai di lentera' },
  { t: 5.65, bunyi: 'genggam', keras: 0.7, pan: -0.2, sebab: 'Runa memeluk lentera' },
  { t: 5.8, bunyi: 'lentera', keras: 0.7, pan: -0.2, sebab: 'gagang lentera beradu' },
  { t: 6.5, bunyi: 'detak', keras: 1.2, sebab: 'jantung Runa, sendirian' },
  { t: 6.95, sunyi: 'semua menahan napas sebelum Runa menjawab', lama: 0.35 },
  { t: 6.6, bunyi: 'angin', keras: 0.22, lama: 3, ekor: 0.4, ruang: 'luar', sebab: 'kembali ke desa' },
  { t: 7.55, bunyi: 'lentera', keras: 0.8, pan: 0.15, sebab: 'lentera diangkat, menolak' },
  { t: 8.7, bunyi: 'geram', keras: 1.1, jarak: 'sedang', pan: -0.15, sebab: 'serigala mundur, kalah' },
  { t: 9.25, bunyi: 'kelip', keras: 0.6, sebab: 'cahaya kecil tetap menyala' }];
export const MUSIC = { gaya: 'skor', from: 0, to: 10, tema: 'runa', bagian: [
  { a: 0, b: 2.35, suasana: 'hangat', energi: [0.15, 0.25], tema: 'potong', kenapa: 'desa terlihat aman' },
  { a: 2.35, b: 6.4, suasana: 'mencekam', energi: [0.55, 0.8], kenapa: 'serigala datang mengambil cahaya terakhir' },
  { a: 7.35, b: 10, suasana: 'lega', energi: [0.3, 0.45], tema: 'jawab', kenapa: 'Runa menolak dan lenteranya tetap menyala' }],
  aksen: [[2.35, 'hentak', 'serigala bangkit'], [9.1, 'lega', 'Runa lega']], hening: [[6.4, 7.35]] };

// 3. KAMERA. Tulis niatnya (siapa, ukuran, serong, lensa), engine/kamera.js menghitung letaknya. Satu lintasan per take. Kunci pertama sebelum take mulai dan kunci terakhir sesudah take habis, supaya kamera masih bergerak selama melebur. Jangan berhenti di sambungan.
// Periksa dengan tools/bingkai.mjs (wajah) dan tools/ragam.mjs (kamera itu-itu saja).
const DESA = { kaki: [0, 0, 0.3] }, HUTAN = { kaki: [-0.8, 0, 0.5] }, TOLAK = { kaki: [-0.12, 0, 0.4] }, SERIGALA = { kaki: [1.1, 0, -0.7], tinggi: 3.0 };
const PELUK = { ukuran: 'dekat', lensa: 'panjang', serong: 14, hadap: 30, isi: 0.38 }; // akhir take 2 = awal take 3
const KAM = [
  lintasan([[0, { pos: [0, 8.6, 6.8], at: [0, 0.5, -0.2], fov: 36, ap: 12, sun: 9 }], [0.9, { pos: [0, 7.6, 7.6], at: [0, 0.7, -0.4], fov: 36, ap: 12, sun: 9 }], [2.5, { pada: DESA, ukuran: 'lebar', serong: 4 }],
    [3.3, { pada: DESA, ukuran: 'lebar', serong: 14, sisi: 'kiri', isi: 0.19 }], [4.4, { pada: DESA, ukuran: 'lebar', serong: 16, sisi: 0.23, isi: 0.196, atas: 0.25 }]]),
  lintasan([[3.6, { pada: [HUTAN, SERIGALA], serong: 16 }], [4.5, { pada: [HUTAN, SERIGALA], serong: 13 }], [5.6, { pada: [HUTAN, SERIGALA], serong: 13 }], [6.35, { ...PELUK, pada: HUTAN }], [7.4, { ...PELUK, pada: HUTAN }]]),
  lintasan([[6.6, { ...PELUK, pada: TOLAK }], [7.2, { ...PELUK, pada: TOLAK }], [8.25, { pada: TOLAK, serong: 18, sisi: 0.32 }], [8.6, { pada: TOLAK, serong: 18, sisi: 0.32 }], [9.6, { pada: TOLAK, ukuran: 'dekat', sudut: -8, serong: 6, sisi: 0.27, isi: 0.355 }], [10.1, { pada: TOLAK, ukuran: 'dekat', sudut: -8, serong: 6, sisi: 0.27, isi: 0.36 }]])];
/** Fokus bercerita: serigala bangkit, lalu kembali ke Runa untuk melihat kagetnya. */
const FOKUS_DESA = (t) => pindahFokus(t, [[2.45, [0, 2, 0.3]], [2.75, [0.2, 3.6, -8]], [3.05, [0.2, 3.6, -8]], [3.3, [0, 2.1, 0.3]]]), BENTURAN = [[2.72, 0.8]];
export const nomorTake = (t) => { const [i, j, k] = takeDi(TAKE, meta.fps, Math.round(t * meta.fps)); return j !== null && k >= 0.5 ? j : i; };
export const camera = (t, i = nomorTake(t)) => { const v = KAM[i](t); return getar(i === 0 ? jagaTajam(v, FOKUS_DESA(t), [0, 2.2, 0.3]) : v, t, BENTURAN); };

// 4. TOKOH DAN BENDA. Siluet dulu, baru warna. Satu warna panas untuk tokoh utama, dingin untuk ancamannya.
const RUNA = { umur: 'anak', sosok: 'feminin', belakang: true, tinggi: 1.3, baju: '#c4532f', aksen: '#f3dfb4', motif: 'zig', rambut: 'bob', warnaRambut: '#5a3320', kulit: '#e8b487', sepatu: '#3a271c', kerah: '#f3dfb4' };
function serigala(kit) { const b = new Puppet(kit, 'kr.serigala'), o = { craft: { ppu: 110, edgeW: 0.026, lipW: 0.026 }, mat: { even: 0.5 } }, c = '#667aa0', c2 = '#3d4c6e';
  b.part('badan', null, [0, 0, 0], [{ p: S.bulu(S.curve([[-1.9, 0], [-1.7, 1.3], [-0.9, 2.5], [0.9, 2.5], [1.7, 1.3], [1.9, 0]], true, 6), 0.2, 0.22, 3), c, c2, h: 1, r: 0.6 }, { p: S.bulu(S.curve([[-0.8, 0.1], [-0.7, 1.4], [0, 2.1], [0.7, 1.4], [0.8, 0.1]], true, 5), 0.12, 0.2, 8), c: '#8c9bb4', c2: '#64748f', h: 0.8, r: 0.3 }], o);
  for (const s of [-1, 1]) b.part('kaki' + s, 'badan', [s * 1.0, 0, 0.2], [{ p: S.bulu(S.capsule(0, 1.0, 0, 0.3, 0.42, 0.36), 0.1, 0.18, 5), c: shade(c, -0.1), c2, h: 1, r: 0.24 }, ...[-0.2, 0, 0.2].map((x) => ({ p: [[x - 0.07, 0.08], [x + 0.07, 0.08], [x, -0.12]], c: '#efe3c8', h: 0.8, r: 0.03 }))], o);
  b.part('kepala', 'badan', [0, 2.5, 0.3]);
  for (const s of [-1, 1]) b.part('telinga' + s, 'kepala', [s * 0.62, 0.62, -0.04], [{ p: S.curve([[-0.3, -0.1], [s * 0.12, 0.85], [0.3, -0.1]], true, 5), c, c2, h: 1, r: 0.12 }, { p: S.curve([[-0.13, 0], [s * 0.09, 0.5], [0.13, 0]], true, 5), c: '#a5718a', h: 0.5, r: 0.06 }], o);
  b.part('muka', 'kepala', [0, 0, 0], [{ p: S.bulu(S.curve([[-1.05, 0.25], [-0.7, 0.8], [0, 0.95], [0.7, 0.8], [1.05, 0.25], [0.8, -0.35], [0, -0.75], [-0.8, -0.35]], true, 6), 0.13, 0.18, 11), c: shade(c, 0.08), c2, h: 1, r: 0.36 }], o);
  b.part('moncong', 'kepala', [0, -0.25, 0.08]);
  b.swap('mulut', 'moncong', [0, -0.12, 0.02], { tutup: [{ ink: true, stroke: [{ p: S.curve([[-0.42, 0.02], [0, -0.1], [0.42, 0.02]], false), w: 0.05, c: '#1c0d16' }] }], geram: [{ p: S.curve([[-0.55, 0.12], [0, 0.16], [0.55, 0.12], [0.42, -0.3], [0, -0.42], [-0.42, -0.3]], true, 6), c: '#2a0f1c', h: 0.3, r: 0.06 }, ...Array.from({ length: 6 }, (_, i) => { const x = -0.42 + i * 0.168; return { p: [[x - 0.07, 0.13], [x + 0.07, 0.13], [x, -0.1]], c: '#efe3c8', h: 0.6, r: 0.02, line: 0.6 }; })] }, o);
  b.part('hidung', 'moncong', [0, 0.18, 0.06], [{ p: S.ellipse(0, 0, 0.22, 0.15, 24), c: '#1f1722', h: 1, r: 0.1 }], o);
  for (const [n, s] of [['A', 1], ['B', -1]]) { b.part('mata' + n, 'kepala', [s * 0.45, 0.28, 0.06], [{ p: S.ellipse(0, 0, 0.23, 0.23, 28), c: '#1a1420', h: 0.5, r: 0.06, lip: false }, { p: S.ellipse(0, 0, 0.18, 0.18, 28), c: '#bff4ff', h: 0.6, r: 0.08, glow: 0.85, lip: false, line: 0.4 }], o); b.part('pupil' + n, 'mata' + n, [0, 0, 0.02], [{ p: S.ellipse(0, 0, 0.05, 0.12, 16), c: '#160d14', h: 0.4, lip: false }], o); b.part('alis' + n, 'kepala', [s * 0.45, 0.56, 0.1], [{ p: S.bulu(S.curve([[-0.32, 0], [0, 0.1], [0.32, 0], [0, -0.05]], true, 5), 0.05, 0.12, 4), c: c2, h: 1, r: 0.05 }], o); }
  b.pose = (p = {}, t = 0) => { const j = b.j, d = p.hadap ?? 0, e = clamp(p.buka ?? 1, 0.04, 1.2); b.root.position.set(...(p.at ?? [0, 0, 0])); b.root.scale.setScalar(p.skala ?? 1); j.badan.scale.y = 1 + 0.015 * Math.sin(t * 2.4); j.badan.rotation.z = (p.lean ?? 0) * Math.PI / 180; j.kepala.position.set(d * 0.5, 2.5 - (p.tunduk ?? 0), 0.3); j.kepala.rotation.z = (p.miring ?? 0) * Math.PI / 180; j.moncong.position.x = d * 0.18;
    for (const [n, s] of [['A', 1], ['B', -1]]) { j['mata' + n].scale.y = e; j['pupil' + n].position.set((p.mata?.[0] ?? 0) * 0.07, (p.mata?.[1] ?? 0) * 0.07, 0.02); j['alis' + n].rotation.z = s * (p.alis ?? 18) * Math.PI / 180; } b.show('mulut', p.mulut ?? 'tutup'); return b; };
  b.pose(); return b; }
const lentera = (kit) => { const g = new THREE.Group(); g.add(kit.piece('kr.lentera', [{ p: S.ellipse(0, 0.02, 0.09, 0.09, 20), close: true, c: '#73431f', h: 0.6, r: 0.03 }, { p: S.rrect(-0.17, -0.48, 0.34, 0.42, 0.06), c: '#ffcf70', c2: '#ff9f3a', h: 0.5, r: 0.08, glow: 1 }, { p: S.rrect(-0.2, -0.1, 0.4, 0.09, 0.03), c: '#73431f', h: 1, r: 0.04 }, { p: S.rrect(-0.2, -0.54, 0.4, 0.09, 0.03), c: '#73431f', h: 1, r: 0.04 }, { p: S.rrect(-0.02, -0.48, 0.04, 0.4, 0.01), c: '#73431f', h: 0.8, r: 0.02 }], { craft: { ppu: 200 } })); return g; };
const pinus = (v) => [{ p: S.rrect(-0.09, 0, 0.18, 0.5, 0.03), c: '#73431f', h: 0.9, r: 0.06 }, ...[0, 1, 2].map((i) => ({ p: S.bulu([[-0.8 + i * 0.18, 0.35 + i * 0.55], [0.8 - i * 0.18, 0.35 + i * 0.55], [0, 1.45 + i * 0.5]], 0.05, 0.16, i + v), c: ['#3f6f66', '#35605c'][v % 2], c2: '#28484a', h: 0.9, r: 0.16 })), ...[0, 1, 2].map((i) => ({ p: S.scallop((i - 1) * 0.2, 0.75 + i * 0.52, 0.2, 0.08, 7, 0.2), c: '#eef4f6', h: 0.8, r: 0.06, line: 0.5 }))];
function rumah(kit, v, opt) { const W = 1.7, H = 1.0, Z = 0.7, dd = ['#c98a5a', '#b5654a', '#8f7a9a'][v % 3], at = ['#8e4a34', '#4a6478', '#6a5a3c'][v % 3], craft = { ppu: 95 };
  const muka = [{ p: S.rrect(-W / 2, 0, W, H, 0.02), c: dd, c2: shade(dd, -0.2), h: 0.5, r: 0.08 }, { p: S.rrect(-0.18, 0, 0.36, 0.66, 0.05), c: '#5a3320', h: 0.6, r: 0.05 }, ...[-0.52, 0.52].map((x) => ({ p: S.rrect(x - 0.16, 0.36, 0.32, 0.34, 0.03), c: '#ffdf8a', h: 0.2, r: 0.04, glow: 1, stroke: [{ p: [[x, 0.36], [x, 0.7]], w: 0.03, c: '#5a3320' }] }))];
  const samping = [{ p: [[-Z / 2, 0], [Z / 2, 0], [Z / 2, H], [0, H + 0.5], [-Z / 2, H]], c: shade(dd, -0.16), h: 0.5, r: 0.08 }], atap = [{ p: S.rrect(-W / 2 - 0.2, 0, W + 0.4, 0.86, 0.05), c: at, c2: shade(at, -0.2), h: 0.6, r: 0.1, stroke: [0.2, 0.4].map((y) => ({ p: [[-W / 2 - 0.15, y], [W / 2 + 0.15, y]], w: 0.025, c: shade(at, -0.4) })) }, { p: S.bulu(S.rrect(-W / 2 - 0.24, 0.52, W + 0.48, 0.38, 0.1), 0.05, 0.3, v + 2), c: '#eef4f6', c2: '#c5d3de', h: 0.9, r: 0.12 }], a = Math.atan2(Z / 2 + 0.12, 0.56), y0 = H - 0.12;
  return foldBox(kit, [{ key: 'kr.muka' + v, layers: muka, pos: [0, 0, -Z / 2], craft }, { key: 'kr.samping' + v, layers: samping, pos: [-W / 2 + 0.03, 0, 0], rot: [0, -Math.PI / 2, 0], craft }, { key: 'kr.samping' + v, layers: samping, pos: [W / 2 - 0.03, 0, 0], rot: [0, Math.PI / 2, 0], craft }, { key: 'kr.muka' + v, layers: muka, pos: [0, 0, Z / 2], craft }, { key: 'kr.atap' + v, layers: atap, pos: [0, y0, Z / 2 + 0.16], rot: [-a, 0, 0], craft }, { key: 'kr.atap' + v, layers: atap, pos: [0, y0, -Z / 2 - 0.16], rot: [a, 0, 0], craft }], opt); }
const langit = (kit, scene, c) => { const m = kit.piece('kr.langit', [{ p: S.rrect(-32, 0, 64, 34, 0.1), c: '#ffffff', h: 0.02, line: false, lip: false, burn: 0 }], { craft: { ppu: 14, sil: 0 }, noShadow: true, mat: { flat: 1 } }); m.position.set(0, -6, -20); scene.add(m); m.material.uniforms.uTint.value.set(c); return m.material.uniforms.uTint.value; };

// 5. TEMPAT. Satu fungsi per tempat, satu THREE.Scene per tempat. Tiga lapis: jauh, tengah, dekat. Di tiap lapis ada yang bergerak.
function desa(kit) { const scene = new THREE.Scene(), W = { scene }, salju = '#aebdd0', jalan = S.curve([[-1.0, -7], [-0.5, -3], [-0.9, 0], [-0.3, 3.5], [-0.6, 8], [0.7, 8], [0.9, 3.5], [0.7, 0], [0.9, -3], [1.0, -7]], true, 6);
  const rumahDi = [[-2.5, -2.6, 0], [2.4, -3.0, 1], [-1.2, -5.2, 2], [1.6, -5.6, 0], [-3.4, -5.6, 1], [3.7, -5.4, 2]];
  W.buka = bukaan(kit, scene, { kunci: 'kr.desa', rect: [-7, -6, 14, 14], pusat: [0, 0.2], laju: 5.2, sketsa: rumahDi.slice(0, 4), dasar: '#7f90a8', warna: [{ c: salju }, ...Array.from({ length: 16 }, (_, i) => ({ p: S.blob(-6 + 12 * hash(i, 1), -5 + 12 * hash(i, 2), 0.8 + hash(i, 3), 0.4 + 0.4 * hash(i, 4), i + 2, 0.2), c: i % 2 ? '#c6d3e0' : '#98a9bf', h: 0.2, r: 0.2, line: false, lip: false, drop: 0.15 })), { p: jalan, c: '#d9c49a', c2: '#b89c70', h: 0.25, r: 0.3, line: 0.7 }] });
  for (const [x, z, v] of rumahDi) W.buka.tambah(rumah(kit, v, { at: [x, 0, z], yaw: -x * 0.09, scale: 1.25 }), x, z, { jenis: 'rumah' });
  for (const [x, z, s, v] of [[-3.3, -0.6, 1.3, 0], [3.3, -1.0, 1.4, 1], [-3.0, 1.9, 1.2, 1], [3.2, 2.1, 1.1, 0], [0.2, -6.4, 1.5, 0], [-5, -3, 1.6, 1], [5, -3.2, 1.6, 0]]) W.buka.tambah(standee(kit, 'kr.pinus' + v, pinus(v), { at: [x, 0, z], scale: s, cross: true, craft: { ppu: 95 } }), x, z);
  const c = langit(kit, scene, '#eee0c2'), awal = new THREE.Color('#eee0c2'), senja = new THREE.Color('#c9b3a6'), malam = new THREE.Color('#38456c'), jatuh = jatuhan(kit, scene, { n: 45 }); W.jendela = rumahDi.slice(0, 4).map(([x, , ], i) => ({ p: [x * 0.85, 0.8, rumahDi[i][1] + 1.0], c: '#ffbf66', r: 3.2 }));
  // Warga: kerja masing-masing, lalu serempak kaget saat serigala bangkit di belakang atap (detik 2,7).
  W.warga = kerumunan(kit, scene, { seed: 4, orang: [{ at: [-1.5, -2.9], kegiatan: 'sapu', topi: 'kupluk', hadap: 1, tinggi: 0.72 }, { at: [1.35, -2.5], kegiatan: 'jaga', topi: 'kerudung', tinggi: 0.7 }, { at: [2.3, -4.2], kegiatan: 'bincang', topi: 'lebar', tinggi: 0.76 }], reaksi: [{ t: 2.7, jenis: 'mundur', ke: [0.2, -8.4] }] });
  W.update = (t, u) => { W.buka.set(u); W.warga.set(t, (i) => spring(u - 1.25 - i * 0.14, { rise: 0.2, over: 0.13 })); const g = ramp(u, 1.1, 2.3); c.copy(awal).lerp(senja, ramp(u, 1.1, 1.6)).lerp(malam, ramp(u, 1.5, 2.3)); jatuh(t, ramp(u, 1.4, 2.4)); return { gelap: g, lamps: W.jendela.map((l, i) => ({ ...l, i: 1.3 * spring(u - 1.1 - i * 0.12, { rise: 0.2, over: 0.2 }) })) }; }; return W; }
function hutan(kit) { const scene = new THREE.Scene(), W = { scene }, g = kit.piece('kr.tanahhutan', [{ p: S.rrect(-9, -8, 18, 18, 0.01), c: '#7487a0', h: 0.1, r: 0.3, lip: false, line: false }, ...Array.from({ length: 22 }, (_, i) => ({ p: S.blob(-7 + 14 * hash(i, 1), -7 + 15 * hash(i, 2), 0.9 + hash(i, 3), 0.35 + 0.4 * hash(i, 4), i + 9, 0.2), c: i % 2 ? '#8fa2b8' : '#64768f', h: 0.2, r: 0.2, line: false, lip: false, drop: 0.15 }))], { craft: { ppu: 50, sil: 0 } }); g.rotation.x = -Math.PI / 2; scene.add(g); langit(kit, scene, '#3a4a70');
  W.pohon = [[-2.6, -2.2, 1.9, 0], [2.9, -2.8, 2.1, 1], [-1.3, -4.6, 2.2, 1], [1.2, -5.2, 2.3, 0], [-3.9, -5, 2.4, 0], [3.9, -5.6, 2.4, 1], [-2.5, 3.0, 1.5, 1]].map(([x, z, s, v]) => { const m = kit.piece('kr.pinus' + v, pinus(v), { craft: { ppu: 95 } }); m.scale.setScalar(s); m.position.set(x, 0, z); scene.add(m); return m; }); const jatuh = jatuhan(kit, scene, { n: 45, seed: 2 }); W.depan = latarDepan(kit, scene, 'ranting', { sisi: 'kiri', salju: true, gelap: 0.3, masuk: 0.05 });
  W.update = (t) => { tiup(t, W.pohon); jatuh(t); return { lamps: [] }; }; return W; }

// Akting Runa: satu fungsi untuk seluruh film, jadi di kedua sisi lebur posenya pasti sama. Tulis tangan dan tumpuan; mata, kepala, kedip, dan kain diurus rakit().
const GERAK = A.rangkai([
  [0, { lenA: { to: [0.72, 0.62], wrist: 40 }, lenB: { to: [-0.44, 0.1], wrist: -6 }, bob: 0, berat: 0.5 }],
  [3.1, { lenA: { to: [0.92, 0.72], wrist: 60 }, lenB: { to: [-0.98, 0.84], wrist: -60 }, berat: -0.4 }, { mundur: 0.05 }], // kaget
  [4.3, { lenA: { to: [0.66, 0.5], wrist: 40 }, lenB: { to: [-0.5, 0.14], wrist: -10 }, berat: -0.2 }, { ambil: 0.1, aksi: 0.5, mundur: 0, lewat: 0.02 }],
  [5.6, { lenA: { to: [0.3, 0.36], wrist: 60 }, lenB: { to: [0.08, 0.26], wrist: 70 }, bob: -0.05, berat: -0.3 }, { ambil: 0.2, aksi: 0.32, lewat: 0.05 }], // memeluk lentera
  [7.45, { lenA: { to: [1.02, 1.02], wrist: 70 }, lenB: { to: [-0.5, 0.2], wrist: -20 }, bob: 0.01, berat: 0.5 }, { ambil: 0.22, aksi: 0.17, mundur: 0.12 }]]); // menolak
const AKTING = { seed: 7, siapa: 'runa', ucap: UCAP, hadap: 1, hindari: [[2.95, 3.8], [6.6, 8.8]], emosi: [[0, 'gembira', 0.5], [3.05, 'kaget'], [4, 'takut'], [7.45, 'tekad', 1, 'meledak'], [9.1, 'gembira', 0.6]],
  titik: { serigala: [1.6, 3.4, -2] }, tatap: [[0, [0.1, 0.15]], [2.95, 'serigala', { sisi: 1 }], [5.45, [0.4, -0.5], { lirik: true }], [6, 'serigala', { sisi: 1 }], [7.3, [0.2, 0.05]]] };
const tanganB = (t) => (t < 3.1 ? 'lepas' : t < 4.4 ? 'buka' : t < 5.7 ? 'lepas' : t < 7.5 ? 'buka' : 'kepal');
export const poseRuna = (t, at) => A.rakit((s) => ({ at, tanganA: 'genggam', tanganB: tanganB(s), ...GERAK(s) }), t, AKTING);

// 6. FILM. Satu fungsi per TAKE, mengembalikan { W, look, lamps, fokus }. Di dalamnya beberapa shot berganti lewat gerak tokoh dan kamera. Fungsinya juga dipanggil sekitar 0,25 detik di luar batas take, selama melebur. Tulis tubuh, lalu mata, lalu kamera.
const jeda = (t, a, b, r = 0.3) => ramp(t, a, a + r) * (1 - ramp(t, b - r, b));
export function create(studio, { style = meta.defaultStyle } = {}) {
  const sty = STYLES[style]; if (!sty) throw new Error(`Gaya "${style}" tidak ada. Pilihan: ${Object.keys(STYLES)}`);
  const kit = new Kit(studio, sty), cam = new THREE.PerspectiveCamera(36, studio.W / studio.H, 0.3, 70), T = new Titles(studio.W, studio.H), SET = { desa: desa(kit), hutan: hutan(kit) }, runa = tokoh(kit, 'kr.runa', RUNA), sg = serigala(kit), lt = lentera(kit), L = sty.looks;
  const pakai = (W, ...o) => { for (const m of o) { if (m.parent !== W.scene) W.scene.add(m); m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1); } };
  runa.gantung.A.add(lt); lt.scale.setScalar(0.85); lt.position.z = 0.05; const pose = (p, t) => A.pasang(runa, p, t); // lentera menempel di genggaman dan selalu tegak
  /** Letak lampu mengikuti lentera yang sebenarnya, jadi cahayanya tidak pernah tertinggal. */
  const diLentera = (t, k) => { const v = new THREE.Vector3(0, -0.25, 0); lt.updateWorldMatrix(true, false); v.applyMatrix4(lt.matrixWorld); return cahayaLentera(t, { at: [v.x, v.y, v.z], kuat: k }); };
  const malam = suasana(L, 'malam'), rimba = suasana(L, 'bulan'), kertas = suasana(L, 'siang', { vig: 0.3 });
  // Naskah warna: malam biasa, takut di hutan, lega saat Runa menolak. Tiap tempat membawa look-nya sendiri.
  const warna = naskahWarna([[2.6, (d) => d], [5.6, (d) => rasa(d, 'takut', 0.8)], [8, (d) => rasa(d, 'tegang')], [9.4, (d) => rasa(d, 'lega'), 1.2]]);
  const SALJU = '#8fb4f0';
  const SH = [
    // Tokoh sudah ada di frame pertama dan dialah pusat bukaan. Ancaman bangkit paling akhir, jadi "masalah" tiba bersama lipatan terakhir.
    (t) => { const W = SET.desa, D = W.update(t, t), naik = spring(t - 2.35, { rise: 0.4, over: 0.05 }); pakai(W, runa.root, sg.root); sg.root.visible = naik > 0.01;
      pose(poseRuna(t, [0, 0, 0.3]), t);
      const ikut = ramp(t, 3.3, 3.75); // serigala merunduk ke letak dan ukuran yang sama dengan di hutan, supaya tidak dobel saat melebur
      sg.pose({ at: [lerp(0.2, 1.25, ikut), lerp(-5.6, -0.4, naik) - 1.15 * ikut, -8.4], skala: lerp(1.65, 1.54, ikut), buka: ramp(t, 2.9, 3.05) * 1.1, mata: [0, -0.7], alis: 24, mulut: t > 2.8 && t < 3.7 ? 'geram' : 'tutup' }, t);
      return { W, look: campurLook(kertas, warna(t, malam), D.gelap), lamps: lampu(diLentera(t, ramp(t, 0.9, 1.6)), D.lamps, pantul({ wajah: [0, 2.3, 0.4], warna: SALJU, kuat: D.gelap })), fokus: FOKUS_DESA(t) }; },
    // Dua tokoh dalam satu bingkai portrait: jarak kamera hampir 9, wajah keduanya utuh, dan celah di antara mereka berisi lentera.
    (t) => { const W = SET.hutan, D = W.update(t), dekat = ramp(t, 4.6, 5.8), peluk = ramp(t, 5.7, 6.1); pakai(W, runa.root, sg.root); const x = -0.76 - 0.06 * peluk;
      pose(poseRuna(t, [x, 0, 0.5]), t);
      sg.pose({ at: [lerp(1.25, 1.05, dekat) - 0.5 * ramp(t, 5.9, 6.6), 0, -0.7], skala: 0.94, hadap: -0.55 * dekat, tunduk: 0.35 * dekat, miring: 7 * dekat, mata: [-0.8, -0.7], buka: 0.9, alis: 20, mulut: t > 5.5 ? 'geram' : 'tutup' }, t); return { W, look: warna(t, rimba), gobo: gobo('pinus', { t, skala: 5, kuat: 0.7 }), jaga: [[x, 2.3, 0.5], [1.15, 2.5, -0.4]], lamps: lampu(diLentera(t, 1), bulan({ pada: [0.4, 1.5, 0.4] }), pantul({ wajah: [x, 2.3, 0.5], warna: SALJU })), fokus: [0, 1.8, 0.2] }; },
    // Balasan: tokoh memilih. Pose awalnya SAMA dengan akhir take sebelumnya (badan, kepala, kedua tangan), jadi selama melebur dia tidak terlihat dobel; baru setelah itu dia bergerak. Tangan bergerak dulu, lalu kalimatnya, lalu dunia bereaksi (mata serigala menyipit dan mundur).
    (t) => { const W = SET.desa, D = W.update(t, 99), angkat = ramp(t, 7.35, 7.75), mundur = ramp(t, 8.7, 9.6); pakai(W, runa.root, sg.root); pose(poseRuna(t, [-0.12, 0, 0.4]), t);
      const bangkit = ramp(t, 7.35, 8.15); sg.root.visible = bangkit > 0.01; // baru muncul sesudah lebur habis, jadi tidak pernah ada dua serigala
      sg.pose({ at: [-0.5, lerp(-5.4, -0.6, bangkit) - 3.6 * mundur, -6.6 - 1.5 * mundur], skala: 1.4, buka: 1 - 0.75 * ramp(t, 8.3, 8.6), mata: [0.3, -0.7], alis: lerp(22, -10, ramp(t, 8.3, 8.6)), mulut: 'tutup' }, t); return { W, look: warna(t, malam), lamps: lampu(diLentera(t, 1 + 0.25 * angkat), D.lamps, pantul({ wajah: [-0.1, 2.3, 0.5], warna: SALJU })), fokus: [0, 1.6, 0.6] }; }];
  /** Atur semua benda take i untuk frame n tanpa menggambar; mengembalikan bahan render. Semuanya fungsi waktu, tidak ada yang menumpuk antarframe. */
  function atur(i, n) { const t = n / meta.fps, view = camera(t, i); aim(cam, view, 1); cam.aspect = studio.W / studio.H; cam.updateProjectionMatrix(); const h = SH[i](t); h.W.depan?.userData.set(cam, t, { jaga: h.jaga }); const f = new THREE.Vector3(...h.fokus).applyMatrix4(cam.matrixWorldInverse);
    let sub = null; for (const [a, b, x] of SUBS) if (t >= a && t < b) sub = T.get(x, Math.round(Math.min(ramp(t, a, a + 0.1), 1 - ramp(t, b - 0.1, b)) * 5) / 5);
    return () => studio.render({ scene: h.W.scene, camera: cam, focus: -f.z, aperture: view.ap, maxBlur: 13, sharp: 0.8, sun: { at: [view.at[0], Math.max(0.5, view.at[1] - 1.5), Math.max(-3, view.at[2])], size: view.sun }, lamps: h.lamps, look: h.look, gobo: h.gobo, overlay: sub, fade: ramp(t, 9.75, 10), frame: n }); }
  return { ...perekat({ studio, TAKE, fps: meta.fps, atur, boneka: [runa] }), kit, SET, cam, orang: { runa }, monster: { serigala: sg }, benda: { lentera: lt } }; }
