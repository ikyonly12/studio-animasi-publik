// Wrapper shard GitHub Actions untuk cicil.mjs: bagi potongan antar runner, gabung dengan sidik yang sama.
// node tools/shard.mjs plan  --scene X --size 270x480
// node tools/shard.mjs piece --scene X --size 270x480 --id I --total N --out DIR
// node tools/shard.mjs join  --scene X --size 270x480 --out DIR   (DIR berisi semua p*.mp4 dari shard)
// join menulis potongan.json (versi 2, kunci sidikFilm, isi sha, frame) lalu menjalankan cicil.mjs;
// cicil memakai ulang potongan yang sah dan hanya menggabungkan. Potongan hilang/rusak = cicil render ulang potongan itu saja.
import './diorama-studio/tools/x.mjs';
import { parseArgs } from 'node:util';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { AKAR, sha, sidikFilm } from './diorama-studio/tools/sidik.mjs';
import { bacaMedia } from './diorama-studio/tools/awasi.mjs';

const mode = process.argv[2];
const { values: a } = parseArgs({ args: process.argv.slice(3), options: {
  scene: { type: 'string' }, size: { type: 'string' }, format: { type: 'string' },
  id: { type: 'string', default: '0' }, total: { type: 'string', default: '40' },
  out: { type: 'string' }, wav: { type: 'string' }, jobs: { type: 'string', default: '2' },
} });
const berkas = join(AKAR, 'scenes', `${a.scene}.js`);
if (!/^[\w-]+$/.test(a.scene ?? '') || !existsSync(berkas) || (!a.size && !a.format)) { console.error('Pakai --scene NAMA dan --size WxH atau --format portrait|landscape'); process.exit(2); }
const F = await import(pathToFileURL(berkas)), { meta, SHOTS } = F;
const P = SHOTS.flatMap(([, x, y], i) => { const k = Math.max(1, Math.ceil((y - x) / 6)); return Array.from({ length: k }, (_, j) => ({ nama: `p${String(i + 1).padStart(2, '0')}${k > 1 ? 'abcdefghijklmnop'[j] : ''}`, shot: i + 1, a: Math.round((x + (y - x) * j / k) * meta.fps), b: Math.round((x + (y - x) * (j + 1) / k) * meta.fps) })); });
const S = sidikFilm(berkas, F, P, a.size ?? a.format);
P.forEach((p, i) => { p.kunci = S.kunci[i]; });
const out = resolve(a.out ?? join(AKAR, 'out', a.scene));
mkdirSync(out, { recursive: true });

if (mode === 'plan') {
  console.log(JSON.stringify({ scene: a.scene, durasi: meta.duration, fps: meta.fps, potongan: P.length, nama: P.map(p => p.nama) }));
} else if (mode === 'piece') {
  const id = +a.id, total = +a.total;
  const mine = P.filter((_, i) => i % total === id);
  console.log(`shard ${id}/${total}: ${mine.length} potongan (${mine.map(p => p.nama).join(',') || 'kosong'})`);
  for (const p of mine) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [join(AKAR, 'tools/render.mjs'), '--scene', a.scene, '--mode', 'video',
      ...(a.size ? ['--size', a.size] : ['--format', a.format]),
      '--from', String(p.a / meta.fps), '--to', String(p.b / meta.fps),
      '--jobs', a.jobs, '--crf', '14', '--out', out, '--name', p.nama], { stdio: 'inherit' });
    if (r.status !== 0) { console.error(`potongan ${p.nama} gagal (exit ${r.status})`); process.exit(1); }
    const m = bacaMedia(join(out, p.nama + '.mp4'));
    if (!m.ok || m.frame !== p.b - p.a) { console.error(`potongan ${p.nama}: ${m.sebab ?? m.frame + ' frame, seharusnya ' + (p.b - p.a)}`); process.exit(1); }
    console.log(`${p.nama} jadi ${m.frame} frame, ${((Date.now() - t0) / 1000).toFixed(0)} detik`);
  }
} else if (mode === 'join') {
  const jadi = {}; let hilang = [];
  for (const p of P) {
    const f = join(out, p.nama + '.mp4');
    if (!existsSync(f)) { hilang.push(p.nama); continue; }
    const m = bacaMedia(f);
    if (!m.ok || m.frame !== p.b - p.a) { hilang.push(p.nama + '(rusak)'); continue; }
    jadi[p.nama] = { kunci: p.kunci, frame: m.frame, isi: sha(readFileSync(f)) };
  }
  console.log(`potongan sah ${Object.keys(jadi).length}/${P.length}${hilang.length ? ', hilang/rusak: ' + hilang.join(',') : ''}`);
  writeFileSync(join(out, 'potongan.json'), JSON.stringify({ versi: 2, jadi }, null, 1));
  const r = spawnSync(process.execPath, [join(AKAR, 'tools/cicil.mjs'), '--scene', a.scene,
    ...(a.size ? ['--size', a.size] : ['--format', a.format]),
    ...(a.wav ? ['--wav', resolve(a.wav)] : []), '--menit', '30', '--out', out], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
} else { console.error('mode harus plan|piece|join'); process.exit(2); }
