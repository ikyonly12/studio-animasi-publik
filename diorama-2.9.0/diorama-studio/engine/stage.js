// Panggung: kepingan jadi mesh, boneka berengsel, kartu pop-up, rumah lipat, lantai ubin yang membalik.
import * as THREE from 'three';
import { compile, newCanvas, CRAFT } from './craft.js';
import { rng, spring, clamp, lerp, hash, hex, toHex, lerpV } from './util.js';
export class Kit {
  constructor(studio, style) {
    this.st = studio;
    this.sty = style;
    this.cache = new Map();
    this.n = 0;
    this.stats = { pieces: 0, meshes: 0 };
  }
  print(key, layers, o = {}) {
    let p = this.cache.get(key);
    if (!p) {
      p = compile(typeof layers === 'function' ? layers(this.sty) : layers, { ...this.sty.craft, ...o }, o.seed ?? 1 + this.cache.size);
      this.cache.set(key, p);
      this.stats.pieces++;
    }
    return p;
  }
  /** Satu kepingan siap pasang. key sama = tekstur dipakai ulang. */
  piece(key, layers, o = {}) {
    const p = this.print(key, layers, o.craft ?? {});
    const g = new THREE.PlaneGeometry(p.w, p.h);
    g.translate(p.x0 + p.w / 2, p.y0 + p.h / 2, 0);
    const m = new THREE.Mesh(g, this.st.material({ map: p.map, relief: p.relief, seed: hash(this.n++, 7) * 20, ...o.mat }));
    m.userData.key = key;
    if (o.at) m.position.set(...o.at);
    if (o.noShadow) m.layers.set(1);
    this.stats.meshes++;
    return m;
  }
}
export const group = (parent, at = [0, 0, 0]) => {
  const g = new THREE.Group();
  g.position.set(...at);
  parent?.add(g);
  return g;
};
/** Boneka: part() menambah ruas dengan poros di titik asalnya; sets = kepingan yang saling menggantikan (mulut, mata). */
export class Puppet {
  constructor(kit, name) {
    this.k = { piece: (key, l, o = {}) => kit.piece(key, l, { ...o, mat: { even: 0.85, ...o.mat } }) };
    this.name = name;
    this.root = new THREE.Group();
    this.j = {};
    this.sets = {};
  }
  part(name, parent, at, layers, o = {}) {
    const g = group(parent ? this.j[parent] : this.root, at);
    this.j[name] = g;
    if (layers) g.add(this.k.piece(`${this.name}.${name}`, layers, o));
    return g;
  }
  swap(set, parent, at, forms, o = {}) {
    const g = group(this.j[parent], at);
    this.j[set] = g;
    this.sets[set] = {};
    for (const [n, l] of Object.entries(forms)) {
      const m = this.k.piece(`${this.name}.${set}.${n}`, l, o);
      m.visible = false;
      g.add(m);
      this.sets[set][n] = m;
    }
    return g;
  }
  show(set, n) {
    const s = this.sets[set];
    if (!s[n]) throw new Error(`${this.name}: bentuk "${n}" tidak ada di "${set}". Ada: ${Object.keys(s)}`);
    for (const q in s) s[q].visible = q === n;
  }
}
/** Kartu berdiri yang bangkit dari lantai lewat engsel di kaki. Kembalian punya set(s): 0 rebah, 1 tegak. */
export function standee(
  kit,
  key,
  layers,
  { at = [0, 0, 0], yaw = 0, scale = 1, flip = false, cross = false, craft, mat, lean = 0.05, dir = 1 } = {},
) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = yaw;
  const h = group(g);
  h.scale.set(flip ? -scale : scale, scale, scale);
  h.add(kit.piece(key, layers, { craft, mat }));
  if (cross) {
    const b = kit.piece(key, layers, { craft, mat });
    b.rotation.y = 1.35;
    h.add(b);
  }
  g.userData.set = (s) => {
    g.visible = s > 0.004;
    h.rotation.x = (-dir * (1 - s) * Math.PI) / 2 - lean;
  };
  g.userData.set(1);
  return g;
}
/** Rumah lipat paralel: semua dinding tegak dan atap ikut satu matriks, sama seperti lipatan buku pop-up. */
export function foldBox(kit, faces, { at = [0, 0, 0], yaw = 0, scale = 1 } = {}) {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = yaw;
  g.scale.setScalar(scale);
  const f = new THREE.Group();
  f.matrixAutoUpdate = false;
  g.add(f);
  for (const { key, layers, pos = [0, 0, 0], rot = [0, 0, 0], craft, mat } of faces) {
    const m = kit.piece(key, layers, { craft, mat });
    m.position.set(...pos);
    m.rotation.set(...rot);
    f.add(m);
  }
  g.userData.set = (s) => {
    g.visible = s > 0.004;
    const a = Math.max(0.03, (s * Math.PI) / 2);
    f.matrix.set(1, 0, 0, 0, 0, Math.sin(a), 0, 0, 0, -Math.cos(a), 1, 0, 0, 0, 0, 1);
    f.matrixWorldNeedsUpdate = true;
  };
  g.userData.set(1);
  return g;
}
/** Lantai: gambar garis di bawah, ubin berwarna membalik satu per satu di atasnya. delay(x, z) dalam detik. */
export function tileGround(
  kit,
  { rect, color, line, nx = 26, ny = 16, delay, flipTime = 0.5, from = [0, 0], seed = 3, dasar, pudar = [2, 2] },
) {
  const [x0, y0, w, h] = rect,
    g = new THREE.Group();
  g.rotation.x = -Math.PI / 2;
  const r = rng(seed);
  const P = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++)
      P.push([
        x0 + (w * i) / nx + (i % nx ? (((r() - 0.5) * w) / nx) * 0.5 : 0),
        y0 + (h * j) / ny + (j % ny ? (((r() - 0.5) * h) / ny) * 0.5 : 0),
      ]);
  const pos = [],
    uv = [],
    hi = [],
    de = [],
    rn = [],
    ix = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const q = [P[j * (nx + 1) + i], P[j * (nx + 1) + i + 1], P[(j + 1) * (nx + 1) + i + 1], P[(j + 1) * (nx + 1) + i]],
        cx = (q[0][0] + q[2][0]) / 2,
        cy = (q[0][1] + q[2][1]) / 2;
      let dx = cx - from[0],
        dy = cy + from[1];
      if (Math.abs(dx) > Math.abs(dy)) {
        dx = Math.sign(dx);
        dy = 0;
      } else {
        dy = Math.sign(dy) || 1;
        dx = 0;
      }
      const e = q.reduce((a, b) => (b[0] * dx + b[1] * dy < a[0] * dx + a[1] * dy ? b : a)),
        D = delay(cx, -cy) + r() * 0.18,
        R = r(),
        b0 = pos.length / 3,
        M = 3;
      for (let v = 0; v <= M; v++)
        for (let u = 0; u <= M; u++) {
          const a = u / M,
            b = v / M,
            X = [0, 1].map((k) => lerp(lerp(q[0][k], q[1][k], a), lerp(q[3][k], q[2][k], a), b));
          const s = 0.998;
          pos.push(cx + (X[0] - cx) * s, cy + (X[1] - cy) * s, 0);
          uv.push(a, b);
          hi.push(e[0], e[1], dx, dy);
          de.push(D);
          rn.push(R);
        }
      for (let v = 0; v < M; v++)
        for (let u = 0; u < M; u++) {
          const a = b0 + v * (M + 1) + u;
          ix.push(a, a + 1, a + M + 2, a, a + M + 2, a + M + 1);
        }
    }
  const geo = new THREE.BufferGeometry(),
    A = (n, d, k) => geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(d), k));
  A('position', pos, 3);
  A('uv', uv, 2);
  A('aHinge', hi, 4);
  A('aDelay', de, 1);
  A('aRnd', rn, 1);
  geo.setIndex(ix);
  const T = new THREE.Mesh(
    geo,
    kit.st.material({ tiles: true, map: color.map, relief: color.relief, back: line.map, rect: [color.x0, color.y0, color.w, color.h] }),
  );
  T.frustumCulled = false;
  T.material.uniforms.uGrowW.value = flipTime;
  const base = new THREE.PlaneGeometry(line.w, line.h);
  base.translate(line.x0 + line.w / 2, line.y0 + line.h / 2, -0.012);
  const B = new THREE.Mesh(base, kit.st.material({ map: line.map, relief: line.relief, seed: 3 }));
  const under = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), kit.st.material({ tint: kit.sty.pal.paper, seed: 1 }));
  under.position.z = -0.05;
  const cp = new THREE.Color(kit.sty.pal.paper),
    cg = dasar ? new THREE.Color(dasar) : new THREE.Color(kit.sty.pal.grass2).multiplyScalar(0.55);
  g.add(under, B, T);
  g.userData.set = (t) => {
    T.material.uniforms.uGrow.value = t;
    const k = clamp((t - pudar[0]) / pudar[1]);
    under.material.uniforms.uTint.value.copy(cp).lerp(cg, k * k * (3 - 2 * k));
  };
  return g;
}
/** Kamera dengan lensa dikunci ke sisi pendek, jadi 16:9 dan 9:16 memakai adegan yang sama. */
export function aim(cam, { pos, at, fov = 28, roll = 0, tall }, aspect) {
  if (aspect < 1 && tall) {
    pos = tall.pos ?? pos;
    at = tall.at ?? at;
    fov = tall.fov ?? fov;
  } else if (aspect < 1) fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * 1.5) * 180) / Math.PI;
  cam.fov = fov;
  cam.aspect = aspect;
  cam.up.set(Math.sin(roll), Math.cos(roll), 0);
  cam.position.set(...pos);
  cam.lookAt(...at);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return Math.hypot(pos[0] - at[0], pos[1] - at[1], pos[2] - at[2]);
}
const mixAny = (a, b, k) =>
  typeof a === 'string' ? toHex(lerpV(hex(a), hex(b), k)) : Array.isArray(a) ? a.map((x, i) => mixAny(x, b[i], k)) : lerp(a, b, k);
