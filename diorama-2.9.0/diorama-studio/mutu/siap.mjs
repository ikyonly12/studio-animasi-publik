// node mutu/siap.mjs : memeriksa apakah komputer ini punya semua yang dipakai paket, lalu menguji mesinnya.
// Cuma memeriksa. Tidak memasang dan tidak mengunduh apa pun. Cara memasang ada di README.md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SINI = path.dirname(fileURLToPath(import.meta.url));
const AKAR = path.resolve(SINI, '..');
const BUTUH = JSON.parse(fs.readFileSync(path.join(SINI, 'gaya.json'), 'utf8')).butuh;
const PAKET = path.join(AKAR, BUTUH.npm);
const hasil = [];

function jalankan(program, isi, opsi = {}) {
  const r = spawnSync(program, isi, { encoding: 'utf8', maxBuffer: 1e8, timeout: 600000, ...opsi });
  return { lulus: !r.error && r.status === 0, teks: String(r.stdout || '') + String(r.stderr || '') };
}

function catat(keadaan, nama, isi, saran = '') {
  hasil.push(keadaan);
  const tanda = keadaan === true ? 'OK    ' : keadaan === null ? 'CATAT ' : 'KURANG';
  console.log(`${tanda} ${nama}: ${isi}${keadaan === false && saran ? `\n         ${saran}` : ''}`);
}

