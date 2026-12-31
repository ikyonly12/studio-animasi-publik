// The Black Sail — Theseus dan Minotaur, portrait 63,6 detik. Ditulis dari tabel SHOT jalur cepat 2.5.0.
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm, patung } from '../engine/film.js';
import { rancang } from '../engine/rancang.js';
import { bahan, SILUET } from '../engine/bahan.js';
import { monster } from '../engine/monster.js';
import { benda } from '../engine/benda.js';

const CERITA0 = {
  masalah: 'Athena harus menyerahkan empat belas anak kepada Minotaur', taruhan: 'kalau Theseus gagal, pengiriman anak tidak akan pernah berhenti',
  andai: 'bagaimana kalau salah satu korban datang untuk membunuh monsternya', tanya: 'bisakah Theseus keluar dari Labirin setelah membunuh Minotaur',
  harga: 'ia lupa mengganti layar hitam dengan layar putih', balasan: 'anak-anak pulang, tetapi ayahnya mati karena tanda yang salah',
  tokoh: 'Theseus', lawan: 'minotaur' };
export const PEMBUKA = { mulai: 0, tegak: 2.2, masalah: 'empat belas anak dirantai di bawah layar hitam' };
export const SHOT = [
  { lama: 4.6, tempat: 'pelabuhan', gambar: 'anak dirantai di dermaga di bawah layar hitam raksasa, Aegeus menatap kapal', kata: [[0.3, 'narator', 'Athens must feed fourteen children to the Minotaur.']],
    kenapa: 'kenalkan', berubah: 'korban berikutnya sudah dipilih dan kapal siap berangkat', lihat: ['anak', 'aegeus'], ukuran: 'lebar', suasana: 'fajar', rasa: 'takut',
    emosi: { anak: 'takut', aegeus: 'sedih' }, tatap: { anak: 'aegeus', aegeus: 'anak' }, letak: { theseus: null },
    bunyi: [[0, 'angin', 0.35, { lama: 9, ekor: 1 }], [0.6, 'camar', 0.4]], dunia: { bendera: [0.8, 'goyang'] }, aksi: [[1.0, 'gemetar', { siapa: 'anak' }]], reaksi: [1.8, 'anak', 'menarik rantai yang tidak bisa lepas'] },
  { lama: 4.4, tempat: 'pelabuhan', gambar: 'Theseus melompat ke dermaga, Aegeus menyerahkan kain putih', sebab: ['tapi', 1, 'Theseus menolak menjadi korban biasa'], tujuan: true,
    kata: [[0.3, 'narator', 'What if Theseus fought the Minotaur?'], [2.8, 'aegeus', 'White means you lived.']],
    kenapa: 'ungkap', berubah: 'Theseus menggantikan korban dan membawa tanda pulang hidup', lihat: ['theseus', 'aegeus'], ukuran: 'sedang', serong: -10,
    emosi: { theseus: 'tekad', aegeus: 'takut' }, tatap: { theseus: 'aegeus', aegeus: 'theseus' }, letak: { theseus: [-0.45, 0, 0.55], anak: null }, pegang: { kainPutih: 'aegeus.A' }, benda: { kainPutih: 'tanam' },
    dunia: { lampuDermaga: [1.4, 'mati'] }, aksi: [[0.7, 'lompat', { siapa: 'theseus', ke: [-0.45, 0, 0.55], tinggi: 0.55 }]], reaksi: [3.2, 'aegeus', 'menggenggam kain putih lebih erat'] },
  { lama: 4.2, tempat: 'istana', gambar: 'Minos mendorong Theseus menuruni tangga istana menuju altar tanduk', sebab: ['makanya', 2, 'kapal hitam membawa mereka ke Kreta'],
    lebur: 'layar hitam berganti tirai istana dengan bentuk segitiga yang sama', kata: [[0.3, 'narator', 'In Crete, King Minos locks them in unarmed.']],
    kenapa: 'tekan', berubah: 'Theseus kehilangan hak membawa senjata secara resmi', lihat: ['minos', 'theseus'], ukuran: 'sedang', suasana: 'malam-api', rasa: 'tegang',
    emosi: { minos: 'marah', theseus: 'tekad' }, letak: { ariadne: null, anak: null }, pegang: { kainPutih: null },
    bunyi: [[0, 'angin', 0.22, { lama: 8.8, ekor: 1, ruang: 'aula' }]], dunia: { oborIstana: [0.8, 'redup'] }, aksi: [[0.8, 'hantam', { siapa: 'minos', ke: 'theseus', hasil: 'mundur' }]], reaksi: [1.5, 'theseus', 'menahan diri agar tidak membalas'] },
  { lama: 4.6, tempat: 'istana', gambar: 'Ariadne menarik Theseus ke balik kolom, menyerahkan benang merah dan pedang tersembunyi', sebab: ['tapi', 3, 'putri Minos sendiri mengkhianati aturan ayahnya'],
    kata: [[0.3, 'ariadne', 'Tie this thread to the gate. Follow it home.']], balikan: [1.2, 'Ariadne memberi jalan keluar dan senjata rahasia'],
    kenapa: 'ungkap', berubah: 'Theseus sekarang punya senjata dan satu-satunya jalan pulang', lihat: ['ariadne', 'theseus'], ukuran: 'sedang', serong: 10, kuasa: 'ariadne',
    emosi: { ariadne: 'tekad', theseus: 'kaget' }, tatap: { ariadne: 'theseus', theseus: 'ariadne' }, letak: { minos: null, anak: null, ariadne: [0.8, 0, -0.25], theseus: [-0.8, 0, 0.35] },
    pegang: { benangMerah: 'theseus.A', pedang: 'theseus.B' }, benda: { benangMerah: 'taruhan' },
    dunia: { tirai: [0.7, 'goyang'] }, aksi: [[0.7, 'lompat', { siapa: 'ariadne', ke: [0.8, 0, -0.25], tinggi: 0.3 }]], reaksi: [2.0, 'theseus', 'melihat benang lalu pedang di tangannya'] },
  { lama: 3.8, tempat: 'gerbang', gambar: 'gerbang mulut banteng terbuka, siluet bertanduk Minotaur membesar di balik jeruji', sebab: ['makanya', 4, 'Theseus membawa benang itu ke mulut Labirin'],
    lebur: 'altar tanduk berganti gerbang bertanduk dengan ukuran yang sama', kata: [[0.3, 'narator', 'Behind the bronze gate, something breathes.']], lawan: true,
    kenapa: 'tekan', berubah: 'monster yang selama ini hanya diceritakan sekarang terlihat', lihat: ['minotaur', 'theseus'], ukuran: 'sedang', rasa: 'takut',
    emosi: { minotaur: 'lapar', theseus: 'tekad' }, letak: { anak: null },
    bunyi: [[0, 'angin', 0.4, { lama: 7, ekor: 1 }]], dunia: { rantai: [0.7, 'goyang'] }, aksi: [[0.7, 'muncul', { siapa: 'minotaur', dari: 'belakang', besar: 1.25 }]], reaksi: [1.8, 'theseus', 'menahan napas melihat tanduknya'] },
  { lama: 3.2, tempat: 'gerbang', gambar: 'Theseus mengikat benang merah ke gerbang, masuk sendirian, gerbang membanting', sebab: ['makanya', 5, 'jalan keluar harus ditandai sebelum pintu tertutup'],
    kata: [[0.3, 'narator', 'Theseus ties the thread and steps inside.']], lawan: true,
    kenapa: 'kecilkan', berubah: 'Theseus terpisah dari anak-anak dan cahaya luar', lihat: ['theseus', 'minotaur'], ukuran: 'sedang',
    emosi: { theseus: 'takut', minotaur: 'marah' }, letak: { anak: null },
    dunia: { oborGerbang: [1.5, 'mati'] }, aksi: [[1.5, 'guncang', {}]], reaksi: [2.0, 'theseus', 'menoleh ke cahaya yang hilang'] },
  { lama: 4.2, tempat: 'lorong', gambar: 'Theseus berlari di lorong zigzag, benang merah terurai melewati tulang', sebab: ['makanya', 6, 'benang menjadi satu-satunya peta di dalam Labirin'],
    potong: 'gerbang membanting, langsung sudah jauh di lorong', kata: [[0.3, 'narator', 'The red thread unrolls through the dark.']],
    kenapa: 'ikuti', berubah: 'Theseus makin dalam dan benangnya makin panjang', lihat: 'theseus', ukuran: 'lebar', suasana: 'gua', rasa: 'tegang',
    emosi: 'tekad', letak: { minotaur: null, ariadne: null, anak: null }, benda: { benangMerah: 'petunjuk' },
    bunyi: [[0, 'angin', 0.3, { lama: 7.4, ekor: 1, ruang: 'gua' }]], dunia: { oborLorong: [1.6, 'mati'] }, aksi: [[0, 'lari', { siapa: 'theseus', dari: -3.2, sampai: 1.2 }]], reaksi: [2.6, 'theseus', 'melirik benang merah di belakangnya'] },
  { lama: 3.2, tempat: 'lorong', gambar: 'Minotaur menerjang dari tikungan, mengejar Theseus lalu melemparnya ke lubang', sebab: ['tapi', 7, 'Minotaur menemukan jejak benang dan bau manusia'], potong: 'Minotaur menerjang dari tikungan gelap',
    kata: [[0.3, 'narator', 'Then the walls start to shake.']], lawan: true,
    kenapa: 'tekan', berubah: 'yang memburu monster sekarang diburu dan kehilangan pijakan', lihat: ['theseus', 'minotaur'], ukuran: 'lebar', serong: -11,
    emosi: { theseus: 'takut', minotaur: 'marah' }, letak: { ariadne: null, anak: null, minotaur: [0.1, 0, -0.5], theseus: [1.3, 0, 0.15] },
    dunia: { lantaiLorong: [2.0, 'hancur'] }, aksi: [[0, 'kejar', { siapa: 'minotaur', ke: 'theseus' }], [2.2, 'hantam', { siapa: 'minotaur', ke: 'theseus', hasil: 'terlempar' }]], reaksi: [1.7, 'theseus', 'sadar lorong berakhir di lubang'] },
  { lama: 3.6, tempat: 'pit', gambar: 'Theseus bangkit di arena tulang, Minotaur muncul di balik lengkung rusuk raksasa', sebab: ['makanya', 8, 'terlemparnya membawa Theseus ke pusat Labirin'],
    potong: 'dari terlempar langsung mendarat di arena tulang', kata: [[0.3, 'narator', 'At the center, the Minotaur is waiting.']], lawan: true,
    kenapa: 'ungkap', berubah: 'Theseus dan Minotaur akhirnya berhadapan tanpa penghalang', lihat: ['minotaur', 'theseus'], ukuran: 'sedang', suasana: 'sarang',
    emosi: { minotaur: 'lapar', theseus: 'kaget' }, pegang: { pedang: 'theseus.A', benangMerah: null },
    bunyi: [[0, 'nyala', 0.5, { lama: 14, ekor: 1 }]], dunia: { perapian: [1.2, 'goyang'] }, aksi: [[0.6, 'bangkit', { siapa: 'theseus' }], [1.2, 'muncul', { siapa: 'minotaur', dari: 'belakang', besar: 1.3 }]], reaksi: [1.8, 'theseus', 'mengangkat pedang dengan dua tangan'] },
  { lama: 3.4, tempat: 'pit', gambar: 'Theseus menebas bahu Minotaur, monster mundur menabrak tiang tulang', sebab: ['makanya', 9, 'Theseus menyerang sebelum Minotaur menerjang'],
    kata: [[0.3, 'narator', 'His sword makes the monster bleed.']], lawan: true,
    kenapa: 'tekan', berubah: 'Minotaur yang tak terkalahkan ternyata bisa dilukai', lihat: ['theseus', 'minotaur'], ukuran: 'lebar',
    emosi: { theseus: 'tekad', minotaur: 'kaget' }, benda: { pedang: 'pelaku' },
    dunia: { tiangTulang: [1.3, 'goyang'] }, aksi: [[0.8, 'ayun', { siapa: 'theseus', ke: 'minotaur', hasil: 'luka' }], [1.0, 'sembur', { jenis: 'bulu', di: 'minotaur', n: 18 }]], reaksi: [1.7, 'minotaur', 'matanya melebar karena pertama kali terluka'] },
  { lama: 3.6, tempat: 'pit', gambar: 'tanduk Minotaur menghantam Theseus terlempar, pedangnya patah ke perapian', sebab: ['tapi', 10, 'luka itu membuat Minotaur mengamuk'],
    kata: [[0.3, 'narator', 'Then one horn breaks the sword.']], lawan: true, balikan: [1.1, 'senjata rahasia Theseus hancur'],
    kenapa: 'ungkap', berubah: 'Theseus kehilangan senjata dan keunggulan pertamanya', lihat: ['theseus', 'minotaur'], ukuran: 'sedang', kuasa: 'minotaur',
    emosi: { theseus: 'kaget', minotaur: 'marah' }, pegang: { pedang: null },
    dunia: { perapian: [1.2, 'terlempar'] }, aksi: [[1.0, 'hantam', { siapa: 'minotaur', ke: 'theseus', hasil: 'terlempar' }]], reaksi: [2.0, 'theseus', 'melihat tangannya kosong'] },
  { lama: 3.4, tempat: 'pit', gambar: 'Minotaur menyeret kaki Theseus melewati tulang, Theseus mencakar lantai', sebab: ['makanya', 11, 'tanpa pedang Theseus tidak bisa menjaga jarak'],
    kata: [[0.3, 'narator', 'It drags him toward the bones.']], lawan: true,
    kenapa: 'kecilkan', berubah: 'Theseus tidak lagi menentukan arah tubuhnya', lihat: ['minotaur', 'theseus'], ukuran: 'sedang',
    emosi: { theseus: 'takut', minotaur: 'lapar' },
    dunia: { lantaiPit: [1.0, 'hancur'] }, aksi: [[0.7, 'seret', { siapa: 'minotaur', ke: 'theseus', arah: 'kanan' }]], reaksi: [2.1, 'theseus', 'menggapai benang merah yang tergeletak'] },
  { lama: 3.6, tempat: 'lorong', gambar: 'di ambang lorong Minotaur menindih Theseus, benang merah di samping wajahnya', sebab: ['makanya', 12, 'seretan itu berakhir di lorong tempat benang masih terlihat'],
    lebur: 'posisi Theseus yang ditindih sama, latar pit berganti ambang lorong', kata: [[0.3, 'narator', 'No sword. No way past him.']], lawan: true,
    balikan: [2.2, 'Theseus memilih bertarung dengan tangan kosong'],
    kenapa: 'tekan', berubah: 'Theseus berhenti mencari senjata dan memakai tubuhnya sendiri', lihat: ['theseus', 'minotaur'], ukuran: 'dekat', kuasa: 'minotaur',
    emosi: { theseus: 'tekad', minotaur: 'marah' }, letak: { ariadne: null, anak: null },
    bunyi: [[0, 'angin', 0.3, { lama: 3.6, ekor: 0.8, ruang: 'gua' }]], dunia: { oborLorong: [0.5, 'redup'] }, aksi: [[0.6, 'tindih', { siapa: 'minotaur', ke: 'theseus' }]], reaksi: [2.2, 'theseus', 'mengepalkan tangan dan menatap tanduk Minotaur'] },
  { lama: 4.8, tempat: 'pit', gambar: 'Theseus bergulat mencengkeram tanduk, menghantam Minotaur roboh menembus tiang tulang', sebab: ['tapi', 13, 'dari bawah Theseus bisa mencengkeram tanduknya'],
    lebur: 'cengkeraman tanduk Theseus sama, lorong berganti arena pit',
    kata: [[0.3, 'narator', 'So Theseus fights him bare-handed.'], [3.4, 'narator', 'The Minotaur falls.']], lawan: true,
    puncak: [2.6, 'Minotaur roboh dan tiang tulang arena runtuh'],
    kenapa: 'ungkap', berubah: 'monster terakhir tumbang dan Labirin kehilangan penjaganya', lihat: ['theseus', 'minotaur'], ukuran: 'sedang', kuasa: 'theseus', rasa: 'kagum',
    emosi: { theseus: 'tekad', minotaur: 'takut' },
    bunyi: [[0, 'nyala', 0.5, { lama: 4.8, ekor: 1 }]], dunia: { tiangTulang: [2.6, 'hancur'], perapian: [2.7, 'membara'] },
    aksi: [[0.7, 'tarung', { siapa: 'minotaur', ke: 'theseus', balas: 1.4 }], [2.6, 'hantam', { siapa: 'theseus', ke: 'minotaur', hasil: 'tumbang' }]], reaksi: [3.7, 'theseus', 'napasnya kembali sambil menatap monster yang diam'] },
  { lama: 3.8, tempat: 'lorong', gambar: 'Theseus memimpin anak mengikuti benang merah menuju cahaya gerbang', sebab: ['makanya', 14, 'tanpa Minotaur benang bisa membawa semua orang keluar'],
    lebur: 'Theseus di tengah dengan ukuran yang sama, benang tetap di tangannya', kata: [[0.3, 'narator', 'He follows the thread back to daylight.']],
    kenapa: 'lega', berubah: 'jalan masuk yang mematikan menjadi jalan pulang', lihat: ['theseus', 'anak'], ukuran: 'sedang', serong: 9, suasana: 'fajar', rasa: 'lega',
    emosi: { theseus: 'lega', anak: 'gembira' }, letak: { minotaur: null, ariadne: null, anak: [1.55, 0, -1.0] }, pegang: { benangMerah: 'theseus.A' }, benda: { benangMerah: 'bayar' },
    bunyi: [[0, 'angin', 0.35, { lama: 3.8, ekor: 1, ruang: 'gua' }]], dunia: { cahayaGerbang: [1.8, 'nyala'], pintuPerunggu: [1.6, 'goyang'] },
    aksi: [[0, 'lari', { siapa: 'theseus', dari: -2.6, sampai: 0.5 }], [2.2, 'lompat', { siapa: 'anak', ke: [1.45, 0, -0.7], tinggi: 0.5 }]], reaksi: [2.5, 'anak', 'tertawa sambil berlari ke cahaya'] },
  { lama: 5.2, tempat: 'tebing', gambar: 'kapal mendekat berlayar hitam, Theseus terlambat mengangkat kain putih, Aegeus jatuh', sebab: ['tapi', 15, 'kegembiraan menyelamatkan anak membuat Theseus lupa tanda pulang'],
    lebur: 'garis benang merah berganti tepi layar hitam dengan arah yang sama',
    kata: [[0.3, 'narator', 'But Theseus forgot the white sail.'], [2.9, 'theseus', 'Father! Wait!']],
    balikan: [1.2, 'layar hitam memberi kabar kematian yang salah'],
    kenapa: 'ungkap', berubah: 'Theseus pulang hidup, tetapi ayahnya sudah hilang ke laut', lihat: ['aegeus', 'theseus'], ukuran: 'lebar', serong: -9, suasana: 'fajar', rasa: 'sedih', kuasa: 'aegeus',
    emosi: { aegeus: 'sedih', theseus: 'kaget' }, letak: { ariadne: null }, pegang: { benangMerah: null, kainPutih: 'theseus.A' }, benda: { kainPutih: 'bayar' },
    bunyi: [[0, 'angin', 0.45, { lama: 5.2 }], [3.7, 'mendarat-air', 0.9]], dunia: { langit: '#f0c8a0', layarHitam: [1.0, 'goyang'], lampuAthena: [0.8, 'nyala'] },
    aksi: [[1.8, 'lari', { siapa: 'theseus', dari: -1.6, sampai: -0.4 }], [3.4, 'jatuh', { siapa: 'aegeus', ke: 'bawah' }], [4.1, 'sembur', { jenis: 'buih', di: [1.15, 0.2, -1.2], n: 24 }]],
    reaksi: [4.2, 'theseus', 'berhenti dengan kain putih masih terangkat'] }];
