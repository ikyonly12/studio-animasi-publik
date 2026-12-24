import { V } from '../core/util.js';
import { halus, jepit, campur } from './tapak.js';
// Tatapan ke titik dunia. Mata sampai lebih dulu, kepala menyusul; keduanya fungsi murni dari t.
// porsi/porsiYaw: bagian sudut yang ditanggung kepala; sisanya mata. porsiYaw kecil menjaga muka tetap terbuka ke kamera.
// daftar: [[waktu, (t) => Vector3 dunia], ...] berurutan. kepala: titik mata di ruang rig.
export const LIRIK = 0.27, LIRIK_Y = 0.3;
export function tatap(akar, kepala, daftar, t, { porsi = 0.78, porsiYaw = porsi, mata = 0.1, leher = 0.36, tunda = 0.08, maksYaw = 1.05 } = {}) {
  const c = Math.cos(akar.yaw), s = Math.sin(akar.yaw), sudut = (f) => { const v = f(t), dx = v.x - akar.x, dz = v.z - akar.z, x = dx * c - dz * s - kepala.x, z = dx * s + dz * c - 0.4 - kepala.z, y = v.y - (akar.y ?? 0) - kepala.y; return [jepit(Math.atan2(x, z), -1.5, 1.5), Math.atan2(-y, Math.hypot(x, z))]; };
  let M = sudut(daftar[0][1]), L = M; for (const [w, f] of daftar.slice(1)) { if (t < w) break; const a = sudut(f), km = halus((t - w) / mata), kl = halus((t - w - tunda) / leher); M = M.map((x, i) => campur(x, a[i], km)); L = L.map((x, i) => campur(x, a[i], kl)); }
  // Lirikan dibatasi supaya iris tidak hilang di sudut mata; sisa sudutnya dikejar kepala.
  const kejar = (x, d, b) => x + (d - x - jepit(d - x, -b, b)) * 0.8, yaw = jepit(kejar(L[0] * porsiYaw, L[0], LIRIK), -maksYaw, maksYaw), pitch = jepit(L[1] * porsi, -0.5, 0.55); return { yaw, pitch, gazeX: jepit(M[0] - yaw, -LIRIK, LIRIK), gazeY: jepit(-(M[1] - pitch), -LIRIK_Y, LIRIK_Y) }; }
export const kedip = (t, daftar) => Math.max(0, ...daftar.map((k) => (t < k ? 1 - (k - t) / 0.07 : 1 - (t - k) / 0.12)));
export const titik = (x, y, z) => { const v = V(x, y, z); return () => v; };
