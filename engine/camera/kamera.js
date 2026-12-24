import { FPS } from '../core/waktu.js';
import * as THREE from 'three';
// Kamera sebagai fungsi murni dari t. Shot = { pos, lihat, fov, fokus, apertur }. Gerak = fungsi t -> shot.
// Subjek = { kaki: [x,y,z], tinggi, hadap (rad, 0 = ke +z), lebar }. Sudut azimut az diukur dari arah hadap subjek; az > 0 = kamera ke sisi kiri subjek.
const V = (a) => new THREE.Vector3(...a), cl = (x) => Math.min(1, Math.max(0, x)), RAD = Math.PI / 180;
export const EASE = { linear: (x) => cl(x), halus: (x) => { x = cl(x); return x * x * x * (x * (6 * x - 15) + 10); }, masuk: (x) => { x = cl(x); return x * x * (2 - x); }, keluar: (x) => { x = 1 - cl(x); return 1 - x * x * (2 - x); } };
// Area yang tertutup antarmuka Shorts, sebagai pecahan layar. Perkiraan kerja, belum diukur dari aplikasi versi terbaru.
export const AMAN = { atas: 0.1, bawah: 0.22, kiri: 0.05, kanan: 0.14 };
// detail dipakai dengan benda sebagai subjek ({ kaki, tinggi } benda itu).
// bagian: rentang tubuh (pecahan tinggi) yang harus tampak; isi: pecahan tinggi layar yang diisi; kepala: jarak puncak kepala dari tepi atas
export const UKURAN = {
  lebar: { bagian: [0, 1], isi: 0.4, kepala: 0.34 }, sedang: { bagian: [0.44, 1], isi: 0.6, kepala: 0.17 }, dekat: { bagian: [0.62, 1], isi: 0.6, kepala: 0.15 }, detail: { bagian: [0, 1], isi: 0.42, kepala: 0.27 },
};
export const SUDUT = { mata: 4, atas: 46, bawah: -14, tinggi: 24 };
const arahKam = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
export function kameraThree(s, aspek = 9 / 16) { const c = new THREE.PerspectiveCamera(s.fov, aspek, 0.1, 200); c.position.set(...s.pos); c.lookAt(...s.lihat); c.updateMatrixWorld(true); return c; }
const layar = (c, p) => { const q = p.clone().project(c); return [(q.x + 1) / 2, (1 - q.y) / 2, q.z]; }; // x kiri->kanan, y atas->bawah
// Susun shot dari niat: ukuran, sudut, dan letak kepala. Jarak dan arah pandang diselesaikan, bukan ditebak.
export function shot(subjek, { ukuran = 'sedang', az = 25, el = SUDUT.mata, x = 0.47, fov = 34, aspek = 9 / 16, isi, kepala, apertur, lantai = -0.35 } = {}) {
  const U = UKURAN[ukuran]; if (!U) throw new Error('ukuran tidak dikenal: ' + ukuran); isi ??= U.isi; kepala ??= U.kepala; const k = V(subjek.kaki), h = subjek.tinggi, a = (subjek.hadap ?? 0) + az * RAD, e = el * RAD, D = arahKam(a, e), bawah = k.clone().add(new THREE.Vector3(0, h * U.bagian[0], 0)), puncak = k.clone().add(new THREE.Vector3(0, h * U.bagian[1], 0)), tg = Math.tan((fov * RAD) / 2);
  let jarak = (h * (U.bagian[1] - U.bagian[0]) * Math.max(0.55, Math.cos(e))) / (2 * tg * isi), lihat = bawah.clone().lerp(puncak, 0.5), s;
  for (let i = 0; i < 24; i++) { const pos = lihat.clone().addScaledVector(D, jarak); s = { pos: pos.toArray(), lihat: lihat.toArray(), fov }; const c = kameraThree(s, aspek), A = layar(c, puncak), B = layar(c, bawah), kn = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), at = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1); jarak *= 1 + 0.8 * (Math.abs(B[1] - A[1]) / isi - 1); lihat.addScaledVector(at, -2 * tg * jarak * (A[1] - kepala) * 0.9).addScaledVector(kn, 2 * tg * aspek * jarak * (A[0] - x) * 0.9); }
  // kamera tidak boleh masuk ke air: naikkan sudut sampai di atas batas
  if (s.pos[1] < lantai && el < 0) return shot(subjek, { ukuran, az, el: el + 1, x, fov, aspek, isi, kepala, apertur, lantai });
  const fokus = subjek.muka ? V(subjek.muka) : k.clone().add(new THREE.Vector3(0, h * (ukuran === 'detail' ? 0.55 : 0.84), 0)); return { ...s, fokus: fokus.toArray(), apertur: apertur ?? { lebar: 0.006, sedang: 0.011, dekat: 0.012, detail: 0.014 }[ukuran], ukuran };
}
// Di balik bahu: kamera di belakang depan (orang yang membelakangi), melihat lawan. sisi 1 = bahu kanan layar depan
export function balikBahu(depan, lawan, { sisi = 1, mundur = 1.35, geser = 0.42, naik = 0.12, fov = 34, x = 0.6, kepala = 0.3, aspek = 9 / 16 } = {}) {
  const a = V(depan.kaki).add(new THREE.Vector3(0, depan.tinggi * 0.88, 0)), b = V(lawan.kaki).add(new THREE.Vector3(0, lawan.tinggi, 0)), d = b.clone().sub(a).setY(0).normalize(), k = new THREE.Vector3(-d.z, 0, d.x), pos = a.clone().addScaledVector(d, -mundur).addScaledVector(k, sisi * geser).add(new THREE.Vector3(0, naik, 0)); const lihat = b.clone(), tg = Math.tan((fov * RAD) / 2); let s;
  for (let i = 0; i < 16; i++) { s = { pos: pos.toArray(), lihat: lihat.toArray(), fov }; const c = kameraThree(s, aspek), A = layar(c, b), J = pos.distanceTo(b); lihat.addScaledVector(new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), 2 * tg * aspek * J * (A[0] - (sisi > 0 ? 1 - x : x)) * 0.8).addScaledVector(new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1), -2 * tg * J * (A[1] - kepala) * 0.8); }
  return { ...s, fokus: b.toArray(), apertur: 0.012, ukuran: 'balikBahu' };
}
const campur = (a, b, e) => { const L = (p, q) => p.map((v, i) => v + (q[i] - v) * e); return { ...a, pos: L(a.pos, b.pos), lihat: L(a.lihat, b.lihat), fokus: L(a.fokus, b.fokus), fov: a.fov + (b.fov - a.fov) * e, apertur: a.apertur + (b.apertur - a.apertur) * e, ukuran: e < 0.5 ? a.ukuran : b.ukuran }; };
export const diam = (s) => () => s;
export const dolly = (a, b, { mulai = 0, lama = 3, ease = 'halus' } = {}) => (t) => campur(a, b, EASE[ease]((t - mulai) / lama));
// Orbit kecil: busur mengelilingi titik lihat, jarak dan tinggi tetap
export const orbit = (s, { derajat = 12, mulai = 0, lama = 3, ease = 'halus', pusat } = {}) => (t) => { const e = (EASE[ease]((t - mulai) / lama) - 0.5) * derajat * RAD, P = V(pusat ?? s.fokus), r = (q) => V(q).sub(P).applyAxisAngle(new THREE.Vector3(0, 1, 0), e).add(P).toArray(); return { ...s, pos: r(s.pos), lihat: r(s.lihat) }; };
export const pindahFokus = (s, dari, ke, { mulai = 0, lama = 0.8, ease = 'halus' } = {}) => (t) => { const e = EASE[ease]((t - mulai) / lama), D = new THREE.Vector3(...s.pos), a = D.distanceTo(V(dari)), b = D.distanceTo(V(ke)), j = 1 / (1 / a + (1 / b - 1 / a) * e), p = V(dari).lerp(V(ke), e).sub(D).normalize().multiplyScalar(j).add(D); return { ...s, fokus: p.toArray() }; };
// Lacak: kamera mengikuti jalur(t) dengan rata-rata jendela waktu, sehingga tertinggal lembut tanpa menyimpan keadaan antar-frame
export const lacak = (gerak, jalur, { jendela = 0.5, ikut = 1, n = 12 } = {}) => { const g = typeof gerak === 'function' ? gerak : () => gerak, p0 = jalur(0); return (t) => { const s = g(t), m = [0, 0, 0]; let W = 0; for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(Math.PI * (0.05 + 0.9 * u)), p = jalur(t - jendela * (u - 0.35)); W += w; p.forEach((q, k) => (m[k] += q * w)); } const d = m.map((q, k) => (q / W - p0[k]) * ikut), nyata = jalur(t).map((q, k) => q - p0[k]), tb = (a, b) => a.map((q, k) => q + b[k]); return { ...s, pos: tb(s.pos, d), lihat: tb(s.lihat, d), fokus: tb(s.fokus, nyata) }; }; };
// Urutan shot dengan potongan keras: [[mulai, gerak], ...]
export const urut = (daftar) => (t) => { let a = daftar[0]; for (const d of daftar) if (t >= d[0] - 1e-6) a = d; return a[1](t); };
// --- pemeriksa numerik ---
export function periksa(s, subjek, { aspek = 9 / 16, aman = AMAN } = {}) {
  const c = kameraThree(s, aspek), U = UKURAN[s.ukuran] ?? { bagian: [0.6, 1] }, k = V(subjek.kaki), h = subjek.tinggi, lb = (subjek.lebar ?? 0.62) / 2, R = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0).setY(0).normalize(), at = (f, sx = 0) => layar(c, k.clone().add(new THREE.Vector3(0, h * f, 0)).addScaledVector(R, sx * lb));
  const puncak = at(1), muka = at(0.84), dasar = at(U.bagian[0]), tepi = [at(0.84, -0.7), at(0.84, 0.7)], semua = [puncak, muka, dasar, ...tepi], depan = semua.every((p) => p[2] > -1 && p[2] < 1), dlm = (p, a) => p[0] >= a.kiri && p[0] <= 1 - a.kanan && p[1] >= a.atas && p[1] <= 1 - a.bawah;
  return { depan, dalamBingkai: depan && semua.every((p) => dlm(p, { atas: 0, bawah: 0, kiri: 0, kanan: 0 })), mukaAman: depan && [puncak, muka, ...tepi].every((p) => dlm(p, aman)), headroom: +puncak[1].toFixed(3), headroomBaik: s.ukuran === 'detail' || (puncak[1] >= 0.08 && puncak[1] <= 0.45), mukaDiLayar: [+muka[0].toFixed(3), +muka[1].toFixed(3)], tinggiDiLayar: +Math.abs(at(0)[1] - puncak[1]).toFixed(3) };
}
// Sisi kamera terhadap garis a->b (dilihat dari atas): +1 kiri, -1 kanan, 0 di garis (dalam toleransi derajat)
export function sisiGaris(s, a, b, tol = 4) { const dx = b[0] - a[0], dz = b[2] - a[2], mx = s.pos[0] - (a[0] + b[0]) / 2, mz = s.pos[2] - (a[2] + b[2]) / 2, sn = (dx * mz - dz * mx) / (Math.hypot(dx, dz) * Math.hypot(mx, mz) || 1); return Math.abs(sn) < Math.sin(tol * RAD) ? 0 : Math.sign(sn); }
export function garisAksi(s1, s2, a, b) { const p = sisiGaris(s1, a, b), q = sisiGaris(s2, a, b), v = (s) => Math.atan2(s.pos[0] - s.lihat[0], s.pos[2] - s.lihat[2]); let d = Math.abs(v(s1) - v(s2)) / RAD; if (d > 180) d = 360 - d; return { aman: p === 0 || q === 0 || p === q, sisi: [p, q], bedaSudut: +d.toFixed(1), lompat: d < 30 && s1.ukuran === s2.ukuran }; }
// Kehalusan: kecepatan dan lonjakan percepatan per frame di dalam satu shot
export function kehalusan(g, t0, t1, fps = FPS) { let vm = 0, am = 0, pv = null, pa = null; const n = Math.round((t1 - t0) * fps); for (let i = 0; i <= n; i++) { const s = g(t0 + i / fps), p = V(s.pos); if (pa) { const v = p.clone().sub(pa).multiplyScalar(fps); vm = Math.max(vm, v.length()); if (pv) am = Math.max(am, v.clone().sub(pv).length() * fps); pv = v; } pa = p; } return { kecepatanMaks: +vm.toFixed(3), percepatanMaks: +am.toFixed(3) }; }
