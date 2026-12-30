// Jadwal tanpa gambar: menjalankan akting dan kamera yang sama persis dengan render, lalu mengeluarkan kejadian bunyi, letaknya terhadap kamera, dan laporan arahan.
import * as THREE from 'three';
import { V, clamp } from '../core/util.js';
import { lampion } from '../characters/lampion.js';
import { Panggungan } from '../characters/akting.js';
import { bangunTempat } from '../world/tempat.js';
import { benda } from '../world/benda.js';
import { susun } from './naskah.js';
import { DAFTAR } from './daftar.js';
import { Kamera } from './kamera.js';
const WARNA = Object.fromEntries('kulit hidung iris rambut ujung baju pita celana sepatu bambu cahaya'.split(' ').map((k) => [k, '#ffffff']));
export function jadwal(D) {
  const F = susun(D.seri, D.episode, DAFTAR, D.selaras ?? {}); if (F.L.galat.length) return { F, galat: F.L.galat };
  let T, W, K; try { T = bangunTempat(F.tempat, new THREE.Scene(), { ringan: true }); const rig = Object.fromEntries(F.pemeran.map((c) => [c.id, lampion({ sosok: c.ch.shape, siluet: c.ch.siluet, warna: WARNA })])), B = Object.fromEntries(F.benda.map((p) => [p.id, benda(p.type, p.options ?? {})])); W = new Panggungan(F, rig, B, T); K = new Kamera(F, W, T, F.size[0] / F.size[1]); W.kamera = (f) => { const s = K.shot(f); return K.di(s, f).p.toArray(); }; F.potong.forEach((s) => K.di(s, s.f + 0.001)); } catch (e) { return { F, galat: [e.message] }; }
  const letak = (id, f) => { try { return id === undefined ? null : V(...W.titik(id, f)); } catch { return null; } }, ruang = (p, f) => { const c = K.di(K.shot(f), f); if (!p) return { pan: 0, jauh: c.D }; const d = p.clone().sub(c.p), n = c.t.clone().sub(c.p).setY(0).normalize(); return { pan: +clamp((d.x * -n.z + d.z * n.x) / Math.max(0.8, d.length()) * 1.6, -0.85, 0.85).toFixed(3), jauh: +d.length().toFixed(2) }; };
  const L = []; const tambah = (f, bunyi, p, k, x = {}) => { if (f >= 0 && f < F.frames) L.push({ f: +f.toFixed(2), bunyi, k: +k.toFixed(3), ...ruang(p, f), ...x }); };
  for (const k of W.kontak) tambah(k.f, k.bunyi, letak(k.di, k.f), k.k, { siapa: k.di }); for (const a of Object.values(W.A)) for (const f of a.langkah) tambah(f, 'tapak', a.akar(f).p, 0.32 * a.energi, { siapa: a.id });
  for (const s of F.bunyi) tambah(s.f, s.play, letak(s.from, s.f), s.gain ?? 1, { seed: s.seed, lama: s.f1 === undefined ? undefined : s.f1 - s.f, tulis: true, siapa: s.from });
  // tetes air: rumus yang sama dengan butiran di panggung, jadi bunyi jatuh saat butir menyentuh lantai
  for (const p of F.benda) { const q = W.B[p.id]; if (!q.b.tetes) continue; for (let m = 0; m < 3; m++) for (let c = 0; c < (F.frames / 24) * 1.05 + 1; c++) { const y = 0.45, jt = Math.sqrt(y / 4.9) / 0.95, f = ((c + 0.35 + jt - m / 3) / 1.05) * 24; if (f < 0 || f >= F.frames) continue; const st = W.keadaan(q, f), k = st.basah ?? 0; if (k > (m + 0.5) / 3.2) tambah(f, 'tetes', W.taruh(q, f).p, 0.22, { siapa: p.id }); } }
  const suara = F.garis.map((g) => ({ id: g.id, siapa: g.who, f: g.f, f1: g.f1, suku: g.suku, asli: g.asli, tanya: /\?\s*$/.test(g.text), seru: /!/.test(g.text), rasa: g.feel, ...ruang(letak(g.who, g.f), g.f), nada: D.seri.characters[F.pemeran.find((c) => c.id === g.who)?.char ?? g.who]?.voice?.pitch })), P = F.pemeran, C = F.cuaca, gelap = ['malam', 'senja'], cue = F.cahaya;
  const suasana = []; cue.forEach((c, i) => { const a = c.f, b = cue[i + 1]?.f ?? F.frames, t = (n, k) => suasana.push({ n, k, a, b }); t('angin', 0.35 + 0.65 * Math.abs([].concat(C.wind ?? 0.35)[0])); if (gelap.includes(c.use)) t('jangkrik', c.use === 'malam' ? 0.7 : 0.4); if (['pagi', 'siang', 'sore'].includes(c.use) && !C.rain) t('kampung-pagi', c.use === 'pagi' ? 0.9 : 0.45); if (C.rain) t('hujan', 1.3 * C.rain); if (F.tempat.water || [].concat(F.tempat.far?.type ?? []).includes('laut')) t('riak-air', 0.8); });
  const nada = (id) => D.seri.characters[P.find((c) => c.id === id)?.char ?? id]?.voice?.pitch ?? 220; for (const x of L) if (x.bunyi.startsWith('suara_')) x.nada = nada(x.siapa);
  return { F, W, K, tempat: T, galat: K.catatan.filter((c) => c.tingkat === 'galat').map((c) => `shot ${c.shot}: ${c.s}`), saran: [...F.L.saran, ...W.peringatan.map((p) => `frame ${p.f}: ${p.s}`), ...K.catatan.filter((c) => c.tingkat !== 'galat').map((c) => `shot ${c.shot}: ${c.s}`)], bunyi: { fps: 24, frames: F.frames, seed: F.seed, seri: F.seri.series_id, dalam: !!T.dalam, kejadian: L.sort((a, b) => a.f - b.f), suara, suasana, musik: F.musik, mesin: F.mesin.map((m) => ({ a: m.f, b: m.f + m.n })) } }; }
