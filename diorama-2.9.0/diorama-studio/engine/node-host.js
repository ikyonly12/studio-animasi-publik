// Tuan rumah Node: WebGL2 tanpa browser (paket gl) dan kanvas 2D (paket @napi-rs/canvas).
import { createCanvas as glCanvas } from 'gl';
import { createCanvas as c2d, GlobalFonts } from '@napi-rs/canvas';
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setCanvasFactory, setPrintStore } from './craft.js';
import { Studio } from './render.js';
globalThis.self ??= globalThis;
// Huruf dibawa di paket: tanpa ini subtitle bisa kosong di mesin yang tidak punya huruf apa pun.
GlobalFonts.registerFromPath(fileURLToPath(new URL('../assets/Inter-Bold.otf', import.meta.url)), 'Diorama Inter');
setCanvasFactory((w, h) => c2d(w, h));
// Cache cetakan: kuncinya isi lapis + gaya + seed + isi craft.js, jadi ubah satu titik saja sudah memicu cetak ulang. Aman dihapus.
const dir = join(fileURLToPath(new URL('..', import.meta.url)), 'cache'),
  ver = createHash('sha256')
    .update(readFileSync(new URL('./craft.js', import.meta.url)))
    .update(readFileSync(new URL('./shapes.js', import.meta.url)))
    .digest('hex');
const f = (id) =>
  join(
    dir,
    createHash('sha256')
      .update(ver + id)
      .digest('hex')
      .slice(0, 24) + '.bin',
  );
if (!process.env.DIORAMA_NOCACHE) {
  mkdirSync(dir, { recursive: true });
  setPrintStore({
    get(id) {
      const p = f(id);
      if (!existsSync(p)) return null;
      const b = readFileSync(p),
        n = b.readUInt32LE(0),
        h = JSON.parse(b.subarray(4, 4 + n)),
        z = h.W * h.H * 4;
      return { ...h, T: new Uint8Array(b.subarray(4 + n, 4 + n + z)), R: new Uint8Array(b.subarray(4 + n + z, 4 + n + 2 * z)) };
    },
    set(id, { T, R, ...h }) {
      const j = Buffer.from(JSON.stringify(h)),
        n = Buffer.alloc(4);
      n.writeUInt32LE(j.length);
      const p = f(id),
        t = p + '.' + process.pid;
      writeFileSync(t, Buffer.concat([n, j, T, R]));
      renameSync(t, p);
    },
  });
}
export const createStudio = (o) => new Studio({ canvas: glCanvas(o.width, o.height), ...o });
export const savePNG = async (rgba, w, h, file) => {
  const { writeFileSync } = await import('node:fs');
  const c = c2d(w, h),
    g = c.getContext('2d'),
    d = g.createImageData(w, h);
  d.data.set(rgba);
  g.putImageData(d, 0, 0);
  writeFileSync(file, file.endsWith('.jpg') ? c.toBuffer('image/jpeg', 92) : c.toBuffer('image/png'));
};
