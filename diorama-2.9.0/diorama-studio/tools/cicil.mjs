// node tools/cicil.mjs --scene X --format portrait [--wav out/X-mix.wav] [--menit 4] [--out out/X] : render film panjang sedikit demi sedikit, aman kalau sesinya putus.
// Jalankan perintah yang SAMA sampai tertulis SELESAI. Kode keluar: 0 selesai, 3 belum selesai (ulangi), 1 gagal, 2 perintahnya salah.
// Potongan hanya dianggap jadi kalau berkasnya terbaca, jumlah framenya pas, dan isinya masih sama dengan saat dicatat. Yang berubah saja yang dibuat ulang (tools/sidik.mjs). Master lama tidak disentuh sampai yang baru lolos.
// --bagian 3/40 --belah 1.8: untuk render awan. Cuma membuat bagiannya sendiri; sesudah semua potongan terkumpul di folder yang sama, jalankan tanpa --bagian (dengan --belah yang sama) untuk merakit.
// --rencana: cuma menyebut potongan mana yang akan dibuat dan kenapa. --ulang 7,8: paksa buat ulang shot itu. --paksa: pakai potongan lama walau isinya sudah basi; hasilnya ditandai dan tidak pernah dianggap lolos.
import './x.mjs';
import { pekerja } from './lingkungan.mjs';
import { parseArgs } from 'node:util';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, renameSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AKAR, sha, sidikFilm } from './sidik.mjs';
import { jalan, bacaMedia, tulisAman, bacaJson, kunci } from './awasi.mjs';
import { catat } from './catat.mjs';
import { sidikGambar } from './status.mjs';
import { gerbang } from './gerbang.mjs';
const { values: a } = parseArgs({
  options: {
    scene: { type: 'string' },
    format: { type: 'string' },
    size: { type: 'string' },
    wav: { type: 'string' },
    menit: { type: 'string', default: '4' },
    macet: { type: 'string', default: '6' },
    out: { type: 'string' },
    jobs: { type: 'string' },
    ulang: { type: 'string' },
    paksa: { type: 'boolean', default: false },
    rencana: { type: 'boolean', default: false },
    bagian: { type: 'string' },
    belah: { type: 'string', default: '6' },
  },
});
const tutup = (kode, ...x) => {
    (kode === 1 || kode === 2 ? console.error : console.log)(...x);
    process.exit(kode);
  },
  berkas = join(AKAR, 'scenes', `${a.scene}.js`);
if (!/^[\w-]+$/.test(a.scene ?? '') || !existsSync(berkas) || (!a.format && !a.size))
  tutup(2, 'Pakai --scene NAMA dan --format portrait atau landscape (pilihan pembuat film)');
const F = await import(pathToFileURL(berkas)),
  { meta, SHOTS } = F,
  penuh = Math.round(meta.duration * meta.fps),
  out = resolve(a.out ?? join(AKAR, 'out', a.scene)),
  wav = a.wav && resolve(a.wav);
mkdirSync(out, { recursive: true });
// Yang murah diperiksa dulu, sebelum render berjam-jam.
if (wav) {
  const m = bacaMedia(wav);
  if (!m.ok || !m.suara) tutup(2, `--wav ${wav}: ${m.sebab ?? 'tidak berisi suara'}`);
  if (Math.abs(m.suara - meta.duration) > 0.25)
    tutup(2, `--wav panjangnya ${m.suara.toFixed(2)} detik, filmnya ${meta.duration}. Buat ulang dengan tools/audio.mjs`);
}
if (a.format && F.SHOT) {
  const { belumDigambar } = await import('../engine/film.js'),
    L = belumDigambar(F);
  if (L.length)
    tutup(2, `Masih ada pengganti sementara, jadi belum boleh jadi master:\n  ${L.join('\n  ')}\nUntuk pratinjau pakai --size 360x640.`);
}
if (a.format && !a.rencana) {
  const g = gerbang(a.scene, a.format);
  if (!g.lolos) tutup(2, g.pesan);
  if (!g.contoh && F.SHOT) {
    const { spawnSync } = await import('node:child_process'),
      q = spawnSync(process.execPath, [join(AKAR, 'mutu/mutu.mjs'), 'kunci', a.scene.toLowerCase().replaceAll('_', '-')], {
        cwd: AKAR,
        encoding: 'utf8',
      });
    if (q.status !== 0)
      tutup(2, `${q.stdout}${q.stderr}\nFilmnya lolos angka, tetapi belum dinilai dengan mata. Urutannya ada di README.md.`);
    if (wav && !a.bagian) {
      const b = spawnSync(process.execPath, [join(AKAR, 'tools/bunyi.mjs'), '--scene', a.scene], { cwd: AKAR, encoding: 'utf8' });
      if (b.status === 1)
        tutup(
          2,
          `${b.stdout.split('\n').slice(-12).join('\n')}${/Error: .*/.exec(b.stderr)?.[0] ?? ''}\nAda shot bisu tanpa alasan, atau MUSIC belum sah. Isi bunyinya, atau tulis sengaja sunyi (references/audio.md).`,
        );
    }
  }
}
const [bi, bn] = (a.bagian ?? '1/1').split('/').map(Number),
  belah = +a.belah;
