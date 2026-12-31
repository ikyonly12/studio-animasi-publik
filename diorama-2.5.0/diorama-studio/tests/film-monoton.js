// CONTOH LENGKAP jalur cepat: 30 detik, delapan shot, tiga tempat, lolos gerbang tanpa pengecualian. Boleh dibaca utuh: beginilah satu film diisi. Cerita, tokoh, dan warnanya jangan dipakai ulang di film lain.
// Sumber cerita: legenda Raja Midas. Putri yang jadi emas datang dari versi abad ke-19 (Hawthorne), bukan versi Yunani kunonya.
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm, patung } from '../engine/film.js';
import { latar } from '../engine/latar.js';

// TAHAP 1: CERITA.
const CERITA0 = {
  masalah: 'semua yang disentuh Raja Midas jadi emas', taruhan: 'putrinya sendiri', andai: 'bagaimana kalau dia menyentuh yang dia sayang', tanya: 'apa yang terjadi pada putrinya', harga: 'seluruh emasnya', balasan: 'tangan hangat yang menggenggamnya lagi',
  tokoh: 'King Midas', lawan: 'patungPutri' };
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: 'apel di tangan raja berubah jadi emas saat istananya masih bangkit dari kertas' };
export const SHOT = [
  { lama: 3.0, tempat: 'balai', gambar: 'raja mengangkat apel merah di balai takhta', pegang: { apel: 'raja.A' }, kata: [[0.3, 'narator', 'Everything King Midas touches turns to gold.']],
    kenapa: 'kenalkan', berubah: 'istana bangkit dan raja berdiri sendirian di tengahnya', lihat: 'raja', ukuran: 'lebar', serong: 0, emosi: 'bangga', jarak: 'jauh', kuasa: 'raja', benda: { apel: 'petunjuk' }, bunyi: [[0.1, 'kartu', 0.6]] },
  { lama: 2.7, tempat: 'balai', gambar: 'apelnya jadi emas, raja menatapnya lapar', sebab: ['makanya', 1, 'sentuhannya bekerja, jadi dia mau lebih'], pegang: { apel: null, apelEmas: 'raja.A' }, tujuan: true, balikan: [0.3, 'apel merah jadi emas'], kata: [[0.8, 'narator', 'And he wants more.']],
    kenapa: 'ungkap', berubah: 'apel di tangannya tidak bisa dimakan lagi', lihat: 'raja', ukuran: 'sedang', serong: 14, gerak: 'dolly', emosi: 'gembira', reaksi: [0.7, 'raja', 'matanya melebar ke apel'], tatap: { raja: 'apelEmas' }, benda: { apelEmas: 'petunjuk' }, rasa: 'kagum', bunyi: [[0.3, 'lonceng', 0.8]] },
  { lama: 4.4, tempat: 'taman', gambar: 'putrinya berlari membawakan mawar', sebab: ['tapi', 2, 'orang yang paling dia sayang tidak tahu bahayanya'], lebur: 'raja di kiri dengan ukuran yang sama', pegang: { apelEmas: null, mawar: 'putri.B' }, letak: { raja: [-0.75, 0, 0.2], putri: [0.85, 0, 0.35] }, kata: [[0.3, 'narator', 'But what if he touches someone he loves?']],
    kenapa: 'tekan', berubah: 'putri berdiri sejengkal dari tangan yang berbahaya', lihat: ['putri', 'raja'], ukuran: 'sedang', serong: -8, emosi: { putri: 'gembira', raja: 'kaget' }, reaksi: [1.8, 'raja', 'menarik tangannya'], tatap: { putri: 'raja', raja: 'putri' }, sisi: { raja: 'kiri', putri: 'kanan' }, jarak: 'dekat', kuasa: 'putri', benda: { mawar: 'petunjuk' }, bunyi: [[0, 'angin', 0.3, { lama: 11, ekor: 1 }], [0.3, 'langkah', 0.5]] },
  { lama: 3.4, tempat: 'taman', gambar: 'mawar mengeras jadi emas di tangan raja', sebab: ['makanya', 3, 'putrinya menyodorkan mawar itu ke tangannya'], pegang: { mawar: null, mawarEmas: 'raja.A' }, balikan: [0.4, 'mawarnya mati jadi emas'], kata: [[0.5, 'narator', 'Her rose dies in his hand.']],
    kenapa: 'reaksi', berubah: 'putri melihat apa yang dilakukan tangan ayahnya', lihat: 'putri', ukuran: 'sedang', serong: 10, sudut: 'tinggi', emosi: { putri: 'sedih', raja: 'takut' }, reaksi: [0.6, 'putri', 'senyumnya jatuh'], tatap: { putri: 'mawarEmas' }, jarak: 'dekat', kuasa: 'raja', rasa: 'sedih', benda: { mawarEmas: 'bayar' }, bunyi: [[0.4, 'lonceng', 1]] },
  { lama: 3.6, tempat: 'taman', gambar: 'putri menangis dan meminta dipeluk', sebab: ['makanya', 4, 'dia takut dan mencari ayahnya'], letak: { putri: [0.45, 0, 0.35] }, pegang: { mawarEmas: null }, kata: [[0.6, 'putri', 'Father, please hold me.']],
    kenapa: 'tekan', berubah: 'jarak di antara mereka hilang', lihat: 'putri', ukuran: 'dekat', serong: -14, emosi: { putri: 'sedih', raja: 'rindu' }, reaksi: [2.2, 'raja', 'tangannya bergerak sendiri'], tatap: { putri: 'raja', raja: 'putri' }, jarak: 'menempel', kuasa: 'putri', rasa: 'rindu' },
  { lama: 5, tempat: 'taman', gambar: 'putrinya berdiri membeku jadi emas', sebab: ['makanya', 5, 'dia menyentuh bahunya'], lawan: true, letak: { putri: null, patungPutri: [0.45, 0, 0.35] }, puncak: [1.0, 'warna putri hilang, tinggal emas'], balikan: [1.0, 'putrinya jadi patung'], kata: [[1.2, 'narator', 'Now he is the richest man alive.']],
    kenapa: 'ungkap', berubah: 'yang dia punya sekarang cuma emas', lihat: ['raja', 'patungPutri'], ukuran: 'sedang', serong: 8, emosi: { raja: 'kaget' }, reaksi: [0.3, 'raja', 'terlempar mundur, tangannya terbuka'], tatap: { raja: 'patungPutri' }, kuasa: 'patungPutri', suasana: 'malam-api', rasa: 'takut', bunyi: [[0.1, 'lonceng', 1]] },
  { lama: 4.2, tempat: 'sungai', gambar: 'raja berlutut membasuh tangannya di sungai', sebab: ['makanya', 6, 'dia rela kehilangan semuanya'], lebur: 'raja di tengah dengan ukuran yang sama', balikan: [2.4, 'emasnya hanyut'], kata: [[0.4, 'narator', 'So he gives it all to the river.']],
    kenapa: 'ungkap', berubah: 'mahkotanya sudah dia lepas', lihat: 'rajaPolos', ukuran: 'lebar', serong: -10, sudut: 'tinggi', emosi: { rajaPolos: 'sedih' }, reaksi: [2.4, 'rajaPolos', 'melihat tangannya bersih'], jarak: 'jauh', bunyi: [[0, 'ombak', 0.5, { lama: 4.2, ekor: 0.6 }]] },
  { lama: 3.8, tempat: 'taman', gambar: 'putri yang hidup lagi menggenggam tangannya', sebab: ['makanya', 7, 'sungai mengambil sihirnya'], lebur: 'raja di kiri, tangannya terulur', suasana: 'emas', letak: { rajaPolos: [-0.6, 0, 0.2], raja: null, putri: [0.7, 0, 0.35], patungPutri: null }, kata: [[0.5, 'narator', 'And a warm hand takes his.']],
    kenapa: 'lega', berubah: 'tangannya memegang yang hidup', lihat: ['rajaPolos', 'putri'], ukuran: 'sedang', serong: 6, emosi: { rajaPolos: 'lega', putri: 'gembira' }, reaksi: [0.2, 'rajaPolos', 'bahunya turun'], tatap: { rajaPolos: 'putri', putri: 'rajaPolos' }, jarak: 'menempel', rasa: 'hangat', bunyi: [[0, 'angin', 0.35, { lama: 3.8 }]] }];