export const RIWAYAT = {
  kainPutih: [[2, 'di tangan Aegeus', 'tanda pulang hidup'], [3, 'ditinggal di kapal', 'Theseus masuk tanpa tanda'], [16, 'diangkat terlambat', 'layar hitam sudah terbaca'] ],
  benangMerah: [[4, 'di tangan Theseus', 'Ariadne memberikannya'], [6, 'terikat di gerbang', 'jalan pulang ditandai'], [9, 'dilepas di arena', 'kedua tangan untuk pedang'], [15, 'diikuti keluar', 'semua orang selamat'], [16, 'ditinggal di kapal', 'kain putih yang diangkat']],
  pedang: [[4, 'tersembunyi di tangan Theseus', 'Ariadne menyelundupkannya'], [11, 'patah', 'tanduk Minotaur menghantamnya']] };
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: 'black-sail', fps: 30, bahasa: 'en', format: 'portrait', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./black-sail.suara.json', import.meta.url));

export const TOKOH = {
  theseus: { umur: 'dewasa', sosok: 'maskulin', kulit: '#e8b487', baju: '#2f7d7a', aksen: '#e8b23c', motif: 'zig', rambut: 'cepak', warnaRambut: '#3a2418' },
  minotaur: monster({ warna: '#c98a5a', perut: '#eccfa2', mata: '#ffd84a', tepi: 'bulu', moncong: true, tanduk: true, besar: 1.18, seed: 7 }),
  ariadne: { umur: 'dewasa', sosok: 'feminin', kulit: '#f0c8a0', baju: '#8a2f3f', aksen: '#e8b23c', motif: 'bunga', rambut: 'sanggul', warnaRambut: '#2a1a12' },
  minos: { umur: 'lansia', sosok: 'maskulin', kulit: '#d9a06a', baju: '#4a2f5e', aksen: '#c98a3a', motif: 'garis', rambut: 'bob', warnaRambut: '#cfc7ba', jenggot: '#cfc7ba', jubah: '#5e2f4a', mahkota: '#c98a3a' },
  aegeus: { umur: 'lansia', sosok: 'maskulin', kulit: '#efc096', baju: '#3a5a7d', aksen: '#f3dfb4', motif: 'garis', rambut: 'bob', warnaRambut: '#e8e2d4', jenggot: '#e8e2d4', jubah: '#2f4a66' },
  anak: { umur: 'remaja', sosok: 'feminin', kulit: '#f3cfa8', baju: '#e8dcc0', aksen: '#b85a3a', motif: 'garis', rambut: 'bob', warnaRambut: '#5a3a22' } };
