// Pabrik kepingan. Satu kepingan = tumpukan lapis potongan kain/kertas yang dicetak jadi dua tekstur:
// warna (RGBA) dan relief (normal XY, nyala). Relief dihitung dari jarak ke tepi tiap lapis, bukan digambar tangan.
import * as THREE from 'three';
import { hex, clamp, noise2 } from './util.js';
import { handcut } from './shapes.js';
let makeCanvas = null;
export const setCanvasFactory = (f) => {
  makeCanvas = f;
};
let store = null; // { get(key), set(key, obj) } dari tuan rumah; opsional
export const setPrintStore = (x) => {
  store = x;
};
export const newCanvas = (w, h) => makeCanvas(w, h);

function edt(mask, W, H) {
  // jarak ke tepi (px) untuk piksel di dalam mask
  const INF = 1e10,
    g = new Float64Array(W * H),
    n = Math.max(W, H) + 2,
    f = new Float64Array(n),
    d = new Float64Array(n),
    v = new Int32Array(n),
    z = new Float64Array(n + 1);
  const run = (len) => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s;
      do {
        s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  for (let x = 0; x < W; x++) {
    f[0] = 0;
    for (let y = 0; y < H; y++) f[y + 1] = mask[y * W + x] > 0.5 ? INF : 0;
    f[H + 1] = 0;
    run(H + 2);
    for (let y = 0; y < H; y++) g[y * W + x] = Math.min(d[y + 1], INF);
  }
  const o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    f[0] = 0;
    for (let x = 0; x < W; x++) f[x + 1] = g[y * W + x];
    f[W + 1] = 0;
    run(W + 2);
    for (let x = 0; x < W; x++) o[y * W + x] = Math.sqrt(d[x + 1]);
  }
  return o;
}
function blur(src, W, H, r) {
  // tiga kali kotak, mendekati gauss
  r = Math.max(1, Math.round(r));
  let a = src,
    b = new Float32Array(W * H);
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < H; y++) {
      let s = 0;
      for (let x = -r; x <= r; x++) s += a[y * W + clamp(x, 0, W - 1)];
      for (let x = 0; x < W; x++) {
        b[y * W + x] = s / (2 * r + 1);
        s += a[y * W + Math.min(W - 1, x + r + 1)] - a[y * W + Math.max(0, x - r)];
      }
    }
    const c = new Float32Array(W * H);
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += b[clamp(y, 0, H - 1) * W + x];
      for (let y = 0; y < H; y++) {
        c[y * W + x] = s / (2 * r + 1);
        s += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x];
      }
    }
    a = c;
  }
  return a;
}
/** Gaya bahan. Ukuran dalam satuan dunia. */
export const CRAFT = {
  ppu: 110,
  cut: 0.012,
  edge: '#2a150e',
  edgeW: 0.02,
  lip: '#f3dcae',
  lipW: 0.022,
  lipK: 0.8,
  seam: '#f6e6c4',
  puff: 1,
  burn: 0.38,
  burnR: 0.16,
  mottle: 0.16,
  drop: 0.5,
  dropR: 0.07,
  sil: 1.25,
};
/**
 * layers: [{ p: titik | [titik, lubang...], c: '#warna', c2: warna bawah, h: relief 0..1.5, r: lebar lereng relief,
 *   seam: jarak jahitan dari tepi, dash: [isi, celah], line: false untuk mematikan garis tepi, lip: false, glow: 0..1,
 *   burn, drop, stroke: { p, w, c, dash, dent } atau daftar stroke }]
 */
