import * as THREE from 'three';
import { V, ik } from '../core/util.js';
// Alat bersama semua gerak: pijakan terkunci + tinggi pinggul yang selalu terjangkau kaki. Semuanya fungsi murni dari t.
export const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), halus = (x) => { x = jepit(x); return x * x * (3 - 2 * x); }, lembut = (x) => { x = jepit(x); return x * x * x * (x * (6 * x - 15) + 10); }, campur = (a, b, t) => a + (b - a) * t;
const Y = V(0, 1, 0);
// Lintasan nilai lewat kunci [waktu, nilai]; Hermite monoton (tidak melewati kunci), kecepatan nol di kedua ujung
export function kunci(K) { const n = K.length, d = [], m = [0]; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])); m.push(0);
  return (t) => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * K[i][1] + (b - 2 * a + u) * h * m[i] + (3 * a - 2 * b) * K[i + 1][1] + (b - a) * h * m[i + 1]; }; }
// Telapak berguling di tepi tumit (pitch < 0) atau tepi depan (pitch > 0); titik poros tidak pernah bergeser
export function guling(u, p, pitch) { const pv = pitch < 0 ? u.tumit : u.ujung, e = V(0, u.ankle, -pv).applyEuler(new THREE.Euler(pitch, p.yaw, 0, 'YXZ')), q = V(0, 0, pv).applyAxisAngle(Y, p.yaw); return { x: p.x + q.x + e.x, y: (p.y ?? 0) + e.y - u.ankle, z: p.z + q.z + e.z, yaw: p.yaw, pitch }; }
// jejak: per kaki, daftar { t0: menapak, t1: lepas, x, y, z, yaw, tumit?, jinjit? } berurutan. Pijakan pertama t0 = -Infinity, terakhir t1 = Infinity.
export function tapakKaki(u, jejak, { angkat = 0.05 * u.skala, tumit = 0.24, jinjit = 0.46, lewat = false } = {}) {
  const diam = (K, t) => { const D = Math.min(K.t1, 1e6) - Math.max(K.t0, -1e6), a = K.t0 === -Infinity ? 0 : (K.tumit ?? tumit) * halus(1 - (t - K.t0) / Math.min(0.12, 0.2 * D)), b = K.t1 === Infinity ? 0 : (K.jinjit ?? jinjit) * halus((t - (K.t1 - Math.min(0.26, 0.42 * D))) / Math.min(0.26, 0.42 * D)); return guling(u, K, b - a); };
  return (i, t) => { const J = jejak[i]; let k = 0; while (k < J.length - 1 && t >= J[k + 1].t0) k++; const A = J[k]; if (t <= A.t1) return { ...diam(A, t), tapak: true, k };
    const B = J[k + 1], w = (t - A.t1) / (B.t0 - A.t1), a = diam(A, A.t1), b = diam(B, B.t0), naik = lewat && (B.y ?? 0) > (A.y ?? 0), e = naik ? halus((w - 0.2) / 0.8) : halus(w), ey = naik ? halus(w * 1.9) : halus(w), pitch = naik ? (w < 0.3 ? campur(a.pitch, -0.16, halus(w / 0.2)) : campur(-0.16, b.pitch, halus((w - 0.55) / 0.45))) : w < 0.5 ? campur(a.pitch, 0.08, halus(w * 2)) : campur(0.08, b.pitch, halus(w * 2 - 1));
    if (naik) { const h = halus(w / 0.2); a.x = campur(a.x, A.x - 0.014 * Math.sin(A.yaw), h); a.z = campur(a.z, A.z - 0.014 * Math.cos(A.yaw), h); } // tarik kaki sedikit mundur dulu supaya ujungnya tidak menabrak tegakan
    return { x: campur(a.x, b.x, e), z: campur(a.z, b.z, e), y: campur(a.y, b.y, ey) + angkat * Math.sin(Math.PI * w) ** 1.5, yaw: campur(a.yaw, b.yaw, e), pitch, tapak: false, k }; };
}
export const minHalus = (a, b, k) => { const h = jepit(0.5 + (0.5 * (b - a)) / k); return campur(b, a, h) - k * h * (1 - h); };
// Tinggi sendi pinggul terbesar yang masih menjangkau kedua mata kaki, dari posisi badan dan pinggul berputar
export function batasPinggul(u, akar, kaki, { pinggul = 0, geser = 0, maju = 0, sisa = 0.006 } = {}) { const R = u.L[0] + u.L[1] - sisa; let y = 9; const a = akar.yaw, c = Math.cos(a), s = Math.sin(a);
  kaki.forEach((F, i) => { const sd = i ? 1 : -1, lx = sd * u.hip[0] * Math.cos(pinggul) + geser, lz = maju - sd * u.hip[0] * Math.sin(pinggul), hx = akar.x + lx * c + lz * s, hz = akar.z - lx * s + lz * c, d2 = (F.x - hx) ** 2 + (F.z - hz) ** 2; y = Math.min(y, F.y + u.ankle + Math.sqrt(Math.max(1e-4, R * R - d2))); }); return y; }
// Kaki dunia -> koordinat rig (pusat tokoh di z = -0.4)
export function kakiRig(akar, kaki) { const c = Math.cos(akar.yaw), s = Math.sin(akar.yaw); return kaki.map((F) => { const dx = F.x - akar.x, dz = F.z - akar.z; return { x: dx * c - dz * s, z: dx * s + dz * c - 0.4, y: F.y - (akar.y ?? 0), yaw: F.yaw - akar.yaw, pitch: F.pitch, tapak: F.tapak }; }); }
export const keDunia = (akar, v) => { const c = Math.cos(akar.yaw), s = Math.sin(akar.yaw), z = v.z + 0.4; return V(akar.x + v.x * c + z * s, v.y + (akar.y ?? 0), akar.z - v.x * s + z * c); };
export const keRig = (akar, v) => { const c = Math.cos(akar.yaw), s = Math.sin(akar.yaw), dx = v.x - akar.x, dz = v.z - akar.z; return V(dx * c - dz * s, v.y - (akar.y ?? 0), dx * s + dz * c - 0.4); };
export const arahRig = (akar, v) => { const c = Math.cos(akar.yaw), s = Math.sin(akar.yaw); return V(v.x * c - v.z * s, v.y, v.x * s + v.z * c); };
// Lutut di ruang rig, sama persis dengan hitungan rig.js
export function lututRig(u, P) { const sw = P.sway ?? V(0, 0, 0), pg = P.pinggul ?? 0; return [-1, 1].map((sd, i) => { const F = P.feet[i], h = V(sd * u.hip[0] * Math.cos(pg) + sw.x, u.hip[1] + sw.y, -0.4 + sw.z - sd * u.hip[0] * Math.sin(pg)), k = ik(h, V(F.x, F.y + u.ankle, F.z), u.L[0], u.L[1], V(sd * (P.lutut ?? 0.25), 0, 1)); return { pinggul: h, lutut: k.elbow, jangkau: k.reach }; }); }
