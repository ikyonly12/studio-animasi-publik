// FILM dari satu tabel. Penulis mengisi SHOT (satu blok per shot, detik dihitung dari awal shot itu); ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE, take, subtitle, dan kamera diturunkan dari sana.
// Begitu datanya lengkap, filmnya sudah bisa dirender sebagai papan gambar kasar: tokoh berdiri, bicara, dan dipotret sesuai kartu. Yang belum digambar tampil sebagai kardus polos. Panduan: references/cepat.md. Pembuat berkasnya: tools/baru.mjs.
import * as THREE from 'three';
import { readFileSync, existsSync } from 'node:fs';
import * as S from './shapes.js';
import { Kit, aim, Titles, visemes, standee } from './stage.js';
import { STYLES } from './styles.js';
import { bukaan } from './buka.js';
import { tokoh } from './tokoh.js';
import { susunTake, takeDi, perekat } from './pindah.js';
import * as A from './akting.js';
import { susunPeran, keadaanShot, tinggiTokoh } from './peran.js';
import { bidik, lintasan, bahu, layar, jagaTajam, SERONG } from './kamera.js';
import { suasana, rasa, campurLook, lampu, lentera } from './cahaya.js';
import { latarDepan, jatuhan, tiup } from './dunia.js';
import { ramp, lerp, clamp, hash, shade } from './util.js';
import { penutupWajah, milik, SINGKIR } from './halang.js';
export { keadaanShot };

const KARTU_ISI = ['kenapa', 'karena', 'berubah', 'lihat', 'ukuran', 'sudut', 'serong', 'lensa', 'gerak', 'sisi', 'jarak', 'kuasa', 'benda', 'emosi', 'warna', 'hubungan', 'tukar'];
/** Semua kunci yang dikenal di satu blok SHOT. Kunci lain ditolak, supaya salah ketik ketahuan saat itu juga. */
export const ISI_SHOT = ['lama', 'tempat', 'gambar', 'sebab', 'lebur', 'potong', 'kata', 'bunyi', 'reaksi', 'balikan', 'puncak', 'tujuan', 'lawan', 'letak', 'tatap', 'pegang', 'suasana', 'rasa', 'sendiri', ...KARTU_ISI];
const bulat = (x) => Math.round(x * 1000) / 1000, daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

/** Satu tabel jadi semua tabel yang dibaca alat. */
export function dariShot({ meta, CERITA = {}, SHOT }) {
  const awal = []; let t = 0; SHOT.forEach((s, i) => { const asing = Object.keys(s).filter((k) => !ISI_SHOT.includes(k)); if (asing.length) throw new Error(`SHOT ${i + 1}: kunci "${asing.join(', ')}" tidak dikenal. Yang ada: ${ISI_SHOT.join(', ')}`); if (!(s.lama > 0)) throw new Error(`SHOT ${i + 1}: lama harus angka detik`); awal.push(bulat(t)); t += s.lama; });
  const ADEGAN = SHOT.map((s, i) => [awal[i], s.tempat, s.gambar ?? '']), ALUR = SHOT.slice(1).map((s) => s.sebab ?? []), nomor = {}, NASKAH = [], CUE = []; let tujuan = CERITA.tujuan;
  SHOT.forEach((s, i) => { daftar(s.kata).forEach(([d, siapa, teks], k) => { const p = siapa === 'narator' ? 'n' : siapa, id = p + (nomor[p] = (nomor[p] ?? 0) + 1); NASKAH.push([id, siapa, bulat(awal[i] + d), teks]); if (s.tujuan && !k) tujuan = id; }); daftar(s.bunyi).forEach(([d, bunyi, keras = 0.8, lain = {}]) => CUE.push({ t: bulat(awal[i] + d), bunyi, keras, sebab: s.gambar, ...lain })); });
  const KARTU = SHOT.map((s, i) => { const k = {}; for (const b of KARTU_ISI) if (s[b] !== undefined) k[b] = s[b]; k.ukuran = k.ukuran || USUL_UKURAN[s.kenapa]; if (!k.ukuran) delete k.ukuran; k.karena ??= i ? s.sebab?.[2] : CERITA.masalah; if (s.reaksi) k.reaksi = [bulat(awal[i] + s.reaksi[0]), ...s.reaksi.slice(1)]; return k; });
  const PINDAH = SHOT.flatMap((s, i) => { if (!i) return []; const j = s.potong !== undefined ? 'potong' : s.lebur !== undefined ? 'lebur' : null; return j ? [[awal[i], j, ...daftar(s[j])]] : []; });
  const muncul = SHOT.flatMap((s, i) => (s.lawan ? [i + 1] : [])), P = SHOT.findIndex((s) => s.puncak);
  return { meta: { ...meta, duration: bulat(t) }, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE,
    CERITA: { ...CERITA, tujuan, lawan: Array.isArray(CERITA.lawan) ? CERITA.lawan : [CERITA.lawan, muncul], puncak: P < 0 ? CERITA.puncak : [bulat(awal[P] + SHOT[P].puncak[0]), SHOT[P].puncak[1]], balikan: CERITA.balikan ?? SHOT.flatMap((s, i) => (s.balikan ? [[bulat(awal[i] + s.balikan[0]), s.balikan[1]]] : [])) } };
}

