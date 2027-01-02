// node mutu/video.mjs FILM.mp4 [--gambar loncat.jpg] : mencari kilat yang terlalu cepat, benda atau pose yang meloncat, kamera yang terlalu kencang, dan gambar yang bergetar, di video apa pun (pratinjau, draft, atau master).
// KILAT: lebih dari tiga kedipan dalam satu detik di seperempat layar atau lebih. Ini menahan kirim.
// LONCAT: bagian gambar berubah mendadak dalam satu frame padahal sekitarnya tenang. Pergantian shot tidak dihitung, dan yang lebih kecil dari 2% layar (kedipan mata, hujan) dilewati. Tiap temuan dilihat gambarnya.
// CEPAT: seluruh gambar bergeser lebih dari sepersepuluh lebar layar tiap frame, enam frame atau lebih. Mata tidak sempat membaca apa pun.
// GETAR: bagian gambar terang gelap bergantian tiap frame, delapan frame atau lebih: tekstur berkelip, permukaan berebut tempat, atau kamera gemetar.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SINI = path.dirname(fileURLToPath(import.meta.url));
const AKAR = path.resolve(SINI, '..');
const G = JSON.parse(fs.readFileSync(path.join(SINI, 'gaya.json'), 'utf8'));

// Gambar dikecilkan jadi kotak-kotak. Satu kotak adalah rata-rata 1/18 x 1/32 layar.
const KOLOM = 18;
const BARIS = 32;
const PETA = KOLOM * BARIS;
const KEDIP_MAKS = 3;
const LUAS_KILAT = 0.25;
// Perubahan yang lebih kecil dari ini biasanya kedipan mata, mulut, atau hujan.
const LUAS_LONCAT = 0.02;
// Untuk mengukur geseran kamera dan getaran, gambarnya perlu lebih halus dan cukup terang gelapnya.
const LEBAR = 54;
const TINGGI = 96;
const GESER = 6;
// Gaya yang seluruhnya dari mata tokoh menoleh lebih cepat daripada kamera biasa, jadi batasnya ada di gaya.json.
const LAMA_CEPAT = G.lamaCepat || 6;
const LAMA_GETAR = 8;
const LUAS_GETAR = 0.02;

export function cariFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  if (!spawnSync('ffmpeg', ['-version']).error) return 'ffmpeg';
  for (const d of [AKAR, path.join(AKAR, 'mesin')]) {
    try {
      const p = createRequire(path.join(d, 'x.js'))('ffmpeg-static');
      if (p) return p;
    } catch {
      /* paket ini tidak memakainya */
    }
  }
  throw Error('ffmpeg tidak ketemu. Pasang paket ffmpeg, atau isi FFMPEG=/jalur/ffmpeg');
}

