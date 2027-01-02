// node tools/render.mjs --scene NAMA --mode still --at 2.5,7 | --mode video --format landscape|portrait [--style jahit] [--size 640x360] [--from 0 --to 18] [--jobs 4] [--out dir]
import './x.mjs';
import { parseArgs } from 'node:util';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pekerja } from './lingkungan.mjs';
import { createHash } from 'node:crypto';
import { gerbang, PRATINJAU } from './gerbang.mjs';
import os from 'node:os';
const { values: a } = parseArgs({
  options: {
    scene: { type: 'string' },
    mode: { type: 'string', default: 'still' },
    at: { type: 'string', default: '0' },
    style: { type: 'string' },
    size: { type: 'string' },
    format: { type: 'string' },
    from: { type: 'string', default: '0' },
    to: { type: 'string' },
    jobs: { type: 'string' },
    out: { type: 'string', default: 'out' },
    name: { type: 'string' },
    worker: { type: 'string' },
    crf: { type: 'string', default: '17' },
    step: { type: 'string', default: '1' },
    wav: { type: 'string' },
  },
});
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  file = join(root, 'scenes', a.scene + '.js');
if (!/^[\w-]+$/.test(a.scene) || !existsSync(file)) {
  console.error(`Adegan "${a.scene}" tidak ada di scenes/`);
  process.exit(2);
}
const mod = await import(pathToFileURL(file)),
  { meta } = mod;
const FORMAT = { landscape: '1920x1080', portrait: '1080x1920' };
if (a.format && !FORMAT[a.format]) {
  console.error('--format harus landscape atau portrait');
  process.exit(2);
}
if (a.mode === 'video' && !a.size && !a.format) {
  console.error('Format belum dipilih. Pilihan: landscape atau portrait? Lalu pakai --format landscape atau --format portrait.');
  process.exit(2);
}
const [W, H] = (a.size ?? FORMAT[a.format ?? 'landscape']).split('x').map(Number);
if (!(W > 0 && H > 0) || W % 2 || H % 2) {
  console.error('Ukuran harus genap, contoh 1280x720');
  process.exit(2);
}
const out = resolve(a.out),
  style = a.style ?? meta.defaultStyle,
  name = a.name ?? `${a.scene}-${style}-${W}x${H}`;
mkdirSync(out, { recursive: true });
const boot = async () => {
  const h = await import('../engine/node-host.js'),
    st = h.createStudio({ width: W, height: H });
  return { h, st, film: mod.create(st, { style }) };
};
if (a.mode === 'still') {
  const { h, st, film } = await boot();
  for (const t of a.at.split(',').map(Number)) {
    const n = Math.round(t * meta.fps);
    film.frame(n);
    const f = join(out, `${name}-f${String(n).padStart(4, '0')}.png`);
    await h.savePNG(st.read(), W, H, f);
    console.log(f);
  }
  process.exit(0);
}
// Video lebih besar dari pratinjau hanya dibuat untuk film yang lolos pemeriksaan. Pratinjau dicap di gambarnya, jadi tidak bisa dikira film jadi.
const pratinjau = Math.min(W, H) <= PRATINJAU;
if (!a.worker && !pratinjau) {
  const g = gerbang(a.scene, a.format ?? (W > H ? 'landscape' : 'portrait'));
  if (!g.lolos) {
    console.error(g.pesan);
    process.exit(4);
  }
}
const capGambar = pratinjau
  ? await (async () => {
      const { createCanvas } = await import('@napi-rs/canvas'),
        g = createCanvas(W, H).getContext('2d'),
        u = Math.round(Math.min(W, H) * 0.062);
      g.font = `700 ${u}px "Diorama Inter", sans-serif`;
      g.textAlign = 'center';
      g.lineWidth = u / 5;
      g.strokeStyle = '#000';
      g.fillStyle = '#fff';
      g.strokeText('PRATINJAU', W / 2, u * 1.6);
      g.fillText('PRATINJAU', W / 2, u * 1.6);
      const d = g.getImageData(0, 0, W, Math.min(H, u * 3)).data;
      return (b) => {
        for (let i = 0; i < d.length; i += 4) {
          const k = (d[i + 3] / 255) * 0.75;
          if (k) for (let c = 0; c < 3; c++) b[i + c] += (d[i + c] - b[i + c]) * k;
        }
        return b;
      };
    })()
  : (b) => b;
const step = +a.step,
  f0 = Math.round(+a.from * meta.fps),
  f1 = Math.round(+(a.to ?? meta.duration) * meta.fps);
if (a.worker) {
  const [i, n] = a.worker.split('/').map(Number),
    all = [];
  for (let f = f0; f < f1; f += step) all.push(f);
  const s = Math.floor((all.length * i) / n),
    e = Math.floor((all.length * (i + 1)) / n),
    { st, film } = await boot();
  const ff = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      `${W}x${H}`,
      '-r',
      String(meta.fps / step),
      '-i',
      '-',
      '-c:v',
      'libx264',
      '-qp',
      '0',
      '-preset',
      'ultrafast',
      '-pix_fmt',
      'yuv444p',
      join(out, `.${name}.${i}.mkv`),
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  for (let k = s; k < e; k++) {
    film.frame(all[k]);
    const b = capGambar(st.read());
    if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((k - s) % 30 === 0) console.log(`pekerja ${i}: ${k - s}/${e - s}`);
  }
  ff.stdin.end();
  process.exit(await new Promise((r) => ff.on('close', r)));
}
const jobs = +(a.jobs ?? pekerja()),
  t0 = Date.now();
const code = await Promise.all(
  Array.from(
    { length: jobs },
    (_, i) =>
      new Promise((r) =>
        spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), '--worker', `${i}/${jobs}`], {
          stdio: 'inherit',
        }).on('close', r),
      ),
  ),
);
if (code.some((k) => k !== 0)) {
  console.error('Ada pekerja yang gagal:', code);
  process.exit(1);
}
const list = join(out, `.${name}.txt`),
  mp4 = join(out, `${name}.mp4`);
writeFileSync(list, Array.from({ length: jobs }, (_, i) => `file '.${name}.${i}.mkv'`).join('\n'));
const args = [
  '-v',
  'error',
  '-y',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  list,
  ...(a.wav ? ['-i', resolve(a.wav), '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
  '-c:v',
  'libx264',
  '-crf',
  a.crf,
  '-preset',
  'medium',
  '-pix_fmt',
  'yuv420p',
  '-colorspace',
  'bt709',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
  '-movflags',
  '+faststart',
  mp4,
];
const rc = await new Promise((r) => spawn('ffmpeg', args, { stdio: 'inherit' }).on('close', r));
if (rc !== 0) process.exit(rc || 1);
const { rmSync } = await import('node:fs');
for (let i = 0; i < jobs; i++) rmSync(join(out, `.${name}.${i}.mkv`));
rmSync(list);
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16);
writeFileSync(
  join(out, `${name}.json`),
  JSON.stringify(
    {
      scene: a.scene,
      style,
      size: [W, H],
      fps: meta.fps / step,
      shots: mod.SHOTS ?? [],
      beats: mod.BEATS ?? [],
      frames: Math.ceil((f1 - f0) / step),
      from: f0,
      detik_render: (Date.now() - t0) / 1000,
      node: process.version,
      cpu: os.cpus()[0].model + ' x' + os.cpus().length,
      waktu: new Date().toISOString(),
      sha: { scene: sha(file), mp4: sha(mp4) },
      audio: a.wav ?? null,
    },
    null,
    1,
  ),
);
console.log(mp4, ((Date.now() - t0) / 1000).toFixed(0) + ' dtk');