/** Take, shot, ucapan, dan subtitle. suara = URL berkas X.suara.json (boleh belum ada). */
export function jadwal({ meta, ADEGAN, PINDAH, NASKAH }, suara) {
  const TAKE = susunTake({ meta, ADEGAN, PINDAH }), ada = suara && existsSync(suara) ? JSON.parse(readFileSync(suara, 'utf8')) : {}, keras = TAKE.filter((k) => k.masuk === 'potong').map((k) => k.a);
  const UCAP = NASKAH.map(([id, siapa, a, teks]) => { const s = ada[id], b = a + (s?.dur ?? teks.length * 0.062); return { id, siapa, a, b, teks, mulut: s ? s.mulut.map(([t, m]) => [a + t, m]) : visemes(teks, a, b) }; });
  const SUBS = UCAP.map((u, i) => [u.a - 0.05, Math.min(Math.max(u.b + 0.35, u.a + 1.2), (UCAP[i + 1]?.a ?? 1e9) - 0.05, ...keras.map((b) => b - 0.02).filter((b) => b > u.a && (u.siapa !== 'narator' || b >= u.b - 0.1))), u.teks]);
  return { TAKE, SHOTS: TAKE.map((k) => [k.nama, k.a, k.b]), BEATS: ADEGAN.map(([a, n], i) => [`${i + 1}-${n}`, a, ADEGAN[i + 1]?.[0] ?? meta.duration]), UCAP, SUBS };
}

/** Ukuran kalau kartunya tidak menulis: dari pekerjaan shot itu. Yang ditulis selalu menang. */
export const USUL_UKURAN = { kenalkan: 'lebar', ungkap: 'sedang', ikuti: 'sedang', pandang: 'sedang', reaksi: 'dekat', tekan: 'sedang', kecilkan: 'lebar', detail: 'detail', lega: 'lebar' };

