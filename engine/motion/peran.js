// Alat pose bersama untuk adegan baru: tangan memegang benda, berdiri, dan melengkapi muka, tatapan, kedip, serta napas. Semua fungsi murni dari t.
import { V } from '../core/util.js';
import { berdiri, tanganSisi, ikutBadan } from './gerak.js';
import { jepit, keDunia, keRig, arahRig } from './tapak.js';
import { tatap, kedip } from './tatap.js';
import { hidup } from './pegas.js';
import { mukaJadwal } from '../characters/ekspresi.js';
// Tangan memegang titik dunia p: jari ke arah dir, telapak menghadap palm, jari-jari benda r
export const pegang = (u, ak, p, dir, palm, o = {}) => { const d = dir.clone().normalize(), n = palm.clone().addScaledVector(d, -palm.dot(d)).normalize(), k = u.tangan; return { dir: arahRig(ak, d), palm: arahRig(ak, n), curl: [1.0, 1.05, 1.1, 1.15], thumb: 0.75, spread: 0.25, ...o, wrist: keRig(ak, p.clone().addScaledVector(d, -(o.jangkau ?? 0.068) * k).addScaledVector(n, -(0.016 * k + (o.r ?? 0.012)))) }; };
export const sisi = (u, P, ayun = 0) => tanganSisi(u, { ayun }).map((h) => ({ ...h, wrist: ikutBadan(u, P, h.wrist) }));
export const tegak = (u, ak, t, o = {}) => { const q = berdiri(u, { ...ak, ...o.kaki }).at(t, { geser: o.geser ?? 0, maju: o.maju ?? 0, turun: o.turun ?? 0 }); q.P.badan = o.badan ?? [0, 0, 0]; q.P.puntir = o.puntir ?? 0; return q; };
export const mataDi = (ak, P, tinggi) => keDunia(ak, V(P.sway?.x ?? 0, tinggi + (P.sway?.y ?? 0), -0.25 + (P.sway?.z ?? 0)));
// nyawa 0 = kayu mati: tidak berkedip, tidak bernapas. tinggi = tinggi mata di ruang rig.
export function rias(P, ak, tinggi, t, { lihat, muka, kedipDi = [], benih = 0, nyawa = 1, porsi = 0.72, hands, roll = 0, angguk = 0, angin = 0.3, maksYaw }) {
  const e = V(0, tinggi + (P.sway?.y ?? 0), -0.25 + (P.sway?.z ?? 0)), q = tatap(ak, e, lihat, t, { porsi, maksYaw }), m = mukaJadwal(muka, t), h = (b, l) => nyawa * hidup(t, benih + b, l);
  return Object.assign(P, { hands, yaw: q.yaw + 0.025 * h(0, 1.2), pitch: q.pitch + 0.015 * h(3, 1.4) - (P.badan?.[0] ?? 0) * 0.55 + angguk, roll: roll + 0.02 * h(5, 1), lean: 0, gazeX: q.gazeX, gazeY: q.gazeY, blink: Math.max(nyawa * jepit(kedip(t, kedipDi)), m.tutup ?? 0), buka: m.buka, sipit: m.sipit, alis: m.alis, mulut: m.mulut, wide: 1, browL: 0, browR: 0, mouth: 0, breath: nyawa * Math.sin(t * 2.6 + benih), wind: angin * (0.7 + 0.5 * hidup(t, benih + 8, 1.7)) }); }
