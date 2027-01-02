// Detik yang menentukan cerita, dan nomor shot dari sebuah detik.
const mulai = (F) => (F.ADEGAN ?? F.SHOTS.map((s) => [s[1]])).map((a) => a[0]);
export const shotDi = (F, t) => mulai(F).reduce((n, a, i) => (t >= a - 1e-6 ? i + 1 : n), 1);
/** Sebelum dan sesudah tiap balikan dan puncak, plus tiap reaksi. Satu momen cukup dua gambar. */
export function detikMomen(F) {
  const D = F.meta.duration,
    L = [
      ...(F.CERITA?.balikan ?? []).flatMap(([t]) => [t - 0.4, t + 0.6]),
      ...(F.CERITA?.puncak ? [F.CERITA.puncak[0] - 0.6, F.CERITA.puncak[0], F.CERITA.puncak[0] + 0.8] : []),
      ...(F.KARTU ?? []).filter((k) => k.reaksi).map((k) => k.reaksi[0] + 0.3),
    ]
      .map((t) => Math.max(0, Math.min(D - 0.1, t)))
      .sort((a, b) => a - b);
  const o = [];
  for (const t of L) if (!o.length || t - o.at(-1) >= 0.35) o.push(t);
  return o;
}
