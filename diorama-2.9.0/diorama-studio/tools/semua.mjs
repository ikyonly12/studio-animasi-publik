// Semua pemeriksaan yang tidak butuh gambar, dalam satu urutan: bug, riset, naskah, sebab, tokoh, dinamika. Dipakai cek.mjs, dan status.mjs sebelum menerima persetujuan.
import { periksaDetail } from './detail.mjs';
import { join, dirname } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { periksa } from './naskah.mjs';
import { periksaDinamika } from './dinamika.mjs';
import { periksaAsli } from './asli.mjs';
import { muatFilm, periksaTulisan } from './praproduksi.mjs';
import { cekRiset, periksaTautan, berkasRiset } from './riset.mjs';
import { periksaSebab } from './sebab.mjs';
import { periksaTokoh } from './tokoh.mjs';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  cap = (n, L) => L.map((x) => `${n}: ${x}`);
/** Bug didahulukan: satu nama yang salah bisa membuat sepuluh pemeriksaan lain ikut gagal. Satu pemeriksa yang macet tidak menghentikan yang lain. */
export async function semuaNaskah(scene, { orang = false, tautan = true } = {}) {
  const { F, gagal: awal } = await muatFilm(scene, AKAR);
  if (!F) return { F, gagal: awal, saran: [] };
  const gagal = [...awal],
    saran = [],
    coba = async (nama, f) => {
      try {
        const r = await f();
        return { ...r, gagal: r.gagal ?? [], saran: r.saran ?? [] };
      } catch (e) {
        return {
          gagal: [`pemeriksa ${nama} berhenti: ${e.message}. Biasanya karena isian yang salah bentuk di film`],
          saran: [],
          tabel: [],
        };
      }
    };
  let bunyi;
  try {
    ({ BUNYI: bunyi } = await import('./audio.mjs'));
  } catch {
    /* tanpa daftar bunyi, namanya tidak diperiksa */
  }
  const bug = await coba('bug', () => periksaTulisan(F, { bunyi })),
    rst = F.SHOT ? await coba('riset', () => cekRiset(F, scene)) : { gagal: [], saran: [] };
  if (tautan && F.SHOT && !rst.gagal.length && existsSync(berkasRiset(scene)))
    for (const x of await periksaTautan(readFileSync(berkasRiset(scene), 'utf8'))) (x.mati ? rst.gagal : rst.saran).push(x.teks);
  const nsk = await coba('naskah', () => periksa(F)),
    asli = await coba('kesesuaian', () => periksaAsli(F, scene)),
    sbb = await coba('sebab', () => periksaSebab(F)),
    org = orang ? await coba('tokoh', () => periksaTokoh(F)) : { gagal: [], saran: [] },
    din = await coba('dinamika', () => periksaDinamika(F)),
    dtl = await coba('detail', () => periksaDetail(F));
  gagal.push(
    ...cap('bug', bug.gagal),
    ...cap('riset', rst.gagal),
    ...asli.gagal,
    ...nsk.gagal,
    ...cap('sebab', sbb.gagal),
    ...cap('tokoh', org.gagal),
    ...cap('dinamika', din.gagal),
    ...cap('detail', dtl.gagal),
  );
  saran.push(
    ...rst.saran,
    ...asli.saran,
    ...nsk.saran,
    ...sbb.saran,
    ...org.saran,
    ...bug.saran,
    ...cap('dinamika', din.saran),
    ...cap('detail', dtl.saran),
  );
  return { F, gagal, saran, asli, sbb };
}
