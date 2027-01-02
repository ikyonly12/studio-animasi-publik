// node tools/angka.mjs [--detik 65] : semua batas yang diperiksa mesin, dibaca langsung dari kodenya. Dokumen yang menyebut angka lain berarti ketinggalan.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { KATA_PENUH } from './naskah.mjs';
import { batas } from './dinamika.mjs';
import { BATAS as DALAM } from './kedalaman.mjs';
import { MIN } from './riset.mjs';
import { MIN_BEDA, MIN_BEDA_FILM } from './tokoh.mjs';
import { ISI_MINIMAL } from './bingkai.mjs';
import { BATAS as ASLI } from './asli.mjs';
const { values: a } = parseArgs({ options: { detik: { type: 'string', default: '65' } } }),
  D = Number(a.detik),
  akar = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  N = readFileSync(join(akar, 'tools/naskah.mjs'), 'utf8');
/** Ambil angka dari kode. Kodenya berubah bentuk = alat ini gagal keras, bukan mencetak angka lama. */
const baca = (pola, apa) => {
  const m = pola.exec(N);
  if (!m) {
    console.error(`angka "${apa}" tidak ketemu di tools/naskah.mjs: betulkan tools/angka.mjs`);
    process.exit(2);
  }
  return m[1];
};
const B = batas(D),
  p = (x) => `${Math.round(x * 100)}%`;
const T = [
  ['DURASI DAN KATA'],
  [
    'durasi film',
    `${baca(/D < (\d+) \|\| D > 70/, 'durasi')} sampai ${baca(/D < 60 \|\| D > (\d+)/, 'durasi')} detik, kecuali meta.durasiKhusus { maks, kata } berisi alasannya`,
  ],
  ['kata seluruh film', `paling banyak ${KATA_PENUH} per detik: ${Math.floor(D * KATA_PENUH)} kata untuk ${D} detik`],
  ['kata satu kalimat', `paling banyak ${baca(/jatah > ([\d.]+)\) gagal/, 'kata per kalimat')} per detik sampai kalimat berikutnya`],
  ['huruf satu subtitle', `paling banyak ${baca(/x\.length > (\d+)/, 'huruf')}`],
  ['SHOT DAN SAMBUNGAN'],
  ['satu shot', `paling lama ${baca(/p\[i\] > (\d+)\)/, 'shot')} detik, rata-rata paling lama ${baca(/rata > (\d+)\)/, 'rata')}`],
  ['satu take', `minimal ${baca(/b - a < (\d+)\) gagal/, 'take')} detik`],
  ['terpanjang dibanding terpendek', `minimal ${baca(/beda < ([\d.]+)\)/, 'beda')} kali`],
  ['potongan keras', `paling banyak ${baca(/keras\.length > (\d+)/, 'potongan')}`],
  ['ganti tempat', `paling banyak ${Math.floor(D / Number(baca(/ganti\.length > D \/ (\d+)/, 'ganti tempat')))} kali`],
  ['sambungan "lalu"', `paling banyak ${baca(/lalu\.length > (\d+)/, 'lalu')}`],
  ['TEMPAT DAN GERAK'],
  ['tempat', `minimal ${B.tempat}, disarankan ${B.usul}`],
  ['satu tempat', `paling banyak ${p(B.porsiTempat)} film, ${baca(/lama > (\d+)\) gagal/, 'lama tempat')} detik berturut-turut`],
  ['tempat yang cuma sekali', `paling banyak ${baca(/sekali\.length > (\d+)/, 'sekali')}`],
  ['badan beraksi', `minimal ${p(B.aksi)} durasi, ${B.jenis} jenis`],
  ['yang menghalangi terlihat', `minimal ${p(B.lawan)} shot`],
  ['dunia berubah di depan mata', `minimal ${B.dunia} kali`],
  ['tanpa kejadian fisik', `paling lama ${B.sepi} detik`],
  ['CERITA'],
  ['kalimat pertama', `mulai paling lambat detik ${baca(/t0 > (\d+)\)/, 'kalimat pertama')}`],
  ['balikan', `minimal ${baca(/D >= 40 \? (\d) : 2/, 'balikan')}`],
  [
    'sesudah puncak',
    `di atas ${p(Number(baca(/D - tp > D \* ([\d.]+)\) \(D >= 40/, 'penutup')))} disarankan dipendekkan, di atas ${p(Number(baca(/D - tp > D \* ([\d.]+) \? gagal/, 'penutup')))} ditolak`,
  ],
  ['kalimat naskah yang tergambar', `minimal ${p(ASLI.cakupan)}`],
  ['riset', `${MIN.sumber} sumber dari ${MIN.situs} situs, ${MIN.temuan} temuan`],
  ['GAMBAR'],
  ['beda dua tokoh', `minimal ${MIN_BEDA} dari 8 segi; dengan film lain ${MIN_BEDA_FILM}`],
  ['benda di layar', `minimal ${ISI_MINIMAL} macam per tempat`],
  ['lapisan kedalaman', `minimal ${DALAM.lapis}, rentang ${DALAM.rentang} satuan`],
];
for (const [x, y] of T) console.log(y ? `  ${x.padEnd(32)}${y}` : `\n${x}`);
