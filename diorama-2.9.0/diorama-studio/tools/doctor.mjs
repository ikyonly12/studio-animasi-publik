// node tools/doctor.mjs : periksa alat, lalu benar-benar render satu gambar kecil.
import './x.mjs';
import { spawnSync } from 'node:child_process';
import { jalankanPython, python } from './lingkungan.mjs';
import os from 'node:os';
let bad = 0;
const say = (ok, n, d) => {
  console.log(ok ? 'ok   ' : 'GAGAL', n, d ?? '');
  if (!ok) bad++;
};
{
  const v = +process.versions.node.split('.')[0];
  say(
    [22, 24, 26].includes(v),
    'Node',
    process.version + ([22, 24, 26].includes(v) ? '' : ' : paket gl hanya punya berkas jadi untuk Node 22, 24, dan 26'),
  );
}
say(os.totalmem() > 3.5e9, 'RAM', (os.totalmem() / 1e9).toFixed(1) + ' GB, ' + os.cpus().length + ' inti');
for (const c of ['ffmpeg', 'ffprobe']) {
  const r = spawnSync(c, ['-version'], { encoding: 'utf8' });
  say(!r.error, c, r.stdout?.split('\n')[0] ?? 'tidak ditemukan');
}
{
  const r = jalankanPython(['-c', 'import numpy, PIL; print("numpy", numpy.__version__, "Pillow", PIL.__version__)'], { encoding: 'utf8' });
  say(r.status === 0, `Python (${python().join(' ')}) untuk tools/media.py`, r.stdout?.trim() || 'pasang numpy dan Pillow');
}
{
  const r = jalankanPython(['-c', 'import ptts; print("ptts", ptts.__version__)'], { encoding: 'utf8' });
  console.log(
    r.status === 0 ? 'ok   ' : 'info ',
    'Phonon (opsional, suara Inggris)',
    r.stdout?.trim() || 'belum terpasang: pip install ptts',
  );
}
try {
  const h = await import('../engine/node-host.js'),
    T = await import('three'),
    st = h.createStudio({ width: 320, height: 180 }),
    g = st.r.getContext(),
    dbg = g.getExtension('WEBGL_debug_renderer_info');
  console.log('ok    WebGL2', dbg ? g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '');
  const { Kit } = await import('../engine/stage.js'),
    { STYLES } = await import('../engine/styles.js'),
    { ellipse } = await import('../engine/shapes.js');
  const k = new Kit(st, STYLES.jahit),
    s = new T.Scene();
  s.add(k.piece('uji', [{ p: ellipse(0, 0, 1, 1), c: '#c4532f', seam: 0.1 }]));
  const c = new T.PerspectiveCamera(28, 16 / 9, 0.4, 70);
  c.position.z = 6;
  const t = performance.now();
  st.render({ scene: s, camera: c, focus: 6 });
  const b = st.read(),
    i = (90 * 320 + 160) * 4;
  say(b[i] > b[i + 2] + 30, 'gambar uji', `tengah rgb(${b[i]},${b[i + 1]},${b[i + 2]}), ${(performance.now() - t).toFixed(0)} ms`);
} catch (e) {
  say(false, 'render WebGL2', e.message);
}
process.exit(bad ? 1 : 0);
