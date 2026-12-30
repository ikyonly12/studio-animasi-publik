// node tools/uji.mjs [nama ...] : semua tes, atau hanya yang disebut (npm test -- kerangka kamera). Satu berkas pada satu waktu kalau RAM sempit.
import './x.mjs'; import { spawnSync } from 'node:child_process'; import { readdirSync } from 'node:fs'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const akar = fileURLToPath(new URL('..', import.meta.url)), ada = readdirSync(akar + 'tests').filter((f) => f.endsWith('.test.mjs')), minta = process.argv.slice(2), salah = minta.filter((m) => !ada.includes(`${m}.test.mjs`));
if (salah.length) { console.error(`Tidak ada tes: ${salah.join(', ')}. Yang ada: ${ada.map((f) => f.replace('.test.mjs', '')).join(', ')}`); process.exit(2); }
const pilih = (minta.length ? minta.map((m) => `${m}.test.mjs`) : ada).map((f) => `tests/${f}`), sempit = os.totalmem() < 6e9;
process.exit(spawnSync(process.execPath, ['--test', ...(sempit ? ['--test-concurrency=1'] : []), ...pilih], { stdio: 'inherit', cwd: akar }).status ?? 1);
