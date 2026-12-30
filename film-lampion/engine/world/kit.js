// Kit: pengumpul potongan geometri. Seluruh dunia digabung menjadi satu mesh per bahan, jadi ribuan potong hanya beberapa panggilan gambar.
// Tiap potong menyimpan ukuran fisik dan arah seratnya sendiri. Acak memakai benih per nama, jadi menghapus satu pot tidak menggeser rumah.
import * as THREE from 'three';
import { V, rng, kotak } from '../core/util.js';
import { materi } from '../render/materi.js';
export const benih = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const SUMBU = { x: [1, 0, 2], y: [0, 1, 2], z: [0, 2, 1] }, tmp = new THREE.Color(), simpan = new Map();
const ingat = (k, f) => { if (!simpan.has(k)) simpan.set(k, f()); return simpan.get(k); };
export class Kit {
  constructor(nama = 'dunia', ringan = false) { this.nama = nama; this.ringan = ringan; this.isi = new Map(); this.M = new THREE.Matrix4(); this.R = rng(benih(nama)); this.kotak = []; this.n = 0; }
  // jalankan f di dalam kerangka yang digeser dan diputar
  di(x, y, z, ry, f, rx = 0, rz = 0) { const lama = this.M; this.M = lama.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)); const h = f(this); this.M = lama; return h; }
  acak(nama, f) { const l = this.R; this.R = rng(benih(this.nama + '/' + nama)); const h = f(this.R); this.R = l; return h; }
  tambah(bahan, geo, warna, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], serat = 'y', b, pijar } = {}) {
    if (this.ringan) { if (b === undefined) this.R(); return this; }
    const kunci = pijar ? `${bahan}*${pijar}` : bahan; if (!this.isi.has(kunci)) this.isi.set(kunci, []);
    const L = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), V(...s)); this.isi.get(kunci).push({ geo, W: this.M.clone().multiply(L), s, serat, b: b ?? this.R(), warna: tmp.set(warna).toArray() }); this.n++; return this; }
  // bentuk siap pakai
  balok(bahan, w, h, d, warna, x, y, z, o = {}) { const t = o.tumpul ?? Math.min(0.012, 0.22 * Math.min(w, h, d)), g = this.ringan ? null : ingat(`b${[w, h, d, t].map((q) => q.toFixed(3))}`, () => kotak(w, h, d, t)); return this.tambah(bahan, g, warna, { p: [x, y, z], serat: o.serat ?? (h >= w && h >= d ? 'y' : w >= d ? 'x' : 'z'), ...o }); }
  tiang(bahan, r0, r1, h, warna, x, y, z, o = {}) { const g = this.ringan ? null : ingat(`t${[r0, r1, h, o.sisi ?? 12].map((q) => (+q).toFixed(3))}`, () => new THREE.CylinderGeometry(r1, r0, h, o.sisi ?? 12, 1).translate(0, h / 2, 0)); return this.tambah(bahan, g, warna, { p: [x, y, z], ...o }); }
  // batang dari titik A ke B
  batang(bahan, A, B, r, warna, o = {}) { const a = V(...A), d = V(...B).sub(a), h = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), 'YXZ'); return this.tiang(bahan, r, o.r1 ?? r, h, warna, ...A, { ...o, r: [e.x, e.y, e.z] }); }
  putar(bahan, prof, warna, x, y, z, o = {}) { const g = this.ringan ? null : ingat('p' + prof.flat().map((q) => q.toFixed(3)) + (o.sisi ?? 24), () => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), o.sisi ?? 24)); return this.tambah(bahan, g, warna, { p: [x, y, z], ...o }); }
  // kotak larangan untuk kamera, jalur, dan penempatan; ukuran dalam kerangka saat ini
  pagari(nama, x0, z0, x1, z1, y1 = 2, y0 = 0) { const P = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => V(x, 0, z).applyMatrix4(this.M)); this.kotak.push({ nama, x0: Math.min(...P.map((p) => p.x)), x1: Math.max(...P.map((p) => p.x)), z0: Math.min(...P.map((p) => p.z)), z1: Math.max(...P.map((p) => p.z)), y0: y0 + P[0].y, y1: y1 + P[0].y }); }
  titik(x, y, z) { return V(x, y, z).applyMatrix4(this.M).toArray(); }
  bangun(root, { bayang = true } = {}) { const jadi = [];
    for (const [kunci, L] of this.isi) { const [bahan, pijar] = kunci.split('*'); let nv = 0, ni = 0; for (const q of L) { nv += q.geo.attributes.position.count; ni += q.geo.index ? q.geo.index.count : q.geo.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), A = new Float32Array(nv * 3), B = new Float32Array(nv), I = new Uint32Array(ni), v = V(), nm = new THREE.Matrix3(); let o = 0, k = 0;
      for (const q of L) { const gp = q.geo.attributes.position, gn = q.geo.attributes.normal, S = SUMBU[q.serat], n = gp.count, balik = q.W.determinant() < 0; nm.getNormalMatrix(q.W);
        for (let i = 0; i < n; i++) { const j = (o + i) * 3, l = [gp.getX(i) * q.s[0], gp.getY(i) * q.s[1], gp.getZ(i) * q.s[2]]; A[j] = l[S[0]]; A[j + 1] = l[S[1]]; A[j + 2] = l[S[2]]; v.fromBufferAttribute(gp, i).applyMatrix4(q.W); P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; C.set(q.warna, j); B[o + i] = q.b; }
        const X = q.geo.index, m = X ? X.count : n; for (let i = 0; i < m; i++) { const f = balik ? i - (i % 3) + [0, 2, 1][i % 3] : i; I[k + i] = o + (X ? X.getX(f) : f); } o += n; k += m; }
      const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aP', A, 3], ['aB', B, 1]]) g.setAttribute(n, new THREE.BufferAttribute(a, s)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
      const M = new THREE.Mesh(g, materi(bahan, pijar ? { pijar: +pijar } : {})); M.castShadow = bayang; M.receiveShadow = true; M.name = `${this.nama}:${kunci}`; root.add(M); jadi.push(M); }
    this.isi.clear(); return jadi; }
}