/** Kamera dari kartu: satu lintasan per take. KAM[nomor take] boleh diisi sendiri dan menang. POSE diisi = bidikan mengikuti badan dan tangan yang sebenarnya. camera.catatan() = permintaan yang tidak bisa dipenuhi. */
export function kameraKartu(F) {
  const { meta, SHOT, ADEGAN, TAKE, TOKOH = {}, KAM = {} } = F, aspek = meta.format === 'landscape' ? 16 / 9 : 9 / 16, akhir = (i) => ADEGAN[i + 1]?.[0] ?? meta.duration, catatan = []; let Q, L; // dibangun saat pertama dipakai: POSE boleh diisi setelah baris ini
  const catat = (i, teks) => { const x = `shot ${i + 1}: ${teks}`; if (!catatan.includes(x)) catatan.push(x); }, siapa = (i) => { const n = daftar(SHOT[i].lihat); return n.length ? n : Object.keys(TOKOH).slice(0, 1); };
  const pada = (i, n, t, kaki) => { const k = Q.Z[i], h = k.pegang[n]?.split('.'), p = kaki ?? Q.tujuan(n, t, i) ?? (h && Q.tujuan(h[0], t, i)) ?? [0, 0, 0]; if (n in TOKOH) return { kaki: p, tinggi: Q.tinggi(n) }; if (h) return { titik: F.POSE && Q.benda(n, Math.max(t, (Q.serah.find((s) => s.n === n && s.i === i)?.t ?? 0) + 0.2), i) || [p[0] + (h[1] === 'B' ? -0.3 : 0.3), p[1] + 0.8, p[2]], tinggi: 0.7 }; return { titik: [p[0], p[1] + 0.4, p[2]], tinggi: 0.8 }; };
  /** Tanpa serong di kartu: dari sisi yang berlawanan dengan lawannya, supaya dua orang tidak berjejer rata. */
  const serong = (i, t) => { if (SHOT[i].serong !== undefined) return SHOT[i].serong; const [n] = siapa(i), a = Q.tujuan(n, t, i), b = Object.keys(TOKOH).filter((x) => x !== n && Q.Z[i].letak[x]).map((x) => Q.Z[i].letak[x])[0]; return !a || SHOT[i].kenapa === 'kenalkan' ? 0 : b ? (b[0] >= a[0] ? -12 : 12) : a[0] >= 0 ? -8 : 8; };
  const isi = (i, t, o) => { const s = SHOT[i], n = siapa(i); return { ukuran: s.ukuran || USUL_UKURAN[s.kenapa] || 'sedang', sudut: s.sudut ?? 'mata', serong: serong(i, t), lensa: s.lensa ?? 'normal', sisi: s.sisi?.[n[0]], aspek, pada: n.map((x) => pada(i, x, t)), ...o }; };
  /** Orang lain di tempat itu yang wajahnya bakal terbelah tepi layar ikut dimuat, asal muka tokoh utamanya tidak mengecil lebih dari sepertiga. SHOT.sendiri: true mematikannya. */
  const muat = (i, t, o) => { const q = isi(i, t, o), v = bidik(q); if (SHOT[i].sendiri || ['dekat', 'detail'].includes(q.ukuran) || o?.pada) return v; const n = siapa(i), M = (w, p) => { const h = Q.tinggi(p) / 2.98, [x, y, z] = layar(w, [Q.tujuan(p, t, i)[0], Q.tujuan(p, t, i)[1] + 2.2 * h, Q.tujuan(p, t, i)[2]], aspek), l = 0.7 * h / (2 * Math.tan(w.fov * Math.PI / 360) * z * aspek); return [x, l, y]; };
    const belah = (w) => Object.keys(TOKOH).filter((p) => !n.includes(p) && Q.tujuan(p, t, i)).filter((p) => { const [x, l] = M(w, p); return x + l > 0.06 && x - l < 0.94 && (x - l < 0.02 || x + l > 0.98); }), b = belah(v); if (!b.length || !n.every((x) => x in TOKOH)) return v; const w = bidik({ ...q, sisi: undefined, pada: [...n, ...b].map((x) => pada(i, x, t)) }); return M(w, n[0])[1] > 0.66 * M(v, n[0])[1] ? { ...w, catatan: v.catatan } : v; };
  const lihat = (i, t, tambah = 1, o) => { const v = muat(i, t, o); for (const x of v.catatan) catat(i, x); return tambah === 1 ? v : { ...v, pos: v.pos.map((x, c) => v.at[c] + (x - v.at[c]) / tambah) }; };
  // Tiap gerak punya jalannya sendiri. Kembali [bidikan awal, bidikan akhir]; yang tidak mungkin jatuh ke dolly dan dicatat.
  const GERAK = {
    diam: (i, a) => { const v = lihat(i, a); return [v, v]; },
    dolly: (i, a, b) => [lihat(i, a), lihat(i, b, SHOT[i].kenapa === 'lega' ? 0.93 : siapa(i).length > 1 ? 1.02 : 1.07)],
    // berputar ke sisi seberang melewati depan tokoh, paling jauh batas serong boneka kartu
    orbit: (i, a, b) => { const s = serong(i, a), e = clamp(s > 0 ? s - 16 : s + 16, -SERONG.polos, SERONG.polos); return [lihat(i, a), lihat(i, b, 1, { serong: e })]; },
    // menyusul 0,4 detik di belakang tokohnya; naik turunnya diikuti 60%, supaya tingginya tetap terasa
    lacak: (i) => { const [n] = siapa(i), y0 = Q.Z[i].letak[n]?.[1] ?? 0, s = serong(i, ADEGAN[i][0]); if (!Q.Z[i].letak[n] && !Q.Z[i].pegang[n]) return null; const f = (t) => { const m = [0, 0, 0]; let W = 0; for (let j = 0; j <= 10; j++) { const w = Math.sin(Math.PI * (j + 0.5) / 11), u = Math.max(ADEGAN[i][0], Math.min(akhir(i), t) - 0.8 * j / 10), h = Q.Z[i].pegang[n]?.split('.')[0], p = Q.posisi(h ?? n, u, i); W += w; for (let c = 0; c < 3; c++) m[c] += w * p[c]; } const p = m.map((x) => x / W); p[1] = y0 + 0.6 * (p[1] - y0); return bidik(isi(i, t, { serong: s, pada: h0(i, n, t, p) })); }; return [f, f]; },
    bahu: (i, a) => { const [n] = siapa(i), d = Q.punggung[i]; if (!d) { catat(i, 'gerak "bahu" butuh lihat: [yang dilihat, pemilik bahu], dan pemilik bahu berdiri paling sedikit 0,5 lebih dekat ke kamera (z lebih besar). Dipakai dolly'); return null; } const s = SHOT[i].sisi?.[n], v = bahu({ depan: pada(i, d, a), lihat: pada(i, n, a), ukuran: isi(i, a).ukuran, sudut: SHOT[i].sudut ?? 'mata', lensa: SHOT[i].lensa ?? 'normal', aspek, sisi: s === 'kiri' ? 'kiri' : s === 'kanan' ? 'kanan' : Q.tujuan(d, a, i)[0] <= Q.tujuan(n, a, i)[0] ? 'kanan' : 'kiri' }); for (const x of v.catatan) catat(i, x); return [v, v]; },
    // kameranya diam, ketajamannya yang pindah dari lihat[0] ke lihat[1]; bukaannya dilebarkan sampai pindahnya terlihat tapi yang kabur masih terbaca
    fokus: (i, a) => { const n = siapa(i), v = lihat(i, a), [p, q] = n.map((x) => Q.titik(x, a + 0.3, i)), z = (x) => layar(v, x, aspek)[2]; if (!p || !q || Math.abs(z(p) - z(q)) < 0.6) { catat(i, 'gerak "fokus" butuh lihat: [awal, akhir] dengan beda jarak ke kamera paling sedikit 0,6. Dipakai dolly'); return null; } const w = { ...v, ap: Math.min(jagaTajam({ ...v, ap: 34 }, p, [q], 0.034).ap, jagaTajam({ ...v, ap: 34 }, q, [p], 0.034).ap) }; return [w, w]; } };
  const h0 = (i, n, t, p) => (n in TOKOH ? pada(i, n, t, p) : { titik: [p[0] + 0.3, p[1] + 0.8, p[2]], tinggi: 0.7 });
  // Lebur dijembatani sendiri: take baru mulai dari bingkai akhir take lama (digeser sejauh beda letak tokohnya, jadi letak dan besarnya di layar sama persis), lalu dalam sekitar satu detik menuju bingkai kartunya.
  const jembatan = (k, v) => { const i = ADEGAN.findIndex(([a]) => Math.abs(a - k.a) < 1e-6), K = Q.Z, n = [...daftar(SHOT[i - 1].lihat), ...daftar(SHOT[i].lihat), ...Object.keys(TOKOH)].find((x) => x in TOKOH && K[i - 1].letak[x] && K[i].letak[x]); if (!n) return null; const p = Q.tujuan(n, k.a, i - 1), d = Q.tujuan(n, k.a, i).map((x, c) => x - p[c]); return { ...v, pos: v.pos.map((x, c) => x + d[c]), at: v.at.map((x, c) => x + d[c]) }; };
  const susun = () => { Q = susunPeran(F); catatan.push(...Q.catatan); let lalu = null; return TAKE.map((k) => { const v = k.no && k.masuk !== 'potong' ? jembatan(k, lalu(k.a + 0.3)) : null; return (lalu = take(k, v)); }); };
  function take(k, temu) { if (KAM[k.no + 1]) return lintasan(KAM[k.no + 1]); const kunci = []; ADEGAN.forEach(([a], i) => { if (a < k.a - 1e-6 || a >= k.b - 1e-6) return; const b = akhir(i), pertama = a - k.a < 1e-6, t0 = pertama ? (temu ? a + Math.min(1.25, 0.5 * (b - a)) : a - 0.35) : a + Math.min(0.7, 0.3 * (b - a)), t1 = akhir(i) >= k.b - 1e-6 ? b + 0.35 : b - 0.1, g = SHOT[i].gerak || 'dolly'; if (!Object.hasOwn(GERAK, g)) throw new Error(`SHOT ${i + 1}: gerak "${g}" tidak ada. Pilihan: ${Object.keys(GERAK).join(', ')}`); const [v0, v1] = GERAK[g](i, Math.max(a, t0), Math.min(b, t1)) ?? GERAK.dolly(i, Math.max(a, t0), Math.min(b, t1)); if (pertama && temu) kunci.push([a - 0.35, temu], [a + 0.3, temu]); kunci.push([t0, v0], [t1, v1]); });
    // sesaat sebelum lebur kameranya sudah tenang, supaya dua gambar yang bertumpuk tidak saling bergeser
    const z = kunci.at(-1); if (TAKE[k.no + 1] && TAKE[k.no + 1].masuk !== 'potong') { kunci[kunci.length - 1] = [k.b - 0.3, z[1]]; kunci.push([k.b + 0.35, z[1]]); } return lintasan(kunci); }
  const nomor = (t) => { const [i, j, x] = takeDi(TAKE, meta.fps, Math.round(t * meta.fps)); return j !== null && x >= 0.5 ? j : i; }, camera = (t, i = nomor(t)) => (L ??= susun())[i](t);
  camera.catatan = () => { L ??= susun(); return [...catatan]; }; return camera;
}

