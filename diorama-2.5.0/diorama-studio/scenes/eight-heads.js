// The Eight Heads — Susano'o dan Yamata no Orochi, portrait 65,8 detik. Tokoh dan set dirancang dari naskah legenda Jepang.
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm } from '../engine/film.js';
import { rancang } from '../engine/rancang.js';
import { bahan, SILUET } from '../engine/bahan.js';
import { monster } from '../engine/monster.js';
import { benda } from '../engine/benda.js';

const CERITA0 = {
  masalah: 'Orochi berkepala delapan sudah memakan tujuh putri desa dan malam ini mengambil yang terakhir',
  taruhan: 'kalau Susanoo gagal lagi, Kushinada dimakan dan desa tidak punya masa depan',
  andai: 'bagaimana kalau dewa badai yang dibuang harus belajar mendengarkan manusia untuk menang',
  tanya: 'bisakah Susanoo mengalahkan delapan kepala yang tidak bisa dilawan sendirian',
  harga: 'ia harus menelan gengsinya, menyembunyikan Kushinada, dan memakai jebakan sake',
  balasan: 'Orochi mati, pedang Kusanagi ditemukan, dan dewa perusak menjadi pelindung desa',
  tokoh: 'Susanoo', lawan: 'orochi' };
export const PEMBUKA = { mulai: 0, tegak: 2.2, masalah: 'dewa badai terlempar keluar gerbang langit' };
export const SHOT = [
  { lama: 4.4, tempat: 'awan', gambar: 'gerbang torii langit retak disambar petir, Susanoo terlempar keluar awan', kata: [[0.3, 'narator', 'Banished from heaven, the storm god fell.']],
    kenapa: 'kenalkan', berubah: 'Susanoo kehilangan langit dan jatuh ke dunia manusia', lihat: 'susanoo', ukuran: 'lebar', suasana: 'badai', rasa: 'takut',
    emosi: 'kaget', letak: { kushinada: null, ayah: null, orochi: null },
    bunyi: [[0, 'angin', 0.5, { lama: 8.2, ekor: 1 }]], dunia: { petir: [0.8, 'membara'], awanBadai: [1.6, 'terlempar'] },
    aksi: [[2.5, 'jatuh', { siapa: 'susanoo', dari: 2.2 }]], reaksi: [3.6, 'susanoo', 'menggapai gerbang yang menjauh'] },
  { lama: 3.8, tempat: 'sungai', gambar: 'Susanoo menghantam Sungai Hi, sumpit kayu mengapung melewati wajahnya', sebab: ['makanya', 1, 'jatuhnya berakhir di sungai dunia manusia'], tujuan: true,
    lebur: 'awan putih berganti buih sungai dengan bentuk yang sama', kata: [[0.3, 'narator', 'What if Susanoo saved one village?']],
    kenapa: 'ungkap', berubah: 'sumpit itu membuktikan ada manusia yang masih hidup di hulu', lihat: 'susanoo', ukuran: 'sedang', suasana: 'hujan', rasa: 'sedih',
    emosi: 'sedih', letak: { kushinada: null, ayah: null, orochi: null }, benda: { sumpit: 'petunjuk' },
    dunia: { sumpitApung: [1.0, 'goyang'] }, aksi: [[0.7, 'bangkit', { siapa: 'susanoo' }]], reaksi: [2.0, 'susanoo', 'menatap sumpit lalu ke hulu'] },
  { lama: 4.4, tempat: 'desa', gambar: 'pasangan tua menangis memeluk Kushinada, lampion desa padam satu per satu', sebab: ['makanya', 2, 'Susanoo mengikuti sumpit ke desa di hulu'],
    lebur: 'gelagah sungai berganti pagar bambu desa', kata: [[0.3, 'narator', 'Seven daughters were gone. One remained.'], [3.0, 'ayah', 'Tonight, it takes Kushinada.']],
    kenapa: 'tekan', berubah: 'Susanoo tahu siapa korban terakhir dan kapan Orochi datang', lihat: ['ayah', 'kushinada'], ukuran: 'sedang', suasana: 'senja', rasa: 'sedih',
    emosi: { ayah: 'sedih', kushinada: 'takut', susanoo: 'kaget' }, tatap: { ayah: 'susanoo', susanoo: 'kushinada' },
    dunia: { lampionDesa: [1.2, 'mati'] }, aksi: [[1.0, 'gemetar', { siapa: 'kushinada' }]], reaksi: [2.2, 'susanoo', 'mengepalkan tangan mendengar nama itu'] },
  { lama: 3.6, tempat: 'desa', gambar: 'bayangan delapan kepala Orochi membesar di gunung belakang desa, pintu rumah membanting', sebab: ['makanya', 3, 'malam yang ditakuti keluarga itu tiba'],
    kata: [[0.3, 'narator', 'Then eight shadows crossed the mountain.']], lawan: true,
    kenapa: 'tekan', berubah: 'ancaman yang diceritakan sekarang terlihat mendekat', lihat: ['susanoo', 'kushinada'], ukuran: 'lebar', suasana: 'malam-api', rasa: 'takut',
    emosi: { susanoo: 'tekad', kushinada: 'takut', ayah: 'takut' }, letak: { orochi: null, susanoo: [1.3, 0, 0.25], kushinada: [-0.25, 0, 0.4], ayah: [-1.3, 0, -0.1] },
    bunyi: [[0, 'angin', 0.4, { lama: 7.2, ekor: 1 }]], dunia: { bayanganKepala: [0.8, 'goyang'], pintuRumah: [1.8, 'terlempar'] },
    aksi: [[1.6, 'guncang', {}]], reaksi: [2.2, 'kushinada', 'bersembunyi di belakang ayahnya'] },
  { lama: 4.6, tempat: 'hutan', gambar: 'Orochi merayap masuk hutan cedar, delapan kepala bermata merah dan pohon tumbuh di punggungnya', sebab: ['makanya', 4, 'bayangan itu adalah Orochi yang datang mengambil Kushinada'],
    lebur: 'bayangan kepala di gunung berganti kepala asli di hutan', kata: [[0.3, 'narator', 'Eight heads. Eight tails. Endless hunger.']], lawan: true,
    kenapa: 'ungkap', berubah: 'Susanoo melihat lawan yang harus ia kalahkan seluruhnya', lihat: ['orochi', 'susanoo'], ukuran: 'lebar', suasana: 'hutan', rasa: 'takut',
    emosi: { orochi: 'lapar', susanoo: 'tekad' }, letak: { kushinada: null, ayah: null, orochi: [0.85, 0, -0.55] }, pegang: { pedang: 'susanoo.A' },
    dunia: { cedar: [1.4, 'goyang'] }, aksi: [[0.8, 'muncul', { siapa: 'orochi', dari: 'belakang', besar: 1.3 }]], reaksi: [2.2, 'susanoo', 'mengangkat pedang menghadapi delapan mulut'] },
  { lama: 3.2, tempat: 'hutan', gambar: 'Susanoo melompat menebas satu kepala, kepala lain menghantamnya dari samping', sebab: ['makanya', 5, 'Susanoo menyerang seperti dewa yang biasa menang sendirian'],
    kata: [[0.3, 'narator', 'Susanoo charged alone.']], lawan: true,
    kenapa: 'tekan', berubah: 'satu pedang ternyata tidak cukup melawan delapan arah', lihat: ['susanoo', 'orochi'], ukuran: 'lebar', serong: -11, suasana: 'malam-api',
    emosi: { susanoo: 'marah', orochi: 'marah' }, letak: { kushinada: null, ayah: null }, benda: { pedang: 'pelaku' },
    dunia: { batuLumut: [1.9, 'hancur'] }, serong: -11, aksi: [[0.8, 'ayun', { siapa: 'susanoo', ke: 'orochi', hasil: 'luka' }], [1.9, 'hantam', { siapa: 'orochi', ke: 'susanoo', hasil: 'terlempar' }]],
    reaksi: [2.4, 'susanoo', 'sadar kepala lain sudah mengepungnya'] },
  { lama: 3.8, tempat: 'sungai', gambar: 'Susanoo terlempar ke sungai, pedangnya patah, Orochi menyeretnya di air keruh', sebab: ['tapi', 6, 'tujuh kepala lain menyerang bersamaan'], balikan: [1.0, 'dewa badai kalah oleh Orochi'],
    lebur: 'tubuh Susanoo yang terlempar sama, hutan berganti sungai', kata: [[0.3, 'narator', 'The storm god lost.']], lawan: true,
    kenapa: 'kecilkan', berubah: 'Susanoo tidak lagi menentukan arah tubuhnya', lihat: ['orochi', 'susanoo'], ukuran: 'sedang', kuasa: 'orochi', rasa: 'takut',
    emosi: { susanoo: 'takut', orochi: 'lapar' }, letak: { kushinada: null, ayah: null }, pegang: { pedang: null },
    dunia: { jembatan: [1.6, 'roboh'] }, serong: 10, aksi: [[0.7, 'seret', { siapa: 'orochi', ke: 'susanoo', arah: 'kanan' }]], reaksi: [2.2, 'susanoo', 'menggapai pedang yang sudah patah'] },
  { lama: 4.2, tempat: 'desa', gambar: 'ayah menarik Susanoo dari lumpur, Kushinada memberinya air dan menunjuk tong sake', sebab: ['makanya', 7, 'manusia yang hendak ia selamatkan justru menyelamatkannya'],
    lebur: 'air sungai keruh berganti lumpur jalan desa', kata: [[0.3, 'narator', 'This time, Susanoo listened.'], [2.8, 'kushinada', 'It loves sake.']],
    kenapa: 'ungkap', berubah: 'Susanoo mendapat cara menang dari manusia, bukan dari kekuatan dewa', lihat: ['kushinada', 'susanoo'], ukuran: 'sedang', suasana: 'senja', rasa: 'lega',
    emosi: { kushinada: 'tekad', susanoo: 'sedih', ayah: 'lega' }, letak: { orochi: null }, benda: { tongSakeKecil: 'petunjuk' },
    dunia: { lampionDesa: [2.4, 'nyala'] }, aksi: [[0.8, 'bangkit', { siapa: 'susanoo' }]], reaksi: [2.0, 'susanoo', 'menatap tong sake lalu mengangguk'] },
  { lama: 3.6, tempat: 'desa', gambar: 'Kushinada berubah menjadi sisir kecil, Susanoo menyembunyikannya di rambutnya', sebab: ['makanya', 8, 'rencana sake hanya berhasil kalau korban aslinya tidak ditemukan Orochi'],
    kata: [[0.3, 'narator', 'He hid Kushinada in his hair.']], lawan: true, balikan: [1.2, 'korban Orochi hilang menjadi sisir'],
    kenapa: 'ungkap', berubah: 'Kushinada hilang dari jangkauan delapan kepala', lihat: ['susanoo', 'kushinada'], ukuran: 'dekat', suasana: 'malam-api',
    emosi: { susanoo: 'tekad', kushinada: 'kaget', ayah: 'takut' }, letak: { orochi: null }, pegang: { sisir: 'susanoo.A' }, benda: { sisir: 'taruhan' },
    bunyi: [[0, 'angin', 0.35, { lama: 3.6, ekor: 0.8 }], [1.0, 'desir-cepat', 0.5]],
    dunia: { sakura: [1.2, 'goyang'] }, aksi: [[1.0, 'sembur', { jenis: 'daun', di: 'kushinada', n: 20 }]], reaksi: [2.0, 'ayah', 'menatap sisir dengan tak percaya'] },
  { lama: 4.4, tempat: 'halaman', gambar: 'warga membangun pagar dan delapan tong sake raksasa, Susanoo mengangkat tong terakhir', sebab: ['makanya', 9, 'tanpa korban terlihat, Orochi akan mengikuti bau sake'],
    lebur: 'pagar bambu desa berganti pagar halaman sake', kata: [[0.3, 'narator', 'Eight heads deserved eight traps.']], lawan: true,
    kenapa: 'ikuti', berubah: 'desa yang pasrah berubah menjadi pembuat jebakan', lihat: ['susanoo', 'ayah'], ukuran: 'lebar', suasana: 'senja', rasa: 'tegang',
    emosi: { susanoo: 'tekad', ayah: 'tekad' }, letak: { kushinada: null, orochi: null }, pegang: { sisir: null },
    dunia: { tongSake: [1.0, 'goyang'] }, aksi: [[0.8, 'lompat', { siapa: 'susanoo', ke: [-0.55, 0, 0.3], tinggi: 0.5 }]], reaksi: [2.2, 'ayah', 'menunjuk tong terakhir yang siap'] },
  { lama: 4.2, tempat: 'halaman', gambar: 'Orochi masuk halaman, tiap kepalanya menunduk minum dari tong sake berbeda', sebab: ['makanya', 10, 'bau sake menarik Orochi ke jebakan'],
    kata: [[0.3, 'narator', 'Every head drank. Every head grew heavy.']], lawan: true,
    kenapa: 'tekan', berubah: 'delapan kepala yang tak terkalahkan mulai kehilangan kendali', lihat: ['orochi', 'susanoo'], ukuran: 'lebar', suasana: 'malam-api', rasa: 'tegang',
    emosi: { orochi: 'lapar', susanoo: 'tekad' }, letak: { kushinada: null, ayah: null, orochi: [0.85, 0, -0.55] }, pegang: { pedang: 'susanoo.A' },
    bunyi: [[0, 'nyala', 0.4, { lama: 8, ekor: 1 }]], dunia: { tongSake: [1.6, 'miring'] }, serong: -10,
    aksi: [[0.8, 'kejar', { siapa: 'orochi', ke: 'susanoo' }]], reaksi: [2.4, 'susanoo', 'menahan napas di balik tong'] },
  { lama: 3.6, tempat: 'halaman', gambar: 'delapan kepala Orochi jatuh tertidur, sake tumpah, Susanoo keluar dari persembunyian', sebab: ['makanya', 11, 'sake bekerja pada semua kepala sekaligus'],
    kata: [[0.3, 'narator', 'Then the mountain serpent slept.']], lawan: true, balikan: [1.4, 'Orochi tertidur dan tidak bisa melawan'],
    kenapa: 'ungkap', berubah: 'pemburu desa menjadi mangsa yang tidak berdaya', lihat: ['orochi', 'susanoo'], ukuran: 'sedang', kuasa: 'susanoo',
    emosi: { orochi: 'sedih', susanoo: 'tekad' }, letak: { kushinada: null, ayah: null },
    dunia: { genanganSake: [1.2, 'tumbuh'] }, aksi: [[1.0, 'tumbang', { siapa: 'orochi' }]], reaksi: [2.2, 'susanoo', 'mengangkat pedang perlahan'] },
  { lama: 4.6, tempat: 'halaman', gambar: 'Susanoo menebas kepala Orochi satu per satu, langit merah perlahan menjadi biru', sebab: ['makanya', 12, 'tidur Orochi memberi Susanoo satu-satunya kesempatan'],
    kata: [[0.3, 'narator', 'One by one, the nightmare ended.']], lawan: true,
    kenapa: 'tekan', berubah: 'delapan kepala yang memangsa desa akhirnya diam', lihat: ['susanoo', 'orochi'], ukuran: 'lebar',
    emosi: { susanoo: 'tekad', orochi: 'takut' }, letak: { kushinada: null, ayah: null }, benda: { pedang: 'pelaku' },
    dunia: { langit: '#7fb0d8', tongSake: [2.4, 'roboh'] }, serong: 11,
    aksi: [[0.9, 'ayun', { siapa: 'susanoo', ke: 'orochi', hasil: 'tumbang' }], [2.2, 'sembur', { jenis: 'daun', di: 'orochi', n: 24 }]],
    reaksi: [3.2, 'susanoo', 'menurunkan pedang melihat langit berubah'] },
  { lama: 3.8, tempat: 'kuil', gambar: 'di kaki gunung pedang Susanoo berdentang mengenai ekor terakhir Orochi yang keras', sebab: ['tapi', 13, 'ekor terakhir menyembunyikan sesuatu yang tidak bisa dipotong'],
    lebur: 'tong sake roboh berganti batu tangga kuil', kata: [[0.3, 'narator', 'But the last tail hid a secret.']], lawan: true,
    puncak: [2.0, 'pedang berdentang dan cahaya keluar dari ekor Orochi'],
    kenapa: 'ungkap', berubah: 'kemenangan atas Orochi berubah menjadi penemuan pedang suci', lihat: ['susanoo', 'orochi'], ukuran: 'sedang', suasana: 'fajar', rasa: 'kagum',
    emosi: { susanoo: 'kaget', orochi: 'sedih' }, letak: { kushinada: null, ayah: null },
    dunia: { ekorBatu: [2.0, 'retak'] }, serong: -10, aksi: [[1.2, 'ayun', { siapa: 'susanoo', ke: 'orochi', hasil: 'mental' }], [2.0, 'ledak', { di: 'orochi' }]],
    reaksi: [2.6, 'susanoo', 'menatap cahaya di dalam ekor'] },
  { lama: 4.4, tempat: 'kuil', gambar: 'Susanoo menarik pedang Kusanagi bercahaya dari ekor, awan badai terbelah', sebab: ['makanya', 14, 'cahaya itu adalah pedang yang tertelan Orochi'],
    kata: [[0.3, 'narator', 'Inside lay Kusanagi, the grass-cutting sword.']], lawan: true,
    kenapa: 'ungkap', berubah: 'senjata yang ditemukan menjadi tanda Susanoo diterima kembali', lihat: 'susanoo', ukuran: 'sedang', kuasa: 'susanoo',
    emosi: 'kagum', letak: { orochi: null, kushinada: null, ayah: null }, pegang: { pedang: null, kusanagi: 'susanoo.A' }, benda: { kusanagi: 'bayar' },
    dunia: { awanKuil: [1.4, 'hilang'], lampionKuil: [2.2, 'nyala'] }, aksi: [[1.0, 'lompat', { siapa: 'susanoo', ke: [-0.45, 0, 0.35], tinggi: 0.65 }]],
    reaksi: [2.6, 'susanoo', 'mengangkat Kusanagi ke matahari'] },
  { lama: 5.2, tempat: 'kuil', gambar: 'Kushinada kembali, lampion kuil menyala, sungai jernih, Susanoo berdiri menjaga desa', sebab: ['makanya', 15, 'Orochi mati dan Kushinada bisa kembali menjadi manusia'],
    kata: [[0.3, 'narator', 'The storm god had saved a home.'], [3.2, 'kushinada', 'Stay and guard us.']],
    kenapa: 'lega', berubah: 'dewa perusak menjadi pelindung desa yang ia selamatkan', lihat: ['kushinada', 'susanoo'], ukuran: 'lebar', suasana: 'fajar', rasa: 'lega',
    emosi: { kushinada: 'gembira', susanoo: 'lega', ayah: 'gembira' }, letak: { orochi: null, kushinada: [0.75, 0, 0.25], ayah: [1.7, 0, -1.35] }, pegang: { kusanagi: 'susanoo.B', sisir: null }, benda: { sisir: 'bayar' },
    bunyi: [[0, 'angin', 0.3, { lama: 5, ekor: 1 }]], dunia: { sungaiJernih: [1.2, 'tumbuh'], sakuraKuil: [2.0, 'goyang'] },
    aksi: [[1.2, 'lompat', { siapa: 'kushinada', ke: [0.75, 0, 0.25], tinggi: 0.45 }]], reaksi: [2.6, 'susanoo', 'tersenyum dan menunduk kepada desa'] }];
