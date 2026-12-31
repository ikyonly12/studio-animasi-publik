// Arachne: penenun yang menantang Athena. Episode uji produksi penuh Diorama, portrait 64 detik.
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm, patung } from '../engine/film.js';
import { latar } from '../engine/latar.js';
const CERITA0 = {
  masalah: 'kesombongan Arachne membuatnya menantang dewi penenun', taruhan: 'wujud manusianya', andai: 'bagaimana kalau dia menantang Athena sendiri', tanya: 'siapa yang menenun paling benar', harga: 'tangannya sebagai manusia', balasan: 'dia tetap menenun, selamanya',
  tokoh: 'Arachne', lawan: 'athena' };
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: 'benang emas terangkat dari alat tenun Arachne saat desanya masih bangkit dari kertas' };
export const SHOT = [
  { lama: 4.4, tempat: 'desa', gambar: 'Arachne mengangkat kain berkilau di depan rumahnya', pegang: { kain: 'arachne.A' }, kata: [[0.3, 'narator', 'Arachne wove cloth the wind stopped to watch.']],
    kenapa: 'kenalkan', berubah: 'desa bangkit dan semua mata tertuju pada kainnya', lihat: 'arachne', ukuran: 'lebar', serong: 0, emosi: 'bangga', jarak: 'jauh', kuasa: 'arachne', benda: { kain: 'taruhan' }, bunyi: [[0.1, 'kartu', 0.6], [0.6, 'angin', 0.25, { lama: 3.4 }]] },
  { lama: 5.6, tempat: 'desa', gambar: 'Arachne menunjuk langit sambil memegang gulungan benang', sebab: ['makanya', 1, 'pujian membuat dia merasa setara dewi'], pegang: { kain: null, gulungan: 'arachne.A' }, tujuan: true, kata: [[0.2, 'arachne', 'Let Athena come and beat me.'], [3.0, 'narator', 'What if she outwove a goddess?']],
    kenapa: 'ungkap', berubah: 'tantangannya terdengar ke seluruh desa', lihat: 'arachne', ukuran: 'sedang', serong: 12, emosi: 'bangga', reaksi: [1.6, 'arachne', 'dagunya terangkat menantang'], benda: { gulungan: 'pemicu' }, rasa: 'tegang', bunyi: [[0.4, 'lonceng', 0.5]] },
  { lama: 4.6, tempat: 'desa', gambar: 'nenek tua mendekat dan menahan tangan Arachne', sebab: ['tapi', 2, 'seorang nenek memperingatkannya'], lebur: undefined, letak: { nenek: [0.8, 0, 0.35] }, pegang: { gulungan: 'arachne.A' }, kata: [[0.5, 'nenek', 'Child, take back those words while you can.']],
    kenapa: 'tekan', berubah: 'jarak antara peringatan dan kesombongan hilang', lihat: ['nenek', 'arachne'], ukuran: 'sedang', serong: -10, emosi: { nenek: 'ragu', arachne: 'curiga' }, reaksi: [2.0, 'arachne', 'menarik tangannya'], tatap: { nenek: 'arachne', arachne: 'nenek' }, sisi: { arachne: 'kiri', nenek: 'kanan' }, jarak: 'dekat', kuasa: 'nenek', bunyi: [[0.3, 'langkah', 0.4]] },
  { lama: 3.2, tempat: 'desa', gambar: 'Arachne tertawa dan mengangkat gulungan benang tinggi', sebab: ['makanya', 3, 'dia menolak peringatan itu'], balikan: [0.6, 'dia mengulang tantangannya lebih keras'], kata: [[0.5, 'narator', 'And the whole village heard her.']],
    kenapa: 'ungkap', berubah: 'tidak ada jalan mundur lagi', lihat: 'arachne', ukuran: 'dekat', serong: 14, emosi: { arachne: 'gembira', nenek: 'takut' }, reaksi: [0.8, 'nenek', 'mundur selangkah'], tatap: { arachne: 'nenek' }, kuasa: 'arachne', rasa: 'tegang', bunyi: [[0.6, 'lonceng', 0.8]] },
  { lama: 4.8, tempat: 'balai', gambar: 'Athena berdiri di balai kuil memegang kain putih', sebab: ['makanya', 4, 'tantangannya sampai ke Athena'], lebur: 'Arachne di kiri dengan ukuran yang sama', pegang: { kainPutih: 'athena.A', gulungan: 'arachne.A' }, kata: [[0.4, 'narator', 'Athena heard her. And Athena answered.']],
    kenapa: 'ungkap', berubah: 'dewi itu kini berdiri di hadapannya', lihat: ['athena', 'arachne'], ukuran: 'lebar', serong: 0, emosi: { athena: 'tekad', arachne: 'kaget' }, reaksi: [1.2, 'arachne', 'matanya melebar'], tatap: { athena: 'arachne', arachne: 'athena' }, sisi: { arachne: 'kiri', athena: 'kanan' }, jarak: 'jauh', kuasa: 'athena', lawan: true, suasana: 'malam-api', bunyi: [[0.2, 'guntur', 0.5]] },
  { lama: 3.8, tempat: 'balai', gambar: 'Athena mengulurkan kain putih ke arah Arachne', sebab: ['makanya', 5, 'Athena menerima lomba tenun itu'], kata: [[0.5, 'athena', 'Weave, then. Let the cloth judge us both.']],
    kenapa: 'tekan', berubah: 'lomba resmi dimulai', lihat: 'athena', ukuran: 'sedang', serong: -12, emosi: { athena: 'tekad', arachne: 'tekad' }, reaksi: [1.8, 'arachne', 'mengangguk tanpa berkedip'], tatap: { athena: 'arachne', arachne: 'athena' }, jarak: 'dekat', kuasa: 'athena', rasa: 'tegang', bunyi: [[0.5, 'kain', 0.5]] },
  { lama: 3.0, tempat: 'balai', gambar: 'Arachne mengangkat gulungan benang merah', sebab: ['makanya', 6, 'dia memilih benang paling berani'], kata: [[0.4, 'narator', 'Arachne chose thread the color of warning.']],
    kenapa: 'detail', berubah: 'benang merah jadi senjatanya', lihat: 'arachne', ukuran: 'dekat', serong: 10, emosi: 'bangga', reaksi: [1.0, 'athena', 'menyipitkan mata'], tatap: { arachne: 'gulungan' }, benda: { gulungan: 'pelaku' }, bunyi: [[0.4, 'lonceng', 0.4]] },
  { lama: 4.2, tempat: 'balai', gambar: 'keduanya berhadapan, kain dan benang terangkat', sebab: ['tapi', 7, 'Athena tidak gentar sedikit pun'], balikan: [1.4, 'Athena tersenyum tipis'], kata: [[0.8, 'narator', 'But a goddess does not fear a loom.']],
    kenapa: 'tekan', berubah: 'kepercayaan diri Arachne mulai retak', lihat: ['arachne', 'athena'], ukuran: 'sedang', serong: -8, emosi: { arachne: 'ragu', athena: 'bangga' }, reaksi: [1.6, 'arachne', 'senyumnya hilang'], tatap: { arachne: 'athena', athena: 'arachne' }, jarak: 'dekat', kuasa: 'athena', rasa: 'tegang', bunyi: [[1.4, 'angin', 0.3, { lama: 2.6 }]] },
  { lama: 4.6, tempat: 'desa', gambar: 'Arachne menenun kain besar di depan rumahnya', sebab: ['makanya', 8, 'lomba dimulai di bengkelnya'], lebur: 'Arachne di kiri dengan ukuran yang sama', pegang: { kain: 'arachne.A', gulungan: null }, kata: [[0.4, 'narator', 'For one whole day, her hands never rested.']],
    kenapa: 'ikuti', berubah: 'kainnya tumbuh jadi gambar yang hidup', lihat: 'arachne', ukuran: 'sedang', serong: 8, gerak: 'dolly', emosi: 'tekad', reaksi: [2.6, 'arachne', 'keringat di dahinya'], benda: { kain: 'taruhan' }, suasana: 'senja', bunyi: [[0.3, 'langkah', 0.3], [1.2, 'kain', 0.5]] },
  { lama: 4.0, tempat: 'desa', gambar: 'Athena menatap kain Arachne dari dekat', sebab: ['makanya', 9, 'kain itu selesai dan sempurna'], letak: { athena: [0.8, 0, 0.35] }, kata: [[0.4, 'narator', 'Every thread was perfect. Every god, exposed.']],
    kenapa: 'ungkap', berubah: 'Athena melihat penghinaan di dalam kain itu', lihat: 'athena', ukuran: 'dekat', serong: -14, emosi: { athena: 'marah', arachne: 'bangga' }, reaksi: [1.2, 'athena', 'rahangnya mengeras'], tatap: { athena: 'kain', arachne: 'athena' }, kuasa: 'arachne', lawan: true, rasa: 'marah', bunyi: [[0.4, 'lonceng', 0.6]] },
  { lama: 4.6, tempat: 'desa', gambar: 'Arachne mengangkat kainnya tinggi-tinggi', sebab: ['makanya', 10, 'dia tahu kainnya tidak terkalahkan'], kata: [[1.1, 'arachne', 'Admit it. Mine is the truer cloth.']],
    kenapa: 'tekan', berubah: 'dia menuntut pengakuan dari dewi', lihat: 'arachne', ukuran: 'sedang', serong: 12, emosi: { arachne: 'bangga', athena: 'marah' }, reaksi: [2.2, 'athena', 'tangannya terangkat'], tatap: { arachne: 'athena', athena: 'arachne' }, jarak: 'dekat', kuasa: 'arachne', rasa: 'tegang', bunyi: [[2.2, 'guntur', 0.4]] },
  { lama: 3.6, tempat: 'desa', gambar: 'Athena merobek kain itu jadi dua', sebab: ['makanya', 11, 'kebenaran di kain itu tidak bisa dimaafkan'], balikan: [0.8, 'kain sempurna itu robek'], pegang: { kain: null, kainRobek: 'athena.A' }, kata: [[1.0, 'narator', 'So Athena tore the perfect cloth apart.']],
    kenapa: 'ungkap', berubah: 'karya terbaik Arachne hancur di tangannya', lihat: ['athena', 'arachne'], ukuran: 'sedang', serong: -10, emosi: { athena: 'marah', arachne: 'kaget' }, reaksi: [1.0, 'arachne', 'terlempar mundur'], tatap: { athena: 'arachne', arachne: 'kainRobek' }, kuasa: 'athena', rasa: 'takut', benda: { kainRobek: 'bayar' }, bunyi: [[0.8, 'kain', 1]] },
  { lama: 5.4, tempat: 'taman', gambar: 'Arachne berlutut memegang sisa benang', sebab: ['makanya', 12, 'dia kehilangan segalanya dalam sekejap'], lebur: 'Arachne di tengah dengan ukuran yang sama', pegang: { kainRobek: null, gulungan: 'arachne.A' }, kata: [[0.8, 'narator', 'Arachne had won. And winning was the punishment.']],
    kenapa: 'reaksi', berubah: 'kemenangannya berubah jadi hukuman', lihat: 'arachne', ukuran: 'sedang', serong: 6, sudut: 'tinggi', emosi: { arachne: 'sedih', athena: 'tekad' }, reaksi: [2.4, 'arachne', 'bahunya jatuh'], tatap: { arachne: 'gulungan', athena: 'arachne' }, jarak: 'jauh', kuasa: 'athena', suasana: 'malam-api', rasa: 'sedih', bunyi: [[0.3, 'angin', 0.3, { lama: 4 }]] },
  { lama: 3.2, tempat: 'taman', gambar: 'Athena mengangkat tangan di atas Arachne', sebab: ['makanya', 13, 'Athena menjatuhkan hukumannya'], puncak: [1.0, 'tubuh Arachne menyusut jadi laba-laba'], balikan: [1.0, 'tangannya berubah jadi kaki laba-laba'], letak: { arachne: null, laba: [0, 0, 0.35] }, pegang: { gulungan: null }, kata: [[1.2, 'athena', 'Then weave forever, little spider.']],
    kenapa: 'ungkap', berubah: 'Arachne bukan manusia lagi', lihat: ['athena', 'laba'], ukuran: 'sedang', serong: -8, emosi: { athena: 'tekad' }, reaksi: [1.2, 'athena', 'menurunkan tangannya perlahan'], kuasa: 'athena', rasa: 'takut', bunyi: [[1.0, 'lonceng', 1]] },
  { lama: 4.4, tempat: 'taman', gambar: 'laba-laba kecil memegang jaring berkilau', sebab: ['makanya', 14, 'hukuman itu tidak menghentikan tangannya'], pegang: { jaring: 'laba.A' }, kata: [[0.5, 'narator', 'But her hands remembered every thread.']],
    kenapa: 'detail', berubah: 'jaring pertama terbentang sempurna', lihat: 'laba', ukuran: 'dekat', serong: 10, emosi: {}, reaksi: [2.0, 'athena', 'menatap tanpa kata'], tatap: { athena: 'laba' }, benda: { jaring: 'bayar' }, suasana: 'emas', rasa: 'kagum', bunyi: [[0.5, 'lonceng', 0.5], [1.5, 'angin', 0.25, { lama: 2.6 }]] },
  { lama: 5.6, tempat: 'taman', gambar: 'jaring laba-laba berkilau di cahaya pagi', sebab: ['makanya', 15, 'dia tetap menenun dengan wujud barunya'], kata: [[0.5, 'narator', 'And every web since then is Arachne, still weaving.']],
    kenapa: 'lega', berubah: 'hukumannya jadi warisan selamanya', lihat: 'laba', ukuran: 'lebar', serong: 4, emosi: {}, reaksi: [1.6, 'athena', 'berbalik pergi'], tatap: { athena: 'laba' }, jarak: 'jauh', kuasa: 'laba', suasana: 'emas', rasa: 'hangat', bunyi: [[0.4, 'angin', 0.3, { lama: 3.6 }]] }];