/** Tempat lengkap dari sedikit data: langit, tanah berbercak, pembuka lipatan (lipat: true), benda berdiri, latar depan, dan yang jatuh. isi = [{ kunci, lapis, at: [x, z], skala, silang, jenis }]. Bentuk bendanya tetap harus dirancang untuk cerita ini. */
export function panggung(kit, { kunci, tanah, bercak = [shade(tanah, 0.12), shade(tanah, -0.12)], langit, langitAwal = '#eee0c2', lipat = false, isi = [], depan, jatuh, lamps = [], lapisTanah = [], ayun = false }) {
  const scene = new THREE.Scene(), W = { scene, isi: {} }, noda = Array.from({ length: 18 }, (_, i) => ({ p: S.blob(-6 + 12 * hash(i, 1), -5 + 12 * hash(i, 2), 0.8 + hash(i, 3), 0.4 + 0.4 * hash(i, 4), i + 2, 0.2), c: bercak[i % 2], h: 0.2, r: 0.2, line: false, lip: false, drop: 0.15 }));
  const L = kit.piece('film.langit', [{ p: S.rrect(-42, 0, 84, 34, 0.1), c: '#ffffff', h: 0.02, line: false, lip: false, burn: 0 }], { craft: { ppu: 14, sil: 0 }, noShadow: true, mat: { flat: 1 } }); L.position.set(0, -6, -20); scene.add(L); const warna = L.material.uniforms.uTint.value, dari = new THREE.Color(langitAwal), ke = new THREE.Color(langit); warna.set(langit);
  if (lipat) W.buka = bukaan(kit, scene, { kunci, rect: [-7, -6, 14, 14], pusat: [0, 0.2], laju: 5.2, dasar: shade(tanah, -0.25), sketsa: isi.filter((x) => x.jenis === 'rumah').map((x) => x.at).slice(0, 4), warna: [{ c: tanah }, ...noda, ...lapisTanah] });
  else { const g = kit.piece(kunci + '.tanah', [{ p: S.rrect(-9, -8, 18, 18, 0.01), c: tanah, h: 0.1, r: 0.3, lip: false, line: false }, ...noda, ...lapisTanah], { craft: { ppu: 50, sil: 0 } }); g.rotation.x = -Math.PI / 2; scene.add(g); }
  const goyang = []; isi.forEach(({ kunci: n, lapis, at: [x, z], skala = 1, silang = false, jenis, yaw = 0 }, i) => { const o = standee(kit, `${kunci}.${n}`, lapis, { at: [x, 0, z], scale: skala, cross: silang, craft: { ppu: 95 } }); if (yaw) o.rotation.y = yaw; if (W.buka) W.buka.tambah(o, x, z, jenis ? { jenis } : undefined); else { scene.add(o); if (ayun && !silang) goyang.push(o); } W.isi[n] ??= o; });
  const turun = jatuh ? jatuhan(kit, scene, { n: 45, jenis: jatuh }) : null; if (depan) W.depan = latarDepan(kit, scene, depan, { sisi: 'kiri', gelap: 0.3, masuk: 0.05 });
  W.update = (t, u = 99) => { W.buka?.set(u); const g = lipat ? ramp(u, 1.1, 2.3) : 1; warna.copy(dari).lerp(ke, g); turun?.(t, g); if (goyang.length) tiup(t, goyang); return { gelap: g, lamps: lamps.map((l) => ({ ...l, i: l.i * g })) }; }; return W; }
