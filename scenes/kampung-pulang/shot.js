// Dua shot penutup "Pulang": perahu merapat ke dermaga, lalu kakek dan cucu berjalan pulang bergandengan. Satuan meter, dunia kampung (lantai y = 0).
import { V } from '../../engine/core/util.js';
import { jalur, jalan, tanganSisi, ikutBadan } from '../../engine/motion/gerak.js';
import { irama } from '../../engine/motion/langkah.js';
import { lembut, campur, jepit, keDunia, keRig, arahRig } from '../../engine/motion/tapak.js';
import { tatap, kedip } from '../../engine/motion/tatap.js';
import { mukaJadwal } from '../../engine/characters/ekspresi.js';
import { hidup } from '../../engine/motion/pegas.js';
const g = (a, b, c) => (t) => campur(a, b, lembut(t / c)), p = (x, y, z) => () => V(x, y, z);
export const TAMBAT = { x: 0.75, z: 4.75 };
// Perahu meluncur dan melambat; kakek menahan laju dengan dayung
export const luncur = (t, lama = 3.6) => { const u = jepit(t / (lama + 0.8)); return { x: TAMBAT.x + 0.12 * (1 - u), z: TAMBAT.z + 3.3 * (1 - u) ** 2 }; };
export const SHOT = {
  merapat: { lama: 3.6, waktu: 'dini', tujuan: 'kampung menyambut; laut sudah tenang', perahu: luncur, tenaga: 0.35, lampu: 'dermaga', kam: (t) => { const k = luncur(t * 0.85 + 0.2); return { pos: [g(2.75, 2.5, 3.6)(t), g(2.1, 1.85, 3.6)(t), k.z + 5.0], lihat: [-0.15, 1.05, k.z - 3.4], fov: 42, fokus: [k.x, 1.0, k.z], apertur: 0.008 }; },
    kakek: { lihat: [[0, p(0.4, 1.7, 9)], [1.7, p(0, 0.95, 0.6)]], muka: [[0, 'lega'], [1.5, 'senang', 0.3]], kedipDi: [0.8, 1.72] }, cucu: { lihat: [[0, p(0.4, 1.4, 9)], [1.15, p(-0.9, 1.5, -0.7)]], muka: [[0, 'senang']], kedipDi: [1.12, 2.4] } },
  pulang: { lama: 4.6, waktu: 'pulang', tujuan: 'berjalan pulang bergandengan, membawa lentera yang sama', jalan: true, lampu: 'dermaga', kam: (t) => ({ pos: [g(-2.7, -3.15, 4.6)(t), g(1.12, 1.22, 4.6)(t), g(2.55, 2.35, 4.6)(t)], lihat: [g(0.95, -0.35, 4.6)(t), 0.98, 0.42], fov: 36, fokus: [campur(1.35, -0.5, jepit(t / 4)), 1.1, 0.45], apertur: 0.012 }) },
};
// Berjalan bergandengan: kecepatan keduanya sama walau panjang langkah berbeda. Titik genggam dibagi, jadi kedua tangan pasti bertemu.
export function pulang(uK, uC) {
  const iC = irama(uC), v = iC.tapak / iC.H, HK = 0.62, o = { henti: 3.55, rem: 0.6 }, yaw = -Math.PI / 2, K = jalan(uK, { jalur: jalur({ x: 1.45, z: 0.72, yaw }), H: HK, tapak: v * HK, ...o }), C = jalan(uC, { jalur: jalur({ x: 1.4, z: 0.2, yaw }), ...o });
  return { K, C, at(t) { const T = t + 0.35, k = K.at(T), c = C.at(T), PK = { ...k.P, breath: Math.sin(t * 2.3), wind: 0.25 + 0.1 * hidup(t, 3, 1.4) }, PC = { ...c.P, breath: Math.sin(t * 2.9 + 1), wind: 0.3 + 0.1 * hidup(t, 8, 1.6) }; PK.badan = [PK.badan[0] + 0.02, PK.badan[1], PK.badan[2] - 0.02];
    const bK = keDunia(k.akar, ikutBadan(uK, PK, V(-uK.bahu[0], uK.bahu[1], -0.4))), bC = keDunia(c.akar, ikutBadan(uC, PC, V(uC.bahu[0], uC.bahu[1], -0.4))), ay = 0.045 * Math.sin((Math.PI * T) / HK) * k.m, genggam = V((bK.x + bC.x) / 2 - 0.05 + ay, 0.705 + 0.006 * hidup(t, 2, 3), bK.z * 0.6 + bC.z * 0.4 - 0.02);
    const hK = tanganSisi(uK, { ayun: k.ayun * 0.4, geser: k.geser, turun: PK.sway.y }), hC = tanganSisi(uC, { ayun: c.ayun, geser: c.geser, turun: PC.sway.y }), turunK = genggam.clone().sub(bK).normalize();
    hK[0] = { wrist: keRig(k.akar, genggam.clone().addScaledVector(turunK, -0.06)), dir: arahRig(k.akar, turunK), palm: V(-1, 0, 0.1), curl: [0.95, 1.0, 1.05, 1.1], thumb: 0.7, spread: 0.1, siku: V(-0.6, -0.4, -1) };
    const naik = genggam.clone().sub(bC).normalize().lerp(V(-0.2, 0.55, 0.3), 0.6).normalize(); hC[1] = { wrist: keRig(c.akar, genggam.clone().addScaledVector(naik, -0.045)), dir: arahRig(c.akar, naik), palm: V(1, 0, 0.1), curl: [1.1, 1.15, 1.2, 1.2], thumb: 0.8, spread: 0.1, siku: V(0.5, -1, -0.4) };
    const angkat = ikutBadan(uK, PK, V(uK.bahu[0] + 0.1, uK.bahu[1] - 0.12, -0.4 + 0.33)); hK[1] = { wrist: angkat, dir: V(0.05, 0.12, 1), palm: V(-0.25, -1, 0.1), curl: [1.4, 1.45, 1.5, 1.5], thumb: 0.9, spread: 0.1, siku: V(0.7, -1, -0.3) }; PK.hands = hK; PC.hands = hC;
    const mK = keDunia(k.akar, V(0, 1.58, -0.25)), mC = keDunia(c.akar, V(0, 1.05, -0.25)), depan = (y) => () => V(-6, y, 0.6), muka = (P, T1, m, kd, a, b) => Object.assign(P, { yaw: T1.yaw + 0.02 * hidup(t, b, 1.2), pitch: T1.pitch + a.angguk + 0.012 * hidup(t, b + 3, 1.4), roll: -0.8 * a.geser + 0.02 * hidup(t, b + 5, 1), lean: 0, gazeX: T1.gazeX, gazeY: T1.gazeY, blink: jepit(kedip(t, kd)), buka: m.buka, sipit: m.sipit, alis: m.alis, mulut: m.mulut, wide: 1, browL: 0, browR: 0, mouth: 0 });
    muka(PK, tatap(k.akar, V(0, 1.6, -0.25), [[0, depan(1.3)], [1.75, () => mC], [3.5, depan(1.4)]], t, { porsi: 0.62 }), mukaJadwal([[0, 'lega'], [1.9, 'senang', 0.4]], t), [0.9, 1.72, 3.45], k, 3);
    muka(PC, tatap(c.akar, V(0, 1.07, -0.25), [[0, depan(1.1)], [1.1, () => mK], [3.0, depan(1.1)]], t, { porsi: 0.62 }), mukaJadwal([[0, 'netral'], [1.25, 'senang', 0.35], [2.2, 'tertawa', 0.3], [3.1, 'senang', 0.35]], t), [0.5, 1.08, 2.95], c, 8);
    return { kakek: { akar: k.akar, kaki: k.kaki, P: PK }, cucu: { akar: c.akar, kaki: c.kaki, P: PC }, genggam, lampu: keDunia(k.akar, angkat.clone().add(V(0, 0, 0.085))), ayunLampu: [0.12 * k.m * Math.sin((Math.PI * T) / HK - 0.7), 0.07 * k.m * Math.sin((Math.PI * T) / HK / 2)] }; } };
}