export const RIWAYAT = { kain: [[1, 'diangkat Arachne', 'karya terbaiknya'], [9, 'ditenun ulang untuk lomba', 'gambar para dewa'], [12, 'dirobek Athena', 'terlalu benar']], gulungan: [[2, 'di tangan Arachne', 'tantangannya'], [13, 'sisa terakhirnya', 'kainnya hancur']] };
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: 'arachne', fps: 30, bahasa: 'en', format: 'portrait', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./arachne.suara.json', import.meta.url));
const ARACHNE = { umur: 'dewasa', sosok: 'feminin', kulit: '#c98a5e', baju: '#a5342f', aksen: '#f3dfb4', motif: 'bunga', aksen2: '#5f8f45', rambut: 'bob', warnaRambut: '#2e1c14' };
const ATHENA = { umur: 'dewasa', sosok: 'feminin', kulit: '#e0a878', baju: '#2f5f6a', aksen: '#d9a63c', motif: 'zig', rambut: 'bob', warnaRambut: '#3a2a1c', jubah: '#46385e', mahkota: '#d9a63c' };
const NENEK = { umur: 'lansia', sosok: 'feminin', kulit: '#d9a878', baju: '#6a5a7a', aksen: '#cfc7ba', motif: 'polos', rambut: 'cepak', warnaRambut: '#cfc7ba' };
export const TOKOH = { arachne: ARACHNE, athena: ATHENA, nenek: NENEK, laba: patung({ umur: 'anak', sosok: 'netral', kulit: '#8a6a9a', baju: '#5a3f7a', aksen: '#d9a63c', rambut: 'cepak', warnaRambut: '#2e1c14' }, '#6a4f8a') };
export const LETAK = {
  desa: { arachne: [-0.7, 0, 0.3], nenek: [2.4, 0, -2.6], athena: [2.4, 0, -2.8] },
  balai: { arachne: [-0.75, 0, 0.3], athena: [0.8, 0, 0.3] },
  taman: { arachne: [0, 0, 0.35], athena: [0.85, 0, 0.2], laba: [0, 0, 0.35] } };
