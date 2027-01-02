// Pratinjau satu episode sebelum render: beberapa gambar kecil per shot, dan ukuran yang menolak cacat selagi masih kode.
// node tools/pratinjau.mjs --episode pulang [--shot s030,s060] [--k 0.3] [--s 4]
// Lulus: menulis episodes/<id>/siap.json, izin untuk render penuh. Izin gugur sendiri bila gambar shot itu bisa berubah.
import fs from 'node:fs';
import { arg, slug, jalan, python } from './_umum.mjs';
import { bacaJson } from '../engine/director/baca.js';
import { muatRegistry } from '../engine/director/registry.js';
import { kompilasi } from '../engine/director/sutradara.js';
import { rangkum } from '../engine/camera/bingkai.js';
import { measure, direction } from './_r3.mjs';
import { ringkas } from './_misi.mjs';
import { ringkasMata, ucapanShot, periksaShot, periksaFilm } from './_mata.mjs';
import { giliranLukis, sidikEpisode } from './_sidik.mjs';
import { tahanBilaBelumDibedah } from './_bedah.mjs';
const preReg = await tahanBilaBelumDibedah(slug(arg('episode'), 'episode'), 'still');
const id = slug(arg('episode'), 'episode'),
  folder = `episodes/${id}`,
  EP = bacaJson(`${folder}/episode.json`),
  T = kompilasi(EP, preReg, { folder }),
  pilih = arg('shot')?.split(','),
  k = arg('k', '0.3'),
  s = arg('s', '4'),
  out = arg('out', `out/${T.style}/${id}/pratinjau-${T.revision}`),
  kerja = `cache/pratinjau/${id}`,
  LANGKAH = 2,
  t0 = Date.now();
const lama = fs.existsSync(`${folder}/timeline.json`) ? JSON.parse(fs.readFileSync(`${folder}/timeline.json`, 'utf8')) : null;
if (lama?.sumber !== T.sumber) {
  console.error(`timeline.json belum sesuai. Jalankan dulu: node tools/direct.mjs --episode ${id}`);
  process.exit(1);
}
const fileQC = folder + '/action-qc.json',
  qc = fs.existsSync(fileQC) ? bacaJson(fileQC) : {};
const sidik = await sidikEpisode(T),
  berkasSiap = `${folder}/siap.json`,
  siapLama = fs.existsSync(berkasSiap) ? JSON.parse(fs.readFileSync(berkasSiap, 'utf8')).shots : {},
  shots = T.shots.filter((S) =>
    pilih ? pilih.includes(S.id) : arg('semua') || !qc[S.id]?.proof || qc[S.id]?.key !== sidik[S.id] || siapLama[S.id] !== sidik[S.id],
  );
fs.mkdirSync(kerja, { recursive: true });
fs.mkdirSync(out, { recursive: true });
if (!shots.length) {
  console.log(`Semua ${T.shots.length} shot sudah lolos dan belum berubah. --semua 1 untuk mengulang.`);
  process.exit(0);
}
const frame = (S) => [0.05, 0.35, 0.65, 0.95].map((u) => S.frameLokal + Math.round(u * (S.out - S.in - 1))),
  grup = giliranLukis(shots.map((S) => ({ S }))).flatMap(([stage, g]) =>
    [
      ...Map.groupBy(
        g.map((x) => x.S),
        (S) => S.varianBerkas,
      ).values(),
    ].map((L) => [stage, L]),
  );