// Membuka halaman kosong, menggambar satu titik merah dengan WebGL2, lalu membacanya kembali.
async function browserJalan(program) {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'siap-'));
  const p = spawn(
    program,
    [
      '--headless=new',
      '--no-sandbox',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--remote-debugging-port=0',
      `--user-data-dir=${profil}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'], detached: process.platform !== 'win32' },
  );
  const gambar = `(() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false;
    g.clearColor(1, 0, 0, 1); g.clear(16384); const p = new Uint8Array(4); g.readPixels(0, 0, 1, 1, 6408, 5121, p); return p[0] === 255; })()`;
  let ws;
  let keluaran = '';
  const jawaban = new Promise((selesai) => {
    setTimeout(() => selesai(false), 30000).unref();
    p.on('error', () => selesai(false));
    p.on('exit', () => selesai(false));
    p.stderr.on('data', (x) => {
      keluaran += x;
      const alamat = keluaran.match(/ws:\/\/\S+/);
      if (!alamat || ws) return;
      ws = new WebSocket(alamat[0]);
      const kirim = (id, method, params, sessionId) => ws.send(JSON.stringify({ id, method, params, sessionId }));
      ws.onerror = () => selesai(false);
      ws.onopen = () => kirim(1, 'Target.createTarget', { url: 'about:blank' });
      ws.onmessage = (e) => {
        const o = JSON.parse(e.data);
        if (o.id === 1) kirim(2, 'Target.attachToTarget', { targetId: o.result.targetId, flatten: true });
        if (o.id === 2) kirim(3, 'Runtime.evaluate', { expression: gambar }, o.result.sessionId);
        if (o.id === 3) selesai(o.result?.result?.value === true);
      };
    });
  });
  const lulus = await jawaban;
  ws?.close();
  try {
    if (process.platform === 'win32') p.kill();
    else process.kill(-p.pid, 'SIGKILL');
  } catch {
    /* sudah berhenti */
  }
  await new Promise((r) => setTimeout(r, 300));
  fs.rmSync(profil, { recursive: true, force: true, maxRetries: 3 });
  const pustaka = keluaran.match(/error while loading shared libraries: (\S+?):/);
  return { lulus, sebab: pustaka ? `pustaka ${pustaka[1]} belum ada` : 'tidak bisa menggambar WebGL2' };
}

async function cariBrowser() {
  const calon = [
    process.env.CHROME,
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter((f) => f && fs.existsSync(f));
  if (calon.length) return calon[0];
  try {
    const berkas = createRequire(path.join(PAKET, 'x.js')).resolve('@sparticuz/chromium');
    return await (await import(pathToFileURL(berkas).href)).default.executablePath();
  } catch {
    return '';
  }
}

// 1. Node
const versi = Number(process.versions.node.split('.')[0]);
const ditolak = BUTUH.nodeTolak || [];
catat(
  versi >= 22 && !ditolak.includes(versi),
  'Node.js',
  process.versions.node,
  `perlu ${ditolak.length ? '22, 24, atau 26' : '22 atau lebih baru'}`,
);

// 2. ffmpeg dan ffprobe
const adaFf = jalankan('ffmpeg', ['-version']).lulus && jalankan('ffprobe', ['-version']).lulus;
const penyandi = adaFf ? jalankan('ffmpeg', ['-hide_banner', '-encoders']).teks : '';
const saringan = adaFf ? jalankan('ffmpeg', ['-hide_banner', '-filters']).teks : '';
const kurangFf = [
  !/libx264/.test(penyandi) && 'libx264',
  !/ aac /.test(penyandi) && 'aac',
  !/ (ass|subtitles) /.test(saringan) && 'libass',
].filter(Boolean);
catat(
  adaFf && !kurangFf.length,
  'ffmpeg',
  !adaFf ? 'tidak ada' : kurangFf.length ? `tanpa ${kurangFf.join(', ')}` : 'lengkap',
  'paket sistem: ffmpeg',
);

// 3. Python
const python = ['python3', 'python'].find((c) => jalankan(c, ['-c', 'import sys; assert sys.version_info >= (3, 10)']).lulus);
const modul = BUTUH.pyModul || [];
const kurangPy = python
  ? jalankan(python, [
      '-c',
      `import importlib.util as u; print(",".join(n for n in ${JSON.stringify(modul)} if u.find_spec(n) is None))`,
    ]).teks.trim()
  : modul.join(',');
if (modul.length)
  catat(
    !!python && !kurangPy,
    'Python',
    !python ? 'tidak ada' : kurangPy ? `modul ${kurangPy} belum ada` : jalankan(python, ['--version']).teks.trim(),
    'paket sistem yang disebut di README.md, atau requirements.txt',
  );

// 4. Paket npm
let paketSah = false;
try {
  const kunci = JSON.parse(fs.readFileSync(path.join(PAKET, 'package-lock.json'), 'utf8')).packages;
  const nama = Object.keys(kunci['']?.dependencies || {}).concat(Object.keys(kunci['']?.devDependencies || {}));
  paketSah = nama.every(
    (n) =>
      JSON.parse(fs.readFileSync(path.join(PAKET, 'node_modules', n, 'package.json'), 'utf8')).version ===
      kunci[`node_modules/${n}`].version,
  );
} catch {
  /* belum terpasang */
}
catat(
  paketSah,
  'Paket npm',
  paketSah ? 'sesuai package-lock.json' : 'belum terpasang',
  `npm ci${BUTUH.npm === '.' ? '' : ` di folder ${BUTUH.npm}/`}`,
);

// 5. Browser
if (BUTUH.chrome) {
  const program = await cariBrowser();
  const r = program ? await browserJalan(program) : { lulus: false, sebab: 'tidak ditemukan' };
  catat(
    r.lulus,
    'Browser',
    r.lulus ? `menggambar WebGL2 (${program})` : r.sebab,
    'npm ci memasang Chromium; paket sistem libnss3 melengkapinya. Browser lain: variabel CHROME dan CHROME_PATH',
  );
}

// 6. Komputer
const inti = os.availableParallelism?.() ?? os.cpus().length;
let sisa = 0;
try {
  const s = fs.statfsSync(AKAR);
  sisa = (s.bavail * s.bsize) / 1e9;
} catch {
  /* tidak bisa dibaca */
}
catat(
  sisa > 3 || !sisa ? true : sisa > 1 ? null : false,
  'Komputer',
  `${inti} inti, memori ${(os.totalmem() / 1e9).toFixed(0)} GB, sisa disk ${sisa.toFixed(0)} GB`,
  'perlu 3 GB',
);

// 7. Uji paket ini
const uji = [['Uji mutu', ['mutu/mutu-uji.mjs']], ...(BUTUH.uji || [])];
if (hasil.includes(false)) console.log('\nUji mesin dilewati sampai yang kurang terpasang.');
else
  for (const [nama, isi] of uji) {
    const mulai = Date.now();
    const r = jalankan(process.execPath, isi, { cwd: AKAR });
    catat(
      r.lulus,
      nama,
      r.lulus ? `lulus, ${((Date.now() - mulai) / 1000).toFixed(0)} detik` : `\n${r.teks.trim().split('\n').slice(-12).join('\n')}`,
    );
  }

const kurang = hasil.filter((x) => x === false).length;
console.log(kurang ? `\nBELUM SIAP: ${kurang} hal` : '\nSIAP');
process.exit(kurang ? 1 : 0);
