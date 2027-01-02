// Catatan produksi satu film: scenes/X.status.json. Ditulis oleh alat, bukan disalin tangan. Dibaca dan disimpulkan oleh tools/status.mjs. Tidak menyimpan kata sandi, token, atau isi obrolan.
import { join, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { AKAR } from './sidik.mjs';
import { tulisAman, bacaJson } from './awasi.mjs';
export const berkasStatus = (scene) =>
  process.env.DIORAMA_STATUS ? resolve(process.env.DIORAMA_STATUS, `${scene}.status.json`) : join(AKAR, 'scenes', `${scene}.status.json`);
export const bacaStatus = (scene) => ({
  versi: 1,
  film: scene,
  setuju: {},
  keputusan: [],
  unggah: [],
  jurnal: [],
  ...bacaJson(berkasStatus(scene), {}),
});
export function ubahStatus(scene, f) {
  const s = bacaStatus(scene);
  f(s);
  s.jurnal = s.jurnal.slice(-60);
  tulisAman(berkasStatus(scene), JSON.stringify(s, null, 1));
  return s;
}
/** Satu kejadian. Film contoh dan film yang tidak dibuat lewat baru.mjs tidak dicatat, supaya folder scenes/ tidak penuh catatan. */
export function catat(scene, kejadian, isi = {}, { mulai = false } = {}) {
  if (!mulai && !existsSync(berkasStatus(scene))) return;
  try {
    ubahStatus(scene, (s) => {
      const j = { waktu: new Date().toISOString(), kejadian, ...isi },
        z = s.jurnal.at(-1);
      if (z && z.kejadian === kejadian && kejadian === 'render') s.jurnal[s.jurnal.length - 1] = { ...j, sejak: z.sejak ?? z.waktu };
      else s.jurnal.push(j);
    });
  } catch (e) {
    console.error(`catatan status tidak tersimpan: ${e.message}`);
  }
}