function bacaFrame(film) {
  const ffmpeg = cariFfmpeg();
  const info = spawnSync(ffmpeg, ['-hide_banner', '-i', film], { encoding: 'utf8' }).stderr || '';
  const fps = Number(/([\d.]+) fps/.exec(info)?.[1] || 0);
  const r = spawnSync(
    ffmpeg,
    ['-v', 'error', '-i', film, '-an', '-vf', `scale=${KOLOM}:${BARIS}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
    { maxBuffer: 1e9 },
  );
  const jumlah = Math.floor((r.stdout?.length || 0) / (PETA * 3));
  if (r.status || !fps || jumlah < 3) throw Error(`video tidak terbaca: ${film}`);
  return { data: r.stdout, jumlah, fps };
}

function bacaTerang(film) {
  const r = spawnSync(
    cariFfmpeg(),
    ['-v', 'error', '-i', film, '-an', '-vf', `scale=${LEBAR}:${TINGGI}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
    { maxBuffer: 1e9 },
  );
  if (r.status || !r.stdout?.length) throw Error(`video tidak terbaca: ${film}`);
  return { terang: r.stdout, jumlah: Math.floor(r.stdout.length / (LEBAR * TINGGI)) };
}

// Geseran seluruh gambar dari satu frame ke frame berikutnya, dalam kotak kecil. null kalau tidak ada geseran yang cocok (pergantian shot).
function geseran(terang, f) {
  const A = (f - 1) * LEBAR * TINGGI;
  const B = f * LEBAR * TINGGI;
  const nilai = (dx, dy) => {
    let s = 0;
    let n = 0;
    for (let y = Math.max(4, 4 + dy); y < Math.min(TINGGI - 20, TINGGI - 20 + dy); y += 2)
      for (let x = Math.max(0, dx); x < Math.min(LEBAR, LEBAR + dx); x += 2) {
        s += Math.abs(terang[B + y * LEBAR + x] - terang[A + (y - dy) * LEBAR + x - dx]);
        n++;
      }
    return s / n;
  };
  const diam = nilai(0, 0);
  if (diam < 4) return [0, 0];
  let baik = [0, 0, diam];
  const coba = (dx, dy) => {
    const s = nilai(dx, dy);
    if (s < baik[2]) baik = [dx, dy, s];
  };
  for (let dy = -18; dy <= 18; dy += 3) for (let dx = -21; dx <= 21; dx += 3) coba(dx, dy);
  const [x, y] = baik;
  for (let dy = y - 2; dy <= y + 2; dy++) for (let dx = x - 2; dx <= x + 2; dx++) coba(dx, dy);
  return baik[2] < diam * 0.6 ? baik.slice(0, 2) : diam > 20 ? null : [0, 0];
}

const detik2 = (f, fps) => +(f / fps).toFixed(2);

/** Rentang kamera terlalu kencang untuk dilihat. Satu dua frame sapuan cepat dibiarkan. */
export function cariCepat({ terang, jumlah }, fps) {
  const hasil = [];
  let mulai = 0;
  let puncak = 0;
  let lalu = [0, 0];
  const tutup = (f) => {
    if (mulai && f - mulai >= LAMA_CEPAT)
      hasil.push({ jenis: 'cepat', frame: mulai, sampai: f - 1, detik: detik2(mulai, fps), akhir: detik2(f, fps), geser: puncak / LEBAR });
    mulai = 0;
    puncak = 0;
  };
  for (let f = 1; f < jumlah; f++) {
    const g = geseran(terang, f) || [0, 0];
    const v = Math.hypot(...g);
    if (v < GESER || (mulai && g[0] * lalu[0] + g[1] * lalu[1] < 0)) tutup(f);
    if (v >= GESER) {
      mulai ||= f;
      puncak = Math.max(puncak, v);
    }
    lalu = g;
  }
  tutup(jumlah);
  return hasil;
}

/** Rentang dan tempat gambar naik turun terangnya tiap frame. */
export function cariGetar({ terang, jumlah }, fps) {
  const n = LEBAR * TINGGI;
  const urut = new Uint16Array(n);
  const arah = new Int8Array(n);
  const hasil = [];
  for (let f = 1; f < jumlah; f++) {
    const kena = [];
    for (let c = 0; c < n; c++) {
      const d = terang[f * n + c] - terang[(f - 1) * n + c];
      const a = d >= 5 ? 1 : d <= -5 ? -1 : 0;
      urut[c] = a && a === -arah[c] ? urut[c] + 1 : 0;
      arah[c] = a;
      if (urut[c] >= LAMA_GETAR - 1) kena.push(c);
    }
    if (kena.length < n * LUAS_GETAR) continue;
    const X = kena.map((c) => c % LEBAR);
    const Y = kena.map((c) => Math.floor(c / LEBAR));
    const kotak = [Math.min(...X) / LEBAR, Math.min(...Y) / TINGGI, (Math.max(...X) + 1) / LEBAR, (Math.max(...Y) + 1) / TINGGI];
    const a = hasil.at(-1);
    if (a && f - a.sampai < LAMA_GETAR) {
      a.sampai = f;
      a.akhir = detik2(f, fps);
      a.luas = Math.max(a.luas, kena.length / n);
    } else {
      const m = f - LAMA_GETAR;
      hasil.push({ jenis: 'getar', frame: m, sampai: f, detik: detik2(m, fps), akhir: detik2(f, fps), luas: kena.length / n, kotak });
    }
  }
  return hasil;
}

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

// Mencatat [frame, arah] tempat nilai berbalik arah sebesar `beda` atau lebih.
function balikan(nilai, jumlah, beda, boleh) {
  const hasil = [];
  let puncak = nilai(0);
  let arah = 0;
  for (let f = 1; f < jumlah; f++) {
    const v = nilai(f);
    if (arah !== 0 && (v - puncak) * arah > 0) puncak = v;
    else if (Math.abs(v - puncak) >= beda && boleh(v, puncak)) {
      arah = Math.sign(v - puncak);
      hasil.push([f, arah]);
      puncak = v;
    }
  }
  return hasil;
}

/** Rentang detik yang berkedip lebih dari tiga kali per detik di seperempat layar atau lebih, serempak. */
export function cariKilat({ data, jumlah, fps }) {
  const lebar = Math.max(1, Math.round(fps));
  const hasil = [];
  const warna = (f, c, k) => LINEAR[data[(f * PETA + c) * 3 + k]];
  const terang = (f, c) => 0.2126 * warna(f, c, 0) + 0.7152 * warna(f, c, 1) + 0.0722 * warna(f, c, 2);
  const merah = (f, c) => {
    const [r, g, b] = [warna(f, c, 0), warna(f, c, 1), warna(f, c, 2)];
    return r / (r + g + b + 1e-6) >= 0.8 ? Math.max(0, r - g - b) : 0;
  };
  for (const [ukur, beda, boleh] of [
    [terang, 0.1, (a, b) => Math.min(a, b) < 0.8],
    [merah, 0.0625, () => true],
  ]) {
    // Berapa kotak yang berbalik naik dan turun di tiap frame. Kamera yang bergeser membalik kotak tidak serempak.
    const naik = new Uint16Array(jumlah);
    const turun = new Uint16Array(jumlah);
    for (let c = 0; c < PETA; c++) for (const [f, arah] of balikan((q) => ukur(q, c), jumlah, beda, boleh)) (arah > 0 ? naik : turun)[f]++;
    const serempak = (L, f) => (L[f - 1] || 0) + L[f] + (L[f + 1] || 0) >= PETA * LUAS_KILAT;
    const urut = [];
    let arah = 0;
    for (let f = 1; f < jumlah; f++) {
      const a = serempak(naik, f) && naik[f] >= turun[f] ? 1 : serempak(turun, f) ? -1 : 0;
      if (a && a !== arah) {
        arah = a;
        urut.push(f);
      }
    }
    const perlu = KEDIP_MAKS * 2 + 1;
    for (let i = perlu - 1; i < urut.length; i++) {
      const dari = urut[i - perlu + 1] / fps;
      const sampai = urut[i] / fps;
      if (urut[i] - urut[i - perlu + 1] >= lebar) continue;
      const a = hasil.at(-1);
      if (a && dari - a.sampai < 0.5 && dari >= a.dari) a.sampai = sampai;
      else hasil.push({ dari, sampai });
    }
  }
  return hasil;
}

/** Detik tempat sebagian gambar berubah mendadak satu frame. Subtitle yang muncul dan hilang tidak dihitung. */
export function cariLoncat({ data, jumlah, fps }, jalur = G.jalurTeks || []) {
  const beda = (a, b, c) => {
    const i = (a * PETA + c) * 3;
    const j = (b * PETA + c) * 3;
    return (Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2])) / 3;
  };
  const D = Array.from({ length: jumlah }, (_, f) => (f ? Float32Array.from({ length: PETA }, (_, c) => beda(f - 1, f, c)) : null));
  const potong = D.map((d) => !!d && d.reduce((n, v) => n + (v > 10), 0) > PETA * 0.5);
  // Subtitle: bidang pendek, di tengah mendatar, di jalur yang dipakai gaya ini.
  const subtitle = ([x0, y0, x1, y1]) =>
    y1 - y0 < 0.17 && Math.abs((x0 + x1) / 2 - 0.5) < 0.12 && jalur.some(([a, b]) => (y0 + y1) / 2 > a && (y0 + y1) / 2 < b);
  const sekitar = (d, c) => {
    let m = 0;
    const x = c % KOLOM;
    const y = Math.floor(c / KOLOM);
    for (let v = Math.max(0, y - 2); v <= Math.min(BARIS - 1, y + 2); v++)
      for (let u = Math.max(0, x - 2); u <= Math.min(KOLOM - 1, x + 2); u++) m = Math.max(m, d[v * KOLOM + u]);
    return m;
  };
  const hasil = [];
  for (let f = 4; f < jumlah - 3; f++) {
    if ([-2, -1, 0, 1, 2].some((k) => potong[f + k])) continue;
    for (const jenis of ['meloncat', 'berkedip satu frame']) {
      const kena = [];
      for (let c = 0; c < PETA; c++) {
        if (D[f][c] < 16) continue;
        if (jenis === 'meloncat') {
          if ([-3, -2, -1, 1, 2, 3].every((k) => sekitar(D[f + k], c) * 3.5 < D[f][c])) kena.push(c);
        } else if (
          D[f + 1][c] > 16 &&
          beda(f - 1, f + 1, c) * 5 < D[f][c] &&
          sekitar(D[f - 1], c) * 3.5 < D[f][c] &&
          sekitar(D[f + 2], c) * 3.5 < D[f][c]
        )
          kena.push(c);
      }
      if (kena.length < PETA * LUAS_LONCAT) continue;
      const X = kena.map((c) => c % KOLOM);
      const Y = kena.map((c) => Math.floor(c / KOLOM));
      const kotak = [Math.min(...X) / KOLOM, Math.min(...Y) / BARIS, (Math.max(...X) + 1) / KOLOM, (Math.max(...Y) + 1) / BARIS];
      if (subtitle(kotak)) continue;
      hasil.push({
        detik: +(f / fps).toFixed(2),
        frame: f,
        jenis,
        luas: kena.length / PETA,
        kotak,
      });
      break;
    }
  }
  return hasil;
}

