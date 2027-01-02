// node mutu/dengar.mjs UCAPAN.wav CAMPURAN.wav|FILM.mp4 [--detik 3.2,7.5] [--seri S] [--plan plan.json] : apakah tiap kalimat terdengar di atas musik dan efek, dan apakah bunyi jatuh di kejadiannya.
// --seri S menyimpan jalur ucapannya di seri-mutu/S/ucapan.flac, dan kirim mengukurnya lagi di master.
// UCAPAN adalah jalur suara orang saja, CAMPURAN adalah hasil jadinya. Yang diukur pita 300 sampai 3400 Hz, tempat kata dikenali.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { cariFfmpeg } from './video.mjs';

const SR = 16000;
const LANGKAH = SR / 100;
// Selisih suara orang dengan semua bunyi lain, dalam dB.
export const TERTUTUP = 4;
const TIPIS = 8;
const GESER_MAKS = 0.08;

function muat(berkas, saring = '') {
  const r = spawnSync(
    cariFfmpeg(),
    ['-v', 'error', '-i', berkas, '-vn', '-ac', '1', '-ar', String(SR), ...(saring ? ['-af', saring] : []), '-f', 'f32le', '-'],
    { maxBuffer: 1e9 },
  );
  if (r.status || !r.stdout?.length) throw Error(`suara tidak terbaca: ${berkas}`);
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~3)));
}
const PITA = 'highpass=f=300,highpass=f=300,lowpass=f=3400,lowpass=f=3400';
const db = (a, b) => 10 * Math.log10((a + 1e-12) / (b + 1e-12));

/** Rentang yang ada orang bicaranya, dipisah di jeda 0,3 detik. Satuannya sepuluh milidetik. */
function kalimat(v) {
  const n = Math.floor(v.length / LANGKAH);
  const e = Float32Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let j = i * LANGKAH; j < (i + 1) * LANGKAH; j++) s += v[j] * v[j];
    return s / LANGKAH;
  });
  const urut = [...e].filter((x) => x > 1e-8).sort((a, b) => a - b);
  if (!urut.length) return { e, batas: 1, hasil: [] };
  const batas = urut[Math.floor(urut.length * 0.9)] * 0.003;
  const hasil = [];
  for (let i = 0; i < n; i++) {
    if (e[i] < batas) continue;
    const a = hasil.at(-1);
    if (a && i - a[1] < 30) a[1] = i + 1;
    else hasil.push([i, i + 1]);
  }
  return { e, batas, hasil: hasil.filter(([a, b]) => b - a >= 20) };
}

/** Geseran tetap antara dua jalur: penyandian video bisa memundurkan suara beberapa milidetik. */
function geseran(v, m, [a, b]) {
  let baik = [0, -Infinity];
  const dari = a * LANGKAH;
  const sampai = Math.min(b * LANGKAH, dari + SR * 3);
  const nilai = (g, lompat) => {
    let s = 0;
    for (let i = dari; i < sampai; i += lompat) s += v[i] * (m[i + g] || 0);
    return s;
  };
  for (let g = -1200; g <= 1200; g++) {
    const s = nilai(g, 3);
    if (s > baik[1]) baik = [g, s];
  }
  return baik[0];
}

/** [{ dari, sampai, selisih }]: selisih adalah berapa dB ucapan di atas bunyi lain. null berarti ucapannya tidak ada di campuran. */
export function cekUcapan(berkasUcapan, berkasCampuran) {
  const v = muat(berkasUcapan, PITA);
  const m = muat(berkasCampuran, PITA);
  const { e, batas, hasil } = kalimat(v);
  if (!hasil.length) throw Error(`tidak ada ucapan di ${berkasUcapan}`);
  const panjang = hasil.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
  const g = geseran(v, m, panjang);
  return hasil.map(([a, b]) => {
    // Pengali dihitung per sepersepuluh detik, karena batas keras di akhir campuran ikut naik turun.
    let suara = 0;
    let lain = 0;
    let vvS = 0;
    let vmS = 0;
    let mmS = 0;
    for (let i = a; i < b; i += 10) {
      let vv = 0;
      let vm = 0;
      let mm = 0;
      for (let k = i; k < Math.min(b, i + 10); k++) {
        if (e[k] < batas * 4) continue;
        for (let j = k * LANGKAH; j < (k + 1) * LANGKAH; j++) {
          const y = m[j + g] || 0;
          vv += v[j] * v[j];
          vm += v[j] * y;
          mm += y * y;
        }
      }
      if (!vv) continue;
      const k = Math.max(0, vm / vv);
      suara += k * k * vv;
      lain += Math.max(0, mm - k * k * vv);
      vvS += vv;
      vmS += vm;
      mmS += mm;
    }
    const mirip = vmS / Math.sqrt(vvS * mmS + 1e-20);
    return { dari: a / 100, sampai: b / 100, selisih: mirip < 0.12 ? null : +db(suara, lain).toFixed(1) };
  });
}