export const RIWAYAT = {
  sisir: [[9, 'di tangan Susanoo', 'Kushinada berubah menjadi sisir'], [10, 'di rambut Susanoo', 'disembunyikan dari Orochi'], [16, 'kembali menjadi Kushinada', 'Orochi sudah mati']],
  pedang: [[5, 'di tangan Susanoo', 'senjata dewa badai'], [7, 'patah di sungai', 'Orochi menghantamnya'], [11, 'diambil lagi dari persembunyian', 'pedang cadangan desa untuk jebakan sake'], [15, 'ditinggalkan', 'Kusanagi menggantikannya']],
  kusanagi: [[14, 'di dalam ekor Orochi', 'tertahan sejak lama'], [15, 'di tangan Susanoo', 'ditarik keluar bercahaya']] };
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: 'eight-heads', fps: 30, bahasa: 'en', format: 'portrait', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./eight-heads.suara.json', import.meta.url));

// Orochi dirancang dari legendanya: badan ular bersisik, delapan leher berkepala ular, mata merah,
// lumut dan cedar kecil di punggung, ekor panjang. Bukan monster patokan yang diganti warna.
const kepalaUlar = (dx, dy, skala, warna) => [
  { p: S.curve([[-0.22, -0.3], [dx * 0.4 - 0.2, dy * 0.45], [dx - 0.18, dy - 0.25], [dx + 0.18, dy - 0.25], [dx * 0.4 + 0.22, dy * 0.45], [0.24, -0.3]], true, 5), c: warna, c2: '#24402e', h: 0.95, r: 0.16 },
  { p: S.ellipse(dx, dy, 0.42 * skala, 0.3 * skala, 24), c: warna, c2: '#24402e', h: 1, r: 0.14 },
  { p: S.curve([[dx - 0.4 * skala, dy - 0.08], [dx - 0.15 * skala, dy - 0.3 * skala], [dx + 0.3 * skala, dy - 0.26 * skala], [dx + 0.44 * skala, dy - 0.02]], true, 4), c: '#d9e6c8', h: 0.8, r: 0.08 },
  { p: S.ellipse(dx - 0.17 * skala, dy + 0.1 * skala, 0.075, 0.075, 16), c: '#ff3b30', h: 0.4, glow: 1, lip: false },
  { p: S.ellipse(dx + 0.17 * skala, dy + 0.1 * skala, 0.075, 0.075, 16), c: '#ff3b30', h: 0.4, glow: 1, lip: false },
  { p: S.curve([[dx, dy - 0.24 * skala], [dx - 0.05, dy - 0.48 * skala], [dx - 0.16, dy - 0.58 * skala]], false, 3), c: '#c92f3f', h: 0.5, r: 0.03 },
  { p: S.curve([[dx, dy - 0.24 * skala], [dx + 0.06, dy - 0.48 * skala], [dx + 0.18, dy - 0.56 * skala]], false, 3), c: '#c92f3f', h: 0.5, r: 0.03 },
  { p: S.scallop(dx, dy + 0.3 * skala, 0.3 * skala, 0.16 * skala, 7, 0.1), c: '#5f8a4a', h: 0.8, r: 0.08 }];
