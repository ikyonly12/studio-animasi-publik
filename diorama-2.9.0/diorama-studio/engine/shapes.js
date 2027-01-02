// Bentuk = daftar titik [x, y], y ke atas, satuan dunia. Tinggi tokoh sekitar 3 satuan.
import { rng, noise1, lerp } from './util.js';
export const ellipse = (cx, cy, rx, ry = rx, n = 40, a0 = 0, a1 = Math.PI * 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (a1 - a0 >= 6.28 ? n : n - 1);
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
export function rrect(x, y, w, h, r = 0.1, n = 6) {
  r = Math.min(r, w / 2, h / 2);
  const o = [];
  for (const [cx, cy, a] of [
    [x + w - r, y + r, -Math.PI / 2],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, Math.PI / 2],
    [x + r, y + r, Math.PI],
  ])
    for (let i = 0; i <= n; i++) o.push([cx + r * Math.cos(a + ((i / n) * Math.PI) / 2), cy + r * Math.sin(a + ((i / n) * Math.PI) / 2)]);
  return o;
}
/** Kurva Catmull-Rom lewat semua titik. */
export function curve(p, closed = true, sub = 8) {
  const o = [],
    n = p.length,
    g = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    for (let s = 0; s < sub; s++) {
      const t = s / sub,
        t2 = t * t,
        t3 = t2 * t;
      o.push(
        [0, 1].map(
          (k) =>
            0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3),
        ),
      );
    }
  }
  if (!closed) o.push(p[n - 1]);
  return o;
}
export const blob = (cx, cy, rx, ry, seed = 1, wob = 0.08, k = 9) => {
  const r = rng(seed);
  return curve(
    Array.from({ length: k }, (_, i) => {
      const a = (i / k) * Math.PI * 2,
        m = 1 + (r() * 2 - 1) * wob;
      return [cx + rx * m * Math.cos(a), cy + ry * m * Math.sin(a)];
    }),
  );
};
export const scallop = (cx, cy, rx, ry, n = 9, d = 0.1) =>
  Array.from({ length: n * 10 }, (_, i) => {
    const a = (i / (n * 10)) * Math.PI * 2,
      m = 1 - d + d * Math.abs(Math.sin((a * n) / 2)) * 1.6;
    return [cx + rx * m * Math.cos(a), cy + ry * m * Math.sin(a)];
  });
/** Ruas lengan atau kaki: dari (ax,ay) jari-jari r1 ke (bx,by) jari-jari r2. */
export function capsule(ax, ay, bx, by, r1, r2 = r1, n = 10) {
  const a = Math.atan2(by - ay, bx - ax),
    o = [];
  for (let i = 0; i <= n; i++) {
    const t = a + Math.PI / 2 + (Math.PI * i) / n;
    o.push([ax + r1 * Math.cos(t), ay + r1 * Math.sin(t)]);
  }
  for (let i = 0; i <= n; i++) {
    const t = a - Math.PI / 2 + (Math.PI * i) / n;
    o.push([bx + r2 * Math.cos(t), by + r2 * Math.sin(t)]);
  }
  return o;
}
export const star = (cx, cy, R, r = R * 0.5, n = 5, a0 = Math.PI / 2) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = a0 + (i * Math.PI) / n,
      q = i % 2 ? r : R;
    return [cx + q * Math.cos(a), cy + q * Math.sin(a)];
  });
export function leaf(ax, ay, bx, by, w, bend = 0) {
  const dx = bx - ax,
    dy = by - ay,
    L = Math.hypot(dx, dy),
    nx = -dy / L,
    ny = dx / L,
    m = (t, s) => {
      const q = Math.sin(Math.PI * Math.pow(t, 0.8)) * w * s + bend * Math.sin(Math.PI * t);
      return [ax + dx * t + nx * q, ay + dy * t + ny * q];
    };
  const o = [];
  for (let i = 0; i <= 10; i++) o.push(m(i / 10, 1));
  for (let i = 9; i > 0; i--) o.push(m(i / 10, -1));
  return o;
}
/** Bukit atau ombak: alas datar, puncak bergelombang. f(x) memberi tinggi. */
export const strip = (x0, x1, f, base = 0, n = 60) => [
  [x0, base],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return [x, f(x)];
  }),
  [x1, base],
];
export const move = (p, dx, dy, s = 1, rot = 0) => {
  const c = Math.cos(rot) * s,
    d = Math.sin(rot) * s;
  return p.map(([x, y]) => [x * c - y * d + dx, x * d + y * c + dy]);
};
export const flipX = (p) => p.map(([x, y]) => [-x, y]);
/** Potongan gunting: tepi sedikit tak rata. */
export function handcut(p, amt = 0.012, seed = 1, step = 0.12) {
  const o = [];
  let L = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.ceil(d / step));
    for (let s = 0; s < n; s++) {
      const k = s / n,
        l = L + d * k;
      o.push([a[0] + (b[0] - a[0]) * k + noise1(l * 5, seed) * amt, a[1] + (b[1] - a[1]) * k + noise1(l * 5 + 77, seed + 9) * amt]);
    }
    L += d;
  }
  return o;
}

/** Tepi berbulu dari bentuk apa pun: bulu(titik, tinggi, jarak, seed). Untuk monster, hewan, semak. */
export function bulu(p, amp = 0.12, jarak = 0.16, seed = 1) {
  const r = rng(seed),
    o = [];
  let cx = 0,
    cy = 0;
  for (const [x, y] of p) {
    cx += x / p.length;
    cy += y / p.length;
  }
  let sisa = 0,
    k = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = sisa;
    while (s < d) {
      const x = lerp(a[0], b[0], s / d),
        y = lerp(a[1], b[1], s / d),
        l = Math.hypot(x - cx, y - cy) || 1,
        m = k++ % 2 ? amp * (0.55 + 0.7 * r()) : 0;
      o.push([x + ((x - cx) / l) * m + (k % 2 ? 0 : 0), y + ((y - cy) / l) * m - m * 0.25]);
      s += jarak / 2;
    }
    sisa = s - d;
  }
  return o;
}