export const mixLook = (a, b, k) => {
  const o = {};
  for (const q in a) o[q] = q in b ? mixAny(a[q], b[q], k) : a[q];
  return o;
};
/** Iris organik dua tahap: mengintip dulu (0,33 dtk), lalu membuka dengan tiga tepi kertas yang tidak serempak. Beri u = detik sejak cut. */
export function irisOpen(u, { at = [0.5, 0.5], seed = 1, peek = 0.11, full = 0.5, hold = 0.33 } = {}) {
  const a = peek * Math.min(1, u / 0.25),
    o = (d, r) => lerp(a * r, full * r, spring(u - hold - d, { rise: 0.13, over: 0.16 }));
  return u > hold + 2.5 && full > 1.2 ? null : { at, seed: seed + u * 0.25, wavy: true, r: [o(0.07, 1), o(0.02, 1.18), o(0, 1.36)] };
}
/** Kilau subtitle: digambar sekali per teks. */
export class Titles {
  constructor(w, h, font = '700 30px "Diorama Inter", "Inter", sans-serif') {
    this.w = w;
    this.h = h;
    this.font = font;
    this.c = new Map();
  }
  get(text, alpha = 1) {
    if (!text || alpha <= 0) return null;
    const k = text + '|' + alpha.toFixed(2);
    if (this.c.has(k)) return this.c.get(k);
    const { w, h } = this,
      cv = newCanvas(w, h),
      g = cv.getContext('2d'),
      s = Math.min(w, h) / 720;
    g.scale(s, s);
    const W = w / s,
      H = h / s;
    g.font = W < H ? this.font.replace(/\d+px/, '42px') : this.font;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    const wrap = (max) => {
      const o = [];
      let l = '';
      for (const wd of text.split(' ')) {
        if (l && g.measureText(l + ' ' + wd).width > max) {
          o.push(l);
          l = wd;
        } else l = l ? l + ' ' + wd : wd;
      }
      o.push(l);
      return o;
    };
    let lines = wrap(W * 0.84);
    for (let k = 0.8, n = lines.length; n > 1 && k > 0.3; k -= 0.04) {
      const q = wrap(W * k);
      if (q.length > n) break;
      lines = q;
    } // baris seimbang, tanpa satu kata sisa
    const y0 = H - (W < H ? 300 : 44) - (lines.length - 1) * (W < H ? 52 : 38);
    g.globalAlpha = alpha;
    lines.forEach((q, i) => {
      g.lineWidth = 8;
      g.strokeStyle = 'rgba(38,20,14,.92)';
      g.strokeText(q, W / 2, y0 + i * (W < H ? 52 : 38));
      g.fillStyle = '#fff6e2';
      g.fillText(q, W / 2, y0 + i * (W < H ? 52 : 38));
    });
    const d = g.getImageData(0, 0, w, h).data,
      o = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const a = (y * w + x) * 4,
          b = ((h - 1 - y) * w + x) * 4,
          al = d[a + 3] / 255;
        o[b] = d[a] * al;
        o[b + 1] = d[a + 1] * al;
        o[b + 2] = d[a + 2] * al;
        o[b + 3] = d[a + 3];
      }
    const t = new THREE.DataTexture(o, w, h);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    this.c.set(k, t);
    return t;
  }
}
/** Mulut dari ejaan. Ejaan Indonesia hampir fonetis, jadi huruf cukup untuk bentuk mulut kasar; m, b, p selalu menutup. */
const VIS = { a: 'A', i: 'I', u: 'U', e: 'E', o: 'O', m: 'M', b: 'M', p: 'M' };
export function visemes(text, t0, t1) {
  const s = [];
  for (const wd of text.toLowerCase().split(/\s+/)) {
    for (const c of wd) {
      const v = VIS[c];
      if (v) s.push([v, v === 'M' ? 0.7 : 1.25]);
      else if (/[sczjytdnl]/.test(c)) s.push(['I', 0.35]);
      if (/[,.!?]/.test(c)) s.push(['diam', c === ',' ? 1.6 : 2.4]);
    }
    s.push(['M', 0.25]);
  }
  const sum = s.reduce((a, b) => a + b[1], 0);
  let t = t0;
  return s.map(([v, d]) => {
    const r = [t, v];
    t += (d / sum) * (t1 - t0);
    return r;
  });
}
export const visemeAt = (v, t, end, rest = 'diam') => {
  if (t < v[0][0] || t >= end) return rest;
  let r = rest;
  for (const [q, n] of v)
    if (q <= t) r = n;
    else break;
  return r;
};
export { spring, clamp, CRAFT };