export function compile(layers, style = {}, seed = 1) {
  const S = { ...CRAFT, ...style },
    k = S.ppu,
    id = store ? JSON.stringify([layers, S, seed]) : '';
  const hit = store?.get(id);
  if (hit) return pack(hit);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  const L = layers.filter(Boolean).map((l, i) => {
    const rings = l.p ? (Array.isArray(l.p[0][0]) ? l.p : [l.p]) : [];
    const amt = l.cut ?? S.cut;
    return {
      ...l,
      rings: rings.map((q, j) => (amt ? handcut(q, amt, seed * 31 + i * 7 + j) : q)),
      strokes: l.stroke ? [].concat(l.stroke) : [],
    };
  });
  for (const l of L)
    for (const q of [...l.rings, ...(l.ink ? l.strokes.map((t) => t.p) : [])])
      for (const [x, y] of q) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  const pad = 4 / k + (L.some((l) => l.ink) ? 0.03 : 0);
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  const W = Math.ceil((x1 - x0) * k),
    H = Math.ceil((y1 - y0) * k),
    N = W * H;
  x1 = x0 + W / k;
  y1 = y0 + H / k;
  const cv = makeCanvas(W, H),
    g = cv.getContext('2d', { willReadFrequently: true });
  const col = new Float32Array(N * 3),
    A = new Float32Array(N),
    ht = new Float32Array(N),
    gl = new Float32Array(N);
  const path = (q, close) => {
    q.forEach(([x, y], i) => (i ? g.lineTo((x - x0) * k, (y1 - y) * k) : g.moveTo((x - x0) * k, (y1 - y) * k)));
    if (close) g.closePath();
  };
  // Semua hitungan per lapis dibatasi kotak lapis itu saja; lantai besar jadi puluhan kali lebih cepat dan hemat memori.
  const boxOf = (rings, m) => {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const q of rings)
      for (const [x, y] of q) {
        const X = (x - x0) * k,
          Y = (y1 - y) * k;
        a = Math.min(a, X);
        c = Math.max(c, X);
        b = Math.min(b, Y);
        d = Math.max(d, Y);
      }
    a = Math.max(0, Math.floor(a - m));
    b = Math.max(0, Math.floor(b - m));
    c = Math.min(W, Math.ceil(c + m));
    d = Math.min(H, Math.ceil(d + m));
    return [a, b, Math.max(1, c - a), Math.max(1, d - b)];
  };
  const grab = (X, Y, w, h) => {
    const d = g.getImageData(X, Y, w, h).data,
      m = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] / 255;
    return m;
  };
  const eC = hex(S.edge),
    lC = hex(S.lip);
  const wob = (x, y) => 1 + 0.45 * noise2((x / k) * 6, (y / k) * 6, seed);
  // bibir potongan terang di sisi yang menghadap cahaya (kiri atas), redup di sisi lain
  const lit = (F, j, w, n) => {
    const gx = (F[j + 1] ?? 0) - (F[j - 1] ?? 0),
      gy = (j + w < n ? F[j + w] : 0) - (j >= w ? F[j - w] : 0),
      q = Math.hypot(gx, gy) || 1;
    return clamp(0.62 + (0.42 * (gx * 0.55 + gy * 0.83)) / q, 0.2, 1);
  };
  let li = 0;
  for (const l of L) {
    li++;
    if (l.rings.length) {
      const drop = l.drop ?? S.drop,
        dr = S.dropR * k * (l.dropR ?? 1),
        [X, Y, w, h0] = boxOf(l.rings, drop ? dr * 3 + 3 : 3);
      g.clearRect(X, Y, w, h0);
      g.fillStyle = '#fff';
      g.beginPath();
      l.rings.forEach((q) => path(q, true));
      g.fill('evenodd');
      const m = grab(X, Y, w, h0),
        Dd = edt(m, w, h0),
        c = hex(l.c),
        c2 = hex(l.c2 ?? l.c),
        h = (l.h ?? 0.6) * S.puff,
        r = (l.r ?? 0.2) * k;
      const eW = (l.line === false ? 0 : (l.line ?? 1)) * S.edgeW * k,
        lW = (l.lip === false ? 0 : (l.lip ?? 1)) * S.lipW * k,
        burn = l.burn ?? S.burn,
        bR = S.burnR * k,
        sm = l.seam ? hex(l.seamC ?? S.seam) : null;
      if (drop && li > 1) {
        const sh = blur(m, w, h0, dr),
          ox = Math.round(S.dropR * k * 0.5),
          oy = Math.round(S.dropR * k * 0.8);
        for (let y = 0; y < h0; y++)
          for (let x = 0; x < w; x++) {
            const j = y * w + x,
              i = (y + Y) * W + x + X;
            if (!A[i] || m[j] > 0.99) continue;
            const s = sh[clamp(y - oy, 0, h0 - 1) * w + clamp(x - ox, 0, w - 1)] * drop * (1 - m[j]);
            col[i * 3] *= 1 - s * 0.8;
            col[i * 3 + 1] *= 1 - s * 0.92;
            col[i * 3 + 2] *= 1 - s;
          }
      }
      const [, ty, , th] = boxOf(l.rings, 0);
      for (let yy = 0; yy < h0; yy++)
        for (let xx = 0; xx < w; xx++) {
          const j = yy * w + xx,
            a = m[j];
          if (!a) continue;
          const x = xx + X,
            y = yy + Y,
            i = y * W + x;
          const d = Math.max(0, Dd[j] - 0.5),
            wb = wob(x, y),
            v = l.c2 ? clamp((y - ty) / th) : 0;
          const mt =
            1 + S.mottle * (0.6 * noise2((x / k) * 1.7, (y / k) * 1.7, seed + li) + 0.4 * noise2((x / k) * 6, (y / k) * 6, seed + li + 50));
          const bn = 1 - burn * Math.exp(-d / bR);
          let R = (c[0] + (c2[0] - c[0]) * v) * mt * (1 - (1 - bn) * 0.8),
            G = (c[1] + (c2[1] - c[1]) * v) * mt * bn,
            B = (c[2] + (c2[2] - c[2]) * v) * mt * bn;
          if (sm) {
            const s = Math.exp(-(((d / k - l.seam) / 0.011) ** 2)) * 0.6;
            R += (sm[0] - R) * s;
            G += (sm[1] - G) * s;
            B += (sm[2] - B) * s;
          }
          if (lW && d < eW + lW * 3) {
            const s = clamp(1 - Math.abs(d - eW - lW * 0.55 * wb) / (lW * 0.6 * wb)) * S.lipK * lit(Dd, j, w, w * h0);
            R += (lC[0] - R) * s;
            G += (lC[1] - G) * s;
            B += (lC[2] - B) * s;
          }
          if (eW) {
            const s = clamp(eW * wb - d + 0.5) * 0.92;
            R += (eC[0] - R) * s;
            G += (eC[1] - G) * s;
            B += (eC[2] - B) * s;
          }
          const na = a + A[i] * (1 - a),
            t = a / na;
          col[i * 3] += (R - col[i * 3]) * t;
          col[i * 3 + 1] += (G - col[i * 3 + 1]) * t;
          col[i * 3 + 2] += (B - col[i * 3 + 2]) * t;
          const u = clamp(d / r),
            dome = Math.sqrt(1 - (1 - u) * (1 - u));
          let nh = ht[i] * (l.flat ? 0.2 : 1) + 0.012 * k + h * dome * r * 0.5;
          if (sm) nh -= Math.exp(-(((d / k - l.seam) / 0.02) ** 2)) * 0.02 * k * h;
          ht[i] += (nh - ht[i]) * a;
          gl[i] += ((l.glow ?? 0) - gl[i]) * a;
          A[i] = na;
        }
    }
    for (const s of l.strokes) {
      const ps = Array.isArray(s.p[0][0]) ? s.p : [s.p],
        [X, Y, w, h0] = boxOf(ps, s.w * k + 6);
      g.clearRect(X, Y, w, h0);
      g.strokeStyle = '#fff';
      g.lineWidth = s.w * k;
      g.lineCap = s.cap ?? 'round';
      g.lineJoin = 'round';
      g.setLineDash(s.dash ? s.dash.map((q) => q * k) : []);
      g.beginPath();
      ps.forEach((q) => path(q, s.close));
      g.stroke();
      g.setLineDash([]);
      const m = grab(X, Y, w, h0),
        c = hex(s.c),
        dent = (s.dent ?? 0.25) * s.w * k,
        sh = s.dent < 0 ? blur(m, w, h0, 2) : null;
      for (let j = 0; j < w * h0; j++) {
        const y = (j / w) | 0,
          i = (y + Y) * W + (j % w) + X;
        if (l.ink) {
          if (m[j] > A[i]) A[i] = m[j];
        } else if (!A[i]) continue;
        if (sh && !m[j]) {
          const q = 1 - sh[Math.max(0, y - 2) * w + (j % w)] * 0.5;
          col[i * 3] *= q;
          col[i * 3 + 1] *= q;
          col[i * 3 + 2] *= q;
        }
        if (!m[j]) continue;
        const a = l.ink ? 1 : m[j] * (s.a ?? 1);
        for (let q = 0; q < 3; q++) col[i * 3 + q] += (c[q] - col[i * 3 + q]) * a;
        ht[i] -= dent * m[j];
        if (s.glow) gl[i] = Math.max(gl[i], s.glow * a);
      }
    }
  }
  // siluet: garis gelap terluar lalu bibir pucat; ini yang membuatnya terbaca "dipotong", bukan stiker
  const D = edt(A, W, H),
    eW = S.edgeW * S.sil * k,
    lW = S.lipW * S.sil * k;
  const T = new Uint8Array(N * 4),
    R = new Uint8Array(N * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        d = Math.max(0, D[i] - 0.5),
        w = wob(x + 91, y);
      if (S.sil && A[i]) {
        const s = d < eW + lW * 3 ? clamp(1 - Math.abs(d - eW - lW * 0.6 * w) / (lW * 0.7 * w)) * S.lipK * lit(D, i, W, N) : 0,
          e = clamp(eW * w - d + 0.5) * 0.95;
        for (let q = 0; q < 3; q++) {
          let v = col[i * 3 + q];
          v += (lC[q] - v) * s;
          v += (eC[q] - v) * e;
          col[i * 3 + q] = v;
        }
      }
      const o = ((H - 1 - y) * W + x) * 4;
      for (let q = 0; q < 3; q++) T[o + q] = clamp(A[i] > 0.02 ? col[i * 3 + q] : eC[q], 0, 255);
      T[o + 3] = A[i] * 255;
    }
  const hs = blur(ht, W, H, Math.max(1, k * 0.008));
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        gx = (hs[y * W + Math.min(W - 1, x + 1)] - hs[y * W + Math.max(0, x - 1)]) / 2,
        gy = (hs[Math.min(H - 1, y + 1) * W + x] - hs[Math.max(0, y - 1) * W + x]) / 2,
        n = 1 / Math.hypot(gx, gy, 1),
        o = ((H - 1 - y) * W + x) * 4;
      R[o] = (-gx * n * 0.5 + 0.5) * 255;
      R[o + 1] = (gy * n * 0.5 + 0.5) * 255;
      R[o + 2] = clamp(gl[i]) * 255;
      R[o + 3] = 255;
    }
  const raw = { T, R, x0, y0, w: x1 - x0, h: y1 - y0, W, H, layers: layers.length };
  store?.set(id, raw);
  return pack(raw);
}
function pack({ T, R, W, H, ...o }) {
  const tex = (d, srgb) => {
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 1;
    t.needsUpdate = true;
    return t;
  };
  return { map: tex(T, true), relief: tex(R, false), W, H, ...o };
}
/** Serat: tekstur berulang 512px. R,G = kemiringan, B = nilai terang. Satu untuk semua kepingan, jadi skala serat konsisten. */
export function fibreTexture(seed = 5, n = 512) {
  const cv = makeCanvas(n, n),
    g = cv.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, n, n);
  let a = seed;
  const r = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  g.lineCap = 'round';
  for (let i = 0; i < 5200; i++) {
    const x = r() * n,
      y = r() * n,
      th = r() * 6.283,
      l = 5 + r() * 20,
      b = (r() - 0.5) * 1.6,
      v = r() > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},${0.1 + r() * 0.2})`;
    g.lineWidth = 0.8 + r() * 1.6;
    for (const ox of [-n, 0, n])
      for (const oy of [-n, 0, n]) {
        if (x + ox < -30 || x + ox > n + 30 || y + oy < -30 || y + oy > n + 30) continue;
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(
          x + ox + Math.cos(th) * l * 0.5 + Math.cos(th + 1.57) * l * b * 0.3,
          y + oy + Math.sin(th) * l * 0.5 + Math.sin(th + 1.57) * l * b * 0.3,
          x + ox + Math.cos(th) * l,
          y + oy + Math.sin(th) * l,
        );
        g.stroke();
      }
  }
  const d = g.getImageData(0, 0, n, n).data,
    o = new Uint8Array(n * n * 4),
    at = (x, y) => d[(((y + n) % n) * n + ((x + n) % n)) * 4];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      o[i] = clamp(128 + (at(x - 1, y) - at(x + 1, y)) * 0.8, 0, 255);
      o[i + 1] = clamp(128 + (at(x, y - 1) - at(x, y + 1)) * 0.8, 0, 255);
      o[i + 2] = at(x, y);
      o[i + 3] = 255;
    }
  const t = new THREE.DataTexture(o, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 1;
  t.needsUpdate = true;
  return t;
}
