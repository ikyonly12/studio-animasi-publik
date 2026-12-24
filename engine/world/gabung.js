import * as THREE from 'three';
import { surfaceGabung } from '../materials.js';
// Pengumpul geometri statis: banyak potongan kecil menjadi satu mesh per kelompok, supaya draw call tidak naik bersama jumlah papan.
const v = new THREE.Vector3(), nm = new THREE.Matrix3(), sc = new THREE.Vector3(), I = new THREE.Matrix4(), c = new THREE.Color();
export const M = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
// Balok bertepi tumpul: 24 verteks, 44 segitiga (rbox 432). Normal datar di muka, jadi tepinya tampak melengkung.
export function balok(w, h, d, r = 0.01) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); const P = [], N = [], X = [], H = [w / 2, h / 2, d / 2], id = (a, s) => a * 8 + (s[0] > 0 ? 1 : 0) + (s[1] > 0 ? 2 : 0) + (s[2] > 0 ? 4 : 0);
  for (let a = 0; a < 3; a++) for (let k = 0; k < 8; k++) { const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]; P.push(...s.map((q, i) => q * (H[i] - (i === a ? 0 : r)))); N.push(...s.map((q, i) => (i === a ? q : 0))); }
  const tri = (i, j, k) => { const g = (n) => new THREE.Vector3(P[n * 3], P[n * 3 + 1], P[n * 3 + 2]), A = g(i), B = g(j).sub(A), C = g(k).sub(A); B.cross(C).dot(A) >= 0 ? X.push(i, j, k) : X.push(i, k, j); }, quad = (a, b, d2, e) => { tri(a, b, d2); tri(b, e, d2); };
  const S = [-1, 1]; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3, at = (sa, sb, se) => { const s = []; s[a] = sa; s[b] = sb; s[e] = se; return s; };
    for (const q of S) quad(id(a, at(q, -1, -1)), id(a, at(q, 1, -1)), id(a, at(q, -1, 1)), id(a, at(q, 1, 1)));
    for (const p of S) for (const q of S) { const s0 = at(-1, p, q), s1 = at(1, p, q); quad(id(b, s0), id(b, s1), id(e, s0), id(e, s1)); } }
  for (let k = 0; k < 8; k++) { const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1]; tri(id(0, s), id(1, s), id(2, s)); }
  return geo(P, N, X);
}
// Kotak 12 segitiga untuk latar dan sirap
export function kotak(w, h, d) { const g = new THREE.BoxGeometry(w, h, d); return g; }
export function tiang(r0, r1, h, n = 9) { return new THREE.CylinderGeometry(r1, r0, h, n, 1, false); }
export function geo(P, N, X) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(X); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; }
export class Kumpul {
  constructor({ bare, glow }) { this.k = new Map(); this.mat = { satu: surfaceGabung({ bare, glow }), dua: surfaceGabung({ bare, glow, side: THREE.DoubleSide }) }; this.potong = []; this.n = 0; }
  // o: ke (kelompok), axis, aus, kasar, logam, nyala, freq, dua (dua sisi), nama (untuk uji tidak melayang)
  tambah(g, m, warna, o = {}) {
    const { ke = 'dekat', axis = 'y', aus = 0.4, kasar = 0.55, logam = 0, nyala = 0, freq = 1, dua = false } = o, key = ke + (dua ? '|dua' : ''); let K = this.k.get(key); if (!K) this.k.set(key, (K = { p: [], n: [], c: [], a: [], w: [], i: [], ke, dua }));
    m ??= I; const pa = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color, b = K.p.length / 3, bal = m.determinant() < 0; nm.getNormalMatrix(m); sc.setFromMatrixScale(m); c.set(warna); const ox = m.elements[12] * 3.7, oy = m.elements[13] * 3.7, oz = m.elements[14] * 3.7, bb = new THREE.Box3();
    const jit = 0.93 + 0.14 * (((Math.sin(this.n++ * 91.7) * 43758.5) % 1 + 1) % 1); // papan bertetangga sedikit beda warna
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const x = v.x * sc.x + ox, y = v.y * sc.y + oy, z = v.z * sc.z + oz; const q = axis === 'x' ? [y, x, z] : axis === 'z' ? [x, z, y] : [x, y, z]; K.a.push(q[0] * freq, q[1] * freq, q[2] * freq); v.applyMatrix4(m); bb.expandByPoint(v); K.p.push(v.x, v.y, v.z); v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); K.n.push(v.x, v.y, v.z); const u = nyala ? 1 : jit; ca ? K.c.push(ca.getX(i) * c.r * u, ca.getY(i) * c.g * u, ca.getZ(i) * c.b * u) : K.c.push(c.r * u, c.g * u, c.b * u); K.w.push(aus, kasar, nyala ? -nyala : logam); }
    const X = g.index ? g.index.array : null, n = X ? X.length : pa.count; for (let i = 0; i < n; i += 3) { const a = X ? X[i] : i, d = X ? X[i + 1] : i + 1, e = X ? X[i + 2] : i + 2; bal ? K.i.push(b + a, b + e, b + d) : K.i.push(b + a, b + d, b + e); }
    this.potong.push({ ke, bb, nama: o.nama ?? '' }); return this;
  }
  // Panggang grup Mesh lama (rumah, perahu, palem dari dermaga.js) ke kelompok ini
  grup(G, m, o = {}) { G.updateMatrixWorld(true); const im = new THREE.Matrix4(), ic = new THREE.Color(); G.traverse((x) => { if (!x.isMesh) return; const t = x.material, ax = /\|(x|y|z)\|/.exec(t.customProgramCacheKey?.() ?? '')?.[1] ?? 'y', q = { ...o, axis: ax, kasar: t.roughness, logam: t.metalness, dua: t.side === THREE.DoubleSide, ...(t.emissive?.getHex() ? { nyala: o.nyalaJendela ?? 1.6 } : {}) }, w = t.emissive?.getHex() ? t.emissive : t.color, B = m.clone().multiply(x.matrixWorld);
    if (x.isInstancedMesh) for (let i = 0; i < x.count; i++) { x.getMatrixAt(i, im); if (x.instanceColor) x.getColorAt(i, ic); else ic.set('#fff'); this.tambah(x.geometry, B.clone().multiply(im), ic.clone().multiply(t.color), q); } else this.tambah(x.geometry, B, w, q); }); return this; }
  bangun(bayang = () => true) { const out = {}; for (const [key, K] of this.k) { const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', K.p], ['normal', K.n], ['color', K.c], ['aP', K.a], ['aW', K.w]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), 3)); g.setIndex(new THREE.BufferAttribute(K.p.length / 3 > 65535 ? new Uint32Array(K.i) : new Uint16Array(K.i), 1)); const o = new THREE.Mesh(g, this.mat[K.dua ? 'dua' : 'satu']); o.name = key; o.castShadow = bayang(K.ke); o.receiveShadow = o.castShadow; out[key] = o; } this.k.clear(); return out; }
}
