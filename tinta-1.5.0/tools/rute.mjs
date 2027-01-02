import { slug, arg } from './_umum.mjs';
import { bacaJson } from '../engine/director/baca.js';
import fs from 'node:fs';
const id = slug(arg('episode'), 'episode'),
  base = 'episodes/' + id + '/',
  T = bacaJson(base + 'timeline.json');
const short = T.totalFrames < T.fps * 40;
if (short && !fs.existsSync(base + 'misi.json')) process.exit(0);
const M = bacaJson(base + 'misi.json'),
  shots = new Map(T.shots.map((s) => [s.id, s])),
  G = [];
if (!Array.isArray(M.route) || !Array.isArray(M.gaze) || !Array.isArray(M.calm ?? [])) throw Error('route, gaze dan calm harus array');
const sets = new Map(),
  assets = new Set(),
  roles = new Set(),
  hero = M.hero ?? 'kuas-arsy';
for (const s of T.shots) {
  sets.set(s.set, (sets.get(s.set) ?? 0) + s.out - s.in);
  for (const a of s.assets) assets.add(a);
}
let prev = -1;
const visited = new Set();
for (const r of M.route) {
  const s = shots.get(r?.shot);
  if (!s || s.in <= prev) {
    G.push('Urutan rute tidak valid ' + r?.shot);
    continue;
  }
  prev = s.in;
  if (sets.get(s.set) >= T.fps * 2) visited.add(s.set);
  for (const k of ['challenge', 'decision', 'result']) {
    const v = r[k]?.trim?.().toLowerCase();
    if (!v || v.length < 8 || roles.has(v)) G.push(s.id + ' perjelas ' + k);
    roles.add(v);
  }
}
if (!short && (visited.size < 3 || Math.max(...sets.values()) > T.totalFrames * 0.7)) G.push('Perbaiki distribusi set sebelum gambar');
if (!short && !M.gaze.some((g) => g?.actor === hero && g.target !== 'kamera')) G.push('Arah mata hero belum ditentukan');
for (const g of M.gaze)
  if (!shots.has(g?.shot) || !g?.actor || !g.target || g.target === g.actor || (g.mutual && ['kamera', 'titik'].includes(g.target)))
    G.push('Periksa tatapan ' + g?.shot);
for (const c of M.calm ?? []) if (!shots.has(c)) G.push('Shot tenang tidak dikenal ' + c);
if (!assets.has(hero)) console.warn('Periksa nama rig hero', hero);
for (const s of T.shots) if (s.out - s.in > 6 * T.fps) console.warn(s.id, 'shot panjang, periksa perubahan internal');
if (G.length) {
  console.error([...new Set(G)].join('\n'));
  process.exit(1);
}
console.log('Rute terdaftar', visited.size, 'set. Cek geometri di pratinjau.');