export const RIWAYAT = { apel: [[1, 'merah, di tangan raja', 'mau dimakan'], [2, 'jadi emas', 'disentuh raja']], apelEmas: [[2, 'di tangan raja', 'apel merah tadi berubah'], [3, 'ditinggal di istana', 'raja pergi ke taman']], mawar: [[3, 'dipegang putri', 'hadiah untuk ayahnya'], [4, 'jadi emas', 'disentuh raja']], mawarEmas: [[4, 'di tangan raja', 'mawar putri tadi berubah'], [5, 'jatuh ke rumput', 'raja tidak mau lagi emasnya']] };

// Turunan. Jangan ditulis tangan.
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: 'raja-emas', fps: 30, bahasa: 'en', format: 'portrait', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit', durasiKhusus: 'contoh pendek' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./film-monoton.suara.json', import.meta.url));

// TAHAP 2: GAMBAR.
const RAJA = { umur: 'lansia', sosok: 'maskulin', kulit: '#e0a878', baju: '#5a3f86', aksen: '#e3b04a', motif: 'zig', rambut: 'cepak', warnaRambut: '#b9b0a2', jenggot: '#cfc7ba', jubah: '#a5342f' }, PUTRI = { umur: 'anak', sosok: 'feminin', baju: '#e8dcc0', aksen: '#d9596a', motif: 'bunga', aksen2: '#5f8f45', rambut: 'bob', warnaRambut: '#4a2c22' };
export const TOKOH = {
  raja: { ...RAJA, mahkota: '#dba63a' },
  rajaPolos: { ...RAJA, jubah: undefined, baju: '#7a6a8f' },
  putri: PUTRI,
  patungPutri: patung(PUTRI, '#dba63a', { lenA: { to: [0.5, 0.12] }, lenB: { to: [-0.62, 0.5] }, toleh: -12, alis: [0.5, 12] }) };