export function periksaVideo(film) {
  const F = bacaFrame(film);
  const T = bacaTerang(film);
  return { fps: F.fps, kilat: cariKilat(F), loncat: cariLoncat(F), gerak: [...cariCepat(T, F.fps), ...cariGetar(T, F.fps)] };
}

/** Satu baris per temuan: frame sebelum, frame kejadian, dan frame sesudahnya, dengan kotak merah di bagian yang berubah. */
export function gambarLoncat(film, loncat, keluar) {
  const pilih = loncat.slice(0, 12);
  const potongan = pilih.map((q, i) => {
    const [x0, y0, x1, y1] = q.kotak;
    const kotak = `drawbox=x=iw*${x0.toFixed(3)}:y=ih*${y0.toFixed(3)}:w=iw*${(x1 - x0).toFixed(3)}:h=ih*${(y1 - y0).toFixed(3)}:color=red:t=3`;
    return `[0:v]select='between(n\\,${q.frame - 1}\\,${q.frame + 1})',setpts=N/TB,scale=240:-2,${kotak},tile=3x1:padding=6[b${i}]`;
  });
  const susun = pilih.length > 1 ? `;${pilih.map((_, i) => `[b${i}]`).join('')}vstack=inputs=${pilih.length}[o]` : '';
  const r = spawnSync(
    cariFfmpeg(),
    [
      '-y',
      '-v',
      'error',
      '-i',
      film,
      '-filter_complex',
      potongan.join(';') + susun,
      '-map',
      pilih.length > 1 ? '[o]' : '[b0]',
      '-frames:v',
      '1',
      keluar,
    ],
    { encoding: 'utf8' },
  );
  return r.status === 0;
}

