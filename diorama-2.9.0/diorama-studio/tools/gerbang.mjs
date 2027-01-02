// GERBANG: film hanya boleh dirender penuh kalau `cek.mjs --tahap gambar` lolos untuk isi berkas yang SEKARANG. Dipanggil sendiri oleh cicil.mjs dan render.mjs; tidak ada pilihan untuk melewatinya.
// Belum pernah dicek, atau berubah sesudah dicek: pemeriksaannya dijalankan saat itu juga.
import { join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { AKAR, sha, pakai } from './sidik.mjs';
import { tulisAman, bacaJson } from './awasi.mjs';
/** Sisi pendek terbesar yang masih dihitung pratinjau. */
export const PRATINJAU = 480;
const berkas = (scene) => join(AKAR, 'scenes', `${scene}.js`),
  capnya = (scene) => join(AKAR, 'out', `${scene}.gerbang.json`),
  baca = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
/** Semua yang menentukan lolos tidaknya: filmnya, mesinnya, suaranya, pemeriksanya. */
export function sidikIsi(scene) {
  const f = berkas(scene),
    suara = f.replace(/\.js$/, '.suara.json'),
    G = new Set(
      [
        ...pakai(f),
        ...[
          'cek',
          'naskah',
          'bingkai',
          'terang',
          'ragam',
          'sambungan',
          'dinamika',
          'asli',
          'praproduksi',
          'riset',
          'sebab',
          'tokoh',
          'kedalaman',
          'terlihat',
          'detail',
          'semua',
        ].map((n) => join(AKAR, 'tools', `${n}.mjs`)),
      ].filter((q) => /\.m?js$/.test(q)),
    );
  return sha(
    ...[...G].sort().map(baca),
    existsSync(suara) ? baca(suara) : '',
    ...['.naskah.md', '.riset.md'].map((q) => f.replace(/\.js$/, q)).map((q) => (existsSync(q) ? baca(q) : '')),
  );
}
/** Film contoh bawaan dibuat sebelum pemeriksa ini ada. Dibebaskan selama isinya persis seperti yang dikirim. */
export const sidikContoh = (scene) =>
  sha(
    ...[...pakai(berkas(scene))]
      .filter((q) => /[\\/]scenes[\\/][\w-]+\.js$/.test(q))
      .sort()
      .map(baca),
  );
export const cap = (scene, izin = []) =>
  tulisAman(capnya(scene), JSON.stringify({ sidik: sidikIsi(scene), waktu: new Date().toISOString(), izin }, null, 1));
export function gerbang(scene, format) {
  const contoh = bacaJson(join(AKAR, 'tools', 'contoh.json'), {});
  if (contoh[scene] && contoh[scene] === sidikContoh(scene)) return { lolos: true, contoh: true };
  if (bacaJson(capnya(scene), {}).sidik === sidikIsi(scene)) return { lolos: true };
  console.log('Memeriksa film sebelum render penuh...');
  const r = spawnSync(
      process.execPath,
      [join(AKAR, 'tools/cek.mjs'), '--scene', scene, '--tahap', 'gambar', ...(format ? ['--format', format] : [])],
      { cwd: AKAR, encoding: 'utf8' },
    ),
    o = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
  if (r.status === 0) return { lolos: true };
  return {
    lolos: false,
    pesan: `DITOLAK: film ini belum lolos pemeriksaan, jadi render penuh tidak dijalankan.\n\n${o}\n\nSesudah dibetulkan, jalankan perintah yang sama. Untuk melihat geraknya dulu: --size 360x640 (hasilnya dicap PRATINJAU).`,
  };
}