export const TEMPAT = {
  desa: (kit) => latar(kit, 'desa', { lipat: true, warna: { kain: '#a5342f', dinding: '#5a4632', bunga: '#d9455f' }, hias: [['guci', -1.5, -0.9, 0.8], ['rak', 1.55, -1.4, 0.9]] }),
  balai: (kit) => latar(kit, 'balai', { warna: { kain: '#2f5f6a', dinding: '#46385e', emas: '#d9a63c' }, lambang: [{ p: S.star(0, -1.25, 0.4, 0.2, 6), c: '#f0dcae', h: 0.9, r: 0.08 }], hias: [['pilar', -1.5, -1.2, 0.9], ['lampu', 1.5, -0.9, 0.8]] }),
  taman: (kit) => latar(kit, 'taman', { warna: { bunga: '#d9a63c', daun: '#3f6a4a' }, hias: [['pohon', -1.6, -1.2, 0.9], ['batu', 1.5, -0.8, 0.8]] }) };
const KAIN = (c, c2) => [{ p: S.curve([[-0.34, 0.26], [0.34, 0.26], [0.3, -0.34], [0.12, -0.26], [0, -0.36], [-0.14, -0.26], [-0.3, -0.34]], true, 4), c, c2, h: 0.8, r: 0.03 }, { p: S.capsule(-0.3, 0.12, 0.3, 0.12, 0.035, 0.035), c: '#f0dcae', h: 0.9, r: 0.01 }, { p: S.capsule(-0.28, -0.08, 0.28, -0.08, 0.035, 0.035), c: '#f0dcae', h: 0.9, r: 0.01 }];
const benda = (nama, lapis) => (kit) => kit.piece('ar.' + nama, lapis, { craft: { ppu: 260 } });
export const BENDA = {
  kain: benda('kain', KAIN('#a5342f', '#7a2430')),
  kainPutih: benda('kainPutih', KAIN('#e8dcc0', '#c9b896')),
  kainRobek: benda('kainRobek', [{ p: S.curve([[-0.28, 0.3], [0.05, 0.18], [0.0, -0.3], [-0.24, -0.3]], true, 4), c: '#a5342f', c2: '#7a2430', h: 0.8, r: 0.04 }, { p: S.curve([[0.28, 0.3], [0.24, -0.28], [0.06, -0.16], [0.1, 0.2]], true, 4), c: '#c4532f', c2: '#7a2430', h: 0.8, r: 0.04 }]),
  gulungan: benda('gulungan', [{ p: S.ellipse(0, 0, 0.17, 0.17, 28), c: '#c8403a', c2: '#8a2430', h: 1, r: 0.1 }, { p: S.capsule(-0.1, 0.1, 0.14, -0.12, 0.03, 0.03), c: '#f3dfb4', h: 1.05, r: 0.01 }]),
  jaring: benda('jaring', [{ p: S.star(0, 0, 0.3, 0.14, 8), c: '#f0dcae', h: 0.6, r: 0.02, glow: 0.6 }, { p: S.ellipse(0, 0, 0.18, 0.18, 24), c: '#e8dcc0', h: 0.55, r: 0.015, glow: 0.4 }]) };