const buatOrochi = (kit, id = 'orochi') => {
  const b = monster({ warna: '#74a86b', perut: '#c9d6a0', mata: '#ff3b30', tepi: 'sisik', moncong: true, ekor: 1.4, besar: 1.12, kepala: [0.72, 0.55], seed: 19 })(kit, id);
  const leher = [[-1.85, 1.15, 0.92], [-1.3, 1.65, 1], [-0.68, 1.95, 1.05], [0.68, 1.95, 1.05], [1.3, 1.65, 1], [1.85, 1.15, 0.92], [0, 2.45, 0.9]];
  leher.forEach(([dx, dy, sk], i) => b.part('leherOrochi' + i, 'badan', [dx * 0.32, 1.75, i === 6 ? -0.34 : -0.18],
    kepalaUlar(dx * 0.68, dy, sk, i % 2 ? '#4a7a52' : '#3a6344'), { craft: { ppu: 105, edgeW: 0.026, lipW: 0.026, burnR: 0.2 }, mat: { even: 0.5 } }));
  b.part('cedarPunggung', 'badan', [0.55, 2.05, -0.3], [
    { p: S.rrect(-0.06, 0, 0.12, 0.65, 0.03), c: '#5a3a26', h: 0.9 },
    { p: S.curve([[-0.5, 0.55], [0, 1.35], [0.5, 0.55]], true, 4), c: '#2f5a3e', c2: '#1d3a28', h: 0.9, r: 0.1 },
    { p: S.scallop(-0.45, 0.05, 0.42, 0.2, 7, 0.08), c: '#6a9a52', h: 0.8, r: 0.08 }], { craft: { ppu: 105 } });
  return b; };