export const LETAK = {
  pelabuhan: { anak: [-1.15, 0, 0.2], aegeus: [1.15, 0, -0.2], theseus: [-0.45, 0, 0.55] },
  istana: { minos: [1.25, 0, -0.6], theseus: [-0.55, 0, 0.45], anak: [-1.55, 0, -0.2], ariadne: [1.6, 0, -1.5] },
  gerbang: { theseus: [-0.85, 0, 0.45], minotaur: [0.8, 0, -0.5], anak: [-1.65, 0, -1.4] },
  lorong: { theseus: [-0.7, 0, 0.35], minotaur: [0.85, 0, -0.45], ariadne: [1.45, 0, -0.9], anak: [-1.55, 0, -1.2] },
  pit: { theseus: [-0.95, 0, 0.45], minotaur: [0.95, 0, -0.45] },
  tebing: { aegeus: [1.05, 0, 0.1], theseus: [-0.85, 0, 0.45], ariadne: [-1.5, 0, -0.6] } };

const dua = (x, z, s = 1, o = {}) => [[-x, z, s, o], [x, z, s, { ...o, balik: true }]];
const oborLapis = (c = '#8a5a38') => [{ p: S.rrect(-0.05, -0.7, 0.1, 0.75, 0.03), c, h: 0.9, r: 0.04 }];
export const TEMPAT = {
  pelabuhan: (kit) => rancang(kit, { kunci: 'pelabuhan', lipat: true, langit: '#f0d9b0', suasana: 'senja', lantai: { bahan: 'kayu', c: '#8a5f3c' }, kabut: ['#e8cfa8', 9], bagian: {
    laut: { lapis: bahan(S.rrect(-8, 0, 16, 2.6, 0.02), 'air', { c: '#2f7d8a', c2: '#1d5566' }), di: [[0, -8.5]], jauh: true },
    kapal: { lapis: [...bahan(SILUET.lambung(5.2, 1.5), 'kayu', { c: '#6a4632', bingkai: '#c79a3c' }), { p: S.rrect(-0.07, 1.2, 0.14, 4.6, 0.03), c: '#4f3122', h: 0.9 }], di: [[-0.4, -6.2, 1]] },
    layarHitam: { lapis: bahan(S.curve([[0, 0], [2.3, 0.5], [1.9, 3.2], [0.2, 4.3]], true, 5), 'kain', { c: '#26222e', c2: '#17141f', bingkai: '#e8b23c' }), di: [[-0.35, -6.0, 1, { y: 1.5 }]], ayun: 2 },
    bendera: { lapis: bahan(S.curve([[0, 0], [0.85, 0.16], [0, 0.42]], true, 4), 'kain', { c: '#26222e', bingkai: '#e8b23c' }), di: [[-0.35, -5.9, 1, { y: 5.9 }]], ayun: 4 },
    tiangDermaga: { lapis: bahan(SILUET.tiang(0.4, 2.6), 'kayu', { c: '#7a4e30' }), di: [...dua(2.2, -2.4), ...dua(2.7, -4.2, 1.1)] },
    lampuDermaga: { lapis: oborLapis(), api: [0, 0.1, 1], di: [[-1.9, -1.6, 1, { y: 2.2 }], [1.9, -1.6, 1, { y: 2.2 }]], nyala: { kuat: 1.4, jari: 5, y: 0.2 }, bertahap: 0.3 },
    peti: { bentuk: 'peti', di: [[-2.3, -0.8, 0.9], [2.4, -1.1, 1.05]] },
    rantai: { lapis: Array.from({ length: 7 }, (_, i) => ({ p: S.ellipse((i - 3) * 0.22, Math.sin(i * 1.2) * 0.08, 0.11, 0.07, 14), c: '#5c6874', h: 0.7, r: 0.03 })), di: [[-0.85, 0.9, 1, { y: 0.55 }]], ayun: 1.5 },
    gelagah: { lapis: Array.from({ length: 7 }, (_, i) => ({ p: S.leaf((i - 3) * 0.13, 0, (i - 3) * 0.22, 1.0 + (i % 3) * 0.25, 0.05, 0.05), c: '#5f7f62', h: 0.8 })), di: [[-2.1, 1.5, 0.9], [2.2, 1.6, 0.85]], ayun: 3 } } }),
  istana: (kit) => rancang(kit, { kunci: 'istana', langit: '#3a2a3e', suasana: 'aula', lantai: { bahan: 'ubin', c: '#a85a4a' }, bagian: {
    dinding: { lapis: bahan(S.rrect(-6, 0, 12, 7.6, 0.02), 'bata', { c: '#8a4a3a', bingkai: '#e8d9b0' }), di: [[0, -6.4]] },
    kolom: { lapis: bahan(SILUET.tiang(0.62, 7.0), 'bata', { c: '#c96a4a', bingkai: '#e8d9b0', tambah: [1.2, 5.8].map((y) => ({ p: S.rrect(-0.4, y, 0.8, 0.2, 0.04), c: '#e8b23c', h: 1, r: 0.05 })) }), di: [...dua(2.4, -4.0), ...dua(2.7, -1.5)] },
    altarTanduk: { lapis: [...bahan(S.rrect(-1.1, 0, 2.2, 0.9, 0.05), 'batu', { c: '#e8dcc0' }), ...dua(0.75, 0).map(([x]) => ({ p: S.curve([[x - 0.12, 0.85], [x - 0.3, 1.7], [x, 2.2], [x + 0.18, 1.55], [x + 0.12, 0.85]], true, 5), c: '#c98a3a', c2: '#8a5a22', h: 1, r: 0.08 }))], di: [[0, -5.2, 1.15]] },
    tirai: { lapis: bahan(S.curve([[0, 0], [1.7, 0.4], [1.5, 3.6], [0.1, 4.4]], true, 5), 'kain', { c: '#8a2f3f', c2: '#5e1f2c', bingkai: '#e8b23c' }), di: [[-2.5, -5.6, 1, { y: 1.2 }], [1.6, -5.6, 1, { y: 1.2, balik: true }]], ayun: 2 },
    tangga: { lapis: [0, 1, 2].map((i) => ({ p: S.rrect(-2.2 + i * 0.3, i * 0.24, 4.4 - i * 0.6, 0.24, 0.03), c: ['#b87a52', '#a86a46', '#985a3a'][i], h: 0.9, r: 0.04 })), di: [[0, -3.2, 1]] },
    oborIstana: { lapis: oborLapis('#5c3a22'), api: [0, 0.1, 1.1], di: [[-1.6, -3.4, 1, { y: 3.4 }], [1.6, -3.4, 1, { y: 3.4 }], [-2.0, -1.0, 1, { y: 3.6 }], [2.0, -1.0, 1, { y: 3.6 }]], nyala: { kuat: 1.8, jari: 6.5, y: 0.3 }, bertahap: 0.25 },
    guci: { lapis: [{ p: S.curve([[-0.3, 0], [-0.42, 0.5], [-0.2, 0.95], [0.2, 0.95], [0.42, 0.5], [0.3, 0]], true, 5), c: '#c96a3a', c2: '#8a4426', h: 1, r: 0.1 }], di: [[-2.2, -2.2, 1], [2.3, -2.5, 1.15]] },
    karpet: { lapis: bahan(S.rrect(-1.6, 0, 3.2, 0.16, 0.03), 'kain', { c: '#8a2f3f', aksen: '#e8b23c' }), di: [[0, -1.4, 1, { y: 0.06 }]] } } }),
  gerbang: (kit) => rancang(kit, { kunci: 'gerbang', langit: '#241f2e', suasana: 'sarang', lantai: { bahan: 'batu', c: '#4a4250' }, kabut: ['#5a5266', 7], bagian: {
    mulutBanteng: { lapis: bahan(S.curve([[-3.4, -0.5], [-3.6, 2.6], [-2.4, 5.4], [0, 6.4], [2.4, 5.4], [3.6, 2.6], [3.4, -0.5]], true, 6), 'batu', { c: '#3a3442', lubang: [S.curve([[-1.5, -0.4], [-1.6, 2.2], [-0.8, 3.8], [0.8, 3.8], [1.6, 2.2], [1.5, -0.4]], true, 5)], bingkai: '#c98a3a' }), di: [[0, -4.6, 1.1]] },
    tandukGerbang: { lapis: [{ p: S.curve([[-0.15, 0], [-1.0, 0.7], [-1.5, 1.8], [-0.9, 1.1], [-0.1, 0.5]], true, 5), c: '#e8dcc0', c2: '#b8a888', h: 1, r: 0.09 }], di: [[-1.7, -4.3, 1.2, { y: 4.6 }], [1.7, -4.3, 1.2, { y: 4.6, balik: true }]] },
    pintuPerunggu: { lapis: bahan(S.rrect(-1.35, 0, 1.3, 3.6, 0.05), 'logam', { c: '#a8763a', bingkai: '#e8b23c', jarak: 0.3 }), di: dua(0.05, -4.2), serpih: '#a8763a' },
    mataApi: { lapis: [{ p: S.ellipse(0, 0, 0.34, 0.2, 20), c: '#ffb84a', h: 0.4, glow: 1, line: false, lip: false }], di: [[-1.05, -4.25, 1, { y: 4.9 }], [1.05, -4.25, 1, { y: 4.9 }]], nyala: { warna: '#ff9a3a', kuat: 1.3, jari: 5, y: 0.4 } },
    rantai: { lapis: Array.from({ length: 9 }, (_, i) => ({ p: S.ellipse((i - 4) * 0.24, -Math.abs(i - 4) * 0.09, 0.12, 0.08, 14), c: '#7a8694', h: 0.7, r: 0.03 })), di: [[0, -3.9, 1, { y: 3.3 }]], ayun: 2.5 },
    oborGerbang: { lapis: oborLapis(), api: [0, 0.1, 1.1], di: [[-2.1, -2.2, 1, { y: 2.6 }], [2.1, -2.2, 1, { y: 2.6 }]], nyala: { kuat: 2.3, jari: 7, y: 0.3 }, bertahap: 0.3 },
    tengkorak: { lapis: bahan(S.curve([[-0.5, 0], [-0.55, 0.6], [-0.25, 1.05], [0.25, 1.05], [0.55, 0.6], [0.5, 0], [0.22, 0.3], [-0.22, 0.3]], true, 5), 'tulang'), di: [[-2.3, -1.4, 0.9], [2.35, -1.7, 1.05]] },
    tiangBatu: { lapis: bahan(SILUET.tiang(0.5, 3.4), 'batu', { c: '#5a5266' }), di: [...dua(2.6, -2.8)] } } }),
  lorong: (kit) => rancang(kit, { kunci: 'lorong', langit: '#17303a', suasana: 'gua', lantai: { bahan: 'batu', c: '#33505a' }, kabut: ['#4a6a72', 6], bagian: {
    dindingZigzag: { lapis: bahan(S.curve([[-6, -0.5], [-6, 7.6], [6, 7.6], [6, -0.5], [3.6, -0.5], [3.6, 3.2], [1.4, 3.2], [1.4, 5.2], [-1.2, 5.2], [-1.2, 3.0], [-3.6, 3.0], [-3.6, -0.5]], true, 4), 'batu', { c: '#26505c', bingkai: '#7fb0ae' }), di: [[0, -5.8]] },
    dindingSamping: { lapis: bahan(S.rrect(-0.9, 0, 1.8, 6.4, 0.03), 'batu', { c: '#1d4250', bingkai: '#5f8f8c' }), di: [...dua(3.1, -3.2), ...dua(3.4, -0.8, 1.1)] },
    benangJalur: { lapis: [{ p: S.curve([[-3.2, 0.16], [-1.6, 0.3], [0, 0.14], [1.6, 0.32], [3.2, 0.18]], false, 5), c: '#c92f3f', h: 0.5, r: 0.05, glow: 0.35 }], di: [[0, 0.9, 1]], ayun: 1 },
    oborLorong: { lapis: oborLapis(), api: [0, 0.1, 1], di: [[-2.2, -3.6, 1, { y: 3.2 }], [0.2, -4.4, 1, { y: 3.8 }], [2.2, -3.6, 1, { y: 3.2 }], [-2.6, -1.2, 1, { y: 3.4 }], [2.6, -1.2, 1, { y: 3.4 }]], nyala: { kuat: 2.9, jari: 8, y: 0.3 }, bertahap: 0.28 },
    tulang: { lapis: bahan(S.curve([[-1.0, 0], [-0.85, 0.75], [0, 1.1], [0.85, 0.75], [1.0, 0], [0.65, 0.5], [0, 0.82], [-0.65, 0.5]], true, 5), 'tulang'), di: [[-2.2, -2.4, 0.9], [2.3, -2.8, 1.05], [-1.8, -4.6, 1.2]] },
    akarBatu: { lapis: bahan(S.curve([[-1.3, 0], [-0.9, 1.0], [0, 1.45], [0.9, 1.0], [1.3, 0], [0.85, 0.6], [0, 1.0], [-0.85, 0.6]], true, 5), 'batu', { c: '#2c4a4a' }), di: [[-2.5, -1.6, 1], [2.5, -1.9, 1.1]] },
    lantaiLorong: { lapis: bahan(S.rrect(-1.5, 0, 3.0, 0.3, 0.04), 'batu', { c: '#3f6266', bingkai: '#7fb0ae' }), di: [[0.4, -1.8, 1, { y: 0.04 }]], serpih: '#3f6266' },
    pintuPerunggu: { lapis: bahan(S.rrect(-1.1, 0, 1.05, 3.2, 0.05), 'logam', { c: '#a8763a', bingkai: '#e8b23c' }), di: [[2.9, -5.0, 1], [4.0, -5.0, 1, { balik: true }]] },
    cahayaGerbang: { lapis: [{ p: S.rrect(-1.0, 0, 2.0, 3.4, 0.05), c: '#ffe9b8', h: 0.2, glow: 0.9, line: false, lip: false }], di: [[3.45, -5.3, 1]], awal: 'mati', nyala: { warna: '#ffd98a', kuat: 1.8, jari: 7, y: 1.6 } },
    genangan: { lapis: bahan(S.ellipse(0, 0, 0.85, 0.2, 24), 'air', { c: '#2f7d8a' }), di: [[-1.7, 0.6, 1, { y: 0.05 }], [1.9, 0.8, 0.8, { y: 0.05 }]] } } }),
  pit: (kit) => rancang(kit, { kunci: 'pit', langit: '#1c1410', suasana: 'sarang', lantai: { bahan: 'tanah', c: '#4a3426' }, kabut: ['#6a4a34', 6], bagian: {
    dindingPit: { lapis: bahan(S.rrect(-6.5, -0.5, 13, 9, 0.02), 'batu', { c: '#4a382c' }), di: [[0, -5.8]] },
    rusukRaksasa: { lapis: bahan(S.curve([[-2.6, 0], [-2.3, 2.6], [-0.8, 4.6], [0.8, 4.6], [2.3, 2.6], [2.6, 0], [1.9, 2.2], [0.6, 3.8], [-0.6, 3.8], [-1.9, 2.2]], true, 6), 'tulang'), di: [[0, -4.8, 1.15], [-3.4, -3.6, 0.9], [3.4, -3.6, 0.9, { balik: true }]] },
    tiangTulang: { lapis: [...bahan(SILUET.tiang(0.42, 3.8), 'tulang'), { p: S.ellipse(0, 3.95, 0.34, 0.4, 18), c: '#e8dcc0', h: 0.9, r: 0.1 }], di: [...dua(2.0, -2.6), ...dua(2.6, -4.4, 1.15)], serpih: '#e8dcc0', bertahap: 0.15 },
    perapian: { lapis: [...bahan(S.curve([[-0.9, 0], [-0.5, 0.42], [0, 0.55], [0.5, 0.42], [0.9, 0]], true, 5), 'batu', { c: '#5a4636' }), { p: S.rrect(-0.55, 0.3, 1.1, 0.16, 0.04), c: '#4f3122', h: 0.9 }], api: [0, 0.55, 1.5], di: [[0, -3.4, 1.25]], nyala: { warna: '#ff9a3a', kuat: 2.7, jari: 8.5, y: 0.9 } },
    tengkorakPit: { lapis: bahan(S.curve([[-0.5, 0], [-0.55, 0.6], [-0.25, 1.05], [0.25, 1.05], [0.55, 0.6], [0.5, 0], [0.22, 0.3], [-0.22, 0.3]], true, 5), 'tulang'), di: [[-2.4, -1.5, 1], [2.45, -1.8, 1.1], [-1.9, -4.2, 1.25]] },
    rantaiPit: { lapis: Array.from({ length: 8 }, (_, i) => ({ p: S.ellipse((i - 3.5) * 0.22, Math.sin(i) * 0.07, 0.11, 0.07, 14), c: '#7a8694', h: 0.7 })), di: [[-1.6, 0.7, 1, { y: 0.4 }], [1.7, 0.8, 1, { y: 0.4 }]], ayun: 1.5 },
    lantaiPit: { lapis: bahan(S.rrect(-1.7, 0, 3.4, 0.32, 0.04), 'batu', { c: '#5e4632', bingkai: '#a8763a' }), di: [[0, -1.6, 1, { y: 0.04 }]], serpih: '#5e4632' },
    batuPecah: { lapis: bahan(SILUET.batu(1.1, 0.8), 'batu', { c: '#5a4636' }), di: [[-2.7, -0.7, 1], [2.8, -0.9, 1.15]] } } }),
  tebing: (kit) => rancang(kit, { kunci: 'tebing', langit: '#f2cf9e', suasana: 'senja', lantai: { bahan: 'batu', c: '#8a7a66' }, kabut: ['#e8cfa8', 10], bagian: {
    lautTebing: { lapis: bahan(S.rrect(-9, 0, 18, 3.0, 0.02), 'air', { c: '#2f7d8a', c2: '#1d5566' }), di: [[0, -9]], jauh: true },
    kapalPulang: { lapis: [...bahan(SILUET.lambung(4.6, 1.3), 'kayu', { c: '#6a4632', bingkai: '#c79a3c' }), { p: S.rrect(-0.06, 1.0, 0.12, 4.0, 0.03), c: '#4f3122', h: 0.9 }], di: [[-2.2, -6.8, 0.95]] },
    layarHitam: { lapis: bahan(S.curve([[0, 0], [2.0, 0.45], [1.65, 2.8], [0.15, 3.8]], true, 5), 'kain', { c: '#26222e', c2: '#17141f', bingkai: '#e8b23c' }), di: [[-2.15, -6.6, 0.95, { y: 1.3 }]], ayun: 2.5 },
    tebingBatu: { lapis: bahan(SILUET.gunung(4.6, 5.2, 4), 'batu', { c: '#9a8468', tepi: 'gerigi' }), di: [[3.1, -4.6, 1.1]] },
    kuilAthena: { lapis: [...bahan(S.rrect(-1.5, 0, 3.0, 1.9, 0.04), 'bata', { c: '#e8dcc0', bingkai: '#c98a3a' }), ...bahan(SILUET.atap(3.6, 1.1), 'bata', { c: '#b85a3a' }).map((l) => ({ ...l, p: S.move(l.p, 0, 1.9, 1) }))], di: [[2.9, -6.4, 0.95, { y: 2.6 }]] },
    lampuAthena: { lapis: oborLapis(), api: [0, 0.1, 1], di: [[1.9, -3.2, 1, { y: 2.4 }], [2.9, -3.4, 1, { y: 2.7 }]], awal: 'mati', nyala: { kuat: 1.5, jari: 6, y: 0.3 }, bertahap: 0.3 },
    ombak: { lapis: Array.from({ length: 6 }, (_, i) => ({ p: S.scallop((i - 2.5) * 0.75, 0, 0.42, 0.16), c: '#bfe4e2', h: 0.5, r: 0.05 })), di: [[-1.8, -3.4, 1, { y: 0.25 }], [0.6, -4.4, 1.2, { y: 0.2 }]], ayun: 2 },
    pohonZaitun: { lapis: [...bahan(SILUET.pohonMati(2.2, 3.4), 'polos', { c: '#6a5a44' }), { p: S.ellipse(0, 3.5, 1.05, 0.75, 22), c: '#6f8f5a', c2: '#4a6a3e', h: 0.9, r: 0.14 }], di: [[-2.6, -2.2, 1]], ayun: 1.5 },
    batuTebing: { lapis: bahan(SILUET.batu(1.3, 0.9), 'batu', { c: '#8a7a66' }), di: [[-2.2, 0.9, 0.9], [2.5, 1.1, 1.05]] } } }) };
