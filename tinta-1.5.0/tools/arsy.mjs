// Rambut Arsy adalah keputusan seri, sekali untuk semua episode.
// node tools/arsy.mjs                          : lihat keputusan sekarang
// node tools/arsy.mjs kuncir|bondol "alasan"  : kunci pilihan, dengan kutipan katanya
import fs from 'node:fs';
const F = 'styles/style-03/style.json',
  [pilih, kutipan] = process.argv.slice(2),
  D = JSON.parse(fs.readFileSync(F, 'utf8')),
  A = D.tokoh.anak;
if (!pilih) {
  console.log(
    `rambut Arsy: ${A.sosok === 'kacang-bondol' ? 'bondol' : 'kuncir'} (${D.keputusanRambut ? `${D.keputusanRambut.tanggal}: "${D.keputusanRambut.kutipan}"` : 'bawaan, belum diputuskan'})`,
  );
  process.exit(0);
}
if (!['kuncir', 'bondol'].includes(pilih) || String(kutipan ?? '').trim().length < 2) {
  console.error('contoh: node tools/arsy.mjs bondol "alasan"');
  process.exit(1);
}
A.sosok = pilih === 'bondol' ? 'kacang-bondol' : 'kacang';
D.keputusanRambut = { pilih, kutipan, tanggal: new Date().toISOString().slice(0, 10) };
fs.writeFileSync(F, JSON.stringify(D, null, 2) + '\n');
console.log(`Arsy sekarang ${pilih}. Sidik semua shot berubah, jadi episode lama perlu pratinjau ulang bila dirender lagi.`);
