// node tools/lembar.mjs --scene X --at 0.3,1,2.5 | --per-shot 3 | --momen | --sambungan [--kolom 6] [--size 360x640] [--out out/lembar.png] : still banyak detik jadi satu gambar, dikerjakan paralel.
// --momen: hanya detik yang menentukan cerita (tiap balikan, reaksi, dan puncak). --sambungan: enam gambar di sekitar tiap pindah tempat. Tiap gambar diberi nomor shot dan detiknya; film yang masih berisi kardus dicap PAPAN KASAR.
import './x.mjs';
import { pekerja } from './lingkungan.mjs';
import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { shotDi, detikMomen } from './momen.mjs';
const { values: a } = parseArgs({
  options: {
    scene: { type: 'string' },
    at: { type: 'string' },
    'per-shot': { type: 'string' },
    momen: { type: 'boolean', default: false },
    sambungan: { type: 'boolean', default: false },
    pasang: { type: 'boolean', default: false },
    kolom: { type: 'string', default: '6' },
    size: { type: 'string', default: '360x640' },
    lebar: { type: 'string', default: '300' },
    out: { type: 'string', default: 'out/lembar.png' },
  },
});
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!a.scene) {
  console.error('Pakai --scene NAMA');
  process.exit(2);
}
const F = await import(pathToFileURL(join(root, 'scenes', a.scene + '.js'))),
  { SHOTS, ADEGAN, meta } = F,
  k = +(a['per-shot'] ?? 3),
  bulat = (x) => Math.round(x * meta.fps) / meta.fps;
// Per shot dihitung dari ADEGAN, bukan dari take.
const G = ADEGAN ? ADEGAN.map(([x], i) => ['', x, ADEGAN[i + 1]?.[0] ?? meta.duration]) : SHOTS,
  jenis = a.at ? 'detik pilihan' : a.momen ? 'momen cerita' : a.sambungan ? 'sambungan' : 'per shot';
const minta = a.at
  ? a.at.split(',').map(Number)
  : a.momen
    ? detikMomen(F)
    : a.sambungan
      ? SHOTS.slice(1).flatMap(([, x]) => [-0.4, -0.15, -0.05, 0.05, 0.15, 0.4].map((d) => x + d))
      : G.flatMap(([, x, y]) => Array.from({ length: k }, (_, i) => x + ((y - x) * (i + 0.5)) / k));
if (!minta.length || minta.some((x) => !(x >= 0 && x < meta.duration))) {
  console.error(
    minta.length ? `--at harus antara 0 dan ${meta.duration}` : 'Film ini tidak punya balikan, reaksi, atau puncak untuk --momen',
  );
  process.exit(2);
}
const T = [...new Set(minta.map((x) => +bulat(x).toFixed(4)))].sort((x, y) => x - y),
  kasar = F.SHOT ? (await import('../engine/film.js')).belumDigambar(F) : [];
const hidup = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};
mkdirSync(join(root, 'out'), { recursive: true });
for (const x of readdirSync(join(root, 'out'))) {
  const m = /^\.lembar-(\d+)$/.exec(x);
  if (m && !hidup(+m[1])) rmSync(join(root, 'out', x), { recursive: true, force: true });
} // sisa dari sesi yang putus
const dir = resolve(root, 'out', '.lembar-' + process.pid),
  out = resolve(a.out);
mkdirSync(dir, { recursive: true });
mkdirSync(dirname(out), { recursive: true });
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const n = Math.min(pekerja(), T.length),
  bagi = Array.from({ length: n }, (_, i) => T.filter((_, j) => j % n === i));
const kode = await Promise.all(
  bagi.map(
    (g) =>
      new Promise((r) =>
        spawn(process.execPath, [join(root, 'tools/render.mjs'), '--scene', a.scene, '--size', a.size, '--at', g.join(','), '--out', dir], {
          stdio: ['ignore', 'ignore', 'inherit'],
        })
          .on('error', () => r(1))
          .on('close', r),
      ),
  ),
);
const P = readdirSync(dir)
  .filter((x) => x.endsWith('.png'))
  .sort();
if (kode.some((x) => x !== 0) || P.length !== T.length) {
  console.error(`Lembar tidak dibuat: ${P.length} dari ${T.length} gambar jadi`);
  process.exit(1);
}
const { createCanvas, loadImage, GlobalFonts } = await import('@napi-rs/canvas');
GlobalFonts.registerFromPath(join(root, 'assets', 'Inter-Bold.otf'), 'Diorama Inter');
const [W, H] = a.size.split('x').map(Number),
  L = +a.lebar,
  t = Math.round((L * H) / W),
  urut = a.pasang ? minta.map((x) => +bulat(x).toFixed(4)) : T,
  kol = Math.min(+a.kolom, urut.length),
  kaki = 26,
  atas = kasar.length ? 34 : 0,
  c = createCanvas(kol * L, atas + Math.ceil(urut.length / kol) * (t + kaki)),
  g = c.getContext('2d');
g.fillStyle = '#17130f';
g.fillRect(0, 0, c.width, c.height);
g.textBaseline = 'middle';
if (kasar.length) {
  g.fillStyle = '#c4532f';
  g.fillRect(0, 0, c.width, atas);
  g.fillStyle = '#fff';
  g.font = '700 17px "Diorama Inter", sans-serif';
  g.fillText(`PAPAN KASAR, ${kasar.length} bagian belum digambar`, 10, atas / 2, c.width - 20);
}
for (let i = 0; i < urut.length; i++) {
  const x = (i % kol) * L,
    y = atas + Math.floor(i / kol) * (t + kaki);
  g.drawImage(await loadImage(join(dir, P[T.indexOf(urut[i])])), x, y, L, t);
  g.fillStyle = '#f3e7d0';
  g.font = '700 15px "Diorama Inter", sans-serif';
  g.fillText(
    `${a.pasang ? (i % 2 ? 'AKIBAT ' : 'SEBAB ') : ''}shot ${shotDi(F, urut[i])}   ${urut[i].toFixed(2)} dtk`,
    x + 8,
    y + t + kaki / 2,
    L - 16,
  );
}
writeFileSync(out, await c.encode('png'));
console.log(out, `${T.length} gambar, ${jenis}. Shot@detik:`, T.map((x) => `${shotDi(F, x)}@${x.toFixed(2)}`).join(' '));
if (kasar.length) console.log(`PAPAN KASAR: belum boleh dinilai sebagai gambar jadi. ${kasar.slice(0, 3).join('; ')}`);
process.exit(0);