buatOrochi.tinggi = 4.1 * 1.12; buatOrochi.monster = true; buatOrochi.skala = 1.12; buatOrochi.kepalaY = 3.45 * 1.12; buatOrochi.mukaR = 0.72 * 1.2 * 1.12;

export const TOKOH = {
  susanoo: { umur: 'dewasa', sosok: 'maskulin', kulit: '#e8b487', baju: '#2b3a6e', aksen: '#f3e2b8', motif: 'zig', rambut: 'bob', warnaRambut: '#1c2438', jubah: '#3a5a8a',
    pakai: [{ nama: 'magatama', induk: 'dada', at: [0, 0.32, 0.09], lapis: [-0.24, 0, 0.24].map((x) => ({ p: S.curve([[x, 0.1], [x + 0.13, 0.02], [x + 0.05, -0.16], [x - 0.08, -0.05]], true, 4), c: '#7fd8c8', c2: '#3a8a7a', h: 0.9, r: 0.05 })) }] },
  orochi: buatOrochi,
  kushinada: { umur: 'remaja', sosok: 'feminin', kulit: '#f6d3ae', baju: '#c94f6e', aksen: '#f6e3c8', motif: 'bunga', rambut: 'sanggul', warnaRambut: '#241612', sarung: '#8a2f4a' },
  ayah: { umur: 'lansia', sosok: 'maskulin', kulit: '#d9a06a', baju: '#6e5238', aksen: '#e8dcc0', motif: 'garis', rambut: 'botak', warnaRambut: '#e8e2d4', jenggot: '#e8e2d4' } };
