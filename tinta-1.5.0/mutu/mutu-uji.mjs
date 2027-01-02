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
    kanal: {
      situasi: 'keeper guards fragile light until storm forces letting go',
      penonton_dapat: 'oldest version where lamp burns instead of being saved',
      pembuka: 'larangan',
      selesai: 'melepas',
      nada: 'hangat',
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
    // Pola seluruh kanal: film lain dicatat di berkas yang sama, dari gaya mana pun.
    const kn = path.join(T, 'kanal-video.json'),
      catatanAsli = fs.readFileSync(kn, 'utf8'),
      film0 = (i, x = {}) => ({
        slug: 'lain-' + i,
        gaya: 'Gaya Lain',
        judul: `Harbor ${i} Waits`,
        situasi: `unrelated thing number ${i}`,
        pembuka: 'tindakan',
        selesai: 'akal',
        nada: 'lucu',
        ...x,
      }),
      kanal = (L) => fs.writeFileSync(kn, JSON.stringify(L)),
      ey = (x) => te({ ...q(), kanal: { ...q().kanal, ...x } });
    cek('naskah yang disetujui tercatat di kanal', { status: 0, stdout: catatanAsli, stderr: '' }, true, /The Lantern She Broke/);
    kanal([film0(1), film0(2)]);
    cek('kanal beragam', jl('naskah', 'uji-pagar'), true);
    kanal([film0(1, { situasi: e.kanal.situasi })]);
    cek('situasi sama dengan film gaya lain', jl('naskah', 'uji-pagar'), false, /situasinya sama dengan "Harbor 1/);
    kanal([film0(1, { pembuka: 'larangan' }), film0(2, { pembuka: 'larangan' })]);
    cek('pembuka sama tiga kali', jl('naskah', 'uji-pagar'), false, /bentuk pembuka "larangan" sudah dipakai/);
    kanal([...JSON.parse(catatanAsli), film0(1, { situasi: e.kanal.situasi })]);
    cek('film lama tidak gugur karena film baru', jl('naskah', 'uji-pagar'), true);
    kanal([]);
    ey({ penonton_dapat: '' });
    cek('tanpa nilai buat penonton', jl('naskah', 'uji-pagar'), false, /penonton_dapat/);
    te({ ...q(), tayang: { ...e.tayang, judul: 'Shocking Lantern Gone Wrong' } });
    cek('judul memancing kaget', jl('naskah', 'uji-pagar'), false, /memancing kaget/);
    te({ ...q(), tayang: { ...e.tayang, judul: 'The Death That Lit a Lantern' } });
    cek('kematian tanpa alasan cerita', jl('naskah', 'uji-pagar'), false, /alasan_kejam/);
    te(e);
    fs.writeFileSync(kn, catatanAsli);
    const daftarCsv = (L) => {
      const f = path.join(T, 'daftar.csv');
      fs.writeFileSync(f, 'tanggal,judul\n' + L.join('\n'));
      return spawnSync(process.execPath, [path.join(SINI, 'kanal.mjs'), 'audit', f], { encoding: 'utf8' });
    };
    cek(
      'audit kanal berulang',
      daftarCsv([
        '2027-01-01,The King Who Lost Gold',
        '2027-01-01,The Girl Who Lost Water',
        '2027-01-01,The Boy Who Lost Fire',
        '2027-01-02,Salt',
      ]),
      true,
      /3 dari 4 judul berangka sama[\s\S]*tiga unggahan atau lebih/,
    );
    cek(
      'audit kanal beragam',
      daftarCsv(['2027-01-01,Salt Remembers', '2027-01-03,Who Fed the Moon?', '2027-01-05,A Door for Two Thieves']),
      true,
      /tidak ada pola/,
    );
    cek('tolak pemilik menaikkan lantai', jl('putusan', 'uji-pagar', 'tolak', 'jelek banget'), true, /Lantai mutu sekarang 83/);
    cek('episode baru ditahan', jl('mulai', 'uji-dua'), false, /belum ditutup/);
    // Pemeriksa video: bola yang bergerak halus lolos, lalu cacat yang sengaja dimasukkan harus ketemu.
    const film = (nama, saring) => {
        const f = path.join(T, nama + '.mp4'),
          r = spawnSync(
            FF,
            [
              '-y',
              '-v',
              'error',
              '-f',
              'lavfi',
              '-i',
              `color=0x304050:s=270x480:r=24:d=4[a];color=0xe0a040:s=70x70:r=24:d=4[b];[a][b]overlay=x='20+t*30':y=90:eval=frame${saring}`,
              '-pix_fmt',
              'yuv420p',
              f,
            ],
            { encoding: 'utf8' },
          );
        if (r.status) throw Error(r.stderr);
        return f;
      },
      video = (f) => spawnSync(process.execPath, [path.join(SINI, 'video.mjs'), f, '--gambar', f + '.jpg'], { encoding: 'utf8' }),
      kotakUji = 'drawbox=x=150:y=200:w=90:h=120:color=white:t=fill';
    cek('gerak halus', video(film('halus', '')), true, /VIDEO BERSIH/);
    cek('benda muncul mendadak', video(film('muncul', `,${kotakUji}:enable='gte(n,48)'`)), true, /detik 2 \(frame 48\): meloncat/);
    cek('benda berkedip satu frame', video(film('satu', `,${kotakUji}:enable='eq(n,60)'`)), true, /frame 60\): berkedip satu frame/);
    cek('pindah shot bukan loncatan', video(film('potong', ",negate=enable='gte(n,48)'")), true, /VIDEO BERSIH/);
    cek('kilat terlalu cepat', video(film('kilat', ",drawbox=color=white:t=fill:enable='lt(mod(n,4),2)'")), false, /kilat terlalu cepat/);
    cek('kilat pelan', video(film('pelan', ",drawbox=color=white:t=fill:enable='lt(mod(n,24),12)'")), true, /0 kilat|VIDEO BERSIH/);
    cek('satu bagian berkelip', video(film('getar', `,${kotakUji}:enable='mod(n,2)*between(n,30,60)'`)), true, /GETAR +detik/);
    const wav = (nama, saring) => {
        const f = path.join(T, nama + '.wav');
        spawnSync(FF, ['-y', '-v', 'error', '-filter_complex', saring, '-ar', '48000', '-t', '4', f]);
        return f;
      },
      // Pengganti ucapan: desis berpita suara orang, dua potong.
      ucap =
        "anoisesrc=c=white:a=0.3:r=48000:seed=3:d=4,highpass=f=400,lowpass=f=2500,volume='between(t,0.5,1.5)+between(t,2.4,3.4)':eval=frame",
      campur = (k) => `${ucap}[v];anoisesrc=c=pink:a=0.3:r=48000:seed=8:d=4,volume=${k}[m];[v][m]amix=2:normalize=0`,
      dengar = (...a) => spawnSync(process.execPath, [path.join(SINI, 'dengar.mjs'), ...a], { encoding: 'utf8' }),
      uw = wav('ucapan', ucap);
    cek('ucapan jelas', dengar(uw, wav('pelan', campur(0.1))), true, /SUARA JELAS: 2 ucapan/);
    cek('musik menutup ucapan', dengar(uw, wav('keras', campur(4))), false, /2 tertutup/);
    cek(
      'ucapan hilang dari campuran',
      dengar(uw, wav('tanpa', 'anoisesrc=c=pink:a=0.3:r=48000:seed=8:d=4')),
      false,
      /tidak ada di campuran/,
    );
    cek('bunyi tepat waktu', dengar(uw, uw, '--detik', '0.5,2.4'), true, /2 kejadian/);
    cek('bunyi meleset', dengar(uw, uw, '--detik', '0.3'), false, /0\.20? detik terlambat|0\.[12]\d detik terlambat/);
    // kirim mengukur ucapan di master: minta jalurnya dulu, lalu menolak yang tertutup musik.
    const master = path.join(T, 'master.mp4'),
      dengarSeri = (c) =>
        spawnSync(process.execPath, [path.join(SINI, 'dengar.mjs'), uw, c, '--seri', 'uji-pagar'], {
          env: { ...process.env, SERI_DIR: T },
          encoding: 'utf8',
        }),
      gabung = (k) =>
        spawnSync(FF, [
          '-y',
          '-v',
          'error',
          '-i',
          path.join(T, 'halus.mp4'),
          '-i',
          wav('m' + k, campur(k)),
          '-c:v',
          'copy',
          '-c:a',
          'aac',
          master,
        ]);
    gabung(4);
    cek('kirim tanpa jalur ucapan', jl('kirim', 'uji-pagar', master), false, /dengar\.mjs .*--seri uji-pagar/);
    cek('jalur ucapan disimpan', dengarSeri(path.join(T, 'pelan.wav')), true, /SUARA JELAS/);
    cek('kirim dengan musik menutup ucapan', jl('kirim', 'uji-pagar', master), false, /di atas musik dan efek/);
    gabung(0.1);
    const jelas = jl('kirim', 'uji-pagar', master);
    cek(
      'kirim dengan ucapan jelas',
      { ...jelas, status: /di atas musik dan efek|dengar\.mjs/.test(jelas.stdout + jelas.stderr) ? 1 : 0 },
      true,
    );
    // Mengubah satu angka: hasilnya benar, dan berkasnya selalu kembali.
    const js = path.join(T, 'film.js'),
      asli = "const kamera = { az: 20, fov: 35 };\nconst waktu = 'sore';\nconst P = [1, 2.5, -3];\n",
      tukang = path.join(T, 'gambar.mjs'),
      ubah = (...a) => spawnSync(process.execPath, [path.join(SINI, 'ubah.mjs'), ...a], { encoding: 'utf8', cwd: T });
    fs.writeFileSync(js, asli);
    fs.writeFileSync(
      tukang,
      `import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const n = +/az: (-?[\\d.]+)/.exec(fs.readFileSync(process.argv[2], 'utf8'))[1]; if (n > 90) process.exit(1);
spawnSync(${JSON.stringify(FF)}, ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'color=black:s=90x160,drawbox=w=' + n + ':color=white:t=fill', '-frames:v', '1', process.argv[3]]);`,
    );
    const utuh = (nama, r, lolos, pola) => {
      cek(nama, r, lolos, pola);
      cek(
        nama + ', berkas kembali',
        { status: fs.readFileSync(js, 'utf8') === asli && !fs.existsSync(js + '.sebelum-coba') ? 0 : 1, stdout: '', stderr: '' },
        true,
      );
    };
    cek('daftar alamat', ubah('lihat', js), true, /1:az=20[\s\S]*2:waktu='sore'[\s\S]*3#3=-3/);
    utuh(
      'coba dua nilai',
      ubah('coba', js, '1:az=40,60', '--ke', 'b.jpg', '--', 'node', tukang, js, 'GAMBAR'),
      true,
      /az=40: 2\d% [\s\S]*az=60: 4\d%/,
    );
    utuh(
      'coba yang tidak berpengaruh',
      ubah('coba', js, '1:fov=50', '--ke', 'b.jpg', '--', 'node', tukang, js, 'GAMBAR'),
      true,
      /TIDAK ADA YANG BERUBAH/,
    );
    utuh('perintahnya gagal', ubah('coba', js, '1:az=99', '--', 'node', tukang, js, 'GAMBAR'), false, /gagal/);
    utuh('angka diganti kata', ubah('simpan', js, '1:az=miring'), false, /berisi angka/);
    fs.writeFileSync(js + '.sebelum-coba', asli);
    fs.writeFileSync(js, 'rusak');
    utuh('percobaan terputus dipulihkan', ubah('lihat', js), true, /dikembalikan/);
    cek('simpan', ubah('simpan', js, '1:az=31', '2:waktu=malam', '3#2=7'), true);
    cek(
      'isi sesudah simpan',
      { status: 0, stdout: fs.readFileSync(js, 'utf8'), stderr: '' },
      true,
      /az: 31, fov: 35[\s\S]*'malam'[\s\S]*\[1, 7, -3\]/,
    );
    if (fs.existsSync(path.join(SINI, 'segel.json'))) {
      const P = path.join(T, 'paket', 'mutu');
      fs.mkdirSync(P, { recursive: true });
      for (const q of ['mutu.mjs', 'video.mjs', 'dengar.mjs', 'kanal.mjs', 'gaya.json'])
        fs.copyFileSync(path.join(SINI, q), path.join(P, q));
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
