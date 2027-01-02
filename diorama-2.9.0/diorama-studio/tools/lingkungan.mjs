// Beda komputer, beda nama Python dan beda kekuatan. Semua alat bertanya ke sini, jadi paket yang sama jalan di Windows, Mac, dan Linux.
import { spawnSync } from 'node:child_process';
import os from 'node:os';
let py; /** Perintah Python yang benar-benar jalan: DIORAMA_PYTHON, python3, python, lalu py -3. Di Windows python3 sering cuma pintasan ke toko aplikasi. */
export function python() {
  if (py) return py;
  for (const c of [process.env.DIORAMA_PYTHON && [process.env.DIORAMA_PYTHON], ['python3'], ['python'], ['py', '-3']].filter(Boolean))
    if (spawnSync(c[0], [...c.slice(1), '-c', 'import sys; sys.exit(sys.version_info < (3, 9))'], { stdio: 'ignore' }).status === 0)
      return (py = c);
  return (py = ['python3']);
}
export const jalankanPython = (arg, opsi = {}) => {
  const [c, ...x] = python();
  return spawnSync(c, [...x, ...arg], { ...opsi, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', ...opsi.env } });
};
/** Jumlah pekerja render: satu pekerja butuh sekitar 1 GB, jadi laptop 4 GB cukup dua. */
export const pekerja = (maks = 4) => Math.max(1, Math.min(maks, os.cpus().length, Math.floor(os.totalmem() / 1.9e9)));