export const LETAK = {
  awan: { susanoo: [-0.55, 0, 0.4] },
  sungai: { susanoo: [-0.75, 0, 0.45], orochi: [0.95, 0, -0.5] },
  desa: { ayah: [-1.15, 0, 0.1], kushinada: [0.15, 0, 0.35], susanoo: [1.15, 0, -0.1] },
  hutan: { susanoo: [-0.95, 0, 0.45], orochi: [0.9, 0, -0.5] },
  halaman: { susanoo: [-1.05, 0, 0.45], ayah: [1.35, 0, -0.7], orochi: [0.85, 0, -0.55] },
  kuil: { susanoo: [-0.8, 0, 0.45], orochi: [1.0, 0, -0.55], kushinada: [0.75, 0, 0.25], ayah: [1.7, 0, -1.35] } };

const dua = (x, z, s = 1, o = {}) => [[-x, z, s, o], [x, z, s, { ...o, balik: true }]];
const toriiLapis = (c = '#a83a2e') => [
  ...[-1.5, 1.5].map((x) => ({ p: S.rrect(x - 0.16, 0, 0.32, 3.6, 0.05), c, c2: '#6e241c', h: 1, r: 0.06 })),
  { p: S.curve([[-2.3, 3.75], [0, 4.15], [2.3, 3.75], [2.15, 3.4], [0, 3.72], [-2.15, 3.4]], true, 5), c, c2: '#6e241c', h: 1, r: 0.07 },
  { p: S.rrect(-1.85, 2.75, 3.7, 0.24, 0.04), c, c2: '#6e241c', h: 1, r: 0.05 },
  { p: S.rrect(-0.11, 2.95, 0.22, 0.75, 0.03), c: '#e8dcc0', h: 0.9 }];
const lampionLapis = (c = '#f6d98a') => [{ p: S.ellipse(0, 0, 0.3, 0.38, 20), c, c2: '#c98a3a', h: 0.9, r: 0.1 },
  { p: S.rrect(-0.14, 0.36, 0.28, 0.1, 0.03), c: '#6e3a26', h: 0.9 }, { p: S.rrect(-0.05, -0.62, 0.1, 0.28, 0.02), c: '#c92f3f', h: 0.8 }];
const tongLapis = () => [...bahan(S.curve([[-0.62, 0], [-0.72, 0.55], [-0.58, 1.25], [0.58, 1.25], [0.72, 0.55], [0.62, 0]], true, 5), 'anyam', { c: '#a8763a' }),
  { p: S.ellipse(0, 1.27, 0.58, 0.16, 22), c: '#f3e6c8', h: 0.7, r: 0.05 },
  ...[0.28, 0.68, 1.05].map((y) => ({ p: S.rrect(-0.7, y, 1.4, 0.09, 0.03), c: '#6e4a26', h: 0.9 }))];