if (!(bn >= 1 && bi >= 1 && bi <= bn) || !(belah >= 0.5 && belah <= 6)) tutup(2, '--bagian harus seperti 3/40, --belah 0.5 sampai 6');
const pegang = kunci(join(out, '.kunci'));
if (typeof pegang === 'number')
  tutup(1, `Render ini masih berjalan (proses ${pegang}). Hindari memulai yang kedua; tunggu, lalu jalankan perintah yang sama.`);
// Satu potongan = satu take, dibelah kalau lebih dari 6 detik (atau --belah).
const P = SHOTS.flatMap(([, x, y], i) => {
  const k = Math.max(1, Math.ceil((y - x) / belah));
  return Array.from({ length: k }, (_, j) => ({
    nama: `p${String(i + 1).padStart(2, '0')}${k > 1 ? 'abcdefghijklmnopqrstuvwxyz'[j] : ''}`,
    shot: i + 1,
    a: Math.round((x + ((y - x) * j) / k) * meta.fps),
    b: Math.round((x + ((y - x) * (j + 1)) / k) * meta.fps),
  }));
});
const S = sidikFilm(berkas, F, P, a.size ?? a.format),
  cat = join(out, 'potongan.json'),
  lama = bacaJson(cat),
  c = lama?.versi === 2 ? lama : { versi: 2, jadi: {} };
P.forEach((p, i) => {
  p.kunci = S.kunci[i];
  p.f = join(out, `${p.nama}.mp4`);
});
for (const f of readdirSync(out))
  if (/^jadi-p.*\.json$/.test(f)) {
    const q = bacaJson(join(out, f));
    if (q?.nama) c.jadi[q.nama] = q.isi;
  }
const simpan = () => tulisAman(cat, JSON.stringify(c, null, 1)),
  minta = new Set((a.ulang ?? '').split(',').filter(Boolean).map(Number)),
  isi = (f) => sha(readFileSync(f));
let basi = 0;
// Kalau take bergeser, potongan yang isinya sama dicari lewat sidiknya, bukan lewat nomornya.
const kenapa = (p) => {
  const j = c.jadi[p.nama];
  if (minta.has(p.shot)) return 'diminta';
  if (!j) return 'belum ada';
  if (!existsSync(p.f)) return 'berkasnya hilang';
  if (j.isi !== isi(p.f)) return 'berkasnya rusak atau terpotong';
  if (j.kunci !== p.kunci) {
    if (a.paksa && j.frame === p.b - p.a) {
      basi++;
      return null;
    }
    return 'isinya berubah';
  }
  return null;
};
const antre = P.map((p, i) => [p, a.bagian && i % bn !== bi - 1 ? null : kenapa(p)]).filter(([, k]) => k);
if (antre.length)
  console.log(
    `${P.length - antre.length} dari ${P.length} potongan dipakai lagi. Dibuat: ${antre.map(([p, k]) => `${p.nama} (${k})`).join(', ')}`,
  );
if (a.rencana) tutup(0, antre.length ? `Cuma rencana, tidak ada yang dirender. Sidik per ${S.cara}.` : 'Semua potongan masih sah.');
simpan();
const t0 = Date.now();
let terlama = 0,
  n = 0;