/** Letak kaki tiap tokoh per tempat: [x, 0, z]. */
export const LETAK = { balai: { raja: [0, 0, 0.3] }, taman: { raja: [-0.75, 0, 0.2], putri: [0.85, 0, 0.35] }, sungai: { rajaPolos: [0.1, 0, -0.2] } };
export const TEMPAT = {
  balai: (kit) => latar(kit, 'balai', { lipat: true, warna: { kain: '#8a2f3a', dinding: '#46385e' }, hias: [['koin', -1.45, -0.9, 0.8], ['peti', 1.55, -1.5, 0.85], ['koin', 1.5, -3.4, 1.0]] }),
  taman: (kit) => latar(kit, 'taman', { warna: { bunga: '#d9455f' } }),
  sungai: (kit) => latar(kit, 'sungai', { hias: [['gelagah', -1.7, 0.7, 0.8]] }) };
const MAWAR = (c, t) => [{ p: S.capsule(0, -0.34, 0, 0.12, 0.022, 0.02), c: t, h: 0.9, r: 0.02 }, { p: S.leaf(0, -0.14, 0.2, 0.0, 0.055), c: t, h: 0.9, r: 0.03 }, { p: S.scallop(0, 0.22, 0.2, 0.18, 6, 0.16), c, h: 1, r: 0.09 }, { p: S.scallop(0.01, 0.23, 0.11, 0.1, 5, 0.18), c, c2: '#7a1f30', h: 1, r: 0.05 }], APEL = (c, c2, t) => [{ p: S.curve([[0, 0.12], [0.13, 0.16], [0.19, 0.02], [0.1, -0.17], [0, -0.14], [-0.1, -0.17], [-0.19, 0.02], [-0.13, 0.16]], true, 6), c, c2, h: 1, r: 0.12 }, { p: S.leaf(0, 0.12, 0.13, 0.26, 0.04), c: t, h: 0.9, r: 0.03 }];
const benda = (nama, lapis) => (kit) => kit.piece('re.' + nama, lapis, { craft: { ppu: 260 } });
export const BENDA = { apel: benda('apel', APEL('#c8403a', '#8a2430', '#5f8f45')), apelEmas: benda('apelEmas', APEL('#f0c04a', '#a8752a', '#d9a63c')), mawar: benda('mawar', MAWAR('#d9455f', '#4f8a4a')), mawarEmas: benda('mawarEmas', MAWAR('#f0c04a', '#d9a63c')) };
const ANGKAT = { lenA: { to: [0.72, 0.62] } };
export const POSE = {
  raja: { 1: [[0, ANGKAT]], 2: [[0, ANGKAT]], 3: [[1.8, { lenA: { to: [0.5, 0.5] }, tanganA: 'buka' }]], 4: [[0, { lenA: { to: [0.62, 0.55] } }]], 5: [[2.0, { lenA: { to: [0.62, 0.42] }, tanganA: 'buka' }, { ambil: 0.3, aksi: 0.7 }]], 6: [[0, { lenA: { to: [0.62, 0.42] }, tanganA: 'buka' }], [0.3, { lenA: { to: [0.45, 0.72] }, lenB: { to: [-0.5, 0.72] } }]] },
  rajaPolos: { 7: [[0, { bob: -0.16, lean: -6, lenA: { to: [0.3, 0.2] }, lenB: { to: [0.05, 0.2] }, tanganA: 'buka', tanganB: 'buka' }], [2.4, { bob: -0.08, lenA: { to: [0.36, 0.5] }, lenB: { to: [-0.3, 0.5] } }]], 8: [[0.4, { lenA: { to: [0.66, 0.2] }, tanganA: 'buka' }]] },
  putri: { 3: [[0, { lenB: { to: [-0.62, 0.62] } }]], 5: [[0.3, { lenB: { to: [-0.55, 0.6] }, tanganB: 'buka' }]], 8: [[0.4, { lenB: { to: [-0.62, 0.5] } }]] } };
