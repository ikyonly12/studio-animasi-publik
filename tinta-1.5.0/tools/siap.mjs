// Gerbang render: menolak episode yang belum lolos pratinjau, atau yang gambarnya berubah sesudah lolos. Tidak merender apa pun.
// node tools/siap.mjs --episode pulang [--shot s030,s060]
import { periksaFilm } from './_mata.mjs';
import { direction } from './_r3.mjs';
import { audit } from './_misi.mjs';
import fs from 'node:fs';
import { arg, slug } from './_umum.mjs';
import { bacaJson } from '../engine/director/baca.js';
import { muatRegistry } from '../engine/director/registry.js';
import { kompilasi } from '../engine/director/sutradara.js';
import { saring, daftarShot } from '../engine/render/bagi.js';
import { sidikEpisode } from './_sidik.mjs';
import { periksaPembedahan, daftarPembanding, wajibDibedah } from '../engine/director/pembedahan.js';
export async function periksaSiap(id, daftar = []) {
  const f = `episodes/${id}`,
    baca = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null),
    T0 = baca(`${f}/timeline.json`),
    ep = bacaJson(`${f}/episode.json`),
    reg = await muatRegistry(),
    T1 = kompilasi(ep, reg, { folder: f }),
    S = baca(`${f}/siap.json`)?.shots ?? {},
    G = [];
  if (wajibDibedah(ep, reg))
    for (const g of periksaPembedahan(ep, baca(`${f}/pembedahan.json`), reg, { tahap: 'final', pembanding: daftarPembanding() }))
      G.push(`[${g.kode}] ${g.jalur}: ${g.pesan}`);
  if (!T0 || T0.sumber !== T1.sumber || JSON.stringify(T0.shots) !== JSON.stringify(T1.shots) || T0.totalFrames !== T1.totalFrames)
    G.push(`timeline.json basi: node tools/direct.mjs --episode ${id}`);
  const T = saring(T1, daftar),
    k = await sidikEpisode(T1);
  if (ep.style === 'style-03') {
    const m = baca(f + '/misi.json'),
      q = baca(f + '/action-qc.json') ?? {};
    if (T1.totalFrames >= 40 * T1.fps) {
      G.push(...audit(T1, k, m, q));
      if (!T1.lines.every((l) => l.take?.berkas)) G.push('Take dialog belum lengkap');
      if (!T1.skor && !T1.music.length && !T1.ambience.length && !T1.cues.length && !T1.lines.length) G.push('Audio kosong');
    }
    if (Array.isArray(m?.route) && Array.isArray(m?.gaze)) G.push(...direction(T1, m, q).issues);
    if (!daftar.length) G.push(...periksaFilm(T1, m, q).G);
  }
  for (const s of T.shots) if (S[s.id] !== k[s.id]) G.push(`${s.id}: ${S[s.id] ? 'berubah sesudah pratinjau' : 'belum lolos pratinjau'}`);
  return { G, T: T0 ? saring(T0, daftar) : T, sidik: k };
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('tools/siap.mjs')) {
  const id = slug(arg('episode'), 'episode'),
    { G, T } = await periksaSiap(id, daftarShot(arg('shot', '')));
  if (G.length) {
    console.error(`RENDER DITAHAN\n  ${G.join('\n  ')}\nMasukan yang sama memberi hasil yang sama. Lihat docs/AKSI.md.`);
    process.exit(1);
  }
  console.log(`siap: ${T.shots.length} shot, ${T.totalFrames} frame`);
}