for (const [p] of antre) {
  if ((Date.now() - t0 + terlama) / 60000 > +a.menit) {
    catat(a.scene, 'render', { jadi: P.length - antre.length + n, dari: P.length });
    tutup(3, `BELUM SELESAI: ${P.length - antre.length + n} dari ${P.length} potongan jadi. Jalankan perintah yang sama lagi.`);
  }
  const t1 = Date.now(),
    sem = `.baru-${p.nama}`;
  delete c.jadi[p.nama];
  simpan();
  const r = await jalan(
    process.execPath,
    [
      process.env.DIORAMA_RENDER ?? join(AKAR, 'tools/render.mjs'),
      '--scene',
      a.scene,
      '--mode',
      'video',
      ...(a.size ? ['--size', a.size] : ['--format', a.format]),
      '--from',
      String(p.a / meta.fps),
      '--to',
      String(p.b / meta.fps),
      '--jobs',
      a.jobs ?? String(pekerja()),
      '--crf',
      '14',
      '--out',
      out,
      '--name',
      sem,
    ],
    { macet: +a.macet },
  );
  const f = join(out, sem + '.mp4'),
    m = r.ok ? bacaMedia(f) : null,
    salah = r.sebab ?? (!m.ok ? m.sebab : m.frame !== p.b - p.a ? `${m.frame} frame, seharusnya ${p.b - p.a}` : null);
  if (salah) {
    for (const x of readdirSync(out)) if (x.startsWith(sem + '.') || x.startsWith('.' + sem + '.')) rmSync(join(out, x), { force: true });
    catat(a.scene, 'render-gagal', { potongan: p.nama, sebab: salah });
    tutup(
      1,
      `Potongan ${p.nama} (detik ${(p.a / meta.fps).toFixed(2)} sampai ${(p.b / meta.fps).toFixed(2)}) gagal: ${salah}\n${r.ekor
        .split(/\r?\n/)
        .filter((x) => /error|galat|gagal/i.test(x))
        .slice(0, 3)
        .join('\n')}\nPotongan lain aman. Gagal lagi dengan sebab yang sama: kurangi beban dengan --jobs 1, jangan cuma diulang.`,
    );
  }
  renameSync(f, p.f);
  rmSync(join(out, sem + '.json'), { force: true });
  c.jadi[p.nama] = { kunci: p.kunci, frame: m.frame, isi: isi(p.f) };
  simpan();
  if (a.bagian) tulisAman(join(out, `jadi-${p.nama}.json`), JSON.stringify({ nama: p.nama, isi: c.jadi[p.nama] }));
  n++;
  terlama = Math.max(terlama, Date.now() - t1);
  console.log(`${p.nama} jadi, ${((Date.now() - t1) / 1000).toFixed(0)} detik`);
}
if (a.bagian) tutup(0, `BAGIAN ${a.bagian} SELESAI, ${n} potongan`);
// Gambar digabung sekali; ganti suara saja tidak menyentuhnya lagi.
const gambar = join(out, `${a.scene}-gambar.mp4`),
  kg = sha(...P.map((p) => c.jadi[p.nama].isi)),
  nama = `${a.scene}.mp4`,
  hasil = join(out, nama),
  rakit = async (f, arg, periksa) => {
    const s = f.replace(/\.mp4$/, '.baru.mp4'),
      r = await jalan('ffmpeg', ['-v', 'error', '-y', '-progress', 'pipe:1', ...arg, '-movflags', '+faststart', s], { macet: +a.macet }),
      m = r.ok ? bacaMedia(s) : null,
      salah = r.sebab ?? (m.ok ? periksa(m) : m.sebab);
    if (salah) {
      rmSync(s, { force: true });
      tutup(1, `PERIKSA: penggabungan gagal, ${salah}. Potongannya aman${existsSync(f) ? ' dan hasil lama tidak disentuh' : ''}.`);
    }
    renameSync(s, f);
  };
if (c.gambar?.kunci !== kg || !existsSync(gambar) || c.gambar.isi !== isi(gambar)) {
  const daftar = join(out, 'daftar.txt');
  tulisAman(daftar, P.map((p) => `file '${p.nama}.mp4'`).join('\n'));
  await rakit(
    gambar,
    [
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      daftar,
      '-c:v',
      'libx264',
      '-crf',
      '20',
      '-preset',
      'medium',
      '-pix_fmt',
      'yuv420p',
      '-r',
      String(meta.fps),
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-frames:v',
      String(penuh),
    ],
    (m) => (m.frame === penuh ? null : `${m.frame} frame, seharusnya ${penuh}`),
  );
  c.gambar = { kunci: kg, isi: isi(gambar) };
  simpan();
}
await rakit(
  hasil,
  ['-i', gambar, ...(wav ? ['-i', wav, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy'],
  (m) =>
    m.frame !== penuh
      ? `${m.frame} frame, seharusnya ${penuh}`
      : wav && !m.suara
        ? 'trek suaranya tidak ada'
        : wav && Math.abs(m.suara - meta.duration) > 0.3
          ? `suaranya ${m.suara.toFixed(2)} detik, filmnya ${meta.duration}`
          : null,
);
const perkiraan = !existsSync(berkas.replace(/\.js$/, '.suara.json'));
c.master = {
  isi: isi(hasil),
  film: sidikGambar(berkas, F),
  wav: wav ? isi(wav) : null,
  ukuran: a.size ?? a.format,
  gambar: 'lengkap',
  suara: wav ? 'lengkap' : 'belum',
  mulut: perkiraan ? 'perkiraan ejaan' : 'dari rekaman',
  lolos: !!(a.format && wav && !basi),
  basi,
};
simpan();
catat(a.scene, 'master', c.master);
tutup(
  basi ? 1 : 0,
  basi
    ? `PERIKSA: ${basi} potongan basi dipaksa dipakai. Ini bukan master.`
    : a.format
      ? 'SELESAI'
      : 'SELESAI, tetapi ini PRATINJAU, bukan film jadi',
  hasil,
  wav ? 'dengan suara' : 'TANPA SUARA',
);