export const POSE = {
  arachne: { 1: [[0, { lenA: { to: [0.72, 0.62] } }]], 2: [[0, { lenA: { to: [0.7, 0.8] } }]], 9: [[0, { lenA: { to: [0.6, 0.45] }, lenB: { to: [-0.55, 0.4] } }]], 13: [[0, { bob: -0.16, lean: -6, lenA: { to: [0.3, 0.2] } }]] },
  athena: { 6: [[0, { lenA: { to: [0.66, 0.5] }, tanganA: 'buka' }]], 12: [[0.8, { lenA: { to: [0.74, 0.66] }, lenB: { to: [-0.6, 0.5] } }]], 14: [[0, { lenA: { to: [0.55, 0.9] }, tanganA: 'buka' }]] },
  nenek: { 3: [[0, { lenB: { to: [-0.62, 0.5] }, tanganB: 'buka' }]] } };
export const MAIN = { taman: (t, K) => ({ lamps: K.shot >= 15 ? [{ p: [0, 1.9, 1.5], c: '#ffcf5a', i: 2.2, r: 4.2, utama: true }] : [] }) };
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, TOKOH, LETAK, POSE, KAM });
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, tema: 'raja', bagian: [
  { a: 0, b: 15.2, suasana: 'penasaran', energi: [0.3, 0.45], tema: 'buka', kenapa: 'kesombongan yang cerah' },
  { a: 15.2, b: 30.6, suasana: 'cemas', energi: [0.25, 0.4], tema: 'tanya', kenapa: 'dewi menerima tantangan' },
  { a: 30.6, b: 47.2, suasana: 'cemas', energi: [0.3, 0.5], tema: 'potong', kenapa: 'lomba dan robekan' },
  { a: 47.2, b: 55.2, suasana: 'duka', energi: [0.25, 0.45], tema: 'potong', kenapa: 'hukuman' },
  { a: 55.2, b: 69, suasana: 'hangat', energi: [0.35, 0.3], tema: 'utuh', kenapa: 'tetap menenun' }], hening: [[46.6, 47.2]] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
