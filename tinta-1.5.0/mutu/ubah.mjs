// Mengubah satu angka di berkas film tanpa membongkar isinya, lalu membandingkan gambarnya.
//   node mutu/ubah.mjs lihat BERKAS [kata]                      : daftar angka dan nilai yang bisa diubah, beserta alamatnya
//   node mutu/ubah.mjs coba BERKAS ALAMAT=NILAI[,NILAI..] -- PERINTAH : gambar lama dan tiap nilai berdampingan. Berkasnya kembali seperti semula.
//   node mutu/ubah.mjs simpan BERKAS ALAMAT=NILAI               : menulis nilainya ke berkas
// Beberapa perintah dipisah tanda +. Di PERINTAH, kata GAMBAR diganti jalur gambar keluaran. Kalau perintahnya menulis ke tempat sendiri: --hasil JALUR.
// --potong x,y,lebar,tinggi (pecahan layar 0 sampai 1) memperbesar satu bagian. --ke banding.jpg : tempat gambar bandingnya.
// Alamat JSON: shots.3.camera.az. Alamat berkas lain: 12:az (nama di baris 12) atau 12#2 (angka kedua di baris 12).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { cariFfmpeg } from './video.mjs';

const ANGKA = /(?<![\w#.])-?(?:\d+\.?\d*|\.\d+)(?![\w.])/g;
const NILAI = /(?<![\w.])([A-Za-z_]\w*)\s*[:=]\s*(-?(?:\d+\.?\d*|\.\d+)(?![\w.])|'[^'\n]*'|"[^"\n]*"|#?[A-Za-z0-9_][\w#.-]*)/g;

const berhenti = (pesan) => {
  console.log(pesan);
  process.exit(1);
};

const isJson = (berkas) => /\.json$/i.test(berkas);

function daunJson(isi, awal = '') {
  if (isi === null || typeof isi !== 'object') return [[awal, isi]];
  return Object.entries(isi).flatMap(([k, v]) => daunJson(v, awal ? `${awal}.${k}` : k));
}

/** Semua [alamat, nilai] di satu berkas. */
export function daftar(berkas, teks) {
  if (isJson(berkas)) return daunJson(JSON.parse(teks));
  return teks.split('\n').flatMap((baris, i) => {
    if (/^\s*(\/\/|# )/.test(baris)) return [];
    const bernama = [...baris.matchAll(NILAI)];
    const jumlah = {};
    const hasil = bernama.map((m) => {
      jumlah[m[1]] = (jumlah[m[1]] || 0) + 1;
      return [`${i + 1}:${m[1]}${jumlah[m[1]] > 1 ? `#${jumlah[m[1]]}` : ''}`, m[2]];
    });
    const milik = (q) => bernama.some((m) => q.index >= m.index && q.index < m.index + m[0].length);
    [...baris.matchAll(ANGKA)].forEach((q, n) => milik(q) || hasil.push([`${i + 1}#${n + 1}`, q[0]]));
    return hasil;
  });
}

const sejenis = (lama, baru, alamat) => {
  const angkaLama = lama !== '' && Number.isFinite(Number(lama));
  if (angkaLama && !Number.isFinite(Number(baru || 'x'))) throw Error(`${alamat} berisi angka (${lama}), jadi "${baru}" tidak bisa`);
};

/** Teks berkas dengan satu nilai diganti. Selain nilai itu, tidak ada huruf yang berubah kecuali di JSON, yang ditulis ulang rapi. */
export function ganti(berkas, teks, alamat, baru) {
  if (isJson(berkas)) {
    const isi = JSON.parse(teks);
    const jalur = alamat.split('.');
    const akhir = jalur.pop();
    const induk = jalur.reduce((a, k) => a?.[k], isi);
    if (induk === null || typeof induk !== 'object' || !Object.hasOwn(induk, akhir))
      throw Error(`alamat ${alamat} tidak ada di ${path.basename(berkas)}`);
    const lama = induk[akhir];
    if (lama !== null && typeof lama === 'object')
      throw Error(`${alamat} berisi daftar. Sebut satu isinya, misalnya ${alamat}.${Object.keys(lama)[0]}`);
    if (typeof lama === 'number') sejenis(lama, baru, alamat);
    if (typeof lama === 'boolean' && !['true', 'false'].includes(baru)) throw Error(`${alamat} berisi true atau false`);
    induk[akhir] = typeof lama === 'number' ? Number(baru) : typeof lama === 'boolean' ? baru === 'true' : baru;
    return JSON.stringify(isi, null, /\n( +|\t)/.exec(teks)?.[1] ?? 2) + (teks.endsWith('\n') ? '\n' : '');
  }
  const m = /^(\d+)(?::([A-Za-z_]\w*))?(?:#(\d+))?$/.exec(alamat);
  if (!m || (!m[2] && !m[3])) throw Error(`alamat "${alamat}" tidak dikenal. Contoh: 12:az atau 12#2`);
  const baris = teks.split('\n');
  const isi = baris[m[1] - 1];
  if (isi === undefined) throw Error(`baris ${m[1]} tidak ada`);
  const cocok = m[2] ? [...isi.matchAll(NILAI)].filter((q) => q[1] === m[2]) : [...isi.matchAll(ANGKA)];
  const q = cocok[(m[3] || 1) - 1];
  if (!q) throw Error(`${alamat} tidak ada. Isi barisnya: ${isi.trim().slice(0, 120)}`);
  const lama = m[2] ? q[2] : q[0];
  const mulai = m[2] ? q.index + q[0].length - lama.length : q.index;
  sejenis(lama, baru, alamat);
  const kutip = /^['"]/.exec(lama)?.[0] || '';
  const tulis = kutip && !baru.startsWith(kutip) ? kutip + baru.replaceAll(kutip, '') + kutip : baru;
  baris[m[1] - 1] = isi.slice(0, mulai) + tulis + isi.slice(mulai + lama.length);
  return baris.join('\n');
}

const sidik = (...x) => crypto.createHash('sha256').update(x.join('\0')).digest('hex').slice(0, 16);

// Rata-rata kotak 48x48 cukup untuk tahu berapa luas layar yang berubah.
function kecil(gambar, saring) {
  const r = spawnSync(
    cariFfmpeg(),
    ['-v', 'error', '-i', gambar, '-frames:v', '1', '-vf', `${saring}scale=48:48:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1e7 },
  );
  if (r.status || r.stdout.length !== 48 * 48 * 3) throw Error(`gambar ${gambar} tidak terbaca`);
  return r.stdout;
}

export function luasBerubah(a, b, saring = '') {
  const [x, y] = [kecil(a, saring), kecil(b, saring)];
  let n = 0;
  for (let i = 0; i < x.length; i += 3) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 6) n++;
  return n / (48 * 48);
}

// Beberapa perintah dipisah tanda + dan berhenti di yang pertama gagal.
const pisah = (perintah) => perintah.reduce((a, p) => (p === '+' ? [...a, []] : [...a.slice(0, -1), [...a.at(-1), p]]), [[]]);

function jalankan(urutan, gambar) {
  let r = { status: 0 };
  for (const u of urutan) {
    const isi = u.map((p) => p.replaceAll('GAMBAR', gambar));
    r = spawnSync(isi[0] === 'node' ? process.execPath : isi[0], isi.slice(1), { encoding: 'utf8', maxBuffer: 1e8 });
    if (r.status !== 0) break;
  }
  return r;
}

function coba(berkas, ubahan, perintah, pilihan) {
  const asli = fs.readFileSync(berkas, 'utf8');
  const cadangan = `${berkas}.sebelum-coba`;
  const beragam = ubahan.filter((u) => u.nilai.length > 1);
  if (beragam.length > 1) throw Error('cuma satu alamat yang boleh punya beberapa nilai');
  const banyak = beragam[0]?.nilai.length || 1;
  const versi = [
    { nama: 'sekarang', teks: asli },
    ...Array.from({ length: banyak }, (_, i) => ({
      nama: ubahan.map((u) => `${u.alamat}=${u.nilai[i] ?? u.nilai[0]}`).join(' '),
      teks: ubahan.reduce((t, u) => ganti(berkas, t, u.alamat, u.nilai[i] ?? u.nilai[0]), asli),
    })),
  ];
  const simpanan = path.join(os.tmpdir(), 'ubah-' + sidik(path.resolve(berkas)));
  fs.mkdirSync(simpanan, { recursive: true });
  const pulihkan = () => {
    fs.writeFileSync(berkas, asli);
    fs.rmSync(cadangan, { force: true });
  };
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP'])
    process.on(s, () => {
      pulihkan();
      process.exit(1);
    });
  fs.writeFileSync(cadangan, asli);
  const gambar = [];
  const urutan = pisah(perintah);
  try {
    for (const v of versi) {
      const jadi = path.join(simpanan, `${sidik(v.teks, perintah.join(' '), pilihan.hasil || '')}.png`);
      fs.writeFileSync(berkas, v.teks);
      // Gambar versi sekarang dipakai lagi kalau berkas dan perintahnya sama, jadi percobaan berikutnya cuma menggambar yang baru.
      if (v.nama !== 'sekarang' || !fs.existsSync(jadi) || Date.now() - fs.statSync(jadi).mtimeMs > 3600e3) {
        const sementara = path.join(simpanan, 'keluar.jpg');
        const sumber = pilihan.hasil || sementara;
        const sebelum = fs.existsSync(sumber) ? fs.statSync(sumber).mtimeMs : 0;
        if (!pilihan.hasil) fs.rmSync(sementara, { force: true });
        const r = jalankan(urutan, sementara);
        const ada = fs.existsSync(sumber) && fs.statSync(sumber).mtimeMs !== sebelum;
        if (r.status !== 0 || !ada)
          throw Error(
            `perintahnya gagal untuk "${v.nama}"${ada ? '' : ', gambarnya tidak jadi'}:\n${`${r.stdout || ''}${r.stderr || r.error || ''}`
              .trim()
              .split('\n')
              .filter((b, i, L) => i < 6 || i > L.length - 7)
              .join('\n')}`,
          );
        const k = spawnSync(cariFfmpeg(), ['-y', '-v', 'error', '-i', sumber, '-frames:v', '1', jadi], { encoding: 'utf8' });
        if (k.status) throw Error(`gambar ${sumber} tidak terbaca`);
      }
      gambar.push(jadi);
    }
  } finally {
    pulihkan();
    // Perintah persiapan dijalankan sekali lagi supaya berkas turunannya kembali cocok dengan isi aslinya.
    if (urutan.length > 1) jalankan(urutan.slice(0, -1), '');
  }
  const [x, y, l, t] = pilihan.potong || [0, 0, 1, 1];
  const saring = `crop=iw*${l}:ih*${t}:iw*${x}:ih*${y},`;
  versi.forEach((v, i) => {
    if (!i) return;
    const luas = luasBerubah(gambar[0], gambar[i], saring);
    console.log(
      `${v.nama}: ${luas ? `${(luas * 100).toFixed(luas < 0.1 ? 1 : 0)}% gambar berubah` : 'TIDAK ADA YANG BERUBAH. Alamat itu tidak berpengaruh di gambar ini'}`,
    );
  });
  const ke = pilihan.ke || 'banding.jpg';
  const r = spawnSync(
    cariFfmpeg(),
    [
      '-y',
      '-v',
      'error',
      ...gambar.flatMap((g) => ['-i', g]),
      '-filter_complex',
      `${gambar.map((_, i) => `[${i}:v]${saring}scale=-2:900,pad=iw+12:ih:0:0:white[g${i}]`).join(';')};${gambar.map((_, i) => `[g${i}]`).join('')}hstack=inputs=${gambar.length}[o]`,
      '-map',
      '[o]',
      '-frames:v',
      '1',
      '-q:v',
      '3',
      ke,
    ],
    { encoding: 'utf8' },
  );
  if (r.status) throw Error(`gambar banding tidak jadi: ${r.stderr.slice(0, 200)}`);
  console.log(
    `Dari kiri: ${versi.map((v) => v.nama).join(' | ')}\nGambar: ${ke}\n${berkas} tidak berubah. Yang dipilih ditulis dengan: simpan`,
  );
}

if (process.argv[1] && path.basename(process.argv[1]) === 'ubah.mjs') {
  const semua = process.argv.slice(2);
  const batas = semua.indexOf('--');
  const perintah = batas < 0 ? [] : semua.slice(batas + 1);
  const isi = batas < 0 ? semua : semua.slice(0, batas);
  const pilihan = {};
  for (const nama of ['hasil', 'potong', 'ke']) {
    const i = isi.indexOf(`--${nama}`);
    if (i >= 0) pilihan[nama] = isi.splice(i, 2)[1];
  }
  const [mode, berkas, ...sisa] = isi;
  if (!['lihat', 'coba', 'simpan'].includes(mode) || !berkas || !fs.existsSync(berkas))
    berhenti(`${berkas && !fs.existsSync(berkas) ? `berkas ${berkas} tidak ada\n` : ''}contoh: node mutu/ubah.mjs lihat BERKAS [kata]`);
  if (fs.existsSync(`${berkas}.sebelum-coba`)) {
    fs.renameSync(`${berkas}.sebelum-coba`, berkas);
    console.log(`Percobaan sebelumnya terputus. ${berkas} dikembalikan ke isi semula.`);
  }
  try {
    const teks = fs.readFileSync(berkas, 'utf8');
    if (mode === 'lihat') {
      const cari = sisa.join(' ').toLowerCase();
      const L = daftar(berkas, teks).filter(([a, v]) => !cari || `${a} ${v}`.toLowerCase().includes(cari));
      const baris = teks.split('\n');
      let lalu = '';
      for (const [a, v] of L.slice(0, 200)) {
        const no = isJson(berkas) ? '' : /^\d+/.exec(a)[0];
        if (no !== lalu) console.log(`\nbaris ${no}: ${baris[no - 1].trim().slice(0, 160)}`);
        lalu = no;
        console.log(`  ${a}=${String(v).slice(0, 80)}`);
      }
      if (L.length > 200) console.log(`... ${L.length - 200} lagi. Tambahkan kata pencari`);
      process.exit(0);
    }
    const ubahan = sisa.map((s) => {
      const i = s.indexOf('=');
      if (i < 1) throw Error(`"${s}" harus berbentuk ALAMAT=NILAI`);
      const nilai = s.slice(i + 1);
      return { alamat: s.slice(0, i), nilai: mode === 'coba' ? nilai.split(',') : [nilai] };
    });
    if (!ubahan.length) throw Error('sebutkan ALAMAT=NILAI');
    if (mode === 'simpan') {
      fs.writeFileSync(
        berkas,
        ubahan.reduce((t, u) => ganti(berkas, t, u.alamat, u.nilai[0]), teks),
      );
      console.log(`${berkas} ditulis: ${sisa.join(' ')}. Gambar yang sudah dinilai perlu dinilai lagi`);
    } else {
      if (!perintah.length) throw Error('tulis perintah gambarnya sesudah --');
      if (pilihan.potong) {
        pilihan.potong = pilihan.potong.split(',').map(Number);
        const [x, y, l, t] = pilihan.potong;
        if (pilihan.potong.length !== 4 || !(x >= 0 && y >= 0 && l > 0 && t > 0 && x + l <= 1 && y + t <= 1))
          throw Error('--potong x,y,lebar,tinggi dalam pecahan layar, misalnya 0.3,0.2,0.4,0.3');
      }
      coba(berkas, ubahan, perintah, pilihan);
    }
  } catch (e) {
    berhenti(e.message);
  }
}