/** Patungnya menyala sendiri di taman yang mendadak gelap: satu-satunya yang hangat justru yang mati. */
export const MAIN = { taman: (t, K) => ({ lamps: K.shot === 6 ? [{ p: [0.9, 1.9, 1.5], c: '#ffcf5a', i: 2.6 * Math.min(1, K.sejak * 3), r: 4.2, utama: true }] : [] }) };
/** Kosong = kamera dihitung dari kartu. */
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, TOKOH, LETAK, POSE, KAM });

// TAHAP 3: MUSIK.
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, tema: 'raja', bagian: [
  { a: 0, b: 5.7, suasana: 'penasaran', energi: [0.3, 0.45], tema: 'buka', kenapa: 'emasnya masih terasa seperti hadiah' },
  { a: 5.7, b: 13.5, suasana: 'cemas', energi: [0.22, 0.32], tema: 'tanya', kenapa: 'putrinya mendekati tangan itu' },
  { a: 13.5, b: 17.1, suasana: 'sepi', energi: [0.25, 0.3], tema: 'potong', kenapa: 'dia minta dipeluk' },
  { a: 17.1, b: 22.1, suasana: 'duka', energi: [0.25, 0.45], tema: 'potong', kenapa: 'putrinya jadi emas' },
  { a: 22.1, b: 26.3, suasana: 'haru', energi: [0.3, 0.4], tema: 'jawab', kenapa: 'dia melepas semuanya' },
  { a: 26.3, b: 30.1, suasana: 'hangat', energi: [0.4, 0.3], tema: 'utuh', kenapa: 'putrinya kembali' }], hening: [[16.5, 17.1]] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
