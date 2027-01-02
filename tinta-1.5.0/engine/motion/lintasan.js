import { rangkai } from './aksi.js';
import { V } from '../core/util.js';
// Coordinates in metres. The author supplies landing surfaces in the stage.
export function lintasan(start, beats, opts = {}) {
  const vec = (a) => {
    if (!Array.isArray(a) || a.length !== 3 || !a.every(Number.isFinite)) throw Error('XYZ tidak valid');
    return V(...a);
  };
  let p = vec(start),
    parts = [];
  const add = (jenis, o = {}) => parts.push({ ...o, jenis });
  for (const { move, to, top, ...o } of beats) {
    const dest = to ? vec(to) : null;
    if (['gap', 'hurdle', 'drop', 'step'].includes(move)) {
      if (!dest) throw Error('Titik pijak hilang');
      const d = Math.hypot(dest.x - p.x, dest.z - p.z),
        rise = dest.y - p.y;
      if (d > 2.65 || rise > 0.52 || rise < -1.25 || (move === 'drop' && rise >= 0))
        throw Error('Pecah lintasan, pendaratan terlalu jauh atau tinggi');
      if (move === 'hurdle' && (!Number.isFinite(top) || top - p.y > 0.5)) throw Error('Cek tinggi rintangan');
      if (move === 'step' && Math.abs(rise) > 0.2) throw Error('Anak tangga terlalu tinggi');
      add(move === 'drop' ? 'jatuh' : move === 'step' ? 'jalan' : 'loncat', {
        ...o,
        ke: dest,
        tinggi: Math.max(o.tinggi ?? 0.38, rise + 0.14, (top ?? p.y) - p.y + 0.2),
      });
    } else add(move, { ...o, ...(dest ? { ke: dest } : {}) });
    if (dest) p = dest;
    else if (!['diam', 'bangkit'].includes(move)) {
      const r = rangkai(parts, { ...opts, di: vec(start) });
      p = r.akar(r.lama);
    }
  }
  const path = rangkai(parts, { ...opts, di: vec(start) });
  path.cues = path.bagian.flatMap((b) => Object.entries(b.tanda).map(([name, time]) => ({ name, time, move: b.jenis })));
  path.contacts = path.bentur.map(({ t, p, jenis, kuat }) => ({ t, jenis, kuat, p: p?.clone() }));
  path.response = (t, decay = 0.3) =>
    path.contacts
      .map((c) => ({ ...c, age: t - c.t }))
      .filter((c) => c.age >= 0 && c.age < decay)
      .map((c) => ({ ...c, energy: c.kuat * (1 - c.age / decay) ** 2 }));
  return path;
}
export function ikuti(path, { offset, aim = [0, 0.72, 0], lead = 0.09, lag = 0.08, fov = 36, ukuran = 'sedang' }) {
  if (!offset?.length || offset.length !== 3 || !offset.every(Number.isFinite) || !(fov > 10 && fov < 100)) throw Error('Periksa kamera');
  const root = (t) => path.akar(Math.max(0, Math.min(t, path.lama))).clone();
  return {
    ukuran,
    di(t) {
      const base = root(t),
        ahead = root(t + lead),
        behind = root(t - lag);
      return {
        pos: base
          .clone()
          .lerp(behind, 0.55)
          .add(V(...offset)),
        lihat: base.lerp(ahead, 0.65).add(V(...aim)),
        fov,
      };
    },
  };
}