export const barisKilat = (q) =>
  `kilat terlalu cepat di detik ${q.dari.toFixed(1)} sampai ${q.sampai.toFixed(1)}: lebih dari ${KEDIP_MAKS} kedipan per detik`;
const letak = ([x0, y0, x1, y1]) =>
  `${y0 + y1 < 0.8 ? 'atas' : y0 + y1 > 1.2 ? 'bawah' : 'tengah'} ${x0 + x1 < 0.8 ? 'kiri' : x0 + x1 > 1.2 ? 'kanan' : ''}`.trim();
const persen = (x) => Math.max(1, Math.round(x * 100));
export const barisLoncat = (q) => `detik ${q.detik} (frame ${q.frame}): ${q.jenis}, ${persen(q.luas)}% layar, ${letak(q.kotak)}`;
export const barisGerak = (q) =>
  q.jenis === 'cepat'
    ? `detik ${q.detik} sampai ${q.akhir}: kamera terlalu kencang, sampai ${persen(q.geser)}% lebar layar tiap frame`
    : `detik ${q.detik} sampai ${q.akhir}: gambar bergetar tiap frame, ${persen(q.luas)}% layar, ${letak(q.kotak)}`;

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const isi = process.argv.slice(2);
  const g = isi.indexOf('--gambar');
  const gambar = g < 0 ? '' : isi.splice(g, 2)[1];
  const film = isi[0];
  if (!film || !fs.existsSync(film)) {
    console.log('contoh: node mutu/video.mjs pratinjau.mp4 --gambar loncat.jpg');
    process.exit(1);
  }
  try {
    const r = periksaVideo(film);
    for (const q of r.kilat) console.log(`KILAT  ${barisKilat(q)}`);
    for (const q of r.loncat) console.log(`LONCAT ${barisLoncat(q)}`);
    for (const q of r.gerak) console.log(`${q.jenis === 'cepat' ? 'CEPAT ' : 'GETAR '} ${barisGerak(q)}`);
    const keluar = gambar || film.replace(/\.[^.]+$/, '') + '-loncat.jpg';
    if (r.loncat.length && gambarLoncat(film, r.loncat, keluar)) console.log(`Gambar sebelum, saat, dan sesudahnya: ${keluar}`);
    console.log(
      r.kilat.length || r.loncat.length || r.gerak.length
        ? `${r.kilat.length} kilat, ${r.loncat.length} loncatan, ${r.gerak.length} gerak yang tidak enak dilihat`
        : 'VIDEO BERSIH: tidak ada kilat, loncatan, kamera terlalu kencang, dan getaran',
    );
    process.exit(r.kilat.length ? 1 : 0);
  } catch (e) {
    console.log(e.message);
    process.exit(1);
  }
}