export const TEMPAT = {
  awan: (kit) => rancang(kit, { kunci: 'awan', lipat: true, langit: '#565e84', suasana: 'badai', lantai: { bahan: 'salju', c: '#d9dce8' }, kabut: ['#8a90b0', 8], bintang: true, bagian: {
    toriiLangit: { lapis: toriiLapis('#a83a4a'), di: [[0.35, -3.6, 1.4]] },
    awanBadai: { lapis: [0, 1, 2, 3].map((i) => ({ p: S.scallop((i - 1.5) * 0.95, (i % 2) * 0.35, 0.85, 0.5, 9, 0.14), c: i % 2 ? '#4a5070' : '#5c6284', c2: '#2e3350', h: 0.9, r: 0.16 })), di: [[-1.6, -2.6, 1.2], [1.8, -2.9, 1.35], [0, -5.2, 1.7]], ayun: 2 },
    petir: { lapis: [{ p: S.curve([[0.25, 1.6], [-0.3, 0.35], [0.02, 0.3], [-0.38, -1.1], [0.42, 0.05], [0.08, 0.12]], true, 4), c: '#ffe98a', h: 0.4, glow: 1, lip: false }], di: [[-1.9, -3.2, 1.2, { y: 3.2 }], [2.1, -3.5, 1, { y: 3.6 }]], nyala: { warna: '#ffe98a', kuat: 2.2, jari: 8, y: 0.5 }, bertahap: 0.25 },
    pilarAwan: { lapis: bahan(SILUET.tiang(0.7, 4.6), 'polos', { c: '#cdd2e4' }), di: [...dua(2.25, -2.2)] },
    lonceng: { lapis: [{ p: S.curve([[-0.34, 0], [-0.4, 0.55], [0, 0.85], [0.4, 0.55], [0.34, 0]], true, 5), c: '#c98a3a', c2: '#8a5a22', h: 1, r: 0.1 }], di: [[-1.95, -1.8, 1, { y: 2.6 }], [2.0, -2.0, 1.1, { y: 2.9 }]], ayun: 3 },
    awanDepan: { lapis: [0,1,2].map((i)=>({ p: S.scallop((i-1)*0.85, (i%2)*0.3, 0.8, 0.46, 9, 0.13), c: '#d5d9ea', c2: '#9aa0bc', h: 0.9, r: 0.16 })), di: [[-1.9, 1.1, 1], [2.0, 1.25, 0.95]], ayun: 2 },
    bintangLangit: { lapis: [[-1.4,0.6],[0.2,1.0],[1.5,0.5],[-0.7,1.5],[0.9,1.6]].map(([x,y])=>({ p: S.star(x, y, 0.17, 0.07, 5), c: '#ffe98a', h: 0.4, glow: 0.8, lip: false })), di: [[0, -3.0, 1.2, { y: 3.2 }]] },
    tanggaAwan: { lapis: [0, 1, 2].map((i) => ({ p: S.scallop((i - 1) * 0.8, i * 0.32, 0.75, 0.34, 8, 0.1), c: '#eef0f8', h: 0.85, r: 0.14 })), di: [[0.2, -1.7, 1.15]] } } }),
  sungai: (kit) => rancang(kit, { kunci: 'sungai', langit: '#6e8f8a', suasana: 'hujan', lantai: { bahan: 'air', c: '#3a7d8a' }, kabut: ['#b8d0c8', 8], bagian: {
    bukitSungai: { lapis: bahan(SILUET.gunung(6, 4.6, 4), 'daun', { c: '#4a6e52' }), di: [[-2.6, -8.5, 1.2], [3.0, -9.2, 1.4]], jauh: true },
    jembatan: { lapis: [...bahan(S.curve([[-2.6, 0], [-1.2, 0.85], [1.2, 0.85], [2.6, 0], [2.2, -0.28], [0, 0.42], [-2.2, -0.28]], true, 5), 'kayu', { c: '#8a5f3c' }),
      ...[-2.2, -1.1, 0, 1.1, 2.2].map((x) => ({ p: S.rrect(x - 0.06, 0.55 + 0.3 * (1 - Math.abs(x) / 2.6), 0.12, 0.65, 0.03), c: '#6e4a2e', h: 0.9 }))], di: [[0.3, -4.6, 1.05]], serpih: '#8a5f3c' },
    gelagah: { lapis: Array.from({ length: 9 }, (_, i) => ({ p: S.leaf((i - 4) * 0.14, 0, (i - 4) * 0.24, 1.25 + (i % 3) * 0.3, 0.055, 0.05), c: '#5f8a5a', h: 0.8 })), di: [[-2.25, -1.3, 1], [2.35, -1.6, 1.05], [-2.0, 1.4, 0.85], [2.15, 1.5, 0.8]], ayun: 3 },
    batuSungai: { lapis: bahan(SILUET.batu(1.25, 0.85), 'batu', { c: '#7a8a84' }), di: [[-2.1, -2.6, 1], [2.3, -2.9, 1.15], [0.4, -5.8, 1.3]] },
    willow: { lapis: [...bahan(SILUET.pohonMati(2.4, 3.8), 'polos', { c: '#5e4632' }),
      ...[-1, -0.5, 0, 0.5, 1].map((x) => ({ p: S.leaf(x * 0.75, 3.7, x * 1.05, 1.5, 0.16, 0.05), c: '#6a9a62', h: 0.8 }))], di: [[-2.7, -3.6, 1.05]], ayun: 2 },
    sumpitApung: { lapis: [-0.09, 0.09].map((y) => ({ p: S.rrect(-0.55, y, 1.1, 0.055, 0.02), c: '#c9a86a', h: 0.7 })), di: [[0.55, 0.85, 1, { y: 0.32 }]], ayun: 4 },
    ombakSungai: { lapis: Array.from({ length: 6 }, (_, i) => ({ p: S.scallop((i - 2.5) * 0.8, 0, 0.44, 0.17, 7, 0.06), c: '#cfe8e2', h: 0.5, r: 0.05 })), di: [[-1.2, -2.0, 1, { y: 0.22 }], [1.0, -3.2, 1.2, { y: 0.2 }]], ayun: 2.5 } } }),
  desa: (kit) => rancang(kit, { kunci: 'desa', langit: '#e8b88a', suasana: 'senja', lantai: { bahan: 'tanah', c: '#9a7a52' }, kabut: ['#e8cfa8', 9], bagian: {
    bayanganKepala: { lapis: [-1.8, -1.1, -0.4, 0.35, 1.05, 1.75].map((x, i) => ({ p: S.curve([[x - 0.16, 0], [x - 0.3, 1.1 + (i % 3) * 0.35], [x, 1.75 + (i % 3) * 0.4], [x + 0.3, 1.1 + (i % 3) * 0.35], [x + 0.16, 0]], true, 5), c: '#3a3448', h: 0.5 })), di: [[0, -8.8, 1.5]], jauh: true, ayun: 1.2 },
    rumahJerami: { lapis: [...bahan(S.rrect(-1.15, 0, 2.3, 1.55, 0.04), 'kayu', { c: '#c9a878', lubang: [S.rrect(-0.34, 0, 0.68, 1.15, 0.03), S.rrect(-0.95, 0.75, 0.5, 0.5, 0.03), S.rrect(0.5, 0.75, 0.5, 0.5, 0.03)] }),
      ...bahan(SILUET.atap(3.1, 1.25), 'anyam', { c: '#a8843e' }).map((l) => ({ ...l, p: S.move(l.p, 0, 1.5, 1) }))], di: [[-2.15, -4.4, 1.05], [2.2, -4.7, 1.15], [0.1, -6.6, 1.3]] },
    pintuRumah: { lapis: bahan(S.rrect(-0.36, 0, 0.72, 1.25, 0.04), 'kayu', { c: '#7a5232', bingkai: '#e8dcc0' }), di: [[-2.15, -4.25, 1.05], [2.2, -4.55, 1.15]], serpih: '#7a5232' },
    lampionDesa: { lapis: lampionLapis(), api: [0, 0, 0.9], di: [[-1.75, -2.3, 1, { y: 2.5 }], [1.8, -2.4, 1, { y: 2.6 }], [-2.4, -0.9, 0.9, { y: 2.3 }], [2.45, -1.0, 0.9, { y: 2.4 }]], nyala: { kuat: 1.5, jari: 5.5, y: 0.1 }, bertahap: 0.3 },
    pagarBambu: { lapis: Array.from({ length: 11 }, (_, i) => ({ p: S.rrect((i - 5) * 0.34 - 0.07, 0, 0.14, 1.15 + (i % 2) * 0.14, 0.04), c: i % 2 ? '#b8a85e' : '#a8944e', h: 0.85 })), di: [[0, -3.1, 1.15]] },
    sakura: { lapis: [...bahan(SILUET.pohonMati(2.3, 3.6), 'polos', { c: '#5e4034' }),
      ...[[-0.8, 3.6], [0, 4.15], [0.85, 3.65], [-0.4, 3.1], [0.45, 3.15]].map(([x, y]) => ({ p: S.scallop(x, y, 0.72, 0.5, 8, 0.12), c: '#f2b8c8', c2: '#d98aa4', h: 0.85, r: 0.14 }))], di: [[2.75, -3.3, 1.05]], ayun: 1.6 },
    sumur: { lapis: [...bahan(S.rrect(-0.55, 0, 1.1, 0.75, 0.05), 'batu', { c: '#8a8a84' }), { p: S.ellipse(0, 0.78, 0.5, 0.15, 20), c: '#2f5a6e', h: 0.6 },
      ...bahan(SILUET.atap(1.7, 0.65), 'anyam', { c: '#a8843e' }).map((l) => ({ ...l, p: S.move(l.p, 0, 1.75, 1) }))], di: [[-2.45, -1.7, 0.95]] },
    tongSakeKecil: { lapis: tongLapis(), di: [[1.95, -0.75, 0.72]] } } }),
  hutan: (kit) => rancang(kit, { kunci: 'hutan', langit: '#14261f', suasana: 'hutan', lantai: { bahan: 'tanah', c: '#3e5238' }, kabut: ['#5a7a68', 6.5], bagian: {
    cedar: { lapis: [...bahan(S.rrect(-0.17, 0, 0.34, 3.4, 0.05), 'kayu', { c: '#5e4030' }),
      ...[2.6, 3.5, 4.35].map((y, i) => ({ p: S.curve([[-(1.35 - i * 0.3), y], [0, y + 1.05], [1.35 - i * 0.3, y]], true, 4), c: i % 2 ? '#23402e' : '#2c5238', c2: '#1d3a28', h: 0.9, r: 0.1 }))],
      di: [[-2.6, -4.2, 1.2], [2.7, -4.5, 1.3], [-3.2, -2.0, 1], [3.3, -2.2, 1.05], [0.2, -7.2, 1.6]], ayun: 1.4 },
    toriiRusak: { lapis: toriiLapis('#7a4a3a'), di: [[-2.9, -5.6, 0.95]] },
    batuLumut: { lapis: [...bahan(SILUET.batu(1.35, 0.95), 'batu', { c: '#6a7a6e' }), { p: S.scallop(-0.25, 0.82, 0.5, 0.2, 7, 0.07), c: '#6a9a52', h: 0.8 }], di: [[-2.2, -1.6, 1], [2.35, -1.9, 1.1]], serpih: '#6a7a6e' },
    jamur: { lapis: [{ p: S.rrect(-0.09, 0, 0.18, 0.42, 0.04), c: '#e8dcc0', h: 0.85 }, { p: S.scallop(0, 0.5, 0.42, 0.26, 8, 0.08), c: '#c94f3f', c2: '#8a2f26', h: 0.9, r: 0.09 }], di: [[-1.85, 0.9, 0.9], [2.0, 1.0, 0.8], [-2.5, -2.8, 1.1]] },
    akar: { lapis: [0, 1, 2].map((i) => ({ p: S.curve([[-1.2 + i * 0.25, 0], [-0.4, 0.4 + i * 0.14], [0.55, 0.3 + i * 0.12], [1.25 - i * 0.2, 0], [0.5, 0.12], [-0.5, 0.14]], true, 5), c: '#5e4632', h: 0.85 })), di: [[0, -2.9, 1.15]] },
    oborHutan: { lapis: [{ p: S.rrect(-0.05, -0.7, 0.1, 0.75, 0.03), c: '#6e4a2e', h: 0.9 }], api: [0, 0.1, 1.15], di: [[-2.0, -2.4, 1, { y: 2.7 }], [2.1, -2.6, 1, { y: 2.9 }]], nyala: { kuat: 2.6, jari: 8, y: 0.3 }, bertahap: 0.3 },
    pakis: { lapis: Array.from({ length: 8 }, (_, i) => ({ p: S.leaf((i - 3.5) * 0.13, 0, (i - 3.5) * 0.3, 0.85 + (i % 3) * 0.22, 0.09, 0.05), c: '#4a7a52', h: 0.8 })), di: [[-2.3, 1.3, 0.9], [2.4, 1.4, 0.85]], ayun: 2.5 } } }),
  halaman: (kit) => rancang(kit, { kunci: 'halaman', langit: '#b96a44', suasana: 'senja', lantai: { bahan: 'tanah', c: '#8a6e4a' }, kabut: ['#e8cfa8', 9], bagian: {
    gunungHalaman: { lapis: bahan(SILUET.gunung(6.5, 4.8, 4), 'daun', { c: '#52745c' }), di: [[2.8, -9.0, 1.35], [-3.0, -9.4, 1.5]], jauh: true },
    pagarHalaman: { lapis: Array.from({ length: 13 }, (_, i) => ({ p: S.rrect((i - 6) * 0.42 - 0.08, 0, 0.16, 1.65 + (i % 2) * 0.16, 0.04), c: i % 2 ? '#9a7a42' : '#87683a', h: 0.9 })), di: [[0, -4.9, 1.2]] },
    tongSake: { lapis: tongLapis(), di: [[-2.35, -3.5, 1.05], [-1.45, -3.9, 1.1], [-0.5, -4.15, 1.12], [0.45, -4.15, 1.12], [1.4, -3.9, 1.1], [2.3, -3.5, 1.05], [-1.9, -2.2, 0.95], [1.9, -2.2, 0.95]], bertahap: 0.22, serpih: '#a8763a' },
    gerbangHalaman: { lapis: toriiLapis('#a83a2e'), di: [[0, -5.9, 1.05]] },
    lampionHalaman: { lapis: lampionLapis(), api: [0, 0, 0.9], di: [[-2.55, -1.5, 1, { y: 2.6 }], [2.6, -1.6, 1, { y: 2.7 }]], nyala: { kuat: 1.6, jari: 6, y: 0.1 }, bertahap: 0.3 },
    pohonHalaman: { lapis: [...bahan(SILUET.pohonMati(2.2, 3.4), 'polos', { c: '#5e4632' }), { p: S.scallop(0, 3.75, 1.05, 0.72, 9, 0.14), c: '#5f8a52', c2: '#3e6238', h: 0.9, r: 0.16 }], di: [[-3.0, -3.4, 1.05]], ayun: 1.6 },
    genanganSake: { lapis: bahan(S.ellipse(0, 0, 1.15, 0.26, 24), 'air', { c: '#e8d9a8' }), di: [[0.3, -1.7, 1, { y: 0.05 }]] },
    taliShimenawa: { lapis: [{ p: S.curve([[-2.4, 0.25], [-1.2, -0.12], [0, 0.18], [1.2, -0.12], [2.4, 0.25]], false, 5), c: '#d9c078', h: 0.7, r: 0.07 },
      ...[-1.6, -0.55, 0.55, 1.6].map((x) => ({ p: S.curve([[x - 0.13, 0.05], [x + 0.13, 0.05], [x + 0.05, -0.42], [x - 0.05, -0.42]], true, 4), c: '#f6efdc', h: 0.8 }))], di: [[0, -4.75, 1, { y: 2.15 }]], ayun: 2 } } }),
  kuil: (kit) => rancang(kit, { kunci: 'kuil', langit: '#b8d8e8', suasana: 'fajar', lantai: { bahan: 'batu', c: '#9a958a' }, kabut: ['#d8e8ee', 10], bagian: {
    awanKuil: { lapis: [0, 1, 2].map((i) => ({ p: S.scallop((i - 1) * 1.05, (i % 2) * 0.3, 0.9, 0.5, 9, 0.13), c: '#8a90a8', c2: '#5c6284', h: 0.85, r: 0.16 })), di: [[-1.4, -5.5, 1.25, { y: 4.6 }], [1.7, -6.0, 1.4, { y: 5.0 }]], ayun: 1.8 },
    toriiKuil: { lapis: toriiLapis('#c9402e'), di: [[0.2, -5.2, 1.3]] },
    tanggaBatu: { lapis: [0, 1, 2, 3].map((i) => ({ p: S.rrect(-2.5 + i * 0.35, i * 0.26, 5.0 - i * 0.7, 0.26, 0.03), c: ['#a8a294', '#98927f', '#8a8472', '#7a7462'][i], h: 0.9 })), di: [[0, -3.4, 1.1]] },
    lampionKuil: { lapis: lampionLapis('#ffe2a0'), api: [0, 0, 1], di: [[-2.1, -2.4, 1, { y: 2.6 }], [2.2, -2.5, 1, { y: 2.7 }], [-2.6, -0.9, 0.9, { y: 2.4 }], [2.65, -1.0, 0.9, { y: 2.5 }]], awal: 'mati', nyala: { kuat: 1.7, jari: 6, y: 0.1 }, bertahap: 0.3 },
    sakuraKuil: { lapis: [...bahan(SILUET.pohonMati(2.4, 3.7), 'polos', { c: '#5e4034' }),
      ...[[-0.85, 3.7], [0, 4.25], [0.9, 3.75], [-0.4, 3.2], [0.5, 3.25]].map(([x, y]) => ({ p: S.scallop(x, y, 0.75, 0.52, 8, 0.12), c: '#f6c3d2', c2: '#e09ab2', h: 0.85, r: 0.14 }))], di: [[-2.85, -3.5, 1.1]], ayun: 1.6 },
    altarKuil: { lapis: [...bahan(S.rrect(-0.85, 0, 1.7, 0.95, 0.05), 'batu', { c: '#b8b2a2' }),
      ...bahan(SILUET.atap(2.3, 0.8), 'anyam', { c: '#8a6e3e' }).map((l) => ({ ...l, p: S.move(l.p, 0, 1.55, 1) }))], di: [[2.55, -4.3, 1.05]] },
    ekorBatu: { lapis: bahan(S.curve([[-1.5, 0], [-0.7, 0.55], [0.6, 0.7], [1.6, 0.35], [1.75, 0]], true, 5), 'sisik', { c: '#3f6b4a' }), di: [[1.15, -2.1, 1.05]], serpih: '#3f6b4a' },
    sungaiJernih: { lapis: bahan(S.rrect(-7, 0, 14, 1.5, 0.02), 'air', { c: '#5ab0c8', c2: '#2f7d9a' }), di: [[0, -8.2]], jauh: true } } }) };