export const BENDA = {
  pedang: benda('pedang'),
  benangMerah: (kit) => kit.piece('benangMerah', [
    { p: S.ellipse(0, 0, 0.2, 0.24, 24), c: '#c92f3f', c2: '#8a1f2c', h: 1, r: 0.08 },
    { p: S.curve([[0.12, 0.18], [0.42, 0.05], [0.55, -0.3]], false, 4), c: '#e83f52', h: 0.6, r: 0.04 }], { craft: { ppu: 200 } }),
  kainPutih: (kit) => kit.piece('kainPutih', [
    { p: S.curve([[-0.26, -0.3], [0.24, -0.34], [0.3, 0.28], [-0.2, 0.34]], true, 5), c: '#f6efdc', c2: '#d9cbaa', h: 0.9, r: 0.08 }], { craft: { ppu: 200 } }) };
export const POSE = {};
export const MAIN = {};
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, TOKOH, LETAK, POSE, KAM });
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, tema: 'theseus', bagian: [
  { a: 0, b: 9, suasana: 'cemas', energi: [0.3, 0.5], tema: 'buka', kenapa: 'anak dirantai di bawah layar hitam' },
  { a: 9, b: 17.8, suasana: 'mencekam', energi: [0.4, 0.6], kenapa: 'Minos mengunci mereka dan gerbang terbuka' },
  { a: 17.8, b: 29.6, suasana: 'kejar', energi: [0.55, 0.8], kenapa: 'benang merah dan kejaran di lorong' },
  { a: 29.6, b: 41.2, suasana: 'tegang', energi: [0.6, 0.85], kenapa: 'pedang patah, diseret, ditindih' },
  { a: 41.2, b: 49.8, suasana: 'megah', energi: [0.85, 0.6], tema: 'jawab', kenapa: 'Minotaur roboh tangan kosong' },
  { a: 49.8, b: 58.4, suasana: 'lega', energi: [0.5, 0.35], kenapa: 'mengikuti benang ke cahaya' },
  { a: 58.4, b: 63.6, suasana: 'duka', energi: [0.35, 0.2], tema: 'tidak', kenapa: 'layar hitam membunuh Aegeus' }],
  aksen: [[52.4, 'hentak', 'Minotaur roboh']], hening: [[51.5, 52.3]] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