const kardus = (kit, nama, lipat) => panggung(kit, { kunci: 'kardus.' + nama, tanah: '#b8a78a', langit: '#d9ccb2', lipat });

/** create() lengkap. POSE[nama] = { nomor shot: [[detik, pose], ...] } atau fungsi (t, nomor shot) => pose; TEMPAT[nama] = (kit) => W; TOKOH[nama] = spek boneka atau (kit) => boneka; BENDA[nama] = (kit) => Object3D. MAIN[nama tempat] = (t, K) => tambahan { lamps, gobo, fokus, look } untuk hal yang khusus. */
export function buatFilm(studio, F, { style = F.meta.defaultStyle } = {}) {
  const { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH = {}, LETAK = {}, TEMPAT = {}, BENDA = {}, POSE = {}, MAIN = {} } = F, sty = STYLES[style]; if (!sty) throw new Error(`Gaya "${style}" tidak ada. Pilihan: ${Object.keys(STYLES)}`);
  const kit = new Kit(studio, sty), cam = new THREE.PerspectiveCamera(36, studio.W / studio.H, 0.3, 70), T = new Titles(studio.W, studio.H), Q = susunPeran(F), Z = Q.Z, orang = {}, monster = {}, benda = {}, SET = {};
  ADEGAN.forEach(([, n], i) => { SET[n] ??= TEMPAT[n] ? TEMPAT[n](kit) : kardus(kit, n, !i); });
  for (const [n, q] of Object.entries(TOKOH)) (typeof q === 'function' ? monster : orang)[n] = typeof q === 'function' ? q(kit) : tokoh(kit, `${meta.id}.${n}`, { umur: 'dewasa', proporsi: 'boneka', ...(Q.punggung.includes(n) ? { belakang: true } : {}), ...q });
  const namaBenda = new Set([...Object.keys(BENDA), ...Z.flatMap((k) => Object.keys(k.pegang))]); for (const n of namaBenda) { benda[n] = BENDA[n]?.(kit) ?? kit.piece(`kardus.${n}`, [{ p: S.ellipse(0, -0.2, 0.2, 0.2, 24), c: '#b8a78a', h: 0.6, r: 0.08 }], { craft: { ppu: 120 } }); }
  const semua = { ...orang, ...monster }, akhir = (i) => ADEGAN[i + 1]?.[0] ?? meta.duration, G1 = new THREE.Vector3(), G2 = new THREE.Vector3(), S1 = new THREE.Vector3(), S2 = new THREE.Vector3(), tersisih = new Map();
  const shotDi = (k, t) => { let i = ADEGAN.findIndex(([a]) => Math.abs(a - k.a) < 1e-3); const mulai = i; while (i + 1 < ADEGAN.length && ADEGAN[i + 1][0] <= t && ADEGAN[i + 1][0] < k.b - 1e-6) i++; return [i, i > mulai ? ramp(t, ADEGAN[i][0], ADEGAN[i][0] + 0.8) : 1]; };
  /** Suasana: yang ditulis di shot ini atau shot sebelumnya di tempat yang sama; kalau tidak ada, bawaan tempatnya (latar); kalau tidak ada juga, yang terakhir ditulis. */
  const suasanaDi = (i) => { const W = SET[SHOT[i].tempat]; for (let j = i; j >= 0; j--) if (SHOT[j].tempat === SHOT[i].tempat && SHOT[j].suasana) return [SHOT[j].suasana]; return W?.suasana ? [W.suasana, W.ubah] : [Z[i].suasana]; };
  const lookDi = (i) => { const [n, u] = suasanaDi(i); return rasa(suasana(sty.looks, n, u), Z[i].rasa); };
  /** Yang tajam: lihat[0] di detik ini juga. Berganti shot di dalam take = fokus berpindah 0,45 detik; gerak fokus berpindah ke lihat[1] di detik reaksinya. */
  const tajam = (i, t) => { const [p, q] = daftar(SHOT[i].lihat), di = (n) => n && (Q.titik(n, t, i) ?? null), a = di(p) ?? [0, 1.6, 0.3], b = SHOT[i].gerak === 'fokus' ? di(q) : null; if (!b) return a; const m = ADEGAN[i][0] + Math.max(0.5, SHOT[i].reaksi?.[0] ?? 0.45 * SHOT[i].lama), k = ramp(t, m - 0.2, m + 0.25); return a.map((x, c) => lerp(x, b[c], k)); };
  /** Benda tempat yang menutup muka siapa pun di sebuah take disingkirkan untuk SELURUH take itu, jadi tidak ada yang muncul atau hilang di tengah gambar. Benda yang memang harus menutup (pintu, tirai): beri userData.biar = true. Benda di tangan tidak disentuh; itu urusan pose. */
  const singkir = [], pernah = new Set(); const jaga = (no) => { if (singkir[no]) return; singkir[no] = new Set(); const k = TAKE[no], W = SET[k.tempat], tokohnya = Object.values(semua), bawa = Object.values(benda), boleh = (m) => { if (m.layers.mask === SINGKIR || /^(dunia\.|depan\.|film\.langit|warga\.)/.test(m.userData.key ?? '')) return false; for (let o = m; o; o = o.parent) if (o.userData.biar || tokohnya.some((q) => q.root === o) || bawa.includes(o)) return false; return true; }, kena = new Set();
    for (let t = Math.max(0, k.a - 0.2); t < k.b + 0.2; t += 0.25) { atur(no, Math.min(Math.round(t * meta.fps), Math.round(meta.duration * meta.fps) - 1)); W.scene.updateMatrixWorld(); for (const m of penutupWajah(tokohnya, cam, W.scene, boleh)) kena.add(m); } singkir[no] = kena; for (const m of kena) { m.userData.lapis ??= m.layers.mask; pernah.add(m); } };
  function atur(no, n) { const t = n / meta.fps, _ = jaga(no), k = TAKE[no], [i, x] = shotDi(k, t), W = SET[k.tempat], U = W.update?.(t, no ? 99 : t) ?? {}, cahaya = [];
    for (const [q, b] of Object.entries(semua)) { const at = Q.letak(q, t, i); b.root.visible = !!at; if (!at) continue; if (b.root.parent !== W.scene) W.scene.add(b.root); if (q in orang) A.pasang(b, Q.pose(q, t, i), t); else b.pose({ at, ...(typeof POSE[q] === 'function' ? POSE[q](t, i + 1) : {}) }, t); }
    for (const [q, o] of Object.entries(benda)) { const h = Q.pemegang(q, t, i), at = Q.letak(q, t, i) ?? (h.k < 1 ? Z[i - 1]?.letak[q] : null), di = (p) => { if (!p) return at ? { induk: W.scene, at } : null; const [siapa, tangan] = p.split('.'), g = semua[siapa]?.gantung?.[tangan ?? 'A']; return g && semua[siapa].root.visible ? { induk: g, at: [0, 0, 0.05] } : g ? null : at ? { induk: W.scene, at } : null; }, a = h.k < 1 ? di(h.dari) : null, b = h.k > 0 ? di(h.ke) : null, d = a && b ? null : a ?? b; o.visible = !!(a || b); if (!o.visible) continue;
      o.scale.setScalar(1); if (d) { if (o.parent !== d.induk) d.induk.add(o); o.position.set(...d.at); }
      else { for (const [e, G, S] of [[a, G1, S1], [b, G2, S2]]) { e.induk.updateWorldMatrix(true, false); G.set(...e.at).applyMatrix4(e.induk.matrixWorld); S.setFromMatrixScale(e.induk.matrixWorld); } if (o.parent !== W.scene) W.scene.add(o); o.position.lerpVectors(G1, G2, h.k); o.scale.lerpVectors(S1, S2, h.k); } // di antara dua tangan: ruang dunia, jadi tidak melompat
      o.updateWorldMatrix(true, false); if (o.userData.nyala) { const v = new THREE.Vector3(0, -0.25, 0).applyMatrix4(o.matrixWorld); cahaya.push(lentera(t, { at: [v.x, v.y, v.z], kuat: o.userData.nyala })); } }
    const K = { shot: i + 1, sejak: t - ADEGAN[i][0], sisa: akhir(i) - t, W, orang, monster, benda, kit, letak: (q) => Q.posisi(q, t, i) }, E = MAIN[k.tempat]?.(t, K) ?? {}, look = E.look ?? (x < 1 ? campurLook(lookDi(i - 1), lookDi(i), x) : lookDi(i)), ganti = x < 1 ? ramp(t, ADEGAN[i][0], ADEGAN[i][0] + 0.45) : 1, f1 = E.fokus ?? tajam(i, t), fokus = ganti < 1 && !E.fokus ? tajam(i - 1, t).map((v, c) => lerp(v, f1[c], ganti)) : f1;
    for (const m of pernah) m.layers.mask = singkir[no].has(m) ? SINGKIR : m.userData.lapis;
    const view = camera(t, no); aim(cam, view, 1); cam.aspect = studio.W / studio.H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); W.depan?.userData.set(cam, t, { jaga: [...Object.keys(orang), ...daftar(SHOT[i].lihat)].flatMap((q) => { const p = Q.titik(q, t, i); return p ? [p] : []; }) }); const f = new THREE.Vector3(...fokus).applyMatrix4(cam.matrixWorldInverse), L = lampu(cahaya, U.lamps ?? [], E.lamps ?? []); if (L.tersisih?.length && !tersisih.has(i)) tersisih.set(i, L.tersisih);
    let sub = null; for (const [a, b, s] of SUBS) if (t >= a && t < b) sub = T.get(s, Math.round(Math.min(ramp(t, a, a + 0.1), 1 - ramp(t, b - 0.1, b)) * 5) / 5);
    return () => studio.render({ scene: W.scene, camera: cam, focus: -f.z, aperture: view.ap, maxBlur: 13, sharp: 0.8, sun: { at: [view.at[0], Math.max(0.5, view.at[1] - 1.5), Math.max(-3, view.at[2])], size: view.sun }, lamps: L, look, gobo: E.gobo, overlay: sub, fade: ramp(t, meta.duration - 0.25, meta.duration), frame: n }); }
  return { ...perekat({ studio, TAKE, fps: meta.fps, atur, boneka: Object.values(orang) }), kit, SET, cam, orang, monster, benda, peran: Q, tersisih, singkir }; }