export const BENDA = {
  pedang: benda('pedang'),
  sisir: (kit) => kit.piece('sisir', [
    { p: S.rrect(-0.3, 0.02, 0.6, 0.2, 0.07), c: '#c9402e', c2: '#8a2418', h: 0.95, r: 0.06 },
    ...[-0.24, -0.12, 0, 0.12, 0.24].map((x) => ({ p: S.rrect(x - 0.025, -0.34, 0.05, 0.36, 0.015), c: '#e8dcc0', h: 0.85 })),
    { p: S.ellipse(0, 0.12, 0.09, 0.07, 16), c: '#f6d98a', h: 0.9, glow: 0.35 }], { craft: { ppu: 200 } }),
  kusanagi: (kit) => kit.piece('kusanagi', [
    { p: S.curve([[-0.055, -0.34], [0.055, -0.34], [0.075, 0.55], [0, 0.92], [-0.075, 0.55]], true, 4), c: '#dff4ff', c2: '#8ac8e8', h: 0.9, r: 0.04, glow: 0.75 },
    { p: S.rrect(-0.2, -0.42, 0.4, 0.09, 0.03), c: '#c98a3a', h: 0.95 },
    { p: S.rrect(-0.045, -0.78, 0.09, 0.38, 0.03), c: '#2b3a6e', h: 0.95 }], { craft: { ppu: 200 } }) };
