// uji-kosong: diisi dari atas ke bawah. Panduan satu halaman: references/cepat.md. Cek: node tools/cek.mjs --scene uji-kosong
import * as S from '../engine/shapes.js';
import { Puppet } from '../engine/stage.js';
import { dariShot, jadwal, kameraKartu, buatFilm } from '../engine/film.js';
import { latar } from '../engine/latar.js';

// TAHAP 1: CERITA. Isi ini dan SHOT saja, lalu cek. Jangan menggambar dulu.
const CERITA0 = {
  masalah: 'Naga tua menelan api tiap tungku di pasar', taruhan: 'malam ini semua orang makan dingin', andai: 'bagaimana kalau Mira malah memberinya makan', tanya: 'kenapa Mira tidak lari', harga: 'roti terakhir miliknya', balasan: 'tungku yang mati jadi menyala semua',
  tokoh: 'Mira', lawan: 'naga' };
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: 'tungku pasar padam satu per satu' };
export const SHOT = [
  { lama: 4, tempat: 'pasar', gambar: 'tungku padam, Mira memeluk roti', suasana: 'senja', pegang: { roti: 'gadis.A' }, kata: [[0.3, 'narator', 'The dragon ate every fire in Mira\'s market.']],
    kenapa: 'kenalkan', berubah: 'semua tungku padam kecuali rasa lapar', lihat: 'gadis', ukuran: 'lebar', serong: 0, emosi: 'tenang', jarak: 'jauh', kuasa: 'naga', benda: { roti: 'taruhan' } },
  { lama: 3.6, tempat: 'pasar', gambar: 'Mira menatap jejak kaki ke arah gua', sebab: ['makanya', 1, 'tungkunya padam jadi Mira mencari pencurinya'], tujuan: true, balikan: [1.5, 'Mira memutuskan pergi'], kata: [[0.2, 'narator', 'What if she fed it instead?']],
    kenapa: 'reaksi', berubah: 'Mira tidak takut lagi', lihat: 'gadis', ukuran: 'sedang', serong: 12, emosi: 'tekad' },
  { lama: 5, tempat: 'gua', gambar: 'naga membuka mata di depan Mira', sebab: ['tapi', 2, 'naga sudah menunggu di mulut gua'], lebur: 'Mira di sisi kiri dengan ukuran yang sama', suasana: 'gua', lawan: true, letak: { gadis: [-0.8, 0, 0.4], naga: [1, 0, -0.6] }, kata: [[0.4, 'narator', 'But the dragon was already awake.']],
    kenapa: 'tekan', berubah: 'naga berdiri lebih tinggi dari Mira', lihat: ['gadis', 'naga'], ukuran: 'sedang', serong: 14, emosi: 'takut', reaksi: [1.2, 'gadis', 'mundur setengah langkah'], tatap: { gadis: 'naga' }, jarak: 'dekat', kuasa: 'naga', benda: { roti: 'taruhan' } },
  { lama: 4.4, tempat: 'gua', gambar: 'Mira mengulurkan roti', sebab: ['makanya', 3, 'naga lapar dan Mira melihat tulang rusuknya'], lawan: true, puncak: [2, 'mulut naga menutup pelan di roti'], balikan: [2, 'naga berhenti menggeram'], kata: [[0.3, 'gadis', 'Here. It is my last one.']],
    kenapa: 'ungkap', berubah: 'roti pindah dari Mira ke naga', lihat: 'gadis', ukuran: 'dekat', serong: -8, emosi: 'tekad', reaksi: [1.6, 'naga', 'kepalanya turun'], kuasa: 'gadis', benda: { roti: 'bayar' } },
  { lama: 3, tempat: 'pasar', gambar: 'semua tungku menyala lagi', sebab: ['makanya', 4, 'naga kenyang mengembalikan apinya'], lebur: 'wajah Mira tetap di tengah', suasana: 'emas', kata: [[0.3, 'narator', 'So the fires came home.']],
    kenapa: 'lega', berubah: 'pasar terang oleh tungku', lihat: 'gadis', ukuran: 'lebar', serong: 6, emosi: 'gembira', jarak: 'jauh' }];
export const RIWAYAT = {};

// Turunan. Jangan ditulis tangan.
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE } = dariShot({ meta: { id: 'uji-kosong', fps: 30, bahasa: 'en', format: 'portrait', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit', durasiKhusus: 'uji', tempo: 'pelan' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./uji-kosong.suara.json', import.meta.url));

// TAHAP 2: GAMBAR, setelah naskah disetujui. Satu bagian, satu lembar gambar, lalu bagian berikutnya. Yang kosong tampil sebagai kardus.
export const TOKOH = {
  gadis: { umur: 'anak', sosok: 'feminin', baju: '#4f7d6a', aksen: '#f3dfb4', rambut: 'bob' },
  naga: { umur: 'dewasa', sosok: 'maskulin', baju: '#8a4a3a' } };
/** Letak kaki tiap tokoh per tempat: [x, 0, z]. x ke kanan, z ke kamera. */
export const LETAK = {
  pasar: { gadis: [0, 0, 0.3] },
  gua: { gadis: [0, 0, 0.3], naga: [1.1, 0, -0.6] } };
export const TEMPAT = {};
export const BENDA = {};
export const POSE = {};
export const MAIN = {};

TOKOH.gadis = { umur: 'anak', sosok: 'feminin', baju: '#4f7d6a', aksen: '#f3dfb4', rambut: 'bob' };     // pilihan lengkap: references/anatomi.md
TEMPAT.gua = (kit) => latar(kit, 'gua');
BENDA.roti = (kit) => kit.piece('roti', [{ p: S.ellipse(0, -0.15, 0.24, 0.15, 28), c: '#c98a4a', c2: '#8e5a2a', h: 1, r: 0.1 }], { craft: { ppu: 200 } });
POSE.gadis = { 1: [[0, { lenA: { to: [0.3, 0.36] }, lenB: { to: [0.05, 0.28] } }]],                      // nomor shot: [[detik dari awal shot, pose], ...]
              4: [[0.8, { lenA: { to: [0.95, 0.7] }, lenB: { to: [-0.5, 0.1] } }, { ambil: 0.2, aksi: 0.4 }]] };

TEMPAT.pasar = (kit) => latar(kit, 'desa', { kunci: 'pasar', lipat: true });
POSE.naga = { 3: [[0, { lenA: { to: [0.8, 0.9] }, lenB: { to: [-0.8, 0.9] } }]] };
/** Kosong = kamera dihitung dari kartu. Isi KAM[nomor take] hanya untuk take yang butuh lintasan khusus. */
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, TOKOH, LETAK, POSE, KAM });

// TAHAP 3: MUSIK, setelah gambar disetujui: references/audio.md.
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, bagian: [] };
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
