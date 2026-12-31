// Film uji "Penjaga Lampu", 18 detik, satu long take. frame(n) murni: urutan render bebas.
// Semua beat terjadi di satu tempat, jadi kamera tidak pernah cut. SHOTS hanya bertambah kalau set berganti.
import * as THREE from 'three';
import { Kit, aim, mixLook, Titles, visemes, visemeAt } from '../engine/stage.js';
import { STYLES } from '../engine/styles.js';
import { ramp, lerp, lerpV, spring, noise1, clamp, easeOut, easeIn, lin, hash, track, mixPose } from '../engine/util.js';
import { sari, lengan } from './cast.js';
import { build, roadZ } from './world.js';
export const meta = { id: 'penjaga-lampu', fps: 30, duration: 18, size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' };
const X2 = -1.2, Z2 = roadZ(X2) + 0.1, JARAK = 5.2, REM = [4.2, 5.0], LAJU = JARAK / ((REM[0] + REM[1]) / 2);
/** Jarak tempuh: laju tetap, lalu mengerem halus. */
const tempuh = (t) => { t = Math.max(-1, Math.min(REM[1], t)); return LAJU * t - (t > REM[0] ? LAJU * (t - REM[0]) ** 2 / (2 * (REM[1] - REM[0])) : 0); };
const walkX = (t) => -6.4 + tempuh(t);
// Langkah dihitung dari jarak, bukan dari waktu: selama menapak, kaki diam di tanah walau badan melambat.
const LANGKAH = 0.63, TAPAK = 0.56, F0 = 0.28 - JARAK / LANGKAH;
const kaki = (t, geser) => { const u = (((tempuh(t) / LANGKAH + F0 + geser) % 1) + 1) % 1, s = LANGKAH * TAPAK; if (u < TAPAK) { const k = u / TAPAK; return [s * (0.5 - k), 0, k < 0.12 ? 14 * (1 - k / 0.12) : k > 0.8 ? -26 * (k - 0.8) / 0.2 : 0]; } const k = (u - TAPAK) / (1 - TAPAK), e = k * k * (3 - 2 * k), henti = 1 - ramp(t, 4.8, 5.05); return [s * (e - 0.5), 0.12 * Math.sin(Math.PI * k) * henti, lerp(-26, 14, e) * henti]; };
export { kaki, walkX };
export const SHOTS = [['s1', 0, 18]];
export const BEATS = [['jalan', 0, 5.2], ['padam', 5.2, 8.8], ['lepas', 8.8, 13.0], ['menyala', 13.0, 18]];
export const SUBS = [[0.9, 4.7, 'Tiap sore, Sari menyalakan kampung.'], [6.9, 8.5, 'Yah... mati.', true], [10.35, 12.6, 'Pulanglah, Kelip.', true], [14.2, 16.6, 'Ternyata ia kembali bawa teman.']];
/** Detik saat tumit menyentuh tanah, dicari dari langkah yang sama dengan gambar. */
function tapakan() { const o = []; for (const g of [0, 0.5]) for (let n = 1; n < 153; n++) if (kaki(n / 30, g)[1] < 0.004 && kaki((n - 1) / 30, g)[1] >= 0.004) o.push([+(n / 30).toFixed(3), 'langkah', 0.4]); return o.sort((a, b) => a[0] - b[0]); }
/** Kejadian untuk bunyi; dibaca tools/audio.mjs. */
export const EVENTS = [[0.12, 'gelombang-kertas', 1], ...[0.55, 0.95, 1.35, 1.8, 2.3, 2.9].map((t, i) => [t, 'kartu', 0.8 - i * 0.07]), ...tapakan(), [5.35, 'angin', 1], [6.15, 'padam', 1], [9.75, 'tutup', 0.8], [10.0, 'kelip', 1], [13.6, 'kelip', 0.6], ...[14.0, 14.35, 14.7, 15.05, 15.4, 15.75, 16.1].map((t, i) => [t, 'lampu', 0.6 + i * 0.05, i]), ...[14.75, 14.95, 15.2].map((t) => [t, 'kartu', 0.45]), [16.6, 'iris', 1]];
export const MUSIC = { from: 0, to: 18, dip: [[5.2, 9.4]] };
const talk = SUBS.filter((s) => s[3]).map(([a, b, x]) => ({ a, b: Math.min(b, a + x.length * 0.075), v: visemes(x, a, Math.min(b, a + x.length * 0.075)) }));
const blinkAt = [1.7, 3.6, 8.2, 9.2, 12.4, 13.5];
/** Titik ikut kamera: langkah Sari yang dihaluskan, supaya kamera tidak ikut berhenti mendadak. */
const anchor = (t) => { let s = 0; for (let i = -6; i <= 6; i++) s += walkX(t + i * 0.09); return s / 13; };
// [detik, [kamera x y z, sasaran x y z, fov, aperture, setengah lebar bayangan]], x relatif ke titik ikut
const LEBAR = [
  [0, [4.0, 11.5, 13.2, 1.6, 0.2, -0.6, 27, 24, 13]], [1.7, [2.1, 6.2, 11.0, 0.95, 1.1, -0.6, 27, 24, 13]], [3.7, [1.4, 4.3, 9.6, 0.65, 1.35, -0.5, 27, 24, 12]],
  [5.5, [0.75, 2.5, 6.9, 0.42, 1.72, 0, 28, 30, 9]], [8.6, [0.5, 2.3, 6.2, 0.36, 1.72, 0, 28, 30, 8]], // mendekat saat angin datang, lalu menahan
  [10.0, [-1.5, 1.5, 5.9, 0.25, 1.6, 0, 28, 30, 8]], [12.4, [-1.15, 1.6, 5.7, 0.3, 1.78, 0, 28, 30, 8]], // memutar turun ke tangan dan lampu
  [14.2, [0.7, 3.4, 9.0, 0.7, 1.75, -0.8, 28.5, 27, 12]], [16.4, [2.0, 5.3, 14.6, 1.5, 1.85, -2, 29, 26, 14]], [18, [2.1, 5.5, 15.1, 1.55, 1.9, -2, 29, 26, 14]]]; // naik dan mundur
const TEGAK = [ // ruang 9:16 dipakai untuk langit; kaki tokoh dijaga di atas subtitle
  [0, [1.2, 12, 16.5, 0.9, -0.1, -0.8, 34, 24, 13]], [1.7, [0.6, 7.4, 13.4, 0.45, 0.95, -0.8, 34, 24, 12]], [3.7, [0.35, 5.0, 11.6, 0.3, 1.25, -0.6, 34, 24, 11]],
  [5.5, [0.35, 2.6, 8.7, 0.2, 1.2, 0, 37, 30, 9]], [8.6, [0.25, 2.3, 8.2, 0.18, 1.15, 0, 37, 30, 8]],
  [10.0, [-1.4, 1.6, 8.1, 0.1, 1.2, 0, 37, 30, 8]], [12.4, [-1.1, 1.7, 7.9, 0.12, 1.4, 0, 37, 30, 8]],
  [14.2, [0.3, 3.2, 10.4, 0.2, 1.35, -0.8, 37, 27, 11]], [16.4, [0.6, 4.9, 15.0, 0.4, 1.75, -2, 38, 26, 14]], [18, [0.65, 5.0, 15.4, 0.4, 1.8, -2, 38, 26, 14]]];
/** Pandangan pada detik t. Diekspor supaya tes bisa memeriksa kemulusannya tanpa merender. */
export const camera = (t, tall = false) => { const a = anchor(t), [x, y, z, u, v, w, fov, ap, sun] = track(t, tall ? TEGAK : LEBAR); return { pos: [a + x, y, z], at: [a + u, v, w], fov, ap, sun }; };

// ---------- akting: tiap beat satu fungsi, disambung mixPose ----------
const angin = (t) => ramp(t, 5.3, 5.7) * (1 - ramp(t, 6.5, 7.2));
/** Arah badan, arah kepala, dongak, pupil x. Satu lintasan untuk seluruh film; mata selalu sampai lebih dulu daripada kepala, kepala lebih dulu daripada badan. */
const ARAH = [
  [0, [62, 44, 0.05, 0.3]], [2.05, [62, 44, 0.05, 0.3]], [2.4, [54, 8, 0, 0]], [3.2, [54, 6, 0, 0]], [3.6, [62, 42, 0.1, 0.3]], [4.6, [60, 40, 0.1, 0.2]], // jalan, sempat menyapa penonton
  [5.05, [12, 6, 0.05, 0]], [5.35, [6, 0, 0.05, 0]], [5.7, [-16, -32, 0.1, -0.3]], [6.12, [-14, -28, 0.05, -0.2]], // berhenti, membuang muka dari angin
  [6.36, [14, 30, -0.55, 0.2]], [6.95, [18, 32, -0.6, 0.2]], [7.3, [6, -4, -0.1, 0]], [8.15, [5, -4, -0.12, 0]], [8.55, [14, 24, -0.55, 0.2]], [9.9, [22, 26, -0.65, 0.2]], // lampu, penonton, lampu lagi
  [10.3, [20, 26, 0.2, 0.4]], [10.65, [16, 32, 0.65, 0.45]], [12.0, [18, 34, 0.7, 0.45]], [12.7, [30, 48, 0.8, 0.4]], [13.6, [32, 50, 0.75, 0.3]], // mengikuti Kelip pergi
  [14.0, [20, 36, 0.75, 0.2]], [14.65, [-14, -40, 0.5, -0.3]], [15.05, [-4, -14, 0.2, 0]], [15.35, [0, 0, 0.1, 0]], [15.8, [6, 24, 0.12, 0]], [16.25, [-6, -24, 0.12, 0]], [16.7, [0, 0, 0.1, 0]], [18, [0, 0, 0.1, 0]]]; // menyapu kampung, lalu ke warga kiri dan kanan
export const arah = (t) => { const [putar] = track(t - 0.06, ARAH), [, toleh, dongak, mx] = track(t, ARAH), depan = track(t + 0.12, ARAH); return { putar, toleh, dongak, mata2: [Math.max(-1, Math.min(1, mx + (depan[1] - toleh) / 16)), Math.max(-1, Math.min(1, depan[2] * 1.25))] }; };
const kanan = (t) => 0.42 * Math.cos(arah(t).putar * Math.PI / 180), kiri = (t) => -0.4 * Math.cos(arah(t).putar * Math.PI / 180);
const lA = (t, q) => lengan(kanan(t), { bend: -1, ...q }), lB = (t, q) => (Array.isArray(q) ? lengan(-0.4, q) : lengan(kiri(t), { bend: -1, ...q }));
const lebur = (a, b, k) => mixPose({ lenA: a }, { lenA: b }, k).lenA;
/** Tangan lampu: lengan lurus dulu keluar, baru melipat ke depan badan. bend bergerak halus dari -1 ke 1, jadi siku tidak membalik mendadak. */
const angkat = (t) => { const k = ramp(t, 8.8, 9.65) * (1 - ramp(t, 10.75, 11.5)); return lA(t, { to: lerpV([1.0, 0.45], [0.36, 0.72], k), bend: lerp(-1, 1, k), wrist: lerp(9, 0, k) }); };
const napas = (t) => 0.009 * Math.sin(t * 3.1);
const POSE = {
  jalan: (t) => { const f = (tempuh(t) / LANGKAH + F0) * Math.PI * 2, gerak = 1 - ramp(t, 4.6, 5.05), w = f - 0.28 * Math.PI * 2, x = walkX(t); return { at: [x, 0, roadZ(x) + 0.1], telapakA: kaki(t, 0), telapakB: kaki(t, 0.5), bob: (-0.022 + 0.024 * Math.cos(2 * w)) * gerak, angguk: 0.012 * Math.cos(2 * w - 0.9) * gerak, lean: lerp(0, -4, gerak) + 1.2 * Math.sin(w) * gerak + 5 * Math.sin(Math.PI * lin(t, 4.7, 5.3)), kepala: 1.5 * Math.sin(w - 0.6) * gerak, lenB: lebur(lB(t, [4, -4]), lB(t, [30 * Math.cos(f) + 2, 20 + 10 * Math.cos(f)]), gerak), lenA: lebur(lA(t, { to: [1.0, 0.42], wrist: 12 }), lA(t, { to: [0.86 + 0.02 * Math.cos(f), 0.52 + 0.02 * Math.cos(2 * w - 0.6)], wrist: 14 }), gerak), ayun: 8 * Math.sin(2 * w - 1.2) * 0.6 * gerak + 9 * Math.sin((t - 4.8) * 9) * Math.exp(-Math.max(0, t - 4.8) * 4) * ramp(t, 4.6, 4.85), alis: [0.4, 6], mulut: 'senyum', daun: 1.8 * Math.sin(2 * w - 1.4) * gerak, daunY: 0.012 * Math.cos(2 * w - 1.6) * gerak }; },
  padam: (t) => { const g = angin(t), kaget = spring(t - 6.2, { rise: 0.12, over: 0.16 }), sedih = ramp(t, 6.75, 7.15), loncat = Math.sin(Math.PI * lin(t, 6.2, 6.42)), getar = Math.exp(-Math.max(0, t - 6.6) * 2);
    return { at: [X2, 0.09 * loncat, Z2], bob: -0.05 * Math.sin(Math.PI * lin(t, 6.08, 6.22)) - 0.05 * Math.sin(Math.PI * lin(t, 6.4, 6.62)) - 0.04 * sedih - 0.03 * g, napas: napas(t) + 0.014 * Math.sin(Math.PI * lin(t, 7.6, 8.6)), telapakB: [-0.07 * g, 0, 0], telapakA: [0.06 * g, 0, 0], lean: g * 7 * (1 + 0.2 * noise1(t * 5, 2)) - 2.5 * sedih, daun: g * (13 + 5 * noise1(t * 7, 4)), daunY: g * 0.05 + 0.05 * loncat, ayun: g * (24 + 9 * noise1(t * 4.5, 6)) + 7 * Math.sin(t * 9) * getar * ramp(t, 5.4, 6.2), lenA: lA(t, { to: [lerp(1.0, 0.98, kaget), lerp(0.42, 0.74, kaget * (1 - sedih * 0.85))], wrist: 10 }), lenB: lebur(lebur(lB(t, [4, -4]), lB(t, { to: [-1.0, 1.42], wrist: -165 }), ramp(t, 5.3, 5.8)), lebur(lB(t, { to: [-0.72, 0.72], wrist: -60 }), lB(t, { to: [-0.52, 0.2], wrist: -6 }), sedih), ramp(t, 6.2, 6.6)), alis: lerpV([0.3 + g * 0.4, 5], lerpV([1.4, -4], [0.7, 21], sedih), ramp(t, 6.15, 6.25)), mulut: t < 6.2 ? (g > 0.3 ? 'E' : 'senyum') : t < 6.8 ? 'kaget' : 'sedih', angguk: 0.04 * kaget * (1 - sedih) - 0.03 * sedih, kepala: -5 * sedih }; },
  lepas: (t) => { const buka = spring(t - 9.75, { rise: 0.2, over: 0.1 }), ikut = ramp(t, 10.1, 10.7), senyum = t > 10.2, jinjit = ramp(t, 12.0, 12.7) * (1 - ramp(t, 13.3, 13.8));
    return { at: [X2, 0, Z2], bob: lerp(-0.04, 0, ikut) - 0.03 * Math.sin(Math.PI * lin(t, 9.55, 9.9)) + 0.05 * jinjit, telapakA: [0, 0.05 * jinjit, -30 * jinjit], telapakB: [0, 0.05 * jinjit, -30 * jinjit], napas: napas(t) + 0.016 * Math.sin(Math.PI * lin(t, 9.9, 10.9)), lean: lerp(-3.5, 1, ikut) - 3 * jinjit, kepala: lerp(-6, 4, ikut), angguk: -0.03 * (1 - ikut), lenA: angkat(t), pegang: ramp(t, 9.35, 9.68) * (1 - ramp(t, 10.35, 10.7)), lenB: lebur(lebur(lB(t, { to: [-0.52, 0.2], wrist: -6 }), lB(t, { to: [-0.2, 0.55] }), ramp(t, 8.95, 9.3)), lB(t, { to: [-1.12 + 0.07 * Math.sin(t * 9), 1.24], wrist: -165 + 18 * Math.sin(t * 9 - 0.7) }), ramp(t, 11.05, 11.55)), tutup: 78 * buka, alis: lerpV([0.6, 15], [0.9, 3], ramp(t, 10.1, 10.3)), mulut: senyum ? 'senyum' : 'sedih', ayun: 2 * Math.sin(t * 2) + 5 * Math.sin((t - 9.75) * 11) * Math.exp(-Math.max(0, t - 9.75) * 4) * ramp(t, 9.7, 9.8) }; },
  menyala: (t) => { const on = ramp(t, 14.9, 15.1), q = Math.sin((t - 15) * 7), up = Math.max(0, q) * 0.15 * on, jongkok = Math.max(0, -q) * 0.09 * on; return { at: [X2, up, Z2], bob: -jongkok, telapakA: [0.05 * up / 0.15, 0.03 * up / 0.15, -25 * up / 0.15], telapakB: [-0.05 * up / 0.15, 0.05 * up / 0.15, -25 * up / 0.15], napas: napas(t), lean: 2.5 * Math.sin((t - 15) * 3.5) * on, kepala: 3 * Math.sin((t - 15) * 3.5 - 0.5) * on, daunY: 0.05 * Math.max(0, Math.sin((t - 15) * 7 - 0.9)) * on, lenA: lA(t, { to: lerpV([1.02, 0.5], [1.02, 0.98 + up], ramp(t, 14.75, 15.05)), wrist: 10 }), lenB: lebur(lB(t, [-10, -8]), lB(t, { to: [-1.08, 1.26 + up * 0.6], wrist: -160 }), ramp(t, 14.75, 15.05)), ayun: 10 * Math.sin((t - 15) * 7 - 1.1) * on, mulut: t > 14.2 ? 'tawa' : 'kaget', alis: [1.2, 0], mata: t > 15.05 ? 'riang' : undefined, tutup: 78 }; },
};
const SAMBUNG = 0.4; // detik untuk melebur dari beat lama ke beat baru
export function pose(ta) { return Object.assign(beat(ta), arah(ta)); }
function beat(ta) { const i = Math.max(0, BEATS.findLastIndex(([, a]) => ta >= a)), p = POSE[BEATS[i][0]](ta); return i ? mixPose(POSE[BEATS[i - 1][0]](ta), p, ramp(ta, BEATS[i][1], BEATS[i][1] + SAMBUNG)) : { ...p }; }

export function create(studio, { style = meta.defaultStyle } = {}) {
  const sty = STYLES[style]; if (!sty) throw new Error(`Gaya "${style}" tidak ada. Pilihan: ${Object.keys(STYLES)}`);
  const kit = new Kit(studio, sty), W = build(kit), S = sari(kit); W.scene.add(S.root); const cam = new THREE.PerspectiveCamera(28, 16 / 9, 0.4, 70), T = new Titles(studio.W, studio.H), aspect = studio.W / studio.H, tall = aspect < 1;
  W.moon.position.set(...(tall ? [0.6, 10.5, -18.6] : [7.5, 6.9, -18.6]));
  /** Kelip keluar dari toples, melingkar di samping topi, lalu pergi ke kanan atas menjemput teman. */
  const kelip = (t) => { const a = Math.max(0, t - 9.95), up = easeOut(a / 0.9, 2), out = easeIn(lin(t, 12.0, 13.5), 1.6), w = tall ? 0.72 : 1; return [X2 + 0.42 + (Math.sin(a * 2.3) * 0.14 * ramp(a, 0, 0.8) + 1.12 * up) * w + out * 7, 1.0 + 1.3 * up + Math.sin(a * 3.7) * 0.1 + out * 4, Z2 + 0.6 + 0.12 * Math.cos(a * 2.3) - out * 2]; };
  function frame(n) {
    const t = n / meta.fps, ta = t, L = sty.looks, view = camera(t, tall); let lamps = [], iris;
    const p = pose(ta); if (!p.mata) p.mata = blinkAt.some((b) => ta >= b && ta < b + 0.12) ? 'kedip' : 'buka'; const said = talk.find((q) => t >= q.a && t < q.b); if (said) { const v = visemeAt(said.v, t, said.b, p.mulut); if (v !== 'diam') p.mulut = v; }
    // waktu berjalan terus: siang, senja, malam
    const malam = ramp(t, 5.1, 6.45), look = t < 5 ? mixLook(L.siang, L.senja, ramp(t, 0.8, 4.8)) : mixLook(L.senja, L.malam, malam), g = angin(t), padam = ramp(t, 6.15, 6.35);
    p.nyala = (1 - g * 0.45 * Math.abs(noise1(t * 14, 3))) * (1 - padam); S.pose(p); W.update(t + 0.25, t, 1 + g * 5); W.hidup(t, t + 0.25, malam, t - 14.7);
    const kf = kelip(t), kg = ramp(t, 9.8, 10.1) * (1 - ramp(t, 12.6, 13.4)); if (kg > 0.02) lamps.push({ p: kf, c: '#ffc65c', i: 2.6 * kg, r: 6.5 }); if (p.nyala > 0.05 && t > 4) lamps.push({ p: [X2 + 1.0, 0.75, Z2 + 0.7], c: '#ffb648', i: 2.2 * p.nyala * ramp(t, 4, 5.2), r: 5 }); const pesta = ramp(t, 13.5, 14.8); if (pesta > 0) lamps.push({ p: [X2 + 0.7, 2.6, Z2 + 2.0], c: '#ffc566', i: 2.6 * pesta, r: 6 });
    // lampu jalan: dinyalakan saat Sari lewat, padam tertiup, lalu menyala dibawa kunang-kunang
    const on = (x, z) => spring(ta - 0.35 - Math.max(0, x + 5.6) / 1.06, { rise: 0.16, over: 0.25 }) * (1 - ramp(t, 6.05 + (x + 6) * 0.02, 6.25 + (x + 6) * 0.02)) + spring(t - 13.95 - Math.hypot(x + 1.2, z) * 0.17, { rise: 0.18, over: 0.25 }), lagi = ramp(t, 13.8, 14.2);
    for (const l of W.lamps) { const v = Math.max(0, on(l.x, l.z)); l.mesh.material.uniforms.uGlow.value = v; l.mesh.material.uniforms.uTint.value.setScalar(0.5 + 0.5 * Math.min(1, v)); const d = Math.abs(l.x - view.at[0]), near = 1 - ramp(d, 9, 11); if (v * near > 0.02) lamps.push({ p: l.p, c: '#ffb95a', i: lerp(1.4, 2.5, lagi) * v * near, r: lerp(3.6, 5.2, lagi), d }); }
    for (const o of W.items) if (o.userData.kind === 'rumah') { const v = 0.08 + (0.17 + 0.5 * ramp(t, 3, 5)) * (1 - ramp(t, 6.1, 6.4)) + 0.92 * clamp(spring(t - 14.0 - Math.hypot(o.userData.x + 1.2, o.userData.z) * 0.17, { rise: 0.2, over: 0.1 })); o.traverse((m) => { if (m.isMesh) m.material.uniforms.uGlow.value = v; }); }
    lamps.sort((a, b) => (a.d ?? -1) - (b.d ?? -1)); lamps = lamps.slice(0, 8);
    W.fire.forEach((f, i) => { if (i === 0 && t < 13.5) { f.visible = t > 9.95; f.scale.setScalar(0.9); f.position.set(...kf); } else { const a = hash(i, 5) * 6.28 + t * 0.22, u = lin(t, 13.35 + hash(i, 2) * 0.7, 15.3 + hash(i, 2) * 0.7), s = 1 - (1 - u) ** 2.2, rr = 1.6 + hash(i, 1) * 6, to = [-0.6 + Math.cos(a) * rr * (tall ? 0.6 : 1), 1.9 + 2.6 * hash(i, 8) + Math.sin(t * 2 + i) * 0.18, -0.6 + Math.sin(a) * rr * 0.55]; f.visible = u > 0; f.scale.setScalar(0.8); f.position.set(...lerpV([kelip(13.5)[0] + hash(i, 6) * 2, kelip(13.5)[1] + hash(i, 7) * 1.5, -1], to, s)); f.position.y += Math.sin(s * Math.PI) * 0.8; } f.userData.flap(t + i); });
    const sk = 0.45 * ramp(t, 0.8, 4.8) + 0.55 * malam; W.skyU.uTint.value.set(sty.pal.sky).lerp(new THREE.Color('#f0a878'), Math.min(1, sk / 0.45)).lerp(new THREE.Color('#2b3458'), malam); W.moon.visible = malam > 0.05; W.moon.material.uniforms.uAlpha.value = 1; W.moon.position.y = (tall ? 10.5 : 6.9) - 9 * (1 - easeOut(lin(t, 5.4, 9), 2)); W.moon.material.uniforms.uGlow.value = 0.8;
    aim(cam, view, tall ? 1 : aspect); if (tall) { cam.aspect = aspect; cam.updateProjectionMatrix(); } const f = new THREE.Vector3(p.at[0], 1.2, p.at[2]).applyMatrix4(cam.matrixWorldInverse);
    if (t > 16.6) { const q = new THREE.Vector3(X2 + 0.05, 2.2, Z2).project(cam), z = (tall ? 1.25 : 1) * (t < 17.35 ? lerp(tall ? 1.05 : 1.35, 0.2, easeOut((t - 16.6) / 0.75, 1.7)) : lerp(0.2, 0, easeIn((t - 17.45) / 0.2, 2))) * (tall ? 0.62 : 1), c = lin(t, 17.4, 17.6); iris = { at: [q.x * 0.5 + 0.5, q.y * 0.5 + 0.5], wavy: true, seed: 2 + t * 0.35, r: [Math.max(0, z - 0.02) * 0.92, z * 1.1 + 0.02 * (1 - c), z * 1.32 + 0.03 * (1 - c)] }; }
    let sub = null; for (const [a, b, x] of SUBS) if (t >= a && t < b) sub = T.get(x, Math.round(Math.min(ramp(t, a, a + 0.15), 1 - ramp(t, b - 0.15, b)) * 5) / 5);
    return studio.render({ scene: W.scene, camera: cam, focus: -f.z, aperture: view.ap, maxBlur: 13, sharp: 0.8, sun: { at: [view.at[0], 0.5, -1], size: view.sun }, lamps, look, iris, overlay: sub, fade: ramp(t, 17.75, 18.0), frame: n });
  }
  return { frame, kit, sari: S, world: W, cam };
}