export const POSE = { ayah: { 3: [[0.4, { lenA: { to: [0.55, 0.55] }, lenB: { to: [-0.2, 0.3] } }]], 8: [[0.4, { lenA: { to: [0.7, 0.75] } }]] } };
export const MAIN = {};
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, TOKOH, LETAK, POSE, KAM });
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, tema: 'susanoo', bagian: [
  { a: 0, b: 8.2, suasana: 'cemas', energi: [0.45, 0.35], tema: 'buka', kenapa: 'dewa badai dibuang dan jatuh ke sungai' },
  { a: 8.2, b: 16.2, suasana: 'duka', energi: [0.3, 0.45], kenapa: 'desa berkabung dan bayangan delapan kepala' },
  { a: 16.2, b: 28, suasana: 'kejar', energi: [0.65, 0.85], kenapa: 'Orochi muncul, Susanoo kalah dan diseret' },
  { a: 28, b: 40.2, suasana: 'tegang', energi: [0.45, 0.6], kenapa: 'mendengarkan manusia dan menyiapkan jebakan sake' },
  { a: 40.2, b: 52.6, suasana: 'mencekam', energi: [0.6, 0.8], kenapa: 'Orochi minum, tertidur, kepala ditebas' },
  { a: 52.6, b: 60.8, suasana: 'megah', energi: [0.8, 0.6], tema: 'jawab', kenapa: 'Kusanagi ditemukan di ekor terakhir' },
  { a: 60.8, b: 65.8, suasana: 'lega', energi: [0.5, 0.3], kenapa: 'Kushinada kembali dan desa dijaga' }],
  aksen: [[54.6, 'hentak', 'Kusanagi berdentang']], hening: [[53.8, 54.5]] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
