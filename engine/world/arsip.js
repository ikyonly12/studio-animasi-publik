import * as THREE from 'three';
import { V, rng, taper, rbox } from '../core/util.js';
import { surface } from '../materials.js';
const add = (g, m, p, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; p.add(o); return o; };
// Ruang arsip dermaga: rak kotak titipan, jendela belakang ke air, cahaya pagi masuk lewat bukaan kiri
export function arsip({ kind, pal, seed }) {
  const g = new THREE.Group(), R = rng(seed + 21), s = (c, o = {}) => surface(kind, c, { bare: pal.bare, fixed: true, ...o }), Z = -1.75, wall = s('#7f8f86', { wear: 0.8 }), post = s(pal.post, { wear: 0.4 }), shelf = s('#8a5f3c', { axis: 'x', wear: 0.5 }), plank = s(pal.plank, { axis: 'z', wear: 0.3 });
  for (let i = 0; i < 16; i++) add(rbox(0.185, 0.05, 3.4, 0.012), plank, g, -1.5 + i * 0.2, -0.025 - R() * 0.006, -0.1);
  { const bk = surface('polos', '#2a221d', { rough: 1, env: 0 }); add(rbox(3.6, 0.03, 3.8), bk, g, 0, -0.075, -0.1); add(rbox(1.95, 3.1, 0.03), bk, g, -0.7, 1.5, Z - 0.04); add(rbox(0.7, 3.1, 0.03), bk, g, 1.36, 1.5, Z - 0.04); add(rbox(0.8, 1.46, 0.03), bk, g, 0.64, 0.73, Z - 0.04); add(rbox(0.8, 0.7, 0.03), bk, g, 0.64, 2.72, Z - 0.04); }
  // jendela belakang di kanan: x .3-.98, y 1.5-2.35
  const wx0 = 0.3, wx1 = 0.98, wy0 = 1.5, wy1 = 2.35; for (let i = 0; i < 18; i++) { const x = -1.6 + i * 0.19, on = x > wx0 - 0.09 && x < wx1 + 0.09; if (!on) add(rbox(0.184, 3.1, 0.04, 0.008), wall, g, x, 1.5, Z); else { add(rbox(0.184, wy0, 0.04, 0.008), wall, g, x, wy0 / 2, Z); add(rbox(0.184, 3.05 - wy1, 0.04, 0.008), wall, g, x, (3.05 + wy1) / 2, Z); } }
  const cx = (wx0 + wx1) / 2; for (const [w, h, x, y] of [[0.86, 0.07, cx, wy0], [0.86, 0.07, cx, wy1], [0.07, 0.9, wx0 - 0.03, 1.925], [0.07, 0.9, wx1 + 0.03, 1.925], [0.03, 0.85, cx, 1.925], [0.68, 0.03, cx, 1.95]]) add(rbox(w, h, 0.09, 0.01), post, g, x, y, Z + 0.03);
  // dinding kiri berlubang: membentuk berkas cahaya kunci
  const X = -1.35; add(rbox(0.05, 1.45, 4, 0.01), wall, g, X, 0.72, 0); add(rbox(0.05, 0.5, 4, 0.01), wall, g, X, 2.85, 0); add(rbox(0.05, 1.3, 1.2, 0.01), wall, g, X, 2.05, -1.2); add(rbox(0.05, 1.3, 0.7, 0.01), wall, g, X, 2.05, 1.65); for (const z of [0.0, 0.62]) add(rbox(0.05, 1.3, 0.05), post, g, X, 2.05, z); add(rbox(0.05, 0.04, 1.9), post, g, X, 2.02, 0.35);
  add(rbox(3, 0.1, 0.1), post, g, 0, 2.42, Z + 0.35); add(rbox(0.1, 0.1, 3), post, g, -0.72, 2.5, -0.4);
  // rak: tiap kotak punya label, warna dan ukuran ber-seed
  const cols = ['#a8352a', '#2f6f78', '#d9a13a', '#8a5a36', '#4b5f8c', '#c9b48c'], M = cols.map((c) => s(c, { wear: 0.5 })), lab = surface('polos', '#efe2c4', { rough: 0.9, env: 0.2 }), brass = surface('polos', '#b98a3a', { metal: 0.8, rough: 0.4 });
  const x0 = -1.15, x1 = 0.2; for (const x of [x0, x1]) add(rbox(0.05, 2.35, 0.3), shelf, g, x, 1.18, Z + 0.19);
  [0.42, 0.86, 1.28, 1.68, 2.06].forEach((y, r) => { add(rbox(x1 - x0, 0.035, 0.3), shelf, g, (x0 + x1) / 2, y, Z + 0.19); let x = x0 + 0.05; while (x < x1 - 0.14) { const w = 0.12 + R() * 0.13, h = 0.13 + R() * 0.15, k = R(); if (x + w > x1 - 0.03) break; if (k < 0.72) { const m = M[Math.floor(R() * 6)]; const b = add(rbox(w, h, 0.2, 0.01), m, g, x + w / 2, y + 0.018 + h / 2, Z + 0.22); b.rotation.y = (R() - 0.5) * 0.12; add(rbox(w * 0.5, h * 0.28, 0.006, 0.002), lab, b, 0, 0, 0.102); add(new THREE.SphereGeometry(0.008, 10, 8), brass, b, 0, h * 0.32, 0.104); } else if (k < 0.9) { for (let i = 0; i < 5; i++) { const c = add(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 14), lab, g, x + 0.03 + (i % 3) * 0.042, y + 0.04 + Math.floor(i / 3) * 0.036, Z + 0.2); c.rotation.x = Math.PI / 2; } } x += w + 0.02; } });
  // peluit dan label titipan digantung di bawah jendela: motif cerita dari tokoh
  add(rbox(0.72, 0.035, 0.04), shelf, g, cx, 1.32, Z + 0.05); for (let i = 0; i < 6; i++) { const x = cx - 0.29 + i * 0.116, l = 0.1 + R() * 0.12; add(taper([V(x, 1.31, Z + 0.08), V(x + 0.004, 1.31 - l / 2, Z + 0.085), V(x, 1.31 - l, Z + 0.08)], () => 0.0028, 8, 6), post, g); if (i % 2) add(rbox(0.055, 0.085, 0.006, 0.002), lab, g, x, 1.27 - l, Z + 0.08).rotation.z = (R() - 0.5) * 0.4; else add(new THREE.CapsuleGeometry(0.015, 0.05, 6, 14), brass, g, x, 1.27 - l, Z + 0.08); }
  // di luar jendela
  const w = add(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#8fb6b6', roughness: 0.25 }), g, 0, -0.55, -22, false); w.rotation.x = -Math.PI / 2; for (const [x, z, sx, sy] of [[-3, -34, 9, 3], [9, -38, 10, 4]]) add(new THREE.SphereGeometry(1, 40, 20), s('#7f9db0', { freq: 0.05, wear: 0 }), g, x, -0.6, z, false).scale.set(sx, sy, 4);
  // lampu gantung mati
  const la = new THREE.Group(); la.position.set(-0.41, 1.98, 0.02); g.add(la); add(new THREE.SphereGeometry(0.088, 30, 14, 0, 6.2832, 0, 1.75), s('#b98a52', { axis: 'x', wear: 0.1, side: THREE.DoubleSide }), la); add(new THREE.SphereGeometry(0.03, 18, 14), surface('polos', '#efe2c4', { rough: 0.2 }), la, 0, -0.005, 0); add(new THREE.CylinderGeometry(0.003, 0.003, 0.7, 6), post, la, 0, 0.38, 0);
  return { root: g, lantern: la, set(t, wind) { la.rotation.z = 0.03 * Math.sin(t * 1.8) + wind * 0.05; } };
}