/** Orang yang berubah jadi emas, batu, es, atau kayu: spek yang sama, satu warna, badannya membeku. TOKOH.patungAnak = patung(TOKOH.anak, '#d9a63c', pose). Tukar di pergantian shot dalam take yang sama: letak: { anak: null, patungAnak: [x, 0, z] }. */
export function patung(spek, warna, pose = {}) { const f = (kit) => { const g = shade(warna, -0.22), t = shade(warna, 0.3), b = tokoh(kit, `patung.${warna}.${spek.umur ?? 'dewasa'}.${spek.rambut ?? ''}`, { umur: 'dewasa', proporsi: 'boneka', ...spek, kulit: warna, kulit2: g, baju: g, baju2: shade(warna, -0.4), aksen: t, aksen2: t, warnaRambut: shade(warna, -0.32), warnaAlis: shade(warna, -0.5), pipi: g, hidung: t, sepatu: shade(warna, -0.4), kerah: warna, celana: g, ...(spek.jubah ? { jubah: shade(warna, -0.3) } : {}), ...(spek.jenggot ? { jenggot: shade(warna, -0.1) } : {}), warnaTopi: warna }), lama = b.pose; b.pose = (p) => lama({ mata: 'kedip', mulut: 'M', ...pose, at: p.at }, 0); return b; }; f.tinggi = tinggiTokoh(spek); f.patung = true; return f; }

