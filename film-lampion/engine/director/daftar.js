// Kosakata mesin: satu daftar untuk pemeriksa, dokumen, dan pesan galat.
import { JENIS_BANGUNAN, JENIS_PERABOT, JENIS_TANAH, JENIS_JAUH } from '../world/tempat.js';
import { JENIS_BARANG, LAMBANG } from '../world/hias.js';
import { JENIS_GAYA } from '../teks/gaya.js';
import { JENIS_BENDA } from '../world/benda.js';
import { NAMA_CAHAYA } from '../world/cahaya.js';
import { SOSOK } from '../characters/lampion.js';
import { EMOSI, GESTUR, KERJA } from '../characters/akting.js';
import BUNYI from '../audio/bunyi.json' with { type: 'json' };
export const DAFTAR = { bangunan: JENIS_BANGUNAN, perabot: JENIS_PERABOT, tanah: JENIS_TANAH, jauh: JENIS_JAUH, benda: JENIS_BENDA, barang: JENIS_BARANG, subtitle: JENIS_GAYA, lambang: Object.keys(LAMBANG), cahaya: NAMA_CAHAYA, sosok: Object.keys(SOSOK), emosi: Object.keys(EMOSI), gestur: GESTUR, kerja: Object.keys(KERJA), bunyi: Object.keys(BUNYI) };