/** Untuk tiap detik yang diminta: bunyi yang mulai paling dekat, dan berapa jauh melesetnya. */
export function cekKejadian(berkasCampuran, detik) {
  const m = muat(berkasCampuran, 'highpass=f=60');
  const n = Math.floor(m.length / LANGKAH);
  const e = Float32Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let j = i * LANGKAH; j < (i + 1) * LANGKAH; j++) s += m[j] * m[j];
    return 10 * Math.log10(s / LANGKAH + 1e-7);
  });
  const naik = (i) => Math.max(e[i], e[i + 1] ?? -70) - Math.max(e[i - 1] ?? -70, e[i - 2] ?? -70, e[i - 3] ?? -70);
  return detik.map((t) => {
    const c = Math.round(t * 100);
    let baik = null;
    for (let i = Math.max(3, c - 30); i <= Math.min(n - 2, c + 30); i++) {
      const u = naik(i);
      if (u >= 5 && (!baik || Math.abs(i - c) < Math.abs(baik - c))) baik = i;
    }
    return { detik: t, meleset: baik === null ? null : (baik - c) / 100 };
  });
}

export const barisUcapan = (q) =>
  q.selisih === null
    ? `detik ${q.dari.toFixed(1)} sampai ${q.sampai.toFixed(1)}: ucapannya tidak ada di campuran`
    : `detik ${q.dari.toFixed(1)} sampai ${q.sampai.toFixed(1)}: ucapan cuma ${q.selisih} dB di atas musik dan efek`;
export const ucapanTertutup = (q) => q.selisih === null || q.selisih < TERTUTUP;

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const isi = process.argv.slice(2);
  const ambil = (nama) => {
    const i = isi.indexOf(nama);
    return i < 0 ? '' : isi.splice(i, 2)[1];
  };
  const detik = ambil('--detik').split(',').filter(Boolean).map(Number);
  const plan = ambil('--plan');
  const seri = ambil('--seri');
  const folder = path.join(process.env.SERI_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../seri-mutu'), seri);
  const [ucapan, campuran] = isi;
  if (![ucapan, campuran].every((f) => f && fs.existsSync(f)) || detik.some(Number.isNaN)) {
    console.log('contoh: node mutu/dengar.mjs ucapan.wav campuran.wav --seri judul-film --detik 3.2,7.5');
    process.exit(1);
  }
  if (seri && !fs.existsSync(path.join(folder, 'episode.json'))) {
    console.log(`film ${seri} belum ada: node mutu/mutu.mjs mulai ${seri}`);
    process.exit(1);
  }
  try {
    if (plan) {
      const p = JSON.parse(fs.readFileSync(plan, 'utf8'));
      detik.push(...p.hits.filter((h) => h.ok).map((h) => +(h.f / 24).toFixed(2)));
    }
    const U = cekUcapan(ucapan, campuran);
    if (seri) spawnSync(cariFfmpeg(), ['-y', '-v', 'error', '-i', ucapan, '-ac', '1', '-ar', String(SR), path.join(folder, 'ucapan.flac')]);
    const buruk = U.filter(ucapanTertutup);
    const tipis = U.filter((q) => !ucapanTertutup(q) && q.selisih < TIPIS);
    for (const q of buruk) console.log(`TERTUTUP ${barisUcapan(q)}`);
    for (const q of tipis) console.log(`TIPIS    ${barisUcapan(q)}`);
    const K = detik.length ? cekKejadian(campuran, detik) : [];
    const lepas = K.filter((q) => q.meleset === null || Math.abs(q.meleset) > GESER_MAKS);
    for (const q of lepas)
      console.log(
        `BUNYI    detik ${q.detik}: ${q.meleset === null ? 'tidak ada bunyi yang mulai di sekitarnya' : `bunyinya ${Math.abs(q.meleset).toFixed(2)} detik ${q.meleset > 0 ? 'terlambat' : 'terlalu cepat'}`}`,
      );
    console.log(
      buruk.length || tipis.length || lepas.length
        ? `${U.length} ucapan: ${buruk.length} tertutup, ${tipis.length} tipis. ${K.length} kejadian: ${lepas.length} tidak pas`
        : `SUARA JELAS: ${U.length} ucapan${K.length ? `, ${K.length} kejadian` : ''}`,
    );
    process.exit(buruk.length || lepas.length ? 1 : 0);
  } catch (e) {
    console.log(e.message);
    process.exit(1);
  }
}