/** Yang masih kardus: dipakai tools/cek.mjs, supaya papan kasar tidak pernah dikira gambar jadi. */
export function belumDigambar({ SHOT, TOKOH = {}, TEMPAT = {}, BENDA = {}, POSE = {}, LETAK = {} }) { const o = [], tempat = [...new Set(SHOT.map((s) => s.tempat))], Z = keadaanShot(SHOT, LETAK, TOKOH);
  for (const n of tempat) if (!TEMPAT[n]) o.push(`tempat "${n}" masih kardus: isi TEMPAT.${n}`); for (const n of new Set(Z.flatMap((k) => Object.keys(k.pegang)))) if (!BENDA[n]) o.push(`benda "${n}" masih kardus: isi BENDA.${n}`);
  for (const n of Object.keys(TOKOH)) if (!TOKOH[n]?.patung && (!POSE[n] || (typeof POSE[n] !== 'function' && !Object.keys(POSE[n]).length))) o.push(`"${n}" masih berdiri diam: isi POSE.${n}`);
  const kenal = new Set([...Object.keys(TOKOH), ...Object.keys(BENDA), ...Z.flatMap((k) => Object.keys(k.pegang)), ...Object.values(LETAK).flatMap((l) => Object.keys(l))]); SHOT.forEach((s, i) => { for (const n of daftar(s.lihat)) if (!kenal.has(n)) o.push(`shot ${i + 1}: lihat "${n}" tidak ada di TOKOH, BENDA, atau LETAK`); else if (n in TOKOH && !Z[i].letak[n]) o.push(`shot ${i + 1}: "${n}" dilihat tetapi tidak punya letak di "${s.tempat}"`); }); return o; }
