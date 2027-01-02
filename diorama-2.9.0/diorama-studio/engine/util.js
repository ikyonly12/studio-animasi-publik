// Angka, acak berseed, kurva waktu. Semua murni: masukan sama, hasil sama.
export function rng(seed = 1) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (a, b = 0, c = 0) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerpV = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
export const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export const ramp = (t, a, b) => smooth((t - a) / (b - a || 1e-6));
export const lin = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
export const easeOut = (x, p = 3) => 1 - Math.pow(1 - clamp(x), p);
export const easeIn = (x, p = 3) => Math.pow(clamp(x), p);
/** Pegas bentuk tertutup, 0 ke 1. Bukan simulasi, jadi frame boleh dirender acak.
 *  over = besar lewatan pertama (0.1 = 10%), rise = detik sampai pertama kali menyentuh 1. */
export function spring(t, { rise = 0.22, over = 0.12 } = {}) {
  if (t <= 0) return 0;
  const L = Math.log(1 / Math.max(over, 1e-4)),
    z = L / Math.hypot(Math.PI, L);
  const wd = (Math.PI - Math.acos(z)) / rise,
    w0 = wd / Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
}
/** Tahan pose per n frame. Untuk gerak tokoh, bukan untuk kamera. */
export const onStep = (t, n, fps = 30) => (n > 1 ? (Math.floor((t * fps) / n + 1e-6) * n) / fps : t);
/** Kunci pose: [[t, nilai, kurva?], ...]; nilai angka atau array. kurva: 'smooth' | 'pop' | 'lin' | 'hold' */
export function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1, c = 'smooth'] = ks[i],
      [t0, v0] = ks[i - 1];
    const last = i === ks.length - 1;
    if (t < t1 || (c === 'pop' && last) || (c === 'pop' && t < (ks[i + 1]?.[0] ?? Infinity) && t >= t0 && t < t1)) {
      let k;
      if (c === 'pop') k = spring(t - t0, { rise: t1 - t0, over: 0.12 });
      else if (c === 'hold') k = 0;
      else if (c === 'lin') k = lin(t, t0, t1);
      else k = ramp(t, t0, t1);
      return Array.isArray(v0) ? lerpV(v0, v1, k) : lerp(v0, v1, k);
    }
  }
  return ks[ks.length - 1][1];
}
/** IK dua ruas di bidang kartu. Balikan [sudut bahu, sudut siku] radian; lengan istirahat mengarah ke -y. */
export function ik2(sx, sy, tx, ty, a, b, bend = 1) {
  const dx = tx - sx,
    dy = ty - sy,
    d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1e-3, a + b - 1e-3);
  const base = Math.atan2(dy, dx) + Math.PI / 2;
  const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const B = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  return [base + bend * A, -bend * (Math.PI - B)];
}
/** Derau halus 1D dan 2D berseed. */
export function noise1(x, s = 0) {
  const i = Math.floor(x),
    f = x - i,
    u = f * f * (3 - 2 * f);
  return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1;
}
export function noise2(x, y, s = 0) {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = x - i,
    g = y - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), u), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) * 2 - 1;
}
export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const toHex = (c) =>
  '#' +
  c
    .map((v) =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export const mix = (a, b, k) => toHex(lerpV(hex(a), hex(b), k));
export const shade = (c, k) => (k < 0 ? mix(c, '#1e0f0a', -k) : mix(c, '#fff3d6', k));

/** Lintasan kamera tanpa cut: [[t, [angka...]], ...]. Kubik monoton, jadi mulus melewati kunci dan tidak pernah kebablasan. */
export function track(t, ks) {
  if (t <= ks[0][0]) return ks[0][1].slice();
  const n = ks.length;
  if (t >= ks[n - 1][0]) return ks[n - 1][1].slice();
  let i = 0;
  while (t >= ks[i + 1][0]) i++;
  const slope = (j, c) => (ks[j + 1][1][c] - ks[j][1][c]) / (ks[j + 1][0] - ks[j][0]);
  const tan = (j, c) => {
    if (j === 0 || j === n - 1) return 0;
    const a = slope(j - 1, c),
      b = slope(j, c);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = ks[i + 1][0] - ks[i][0],
    k = (t - ks[i][0]) / h,
    k2 = k * k,
    k3 = k2 * k;
  return ks[i][1].map(
    (v, c) =>
      (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * h * tan(i, c) + (3 * k2 - 2 * k3) * ks[i + 1][1][c] + (k3 - k2) * h * tan(i + 1, c),
  );
}
const near = (a, b, k) => {
  const d = ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return a + d * k;
};
export const lerpAngle = near;
/** Campur dua pose untuk menyambung beat tanpa cut. Kunci yang isinya teks berganti di tengah; kunci di `angles` lewat jalur sudut terpendek. */
export function mixPose(a, b, k, angles = ['lenA', 'lenB']) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const o = {};
  for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[q],
      y = b[q];
    const X = x ?? (Array.isArray(y) ? y.map(() => 0) : typeof y === 'number' ? 0 : y),
      Y = y ?? (Array.isArray(x) ? x.map(() => 0) : typeof x === 'number' ? 0 : x);
    o[q] =
      typeof X === 'number' && typeof Y === 'number'
        ? lerp(X, Y, k)
        : Array.isArray(X) && Array.isArray(Y)
          ? angles.includes(q)
            ? X.map((v, i) => near(v, Y[i], k))
            : lerpV(X, Y, k)
          : k < 0.5
            ? X
            : Y;
  }
  return o;
}

/** Aksi yang mengenai siapa pun memakai nama mulut orang; monster menerjemahkannya sendiri supaya film tidak berhenti. */
const MULUT_MONSTER = {
  tutup: 'tutup',
  seringai: 'seringai',
  buka: 'buka',
  raung: 'raung',
  lemas: 'lemas',
  diam: 'tutup',
  M: 'tutup',
  senyum: 'seringai',
  tawa: 'raung',
  sedih: 'lemas',
  gigil: 'lemas',
  E: 'seringai',
  I: 'seringai',
};
export const mulutMonster = (x) => (x == null ? 'tutup' : (MULUT_MONSTER[x] ?? 'buka'));
