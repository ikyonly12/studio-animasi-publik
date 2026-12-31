// Film uji "Seceret Teh", satu long take di pasar terapung. frame(n) murni: urutan render bebas.
// Waktu bicara dan bentuk mulut dibaca dari seceret-teh.suara.json (dibuat tools/suara.py dari rekaman); tanpa berkas itu dipakai perkiraan ejaan.
import * as THREE from 'three';
import { readFileSync, existsSync } from 'node:fs';
import { Kit, aim, mixLook, Titles, visemes, visemeAt } from '../engine/stage.js';
import { STYLES } from '../engine/styles.js';
import { ramp, lerp, lerpV, spring, noise1, clamp, easeOut, easeIn, lin, hash, track } from '../engine/util.js';
import { tokoh, campurTangan as lebur, campurPose } from '../engine/tokoh.js';
import { SPEK, perahu, payung, benda, ceret, gelas, dayung } from './pasar-isi.js';
import { peredam } from '../engine/redam.js';
import { build, ombak } from './pasar.js';
export const meta = { id: 'seceret-teh', fps: 30, bahasa: 'en', duration: 32, size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' };
export const SHOTS = [['s1', 0, 32]];
export const BEATS = [['pasar', 0, 4.8], ['kosong', 4.8, 9.6], ['hujan', 9.6, 13.4], ['nenek', 13.4, 18.0], ['keliling', 18.0, 23.0], ['balas', 23.0, 26.6], ['penuh', 26.6, 32]];
/** [id, siapa, mulai, teks]. siapa selain narator menggerakkan mulut tokohnya. */
export const NASKAH = [
  ['n1', 'narator', 0.8, 'At the floating market, every boat is full.'], ['n2', 'narator', 5.0, "Damar's boat is empty. Just one kettle of tea."], ['n3', 'narator', 9.7, 'Then the rain comes. The whole market shivers.'],
  ['d1', 'damar', 14.35, "Tea, Grandma! It's still warm!"], ['n4', 'narator', 18.6, 'One cup, one boat, until the kettle runs dry.'], ['k1', 'nenek', 24.1, 'Here, child. This is for you.'], ['n5', 'narator', 27.2, 'When the rain stops, his boat is the fullest.']];
export const LAFAL = { Damar: 'Dahmar' }; // hanya untuk mesin suara: ejaan asli terbaca "Demar"
const fs = new URL('./seceret-teh.suara.json', import.meta.url), SUARA = existsSync(fs) ? JSON.parse(readFileSync(fs, 'utf8')) : {};
export const UCAP = NASKAH.map(([id, siapa, a, teks]) => { const s = SUARA[id], b = a + (s?.dur ?? teks.length * 0.068); return { id, siapa, a, b, teks, mulut: s ? s.mulut.map(([t, m]) => [a + t, m]) : visemes(teks, a, b) }; });
export const SUBS = UCAP.map((u) => [u.a - 0.05, u.b + 0.35, u.teks]);

// ---------- posisi perahu ----------
const D0 = 0.9; // tempat duduk Damar di perahunya
const JALUR = [[0, [-13.6]], [4.9, [-9.5]], [9.9, [-9.3]], [13.3, [-4.6]], [18.3, [-4.55]], [19.85, [-1.15]], [21.1, [-1.1]], [22.2, [2.35]], [23.2, [2.45]], [26, [3.2]], [32, [3.3]]];
export const damarX = (t) => track(t, JALUR)[0];
export const LAPAK = [
  { n: 'burhan', x: -7.4, z: -1.0, c: '#7a4a2c', c2: '#e0a531', motif: 'titik', isi: [['semangka', -1.15, 1], ['kelapa2', 1.05, 1]], payung: ['#c4532f', '#f6e7c4'], jalur: [[0, [-7.4, -1.0]], [20, [-7.4, -1.0]], [24.4, [-1.9, -1.5]], [32, [-1.7, -1.5]]], teh: 21.0, habis: 24.4 },
  { n: 'nenek', x: -2.6, z: -0.75, c: '#8c4a5a', c2: '#f3d9a0', motif: 'zig', isi: [['kue', 1.0, 1.05]], payung: ['#d9738a', '#f3dfb4'], jalur: [[0, [-2.6, -0.75]], [19, [-2.6, -0.75]], [23.6, [0.55, -0.95]], [32, [0.75, -0.95]]], teh: 16.25, habis: 23.95 },
  { n: 'rini', x: 0.95, z: -0.85, c: '#3f6f5a', c2: '#f2b9a0', motif: 'garis', isi: [['sayur', 1.05, 1.05]], jalur: [[0, [0.95, -0.85]], [21, [0.95, -0.85]], [24.6, [2.55, -2.35]], [32, [2.7, -2.35]]], teh: 20.05, habis: 24.8 },
  { n: 'udin', x: 4.45, z: -0.75, c: '#35568a', c2: '#f6e7c4', motif: 'zig', isi: [['ikan', 1.05, 1.05]], jalur: [[0, [4.45, -0.75]], [23, [4.45, -0.75]], [25.5, [5.75, -0.85]], [32, [5.7, -0.85]]], teh: 22.25, habis: 25.15 }];
/** Barang balasan: [pelempar, benda, x di perahu, y, skala, detik mendarat]. */
export const BALAS = [['nenek', 'kue', -0.15, 0.2, 0.92, 24.9], ['burhan', 'semangka', -1.15, 0.18, 0.8, 25.35], ['rini', 'sayur', -0.62, 0.42, 0.85, 25.75], ['udin', 'ikan', 1.72, 0.3, 0.62, 26.1], ['burhan', 'kelapa2', -1.0, 0.72, 0.62, 26.45], ['rini', 'pisang2', -0.3, 0.66, 0.8, 26.75], ['udin', 'jeruk', -0.72, 1.02, 0.62, 27.1]];
const TUANG = 1.15; // lama menuang
export const EVENTS = [[0.1, 'air', 1], [5.6, 'air', 0.8], [9.7, 'guntur', 0.8], [9.9, 'hujan', 1, 16.2], [11.2, 'air', 0.8], ...[0.6, 1.7, 2.8, 3.9, 10.6, 11.7, 12.7, 18.6, 19.3, 21.3].map((t) => [t, 'kayuh', 0.7]), ...LAPAK.filter((l) => l.n !== 'burhan').map((l) => [l.teh, 'tuang', 1]), ...BALAS.map(([, , , , , t], i) => [t, 'kartu', 0.75 - i * 0.04]), [27.2, 'kelip', 0.8], [29.75, 'bebek', 1], [30.95, 'iris', 1]];
export const MUSIC = { from: 0, to: 32, dip: [[9.6, 15.2]] };

// [detik, [kamera x y z, sasaran x y z, fov, aperture, setengah lebar bayangan]]
const LEBAR = [
  [0, [4.5, 7.0, 15.5, 2.2, 1.3, -3, 30, 9, 14]], [2.5, [-1.5, 4.2, 12.0, -2.2, 1.6, -2.6, 29, 11, 13]], [5.4, [-8.3, 2.3, 7.4, -8.35, 1.42, -0.4, 28, 30, 9]], [9.0, [-8.5, 2.1, 6.9, -8.5, 1.42, -0.4, 28, 30, 9]],
  [10.9, [-6.2, 3.3, 11.4, -5.2, 2.0, -1.6, 29, 25, 13]], [13.6, [-3.9, 1.95, 6.7, -3.65, 1.36, 0, 28, 30, 8]], [17.7, [-3.6, 1.8, 6.2, -3.55, 1.36, 0, 28, 30, 8]], [19.9, [-0.3, 2.0, 7.0, -0.25, 1.36, 0, 28, 30, 8]], [21.1, [-0.1, 2.0, 7.0, -0.05, 1.36, 0, 28, 30, 8]], [22.5, [3.2, 2.0, 7.0, 3.35, 1.36, 0, 28, 30, 8]],
  [24.8, [1.9, 2.6, 9.6, 2.0, 1.6, -0.5, 28, 27, 10]], [27.4, [1.9, 3.1, 11.6, 2.0, 2.25, -1.5, 29, 25, 12]], [30.2, [2.3, 3.7, 13.0, 2.2, 2.75, -2, 30, 13, 13]], [32, [2.35, 3.8, 13.3, 2.2, 2.8, -2, 30, 13, 13]]];
const TEGAK = [
  [0, [3.4, 8.2, 19.5, 1.6, 1.9, -3, 36, 9, 14]], [2.5, [-1.7, 5.0, 15.0, -2.2, 1.9, -2.6, 36, 11, 12]], [5.4, [-8.5, 2.6, 9.6, -8.55, 1.2, -0.4, 36, 28, 9]], [9.0, [-8.6, 2.4, 9.0, -8.6, 1.2, -0.4, 36, 28, 9]],
  [10.9, [-6.4, 3.6, 13.6, -5.8, 2.3, -1.6, 37, 25, 12]], [13.6, [-3.8, 2.1, 8.7, -3.65, 1.12, 0, 36, 28, 8]], [17.7, [-3.65, 2.0, 8.2, -3.6, 1.12, 0, 36, 28, 8]], [19.9, [-0.3, 2.2, 9.0, -0.25, 1.12, 0, 36, 28, 8]], [21.1, [-0.1, 2.2, 9.0, -0.05, 1.12, 0, 36, 28, 8]], [22.5, [3.2, 2.2, 9.0, 3.3, 1.12, 0, 36, 28, 8]],
  [24.8, [2.0, 2.8, 12.0, 2.05, 1.5, -0.5, 37, 26, 10]], [27.4, [2.1, 3.3, 14.2, 2.1, 2.3, -1.5, 38, 25, 12]], [30.2, [2.3, 3.9, 15.8, 2.2, 2.9, -2, 38, 13, 13]], [32, [2.35, 4.0, 16.0, 2.2, 2.95, -2, 38, 13, 13]]];
export const camera = (t, tall = false) => { const [x, y, z, u, v, w, fov, ap, sun] = track(t, tall ? TEGAK : LEBAR); return { pos: [x, y, z], at: [u, v, w], fov, ap, sun }; };

// ---------- cuaca ----------
const hujanK = (t) => ramp(t, 9.8, 11.2) * (1 - ramp(t, 25.6, 27.2)), mendungK = (t) => ramp(t, 9.0, 10.8) * (1 - ramp(t, 25.8, 28.0)), cerahK = (t) => ramp(t, 27.2, 29.0);
// ---------- akting ----------
const napas = (t, f = 0) => 0.009 * Math.sin(t * 3.1 + f), jeda = (t, a, b, r = 0.35) => ramp(t, a, a + r) * (1 - ramp(t, b - r, b));
/** [putar, toleh, dongak, pupil x] sepanjang film; pupil mendahului kepala, kepala mendahului badan. */
const lihat = (t, K) => { const [putar] = track(t - 0.06, K), [, toleh, dongak, mx] = track(t, K), d = track(t + 0.12, K); return { putar, toleh, dongak, mata2: [clamp(mx + (d[1] - toleh) / 16, -1, 1), clamp(d[2] * 1.25, -1, 1)] }; };
const ARAH_D = [[0, [40, 30, 0, 0.3]], [4.6, [36, 34, 0.1, 0.3]], [5.3, [16, 30, 0.2, 0.4]], [6.5, [16, 32, 0.2, 0.4]], [7.0, [2, 0, 0, 0]], [7.4, [-12, -34, -0.6, -0.3]], [8.5, [-12, -34, -0.6, -0.3]], [8.9, [0, -4, -0.3, 0]], [9.7, [0, 0, -0.2, 0]], [10.05, [2, 8, 0.85, 0.2]], [10.5, [2, 6, 0.85, 0]], [10.8, [-4, -20, -0.5, -0.4]], [11.15, [6, 4, 0, 0]], [11.6, [40, 30, 0.05, 0.3]], [13.0, [38, 32, 0.1, 0.3]], [13.6, [22, 36, 0.12, 0.35]], [15.95, [24, 38, 0.1, 0.35]], [16.35, [26, 36, -0.3, 0.3]], [17.4, [24, 38, 0.15, 0.4]], [18.1, [24, 36, 0.1, 0.3]], [18.6, [40, 34, 0.05, 0.3]], [19.6, [26, 38, -0.1, 0.35]], [20.6, [28, 36, -0.1, 0.35]], [21.1, [40, 32, 0.05, 0.3]], [22.1, [26, 38, -0.15, 0.35]], [23.2, [22, 32, -0.1, 0.3]], [23.75, [4, -8, -0.4, -0.1]], [24.15, [0, -30, 0.1, -0.4]], [24.6, [-12, -34, 0.15, -0.3]], [25.4, [-10, -30, 0, -0.3]], [25.9, [8, 26, 0.1, 0.3]], [26.4, [-8, -28, -0.1, -0.3]], [27.3, [-6, -26, -0.35, -0.3]], [27.9, [0, 0, 0.1, 0]], [28.5, [4, 22, 0.5, 0.3]], [29.2, [2, 6, 0.2, 0]], [29.8, [-8, -30, 0.1, -0.4]], [30.6, [-4, -14, 0.1, -0.1]], [32, [0, 0, 0.1, 0]]];
const ARAH_W = { // tiap warga punya lintasan sendiri
  burhan: [[0, [10, 25, 0.1, 0.2]], [2.2, [-14, -30, 0.1, -0.2]], [4.6, [10, 20, 0.1, 0.2]], [5.6, [-22, -36, 0, -0.4]], [6.9, [-20, -34, 0, -0.4]], [7.3, [20, 36, 0.1, 0.3]], [9.6, [16, 30, 0.1, 0.2]], [10.2, [4, 6, 0.8, 0]], [11, [6, 14, -0.3, 0]], [21, [6, 14, -0.3, 0]], [24, [26, 40, 0.1, 0.3]], [27.4, [20, 36, 0, 0.3]], [28.4, [4, 10, 0.5, 0.2]], [29.8, [10, 30, 0, 0.3]], [32, [6, 16, 0.1, 0]]],
  nenek: [[0, [-8, -20, 0.05, -0.2]], [2.4, [6, 14, 0, 0]], [5, [4, 16, 0, 0]], [9.8, [2, 6, 0.8, 0]], [11, [-6, -10, -0.35, 0]], [13.2, [-10, -14, -0.3, 0]], [13.9, [-20, -38, 0, -0.4]], [16.0, [-20, -36, 0, -0.4]], [16.4, [-18, -28, -0.45, -0.3]], [17.5, [-14, -28, -0.1, -0.3]], [18.1, [-6, -12, -0.3, 0]], [18.9, [-16, -34, 0.1, -0.4]], [20, [10, 24, 0.1, 0.2]], [23.2, [24, 38, 0.05, 0.4]], [27.4, [20, 36, 0, 0.3]], [28.4, [6, 14, 0.5, 0.2]], [29.8, [14, 34, 0, 0.3]], [32, [8, 18, 0.1, 0]]],
  rini: [[0, [6, 18, -0.4, 0]], [1.6, [-4, -8, 0.1, 0]], [3.4, [6, 20, -0.4, 0.1]], [9.8, [2, 6, 0.8, 0]], [11, [8, 16, -0.3, 0]], [18.4, [0, -6, -0.3, 0]], [19.0, [-20, -36, 0, -0.4]], [19.9, [-18, -30, -0.45, -0.3]], [20.8, [-10, -24, 0, -0.2]], [21.4, [-4, -6, -0.3, 0]], [22.4, [10, 28, 0.1, 0.3]], [24, [10, 20, 0, 0.2]], [27.4, [6, 16, -0.2, 0.2]], [28.4, [0, 0, 0.5, 0]], [29.8, [-6, -20, -0.1, -0.2]], [32, [0, 4, 0.1, 0]]],
  udin: [[0, [-16, -30, 0.2, -0.2]], [1.8, [12, 28, 0.2, 0.2]], [3.6, [-14, -30, 0.2, -0.2]], [9.8, [2, 6, 0.8, 0]], [11, [-6, -14, -0.3, 0]], [20.6, [-4, -10, -0.3, 0]], [21.3, [-20, -38, 0, -0.4]], [22.3, [-18, -30, -0.45, -0.3]], [23.2, [-10, -22, -0.2, -0.2]], [24.4, [-22, -38, 0, -0.4]], [27.4, [-20, -36, -0.1, -0.3]], [28.4, [-6, -12, 0.5, -0.1]], [29.8, [-18, -40, 0, -0.4]], [32, [-8, -16, 0.1, 0]]] };
const teriak = (t, f, isi) => { const q = (t * 0.42 + f) % 1; return q < 0.5 ? isi[Math.floor(q * 2 * 12) % isi.length] : 'senyum'; };
const PELUK = { lenA: { to: [-0.16, 0.5], bend: 1 }, lenB: { to: [0.18, 0.42], bend: -1 } };
const JUAL = {
  burhan: (t) => ({ lenA: { to: [0.98, 1.12 + 0.12 * Math.sin(t * 5)], bend: -1, wrist: 170 }, lenB: { to: [-0.72, 0.2], bend: -1 }, lean: 2 * Math.sin(t * 2.5), mulut: teriak(t, 0, ['A', 'E', 'M', 'A', 'O', 'A']), alis: [0.6, 0] }),
  nenek: (t) => ({ lenB: { to: [-0.62, 0.78 + 0.05 * Math.sin(t * 7)], bend: -1, wrist: -140 + 16 * Math.sin(t * 7) }, lenA: { to: [0.55, 0.1], bend: 1 }, lean: 1.5 * Math.sin(t * 1.4), mulut: 'senyum', mata: 'sayu' }),
  rini: (t) => ({ lenA: { to: [0.72 + 0.12 * Math.sin(t * 2.6), 0.22 + 0.08 * Math.abs(Math.sin(t * 2.6))], bend: 1 }, lenB: { to: [0.25 + 0.12 * Math.sin(t * 2.6 + 1), 0.24], bend: -1 }, lean: -3 + Math.sin(t * 1.8), mulut: teriak(t, 0.4, ['I', 'A', 'U', 'E', 'M']) }),
  udin: (t) => ({ lenB: { to: [-0.34, 1.12], bend: -1, wrist: 160 }, lenA: { to: [0.95, 0.7 + 0.14 * Math.sin(t * 4)], bend: -1, wrist: 90 }, bob: 0.02 * Math.sin(t * 5), mulut: teriak(t, 0.65, ['O', 'I', 'A', 'M', 'U', 'A']), alis: [0.8, 0] }) };
/** Pose satu warga. gelasT = sasaran gelas di ruang badan, atau null. */
function poseWarga(l, i, t, gelasT, b) {
  const jual = JUAL[l.n](t), dingin = ramp(t, 10.3 + i * 0.12, 10.9 + i * 0.12), minum = ramp(t, l.teh - 0.75, l.teh - 0.3) * (1 - ramp(t, l.habis - 0.4, l.habis)), usai = l.teh + TUANG, sruput = Math.sin(Math.PI * lin(t, usai + 0.7, usai + 1.7)), pesta = ramp(t, 27.6 + i * 0.1, 28.0 + i * 0.1), p0 = lihat(t, ARAH_W[l.n]);
  let p = campurPose({ ...jual, gigil: 0, bob: jual.bob ?? 0, lean: jual.lean ?? 0, alis: jual.alis ?? [0, 0] }, { ...PELUK, gigil: 1, bob: -0.05, lean: 2 * Math.sin(t * 1.1 + i), alis: [0.4, 16], mulut: 'gigil', mata: 'sayu', angkatBahu: 0.03 }, dingin); const segar = ramp(t, l.teh, l.teh + 0.6); p = campurPose(p, { ...p, lenA: { to: [0.5, 0.12], bend: 1 }, lenB: { to: [-0.5, 0.12], bend: -1 }, gigil: 0, bob: 0, lean: 0, alis: [0.6, 2], angkatBahu: 0 }, segar); p.angkatBahu = 0.03 * dingin * (1 - segar); p.mulut = segar > 0.5 ? 'senyum' : dingin > 0.5 ? 'gigil' : t > 9.8 ? 'kaget' : jual.mulut; p.mata = segar > 0.5 ? 'buka' : dingin > 0.5 ? 'sayu' : t > 9.7 ? 'buka' : jual.mata;
  if (gelasT) { const [x, y] = gelasT, B = { to: [x - 0.07, y - 0.02], bend: -1 }, satu = ramp(t, usai + 0.15, usai + 0.55) * 1, A = lebur(p.lenA, { to: [x + 0.08, y - 0.02], bend: 1 }, satu); p = campurPose(p, { ...p, gigil: 0, lenB: B, lenA: A, bob: -0.02, lean: -2 * sruput, alis: [0.7, 4], angkatBahu: 0 }, minum); p.gigil = 1 - ramp(t, l.teh - 0.3, usai + 1.2); if (minum > 0.5) { p.mulut = sruput > 0.15 ? 'U' : t > usai ? 'senyum' : 'diam'; p.mata = sruput > 0.3 ? 'kedip' : t > usai + 1.7 ? 'riang' : 'buka'; } }
  if (t > 23.6) { p.mata = 'buka'; p.mulut = 'senyum'; for (const [s, , , , , T] of BALAS) if (s === l.n) { const a = ramp(t, T - 0.95, T - 0.72) * (1 - ramp(t, T - 0.5, T - 0.15)), lempar = ramp(t, T - 0.72, T - 0.58), sisi = l.n === 'udin' ? -1 : 1, ke = [sisi * lerp(0.3, 0.95, lempar), lerp(0.35, 1.25, lempar)]; const n = sisi > 0 ? 'lenA' : 'lenB'; p[n] = lebur(p[n], { to: ke, bend: -sisi, wrist: sisi * 130 }, a); p.lean += -sisi * 6 * a * lempar; if (a > 0.3) p.mulut = 'tawa'; } }
  if (pesta > 0) { const q = Math.sin(t * 6.5 + i * 1.3); const s = l.n === 'udin' ? 'lenA' : 'lenA'; p[s] = lebur(p[s], { to: [0.92, 1.28 + 0.08 * q], bend: -1, wrist: 165 }, pesta); p.bob = 0.05 * Math.max(0, q) * pesta; p.mulut = 'tawa'; p.mata = t > 29.7 && t < 30.4 ? 'buka' : 'riang'; }
  return { ...p, ...p0, napas: napas(t, i), topiY: 0.03 * Math.max(0, p.bob ?? 0) * 10 * pesta, topiR: 2 * Math.sin(t * 1.7 + i) };
}

export function create(studio, { style = meta.defaultStyle } = {}) {
  const sty = STYLES[style]; if (!sty) throw new Error(`Gaya "${style}" tidak ada. Pilihan: ${Object.keys(STYLES)}`);
  const kit = new Kit(studio, sty), W = build(kit), sc = W.scene, cam = new THREE.PerspectiveCamera(28, 16 / 9, 0.4, 70), T = new Titles(studio.W, studio.H), aspect = studio.W / studio.H, tall = aspect < 1;
  const L = sty.looks, HUJAN = { ...L.siang, key: ['#c3d2e0', 0.85], dir: [0.3, 0.9, 0.45], leak: '#4a5a78', fill: ['#c9d6e2', 0.62], rim: ['#dfeaf6', 1.1], sky: ['#9fb0c4', 0.75], ground: ['#5a7484', 0.5], haze: '#8fa2b4', hazeP: [15, 0.035, 0.75], exp: 0.92, vig: 0.42, hi: [1.0, 1.0, 1.0], lo: [0.92, 0.97, 1.06], sat: 0.86, aoTint: '#24304a' }, PAGI = { ...L.siang, haze: '#f3cfae', key: ['#ffe0ae', L.siang.key[1]] };
  const damar = tokoh(kit, 'damar', SPEK.damar), dp = perahu(kit, 'damar', { c: '#c98a4a', c2: '#3a4f8c', L: 3.4, motif: 'titik' }); sc.add(dp); dp.userData.isi.add(damar.root); damar.root.position.set(D0, -0.05, 0);
  const cr = ceret(kit), dy = dayung(kit); dp.userData.isi.add(cr, dy); const uapC = [0, 1, 2].map(() => { const m = benda(kit, 'uap', { noShadow: true }); sc.add(m); return m; });
  const air = kit.piece('kucur', [{ p: [[-0.022, 0], [0.022, 0], [0.016, -1], [-0.016, -1]], c: '#a8622c', h: 0.3, r: 0.02, line: 0.4, lip: false }], { craft: { ppu: 120, sil: 0 }, noShadow: true }); sc.add(air);
  const warga = LAPAK.map((l, i) => { const g = perahu(kit, l.n, { ...l, L: 3.1 }), b = tokoh(kit, l.n, SPEK[l.n]); b.fase = i * 2; g.userData.isi.add(b.root); for (const [n, x, s] of l.isi) { const m = benda(kit, n); m.position.set(x, 0.14, 0.1); m.scale.setScalar(s); g.userData.isi.add(m); } let py; if (l.payung) { py = payung(kit, l.n, ...l.payung); py.position.set(-0.62, 0.1, -0.28); g.userData.isi.add(py); } const gl = gelas(kit), u = benda(kit, 'uap', { noShadow: true }); sc.add(g, gl, u); return { l, g, b, gl, u, py }; });
  const balas = BALAS.map(([s, n]) => { const m = benda(kit, n); sc.add(m); m.userData.dari = s; return m; });
  const sejajar = (p, z) => { const c = cam.position, k = (z - c.z) / (p[2] - c.z); return [c.x + (p[0] - c.x) * k, c.y + (p[1] - c.y) * k, z]; };
  const blink = (t, f) => { const q = (t + f * 1.37) % (2.6 + f * 0.35); return q < 0.12; };
  const suara = (siapa, t) => { const u = UCAP.find((q) => q.siapa === siapa && t >= q.a && t < q.b); return u ? visemeAt(u.mulut, t, u.b, 'diam') : null; };
  /** Atur semua benda untuk frame n tanpa menggambar; mengembalikan bahan render. */
  function atur(n) {
    const t = n / meta.fps, view = camera(t, tall), lamps = []; let iris; const hj = hujanK(t), md = mendungK(t), ch = cerahK(t);
    aim(cam, view, tall ? 1 : aspect); if (tall) { cam.aspect = aspect; cam.updateProjectionMatrix(); }
    W.update(t, { hujan: hj, mendung: md, cerah: ch, fokus: view.at[0] });
    // ---- perahu Damar ----
    const X = damarX(t), v = (damarX(t + 0.05) - damarX(t - 0.05)) / 0.1, kayuh = clamp(v / 0.5) , muat = BALAS.reduce((s, b) => s + spring(t - b[5], { rise: 0.14, over: 0.5 }), 0), Z = 0.35, bx = X - D0, by = ombak(X, Z, t, 1 + hj) - 0.022 * muat; dp.position.set(bx, by, Z); dp.rotation.z = 0.02 * Math.sin(t * 1.5) + 0.01 * v;
    const w = X * 2.6, lk = lihat(t, ARAH_D), D = { ...lk, napas: napas(t), at: [D0, -0.05, 0] }; damar.root.position.set(D0, -0.05, 0);
    // dayung: dipegang saat jalan, rebah di perahu saat berhenti
    const pg = (1 - ramp(t, 4.9, 5.4)) + ramp(t, 11.0, 11.4) * (1 - ramp(t, 13.0, 13.5)) + ramp(t, 18.0, 18.35) * (1 - ramp(t, 19.4, 19.7)) + ramp(t, 21.2, 21.42) * (1 - ramp(t, 21.75, 21.98)), pose1 = [D0 + 0.62 + 0.24 * Math.cos(w), 1.0 + 0.08 * Math.sin(w), 0.62, 0.3 * Math.cos(w) - 0.12], pose0 = [-0.35, 0.36, -0.22, 1.42]; const q = pose0.map((a, i) => lerp(a, pose1[i], pg)); dy.position.set(q[0], q[1], lerp(pose0[2], pose1[2], ramp(pg, 0.82, 1))); dy.rotation.z = q[3];
    const pd = (s) => [q[0] - Math.sin(q[3]) * s, q[1] + Math.cos(q[3]) * s];
    // ceret: [x, y, miring] di ruang perahu; pegangCr = seberapa kuat tangan kanan mengikuti gagangnya
    const rest = [0.18, 0.86, 0], tampil = jeda(t, 5.5, 7.2, 0.4), lap = warga.filter((g) => g.l.n !== 'burhan'), tu = lap.map(({ l }) => ({ l, k: ramp(t, l.teh - 0.5, l.teh - 0.02) * (1 - ramp(t, l.teh + TUANG, l.teh + TUANG + 0.45)), m: ramp(t, l.teh - 0.18, l.teh + 0.06) * (1 - ramp(t, l.teh + TUANG - 0.1, l.teh + TUANG + 0.15)) })), siap = jeda(t, 13.6, 17.95, 0.35), kTu = Math.max(...tu.map((x) => x.k)), kM = Math.max(...tu.map((x) => x.m)), kosong = jeda(t, 23.6, 24.6, 0.3);
    let c = lerpV(rest, [D0 + 0.62, 1.12 + 0.03 * Math.sin(t * 5), 0.05], tampil); c = lerpV(c, [D0 + 0.55, 1.02, 0.03 * Math.sin(t * 6)], siap); c = lerpV(c, [D0 + 0.92, 1.58, 0], kTu); c[2] -= 0.86 * kM; c = lerpV(c, [D0 + 0.5, 1.15, -1.9 + 0.12 * Math.sin(t * 22)], kosong); const pegCr = Math.max(tampil, siap, kTu, kosong), zc = lerp(0.5, 0.1, pegCr); cr.position.set(c[0], c[1], zc); cr.rotation.z = c[2];
    const ke = ([x, y]) => damar.ke(x, y); D.bob = -0.02 * Math.cos(2 * w) * kayuh * pg; damar.j.hips.position.y = 0.62 + D.bob;
    const bA = damar.bahu('A', lk.putar), bB = damar.bahu('B', lk.putar), diamA = { to: [bA + 0.12, 0.0], bend: 1 }, diamB = { to: [bB - 0.12, 0.0], bend: -1 };
    let lA = lebur(diamA, { to: ke(pd(0.34)), bend: -1 }, pg), lB = lebur(diamB, { to: ke(pd(0.02)), bend: -1 }, pg);
    const tadah = jeda(t, 9.75, 10.75, 0.3), ide = jeda(t, 10.75, 11.2, 0.15), sedih = jeda(t, 7.1, 9.6, 0.4), kagum = jeda(t, 24.6, 27.2, 0.3), girang = ramp(t, 27.6, 28.0), peluk = jeda(t, 27.1, 27.9, 0.25);
    lA = lebur(lA, { to: ke(c), bend: lerp(1, -1, clamp(kTu + tampil)), wrist: 75 * kTu + 25 }, pegCr); lB = lebur(lB, { to: [-0.92, 0.86], bend: 1, wrist: -120 }, tadah); lA = lebur(lA, { to: [0.86, 0.84], bend: -1, wrist: 120 }, tadah * (1 - pegCr)); lB = lebur(lB, { to: [-0.78, 0.6], bend: 1, wrist: -100 }, jeda(t, 14.4, 16.0, 0.3)); lB = lebur(lB, { to: [-0.3, 0.12], bend: -1 }, sedih);
    lA = lebur(lA, { to: [0.8, 1.1 + 0.05 * Math.sin(t * 8)], bend: -1, wrist: 150 }, kagum * (1 - pegCr)); lB = lebur(lB, { to: [-0.85, 1.05 + 0.05 * Math.sin(t * 8 + 1)], bend: 1, wrist: -150 }, kagum); const qq = Math.sin(t * 6.5); lA = lebur(lA, { to: [0.92, 1.34 + 0.08 * qq], bend: -1, wrist: 165 }, girang); lB = lebur(lB, { to: [-0.92, 1.3 + 0.08 * qq], bend: 1, wrist: -165 }, girang);
    const hentak = BALAS.reduce((s, b) => s + (t > b[5] ? Math.sin((t - b[5]) * 17) * Math.exp(-(t - b[5]) * 7) : 0), 0);
    Object.assign(D, { lenA: lA, lenB: lB, lean: -4 * kayuh * pg + 3 * Math.sin(w) * kayuh * pg - 3 * sedih + 1.5 * hentak + 2 * Math.sin(t * 3.25) * girang, bob: D.bob - 0.05 * sedih + 0.05 * Math.max(0, qq) * girang - 0.03 * hentak, kepala: -4 * sedih + 2 * Math.sin(w - 0.6) * kayuh * pg, angguk: -0.02 * sedih, alis: sedih > 0.4 ? [0.5, 18] : t > 9.7 && t < 10.7 ? [1.2, 0] : ide > 0.3 ? [1.3, -4] : kagum > 0.3 || girang > 0.3 ? [1.2, 2] : [0.5, 4] });
    D.mulut = suara('damar', t) ?? (girang > 0.3 ? 'tawa' : kagum > 0.4 ? (t < 25.2 ? 'kaget' : 'tawa') : sedih > 0.4 ? 'sedih' : t > 9.75 && t < 10.7 ? 'O' : tampil > 0.5 ? 'I' : 'senyum'); D.mata = blink(t, 1) ? 'kedip' : t > 28.3 && t < 29.6 ? 'riang' : sedih > 0.6 ? 'separuh' : 'buka'; damar.pose(D, t); damar.root.position.set(D0, -0.05, 0);
    // ---- kucuran teh ----
    const co = Math.cos(c[2]), si = Math.sin(c[2]), [sx, sy] = cr.userData.corong, corong = [bx + c[0] + sx * co - sy * si, by + c[1] + sx * si + sy * co, Z + zc]; air.visible = false;
    // ---- warga ----
    warga.forEach(({ l, g, b, gl, u, py }, i) => {
      const [x, z] = track(t, l.jalur), y = ombak(x, z, t, 1 + hj); g.position.set(x, y, z); g.rotation.z = 0.022 * Math.sin(t * 1.4 + i * 1.7); const at = [-0.1, -0.1, 0]; b.root.position.set(...at); b.j.hips.position.y = 0.62;
      const usai = l.teh + TUANG, ada = t > l.teh - 0.75 && t < l.habis; let gT = null; gl.visible = ada; if (ada) { const s = l.n === 'burhan' ? 1 : ramp(t, usai + 0.1, usai + 0.6), sip = Math.sin(Math.PI * lin(t, usai + 0.7, usai + 1.7)), zd = z + 0.32, dada = [x + at[0] + 0.02 + 0.16 * Math.sin(lihat(t, ARAH_W[l.n]).toleh * Math.PI / 180) * b.spek.tinggi, y + 1.12 + 0.3 * sip], sp = [bx + D0 + 0.92 + sx * 0.652 + sy * 0.758 + 0.03, by + 1.58 - sx * 0.758 + sy * 0.652 - 0.34, Z + 0.08], muncul = ramp(t, l.teh - 0.75, l.teh - 0.35), po = lerpV(lerpV([x - 0.5, y + 0.75, zd], sp, muncul), [...dada, zd], s); gl.position.set(...po); gl.scale.setScalar(b.spek.tinggi * ramp(t, l.teh - 0.75, l.teh - 0.6) * (1 - ramp(t, l.habis - 0.2, l.habis))); const pt = sejajar(po, zd - 0.1); gT = b.ke(pt[0] - x, pt[1] - y);
        if (l.n !== 'burhan' && t > l.teh && t < usai) { const gg = [po[0], po[1] + 0.08], a = lin(t, l.teh, l.teh + 0.14), e = lin(t, usai - 0.12, usai), h = Math.max(0.01, corong[1] - gg[1]); air.visible = true; air.position.set(corong[0], corong[1] - h * e, corong[2] + 0.01); air.scale.set(1, h * (a - e) + 0.001, 1); air.rotation.z = Math.atan2(gg[0] - corong[0], h); } }
      u.visible = ada && t > usai - 0.4; if (u.visible) { const k = (t * 0.8 + i * 0.3) % 1; u.position.set(gl.position.x + 0.04 * Math.sin(t * 3), gl.position.y + 0.12 + k * 0.16, gl.position.z + 0.02); u.scale.set(0.7, 0.2 + 0.55 * Math.sin(Math.PI * k), 1); }
      const p = poseWarga(l, i, t, gT, b); if (l.n === 'nenek') { const m = suara('nenek', t); if (m) p.mulut = m; } if ((p.mata ?? 'buka') === 'buka' && blink(t, i + 2)) p.mata = 'kedip'; p.at = at; b.pose(p, t); if (py) { py.userData.set(1); py.userData.kain.rotation.z = 0.04 * Math.sin(t * 2 + i) * (1 + hj); }
    });
    uapC.forEach((m, i) => { const k = (t * 0.7 + i / 3) % 1; m.visible = t < 22.4 && kM < 0.3; m.position.set(bx + c[0] + 0.02 + 0.05 * Math.sin(t * 3 + i * 2), by + c[1] - 0.08 + k * 0.42, Z + zc + 0.02); m.scale.set(0.75, 0.3 + 0.9 * Math.sin(Math.PI * k), 1); });
    // ---- balasan: melayang dari perahu warga, mendarat, perahu turun ----
    balas.forEach((m, i) => { const [s, , ox, oy, sk, Tn] = BALAS[i], o = warga.find((a) => a.l.n === s), k = lin(t, Tn - 0.62, Tn), dari = [o.g.position.x + (s === 'udin' ? -0.95 : 0.85), o.g.position.y + 1.3, o.g.position.z + 0.3], to = [bx + ox, by + oy, Z + (oy > 0.6 ? 0.06 : 0.14) + (ox > 1.5 ? 0.02 : 0)]; m.visible = t > Tn - 0.62; const e = k, pp = lerpV(dari, to, e); pp[1] += Math.sin(Math.PI * e) * 0.95; const pj = t > Tn ? Math.sin((t - Tn) * 20) * Math.exp(-(t - Tn) * 9) : 0; m.position.set(...pp); m.scale.set(sk * (1 + 0.14 * pj), sk * (1 - 0.16 * pj), 1); m.rotation.z = (1 - e) * (s === 'udin' ? 0.9 : -0.9); });
    // ---- bebek: berenang di depan, lalu induknya melompat ke tumpukan ----
    W.bebek.forEach((m, i) => { const xb = t < 16 ? -7.4 + (t - 5) * 0.55 - i * 0.62 : -0.9 + (t - 24) * 0.42 - i * 0.62, zb = 2.0 + 0.1 * Math.sin(i * 2); let P = [xb, ombak(xb, zb, t, 1 + hj) + 0.03 + (i ? 0.02 * Math.abs(Math.sin(t * 6 + i)) : 0), zb], r = 0.05 * Math.sin(t * 4 + i); if (!i && t > 29.2) { const k = lin(t, 29.2, 29.8), to = [bx - 0.72, by + 1.42 - 0.03 * spring(t - 29.8, { rise: 0.12, over: 0.6 }), Z + 0.1]; P = lerpV(P, to, k); P[1] += Math.sin(Math.PI * k) * 0.7; r += -0.35 * Math.sin(Math.PI * 2 * k); } m.position.set(...P); m.rotation.z = r; m.scale.setScalar(i ? 1 : 0.95); });
    if (kTu > 0.05) lamps.push({ p: [corong[0], corong[1] + 0.2, Z + 1.1], c: '#ffbf7a', i: 1.1 * kTu, r: 3.2 }); if (ch > 0.02) lamps.push({ p: [X - 0.6, 2.6, Z + 2.2], c: '#ffdf9a', i: 0.9 * ch, r: 6 });
    const pagi = mixLook(PAGI, L.siang, ramp(t, 1, 5)), look = mixLook(mixLook(pagi, { ...L.siang, exp: L.siang.exp * 0.93, haze: '#cfe6e2' }, ch), HUJAN, Math.min(1, Math.max(md * 0.85, hj)));
    W.skyU.uTint.value.set('#f6d3b4').lerp(new THREE.Color('#a9dbe4'), ramp(t, 1, 6)).lerp(new THREE.Color('#8f9db2'), md).lerp(new THREE.Color('#86cfe2'), ch); for (const g of W.rumah) g.traverse((m) => { if (m.isMesh) m.material.uniforms.uGlow.value = 0.15 + 0.75 * md; });
    const f = new THREE.Vector3(...(t < 4.6 ? lerpV([-2, 1, -1], [X, 1.2, Z], ramp(t, 2.5, 4.6)) : [X, 1.2, Z])).applyMatrix4(cam.matrixWorldInverse);
    if (t > 30.9) { const q2 = new THREE.Vector3(X - 0.5, 1.4, Z).project(cam), z = (tall ? 0.85 : 1) * (t < 31.45 ? lerp(1.4, 0.24, easeOut((t - 30.9) / 0.55, 1.7)) : lerp(0.24, 0, easeIn((t - 31.6) / 0.2, 2))), k = lin(t, 31.55, 31.75); iris = { at: [q2.x * 0.5 + 0.5, q2.y * 0.5 + 0.5], wavy: true, seed: 2 + t * 0.35, r: [Math.max(0, z - 0.02) * 0.92, z * 1.1 + 0.02 * (1 - k), z * 1.32 + 0.03 * (1 - k)] }; }
    let sub = null; for (const [a, b, x] of SUBS) if (t >= a && t < b) sub = T.get(x, Math.round(Math.min(ramp(t, a, a + 0.12), 1 - ramp(t, b - 0.12, b)) * 5) / 5);
    return () => studio.render({ scene: sc, camera: cam, focus: -f.z, aperture: view.ap, maxBlur: 13, sharp: 0.8, sun: { at: [view.at[0], 0.5, -1], size: view.sun }, lamps, look, iris, overlay: sub, fade: ramp(t, 31.8, 32), frame: n });
  }
  const haluskan = peredam([damar, ...warga.map((g) => g.b)], atur, Math.round(meta.duration * meta.fps));
  const frame = (n) => { const gambar = atur(n); haluskan(n); return gambar(); };
  return { frame, kit, W, cam, damar, warga, ceret: cr, gelas: warga.map((g) => g.gl), corong: () => { const v = new THREE.Vector3(...cr.userData.corong, 0); cr.updateWorldMatrix(true, false); return cr.localToWorld(v); } };
}