for (const [stage, L] of grup) {
  const v = `${kerja}/varian-${L[0].scene}.js`;
  fs.writeFileSync(
    v,
    `import { variants as V } from '../../../${L[0].varianBerkas}';\nexport const variants = {\n${L.map((S) => ` '${S.id}': { ...V['${S.varian}'], ...${JSON.stringify(S.timpa)} }`).join(',\n')}\n};\n`,
  );
  jalan(
    process.execPath,
    [
      'tools/draft.mjs',
      '--quiet',
      '1',
      '--adegan',
      stage,
      '--varian',
      v,
      '--vf',
      L.map((S) => `${S.id}:${frame(S)}`).join(';'),
      '--ukur',
      L.map((S) => `${S.id}:${S.frameLokal},${S.frameLokal + S.out - S.in - 1},${LANGKAH}`).join(';'),
      '--k',
      k,
      '--s',
      s,
      '--fps',
      String(T.fps),
      '--out',
      kerja,
      '--max',
      '900',
      ...(arg('gl') ? ['--gl', arg('gl')] : []),
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );
}
// Muka tiap frame gambar, untuk mengukur terangnya
const papan = shots.map((S) => {
  const U = JSON.parse(fs.readFileSync(`${kerja}/${S.id}-ukur.json`, 'utf8')).map((x) => ({ ...x, t: x.t - S.frameLokal / T.fps })),
    R = rangkum(U, LANGKAH / T.fps);
  return {
    id: S.id,
    S,
    U,
    R,
    gambar: frame(S).map((f) => ({
      frame: f - S.frameLokal,
      berkas: `${kerja}/${S.id}-f${f}.png`,
      muka: U.reduce((a, b) => (Math.abs(b.t * T.fps - f + S.frameLokal) < Math.abs(a.t * T.fps - f + S.frameLokal) ? b : a)).muka,
    })),
  };
});
const rencana = `${kerja}/papan.json`;
fs.writeFileSync(
  rencana,
  JSON.stringify({
    judul: `${id} ${T.revision}`,
    fps: T.fps,
    shots: papan.map((P) => ({
      id: P.id,
      intent: P.S.intent,
      motivasi: P.S.motivasi,
      sebutan: `${P.S.aksi[0].id} @ ${P.S.camera.id}`,
      gambar: P.gambar,
    })),
  }),
);
const ukur = JSON.parse(jalan(python(), ['tools/pratinjau.py', rencana, `${out}/lembar.png`], { stdio: ['ignore', 'pipe', 'inherit'] }));
const masalah = {};
for (const P of papan) {
  const m = [],
    M = P.S.motivasi.camera,
    L = ukur[P.id],
    rig = Object.keys(P.R),
    pusat = rig.includes(M.on);
  for (const r of rig) {
    const x = P.R[r],
      hadap = P.U.filter((u) => u.muka[r].hadap > 0.2 && u.muka[r].layar > 0.5).length / P.U.length;
    if (x.oleh !== 'tepi bingkai' && hadap > 0.5 && !M.cover && (x.terbuka < 0.75 || x.putus > 0.6))
      m.push(
        `muka ${r} tertutup ${x.oleh} selama ${x.putus} dtk mulai ${x.di} dtk; geser kamera, atau jelaskan di motivation.camera.cover`,
      );
  }
  if (M.reason === 'reaksi' && pusat && P.R[M.on].tampak < 0.6)
    m.push(`reaksi ${M.on} hanya terbaca ${Math.round(P.R[M.on].tampak * 100)}% waktu`);
  if (pusat && !M.dark) {
    const g = L.muka[M.on]?.filter((x) => x !== null) ?? [];
    if (g.length > 1 && g.filter((x) => x < 0.13).length > g.length / 2)
      m.push(`muka ${M.on} terlalu gelap (${g.join(', ')}; minimal 0.13); tambah cahaya, atau jelaskan di motivation.camera.dark`);
  }
  if (L.terang.every((x) => x < 0.03)) m.push('gambar nyaris hitam');
  if (L.beda < 0.0015) m.push('gambar tidak berubah selama shot');
  P.mata = ringkasMata(P.U, ucapanShot(T, P.S, EP.cast));
  m.push(...periksaShot(P.S, P.mata));
  if (m.length) masalah[P.id] = m;
}
const lulus = !Object.keys(masalah).length;
fs.writeFileSync(
  `${out}/laporan.json`,
  JSON.stringify(
    {
      episode: id,
      revisi: T.revision,
      lulus,
      masalah,
      ukur,
      muka: Object.fromEntries(papan.map((P) => [P.id, P.R])),
      detik: +((Date.now() - t0) / 1000).toFixed(1),
    },
    null,
    1,
  ),
);
for (const P of papan)
  console.log(
    `${masalah[P.id] ? 'TAHAN' : 'lolos'}  ${P.id}  ${P.S.aksi[0].id}@${P.S.camera.id}${(masalah[P.id] ?? []).map((x) => `\n       ${x}`).join('')}`,
  );
for (const { S, U, mata } of papan) qc[S.id] = { ...ringkas(U, sidik[S.id]), proof: measure(U), mata };
if (fs.existsSync(folder + '/misi.json')) {
  const review = direction(T, bacaJson(folder + '/misi.json'), qc);
  fs.writeFileSync(out + '/sutradara.json', JSON.stringify(review, null, 2));
  console.log('Catatan episode', review.issues, review.notes);
  const mata = periksaFilm(T, bacaJson(folder + '/misi.json'), qc);
  if (mata.G.length) console.log('MATA PENONTON, harus beres sebelum siap:\n  ' + mata.G.join('\n  '));
  if (mata.W.length) console.log('Catatan mata:\n  ' + mata.W.join('\n  '));
}
fs.writeFileSync(fileQC + '.tmp', JSON.stringify(qc));
fs.renameSync(fileQC + '.tmp', fileQC);
const baru = {};
for (const S of T.shots) {
  const p = papan.find((x) => x.id === S.id);
  if (p ? !masalah[S.id] : siapLama[S.id] === sidik[S.id]) baru[S.id] = sidik[S.id];
}
fs.writeFileSync(berkasSiap, JSON.stringify({ episode: id, shots: baru }, null, 1) + '\n');
console.log(
  `${Object.keys(baru).length}/${T.shots.length} shot lolos pemeriksaan gambar. Periksa siap sebelum final. Lembar: ${out}/lembar.png (${((Date.now() - t0) / 1000).toFixed(0)} dtk)`,
);
process.exitCode = lulus ? 0 : 1;
