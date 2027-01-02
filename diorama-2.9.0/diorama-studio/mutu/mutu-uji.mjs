// node mutu/mutu-uji.mjs : menguji pagar mutu itu sendiri. Isian di sini buatan mesin untuk pengujian, bukan contoh cerita.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const SINI = path.dirname(fileURLToPath(import.meta.url)),
  AKAR = path.resolve(SINI, '..'),
  G = JSON.parse(fs.readFileSync(path.join(SINI, 'gaya.json'), 'utf8'));
const W =
  'anchor basket candle dragon ember feather garden hammer island jacket kettle ladder marble needle orchard pepper quarry ribbon saddle temple umbra valley window yellow zephyr barrel copper dagger engine forest glacier harbor ivory jungle kernel lantern meadow nickel oyster pebble'.split(
    ' ',
  );
const FF = process.env.FFMPEG || 'ffmpeg',
  lembarUji = (f) => {
    const r = spawnSync(FF, ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=s=720x3840:d=1', '-frames:v', '1', f]);
    if (r.status !== 0) throw Error('ffmpeg belum ada. Pasang paket ffmpeg');
  };
// Uji ini tidak bisa membaca gambar, jadi kodenya dicoba semua sampai sidiknya cocok. Di film sungguhan kodenya dibaca dari gambar.
const bongkar = (q) => {
  for (let k = 1e4; k < 1e5; k++) if (crypto.scryptSync(String(k), q.garam, 24, { N: 2 }).toString('hex') === q.sandi) return String(k);
};
/** Menulis episode dan nilai yang sah di folder seri sementara, supaya kunci render bisa diuji. */
export function siapkan(dir, slug, berkas, gambar) {
  const d = path.join(dir, slug);
  if (!fs.existsSync(gambar) || fs.statSync(gambar).size < 1000) lembarUji(gambar);
  fs.mkdirSync(d, { recursive: true });
  const n = Math.round((G.kata[0] + G.kata[1]) / 2),
    U = [];
  let k = 0;
  for (let i = 0; k < n; i++) {
    const m = Math.min(8, n - k),
      t = Array.from({ length: m }, (_, j) => W[(i * 7 + j * 3) % W.length]).join(' ');
    U.push({ siapa: i % 3 ? 'narrator' : 'hero', teks: (i ? t : 'never ' + t.split(' ').slice(1).join(' ')) + '.' });
    k += m;
  }
  const e = {
    judul: 'Machine Check Only',
    satu_kalimat: 'machine check where gate must open after honest marks exist',
    cerita_nyata: false,
    sumber: [],
    hook: { suara: 'never touch lantern', gambar: 'hero face fills frame while lantern cracks open' },
    tokoh_mau: 'hero wants lantern kept whole',
    halangan: 'storm keeps breaking lantern glass',
    akhir_berubah: 'hero lets lantern burn and smiles',
    detail_wajib: [{ apa: 'cracked lantern', kapan: 'opening' }],
    ucapan: U,
    suara: { narrator: 'suara-a', hero: 'suara-b' },
    lafal: {},
    berkas,
    tayang: {
      judul: 'The Lantern She Broke',
      keterangan: 'machine check text that is long enough for gate here',
      ajakan: 'Would you break it?',
      sampul_detik: 1,
    },
  };
  fs.writeFileSync(path.join(d, 'episode.json'), JSON.stringify(e));
  const jl = (...a) =>
    spawnSync(process.execPath, [path.join(SINI, 'mutu.mjs'), ...a], {
      env: { ...process.env, SERI_DIR: dir, MUTU_UJI: '1' },
      encoding: 'utf8',
    });
  const r0 = jl('mulai', slug);
  const r1 = jl('naskah', slug);
  const r2 = jl('lihat', slug, gambar);
  if (r0.status || r1.status || r2.status) throw Error(r0.stdout + r1.stdout + r2.stdout + r2.stderr);
  const f = path.join(d, 'nilai.json'),
    N = JSON.parse(fs.readFileSync(f));
  let w = 0;
  const b = () => Array.from({ length: 7 }, () => W[(w++ * 11) % W.length] + w).join(' ');
  N.kode_halaman = N.halaman.map(bongkar);
  N.detail_wajib = [{ apa: 'cracked lantern', terbaca: 'ya', detik: 1, terlihat: 'lantern glass split across middle' }];
  N.cerita_dari_gambar = Array.from({ length: 50 }, (_, i) => W[i % W.length]).join(' ');
  for (const [i, r] of G.rubrik.entries()) N.skor[r.id] = { skor: 8, bukti: [{ detik: i + 1, terlihat: b() }] };
  for (const r of G.fatal) N.fatal[r.id] = { jawab: 'tidak', bukti: 'detik lima paling rawan, tetap terbaca' };
  N.terlemah = [1, 2, 3].map((i) => ({ detik: i, cacat: 'cacat uji ' + i }));
  fs.writeFileSync(f, JSON.stringify(N));
  return { jl, e, N, f, fe: path.join(d, 'episode.json') };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'mutu-')),
    gb = path.join(T, 'lembar.jpg'),
    src = path.join(T, 'film.txt');
  lembarUji(gb);
  fs.writeFileSync(src, 'isi film');
  let ok = 0,
    bad = 0;
  const cek = (nama, r, lolos, pola) => {
    const o = r.stdout + r.stderr,
      b = (r.status === 0) === lolos && (!pola || pola.test(o));
    b ? ok++ : bad++;
    if (!b) console.log(`SALAH ${nama}: keluar ${r.status}\n${o}`);
  };
  try {
    const { jl, e, N, f, fe } = siapkan(T, 'uji-pagar', [path.relative(AKAR, src)], gb),
      tl = (x) => fs.writeFileSync(f, JSON.stringify(x)),
      te = (x) => fs.writeFileSync(fe, JSON.stringify(x)),
      s = () => structuredClone(N),
      q = () => structuredClone(e);
    cek('kunci sebelum dinilai', jl('kunci', 'uji-pagar'), false, /nilai uji-pagar/);
    cek('gambar belum dinilai tidak bisa disetujui', jl('setuju', 'uji-pagar', 'gambar', 'ok'), false, /belum dinilai/);
    cek('nilai jujur lolos', jl('nilai', 'uji-pagar'), true, /NILAI LOLOS/);
    cek('tanpa persetujuan', jl('kunci', 'uji-pagar'), false, /naskahnya yang sekarang belum tercatat/);
    jl('setuju', 'uji-pagar', 'naskah', 'oke naskahnya');
    jl('setuju', 'uji-pagar', 'gambar', 'gambarnya boleh');
    cek('kunci terbuka', jl('kunci', 'uji-pagar'), true);
    const sah = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(src, 'film diubah');
    cek('film diubah', jl('kunci', 'uji-pagar'), false, /sudah berubah/);
    fs.writeFileSync(src, 'isi film');
    let x = JSON.parse(sah);
    if (x.halaman.length < 2) {
      bad++;
      console.log('SALAH lembar panjang tidak dipecah');
    } else ok++;
    x.kode_halaman[1] = '';
    tl(x);
    cek('satu halaman tidak dibuka', jl('kunci', 'uji-pagar'), false, /kode halaman 2 belum/);
    x = JSON.parse(sah);
    x.kode_halaman[0] = '12';
    tl(x);
    cek('kode ditebak', jl('kunci', 'uji-pagar'), false, /kode halaman 1 salah/);
    x = JSON.parse(sah);
    x.detail_wajib[0].terbaca = 'tidak';
    tl(x);
    cek('detail wajib tidak terbaca', jl('kunci', 'uji-pagar'), false, /Ceritanya batal/);
    cek(
      'tutup jadi tanpa master',
      (fs.writeFileSync(
        path.join(T, 'uji-pagar', 'postmortem.json'),
        JSON.stringify({
          hasil: 'jadi',
          berhasil: ['satu'],
          cacat: ['1 a', '2 b', '3 c'],
          pernah_terjadi: false,
          pelajaran: 'satu kalimat uji yang cukup panjang untuk lolos pemeriksa ini',
          dicegah_dengan: 'uji pagar ini sendiri',
        }),
      ),
      jl('tutup', 'uji-pagar')),
      false,
      /butuh KIRIM LOLOS/,
    );
    cek('lolos tanpa master', jl('putusan', 'uji-pagar', 'lolos', 'mantap'), false, /belum ada master/);
    cek('laporan jujur', jl('laporan', 'uji-pagar'), true, /FILM BELUM SELESAI/);
    x = JSON.parse(sah);
    x.skor[G.rubrik[0].id].skor = 4;
    tl(x);
    cek('skor rendah', jl('kunci', 'uji-pagar'), false, /skor 4/);
    x = JSON.parse(sah);
    x.fatal[G.fatal[0].id].jawab = 'ya';
    tl(x);
    cek('cacat fatal', jl('kunci', 'uji-pagar'), false, /belum boleh dirender/);
    x = JSON.parse(sah);
    x.skor[G.rubrik[1].id].bukti = x.skor[G.rubrik[0].id].bukti;
    tl(x);
    cek('bukti disalin', jl('kunci', 'uji-pagar'), false, /buktinya sama/);
    x = JSON.parse(sah);
    x.terlemah = [];
    tl(x);
    cek('tanpa cacat terburuk', jl('kunci', 'uji-pagar'), false, /tiga cacat/);
    x = JSON.parse(sah);
    for (const r of G.rubrik) x.skor[r.id].skor = r.min || 6;
    tl(x);
    cek('di bawah lantai', jl('kunci', 'uji-pagar'), false, /lantai seri/);
    fs.writeFileSync(f, sah);
    let y = q();
    y.ucapan = [...y.ucapan, ...y.ucapan, ...y.ucapan];
    te(y);
    cek('kata kebanyakan', jl('naskah', 'uji-pagar'), false, /terlalu banyak/);
    y = q();
    y.ucapan = y.ucapan.slice(0, 2);
    te(y);
    cek('kata kurang', jl('naskah', 'uji-pagar'), false, /terlalu sedikit/);
    y = q();
    y.ucapan[1].teks = 'Dia tidak mau pulang karena takut.';
    te(y);
    cek('bahasa Indonesia', jl('naskah', 'uji-pagar'), false, /bahasa Inggris/);
    y = q();
    y.cerita_nyata = true;
    te(y);
    cek('tanpa sumber', jl('naskah', 'uji-pagar'), false, /dua sumber/);
    y = q();
    y.suara.hero = 'suara-a';
    te(y);
    cek('suara sama', jl('naskah', 'uji-pagar'), false, /suara yang sama/);
    y = q();
    y.cerita_nyata = true;
    y.sering_salah = 'versi uji yang salah';
    y.sumber = [
      { fakta: 'fakta uji yang cukup panjang', asal: 'https://contoh.invalid/x' },
      { fakta: 'fakta uji kedua yang lain', asal: 'buku uji' },
    ];
    te(y);
    cek('sumber tanpa kutipan', jl('naskah', 'uji-pagar'), false, /kutipan/);
    te(e);
    cek('tolak pemilik menaikkan lantai', jl('putusan', 'uji-pagar', 'tolak', 'jelek banget'), true, /Lantai mutu sekarang 83/);
    cek('episode baru ditahan', jl('mulai', 'uji-dua'), false, /belum ditutup/);
    if (fs.existsSync(path.join(SINI, 'segel.json'))) {
      const P = path.join(T, 'paket', 'mutu');
      fs.mkdirSync(P, { recursive: true });
      for (const q of ['mutu.mjs', 'gaya.json']) fs.copyFileSync(path.join(SINI, q), path.join(P, q));
      const h = (q) =>
        crypto
          .createHash('sha256')
          .update(fs.readFileSync(path.join(P, q), 'latin1').replaceAll('\r\n', '\n'))
          .digest('hex')
          .slice(0, 20);
      fs.writeFileSync(path.join(P, 'segel.json'), JSON.stringify({ 'mutu/mutu.mjs': h('mutu.mjs'), 'mutu/gaya.json': h('gaya.json') }));
      fs.writeFileSync(
        path.join(P, 'gaya.json'),
        fs.readFileSync(path.join(P, 'gaya.json'), 'utf8').replace('"lantaiAwal": 72', '"lantaiAwal": 10'),
      );
      cek(
        'ambang diturunkan',
        spawnSync(process.execPath, [path.join(P, 'mutu.mjs'), 'kunci', 'uji-pagar'], {
          env: { ...process.env, SERI_DIR: T },
          encoding: 'utf8',
        }),
        false,
        /berbeda dari isi zip: mutu\/gaya.json/,
      );
    }
  } finally {
    fs.rmSync(T, { recursive: true, force: true });
  }
  console.log(`${ok} pemeriksaan pagar benar${bad ? `, ${bad} SALAH` : ''}`);
  process.exit(bad ? 1 : 0);
}
