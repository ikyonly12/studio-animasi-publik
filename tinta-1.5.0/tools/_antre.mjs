// Antrean render laptop: hanya satu Chrome berat pada satu waktu (RAM 4 GB). Kunci dari proses yang sudah mati diambil alih. RENDER_KUNCI menunjuk kunci bersama bila beberapa folder studio dipakai sekaligus.
import fs from 'node:fs';
import path from 'node:path';
const L = path.resolve(process.env.RENDER_KUNCI ?? 'cache/render.lock'),
  hidup = (p) => {
    try {
      process.kill(p, 0);
      return true;
    } catch (e) {
      return e.code === 'EPERM';
    }
  };
export async function antre() {
  fs.mkdirSync(path.dirname(L), { recursive: true });
  const start = Date.now();
  for (let n = 0; ; n++) {
    if (Date.now() - start > 90000) throw Error('Antrean Chrome 90 detik. Cek proses aktif sebelum melanjutkan.');
    try {
      fs.writeFileSync(L, String(process.pid), { flag: 'wx' });
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let p = 0;
      try {
        p = +fs.readFileSync(L, 'utf8');
      } catch (err) {
        if (err.code !== 'ENOENT') throw err;
        continue;
      }
      if ((!Number.isSafeInteger(p) || p <= 0) && n >= 3) throw Error('Kunci rusak: ' + L);
      if (p > 0 && !hidup(p)) {
        try {
          fs.unlinkSync(L);
        } catch {}
        continue;
      }
      if (n === 0) console.log(`menunggu giliran render (pid ${p})`);
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  const lepas = () => {
    try {
      if (+fs.readFileSync(L, 'utf8') === process.pid) fs.unlinkSync(L);
    } catch {}
  };
  process.on('exit', lepas);
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
}
