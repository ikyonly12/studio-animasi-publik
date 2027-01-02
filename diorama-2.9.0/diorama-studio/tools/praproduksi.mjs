// node tools/praproduksi.mjs --scene X [--tahap tulis|gambar] : mencari BUG sebelum ada yang dirender. Semuanya sekaligus, tidak berhenti di yang pertama, dan tiap baris menyebut cara membetulkannya.
// tulis  = dibaca dari berkasnya saja: nama salah ketik, detik di luar shot, warna rusak, benda melayang, orang di titik yang sama. Cepat, jalan di mana pun.
// gambar = filmnya dijalankan dari detik pertama sampai terakhir tanpa digambar: kaki tenggelam, badan menembus set, orang meloncat, dua benda berebut tempat, angka rusak di pose.
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { terlihat } from './terlihat.mjs';
import { EMOSI } from '../engine/akting.js';
import { SUASANA, RASA } from '../engine/cahaya.js';
import { NAMA_AKSI, AKSI, monsterkah } from '../engine/aksi.js';
import { PILIHAN, SISI } from '../engine/sutradara.js';
import { keadaanShot, tinggiTokoh, RUPA_MONSTER } from '../engine/peran.js';
import { ukuran } from '../engine/anatomi.js';
import { periksaRupa } from '../engine/rupa.js';
import { ISI_SHOT } from '../engine/film.js';
import { shade } from '../engine/util.js';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]),
  angka = (x) => typeof x === 'number' && Number.isFinite(x),
  f1 = (x) => (+x).toFixed(1),
  HEX = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const jarakKata = (a, b) => {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
};
/** "dannu" -> ' Maksudnya "danu"?' */
export const maksud = (x, L) => {
  const s = String(x),
    q = [...L].map((n) => [jarakKata(s.toLowerCase(), String(n).toLowerCase()), n]).sort((a, b) => a[0] - b[0])[0];
  return q && q[0] <= Math.max(1, Math.floor(s.length / 3))
    ? ` Maksudnya "${q[1]}"?`
    : L.length || L.size
      ? ` Ada: ${[...L].slice(0, 30).join(', ')}`
      : '';
};
/** Nama kunci yang isinya selalu warna. */
const WARNA =
  /^(kulit2?|baju2?|aksen2?|warna\w*|sepatu|celana|rok|sarung|aksenSarung|kerah|tepi|dalaman|pipi|hidung|iris|pita|gesper|c2?|langit|langitAwal|perut|mahkota)$/;
function warnaSalah(o, jalur, hasil, dalam = 0) {
  if (!o || typeof o !== 'object' || dalam > 6) return;
  for (const [k, v] of Object.entries(o)) {
    if (Array.isArray(o) && dalam > 4) continue;
    if (typeof v === 'string' && WARNA.test(k) && !HEX.test(v) && !(k === 'tepi' && /^[a-z]+$/.test(v)))
      hasil.push(`${jalur}.${k}: "${v}" bukan warna. Tulis '#' lalu enam angka heksa${/^[0-9a-f]{6}$/i.test(v) ? `: '#${v}'` : ''}`);
    else if (v && typeof v === 'object' && !v.isObject3D) warnaSalah(v, Array.isArray(o) ? jalur : `${jalur}.${k}`, hasil, dalam + 1);
  }
}
const titik = (p) => (Array.isArray(p?.[0]?.[0]) ? p.flat() : (p ?? []));
/** Kotak lapisan gambar: [kiri, bawah, kanan, atas], plus kerusakan angkanya. */
export function kotakLapis(lapis, nama, C) {
  let k = null;
  for (const [i, l] of daftar(
    typeof lapis === 'function'
      ? (() => {
          try {
            return lapis({});
          } catch {
            return [];
          }
        })()
      : lapis,
  ).entries()) {
    if (!l) continue;
    const P = l.p ? titik(l.p) : daftar(l.stroke).flatMap((s) => titik(s?.p));
    if (l.p && P.length < 3) C.push(`${nama}: lapis ${i + 1} cuma punya ${P.length} titik, bentuknya tidak akan muncul`);
    for (const q of P) {
      if (!Array.isArray(q) || !angka(q[0]) || !angka(q[1])) {
        C.push(`${nama}: lapis ${i + 1} berisi titik rusak (${JSON.stringify(q)}): cek pembagian nol atau nama variabel`);
        break;
      }
      k = k ? [Math.min(k[0], q[0]), Math.min(k[1], q[1]), Math.max(k[2], q[0]), Math.max(k[3], q[1])] : [q[0], q[1], q[0], q[1]];
    }
  }
  return k;
}
/** Kit tiruan: mencatat bentuk tanpa menggambar. */
export function kitTiruan(C = [], induk = '') {
  const buat = (key, l) => {
    const k = kotakLapis(l, `${induk}${key}`, C) ?? [0, 0, 0.01, 0.01],
      g = new THREE.PlaneGeometry(Math.max(0.01, k[2] - k[0]), Math.max(0.01, k[3] - k[1]));
    g.translate((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, 0);
    const U = new Proxy({}, { get: (o, n) => (o[n] ??= { value: n === 'uTint' ? new THREE.Color() : 0 }) }),
      m = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
    m.material.uniforms = U;
    m.userData.key = String(key);
    return m;
  };
  return {
    sty: { pal: new Proxy({}, { get: () => '#888888' }), looks: {}, craft: {} },
    tiruan: true,
    piece: buat,
    print: buat,
    st: {
      W: 1080,
      H: 1920,
      fps: 30,
      dpr: 1,
      material: () => new THREE.MeshBasicMaterial(),
      texture: () => new THREE.Texture(),
      uniforms: {},
    },
  };
}
const melayangOk = new Set(['panjat', 'renang', 'jatuh', 'angkat', 'lompat', 'terhempas', 'muncul', 'tenggelam']);

/** Pemeriksaan dari berkasnya saja. */
export function periksaTulisan(F, { bunyi } = {}) {
  const gagal = [],
    saran = [],
    {
      SHOT,
      TOKOH: TOKOH0 = {},
      LETAK = {},
      TEMPAT = {},
      BENDA = {},
      POSE = {},
      KAM = {},
      RIWAYAT = {},
      NASKAH = [],
      UCAP = [],
      SUBS = [],
      ADEGAN = [],
      meta = {},
      MAIN = {},
    } = F;
  if (!Array.isArray(SHOT)) return { gagal, saran };
  const TOKOH = Object.fromEntries(
    Object.entries(TOKOH0).map(([n, q]) => {
      if (!q || typeof q !== 'object') return [n, q];
      gagal.push(...periksaRupa(q).map((x) => `TOKOH.${n}: ${x}`));
      try {
        ukuran({ proporsi: 'boneka', ...q });
        return [n, q];
      } catch (e) {
        gagal.push(`TOKOH.${n}: ${e.message}`);
        return [n, { ...q, raga: undefined, atasan: undefined, umur: undefined, sosok: undefined }];
      }
    }),
  );
  const G = (i, x) => gagal.push(`shot ${i + 1}: ${x}`);
  const orang = Object.keys(TOKOH),
    tempat = new Set(SHOT.map((s) => s.tempat)),
    bendaPakai = new Set(SHOT.flatMap((s) => Object.keys(s.pegang ?? {}))),
    bendaLetak = new Set(
      [...Object.values(LETAK), ...SHOT.map((s) => s.letak ?? {})].flatMap((l) => Object.keys(l)).filter((n) => !(n in TOKOH)),
    ),
    kenal = new Set([...orang, ...Object.keys(BENDA), ...bendaPakai, ...bendaLetak]);
  for (const k of bendaLetak)
    if (!(k in BENDA) && !bendaPakai.has(k))
      gagal.push(`LETAK menyebut "${k}", yang bukan tokoh dan bukan benda.${maksud(k, [...orang, ...Object.keys(BENDA)])}`);
  let Z = null;
  try {
    Z = keadaanShot(SHOT, LETAK, TOKOH);
  } catch (e) {
    gagal.push(`letak dan pegang tidak bisa disusun: ${e.message}`);
  }
  // rancangan tempat, dibangun dengan kit tiruan
  const set = {};
  for (const [n, f] of Object.entries(TEMPAT)) {
    if (!tempat.has(n)) {
      saran.push(`TEMPAT.${n} tidak pernah dipakai`);
      continue;
    }
    if (typeof f !== 'function') {
      gagal.push(`TEMPAT.${n} harus (kit) => rancang(kit, {...})`);
      continue;
    }
    const C = [];
    try {
      set[n] = f(kitTiruan(C, `tempat ${n}, `));
      warnaSalah(
        {
          ...set[n].spek,
          bagian: Object.fromEntries(Object.entries(set[n].spek?.bagian ?? {}).map(([k, b]) => [k, { ...b, lapis: undefined }])),
        },
        `TEMPAT.${n}`,
        C,
      );
    } catch (e) {
      gagal.push(`tempat "${n}" tidak bisa dibangun: ${e.message}`);
    }
    gagal.push(...new Set(C));
  }
  for (const [n, f] of Object.entries(BENDA)) {
    const C = [];
    if (typeof f !== 'function') {
      gagal.push(`BENDA.${n} harus dibuat dengan genggam([...]) atau (kit) => Object3D`);
      continue;
    }
    try {
      const o = f(kitTiruan(C, `benda ${n}, `)),
        b = new THREE.Box3().setFromObject(o),
        s = b.getSize(new THREE.Vector3());
      if (Math.max(s.x, s.y) > 1.7)
        gagal.push(
          `benda "${n}" ${f1(Math.max(s.x, s.y))} satuan, lebih besar dari badan pemegangnya: yang di tangan 0,3 sampai 0,6, tongkat atau dayung paling panjang 1,7`,
        );
    } catch (e) {
      gagal.push(`benda "${n}" tidak bisa dibuat: ${e.message}`);
    }
    gagal.push(...new Set(C));
    if (!bendaPakai.has(n) && !bendaLetak.has(n)) saran.push(`BENDA.${n} tidak pernah dipegang atau diletakkan`);
  }
  for (const [n, q] of Object.entries(TOKOH)) {
    const C = [];
    if (monsterkah(q)) {
      for (const c of q.spek?.ciri ?? []) kotakLapis(c.lapis, `ciri ${n}.${c.nama}`, C);
      warnaSalah({ ...q.spek, ciri: undefined }, `TOKOH.${n}`, C);
    } else if (q && typeof q === 'object') {
      warnaSalah(q, `TOKOH.${n}`, C);
      for (const p of q.pakai ?? []) kotakLapis(p.lapis, `kostum ${n}.${p.nama}`, C);
      if (q.topiLapis) {
        kotakLapis(q.topiLapis, `topi ${n}`, C);
        const k = kotakLapis(
          q.topiLapis.map((l) => (l?.p ? { p: titik(l.p).filter(([x]) => Math.abs(x) < 0.5) } : null)),
          '',
          [],
        );
        if (k && (q.topiY ?? 0.94) + k[1] < 0.58)
          C.push(
            `topi ${n} turun sampai ${f1((q.topiY ?? 0.94) + k[1])}, menutup mata (mata di 0,5 sampai 0,65). Naikkan topiY atau pendekkan tepinya`,
          );
      }
    }
    gagal.push(...new Set(C));
    if (!Z?.some((k) => k.letak[n])) gagal.push(`tokoh "${n}" tidak pernah hadir: beri letak, atau buang`);
  }
  for (const n of Object.keys(LETAK)) if (!tempat.has(n)) gagal.push(`LETAK.${n}: tempat itu tidak ada di SHOT.${maksud(n, tempat)}`);
  for (const n of Object.keys(MAIN)) if (!tempat.has(n)) gagal.push(`MAIN.${n}: tempat itu tidak ada di SHOT.${maksud(n, tempat)}`);
  for (const n of Object.keys(POSE)) {
    if (!(n in TOKOH)) {
      gagal.push(`POSE.${n}: tokohnya tidak ada.${maksud(n, orang)}`);
      continue;
    }
    if (typeof POSE[n] === 'function') continue;
    for (const [i, L] of Object.entries(POSE[n])) {
      const s = SHOT[i - 1];
      if (!s) {
        gagal.push(`POSE.${n}: shot ${i} tidak ada, film ini ${SHOT.length} shot`);
        continue;
      }
      for (const k of daftar(L)) {
        if (!Array.isArray(k) || !angka(k[0])) {
          gagal.push(`POSE.${n} shot ${i}: isinya [[detik, pose], ...]`);
          break;
        }
        if (k[0] < 0 || k[0] > s.lama) gagal.push(`POSE.${n} shot ${i}: detik ${k[0]} di luar shot (0 sampai ${s.lama})`);
      }
      if (Z && !Z[i - 1].letak[n]) gagal.push(`POSE.${n} shot ${i}: ${n} tidak hadir di shot itu`);
    }
  }
  const urut = (L) => L.every((x, i) => !i || x[0] >= L[i - 1][0]),
    namaEmosi = Object.keys(EMOSI),
    baru = new Set();
  SHOT.forEach((s, i) => {
    const L = s.lama,
      hadir = Z ? Object.keys(Z[i].letak).filter((n) => Z[i].letak[n]) : [],
      di = (d, apa) => {
        if (!angka(d)) G(i, `${apa}: detiknya bukan angka (${d})`);
        else if (d < 0 || d > L) G(i, `${apa} di detik ${d}, padahal shot ini cuma ${L} detik. Detik dihitung dari awal shot itu`);
        else if (d > L - 0.15 && !/kalimat/.test(apa))
          G(i, `${apa} di detik ${d}, terlalu mepet akhir shot (${L}): tidak akan sempat terlihat`);
      },
      ada = (n, apa, perlu = true) => {
        if (!kenal.has(n)) {
          G(i, `${apa} menyebut "${n}" yang tidak ada.${maksud(n, kenal)}`);
          return false;
        }
        if (perlu && n in TOKOH && !hadir.includes(n)) {
          G(
            i,
            `${apa}: "${n}" tidak hadir di "${s.tempat}" saat itu. Beri letak: { ${n}: [x, 0, z] } di shot ini, atau di LETAK.${s.tempat}`,
          );
          return false;
        }
        return true;
      };
    for (const k of Object.keys(s)) if (!ISI_SHOT.includes(k)) G(i, `kunci "${k}" tidak dikenal.${maksud(k, ISI_SHOT)}`);
    for (const k of ['kenapa', 'ukuran', 'sudut', 'lensa', 'gerak'])
      if (typeof s[k] === 'string' && s[k] && PILIHAN[k] && !PILIHAN[k].includes(s[k]))
        G(i, `${k} "${s[k]}" tidak ada.${maksud(s[k], PILIHAN[k])}`);
    if (s.serong !== undefined && !(Math.abs(s.serong) <= 30))
      G(i, `serong ${s.serong}: paling jauh 30 derajat, boneka kartu jadi setipis garis`);
    for (const n of daftar(s.lihat)) if (n) ada(n, 'lihat');
    for (const [n, v] of Object.entries(s.sisi ?? {})) {
      ada(n, 'sisi', false);
      if (!SISI.includes(v)) G(i, `sisi.${n}: "${v}" tidak ada. Ada: ${SISI.join(', ')}`);
    }
    for (const [n, e] of typeof s.emosi === 'object' && s.emosi && !Array.isArray(s.emosi)
      ? Object.entries(s.emosi)
      : daftar(s.emosi).map((e) => [null, e])) {
      if (n) ada(n, 'emosi');
      const sahnya = n && monsterkah(TOKOH[n]) ? Object.keys(RUPA_MONSTER) : namaEmosi;
      for (const x of daftar(e)
        .flat()
        .filter((x) => typeof x === 'string' && x))
        if (!sahnya.includes(x)) G(i, `emosi "${x}" tidak ada, jadi wajahnya akan datar.${maksud(x, sahnya)}`);
    }
    if (s.suasana && typeof s.suasana === 'string' && !(s.suasana in SUASANA))
      G(i, `suasana "${s.suasana}" tidak ada.${maksud(s.suasana, Object.keys(SUASANA))}`);
    if (s.rasa && typeof s.rasa === 'string' && !(s.rasa in RASA)) G(i, `rasa "${s.rasa}" tidak ada.${maksud(s.rasa, Object.keys(RASA))}`);
    for (const [n, v] of Object.entries(s.tatap ?? {})) {
      ada(n, 'tatap');
      for (const x of daftar(v).flat()) if (typeof x === 'string' && x !== 'kamera') ada(x, `tatap ${n}`, false);
    }
    if (s.reaksi) {
      di(s.reaksi[0], `reaksi ${s.reaksi[1]}`);
      ada(s.reaksi[1], 'reaksi');
      if (L - s.reaksi[0] < 0.6) G(i, `reaksi ${s.reaksi[1]} cuma punya ${f1(L - s.reaksi[0])} detik: minimal 0,6 supaya sempat terbaca`);
    }
    for (const k of ['balikan', 'puncak']) if (s[k]) di(s[k][0], k);
    for (const [d, n, t] of s.kata ?? []) {
      di(d, `kalimat ${n}`);
      if (n !== 'narator' && !(n in TOKOH)) G(i, `yang bicara "${n}" bukan tokoh.${maksud(n, ['narator', ...orang])}`);
      else if (n !== 'narator') ada(n, 'yang bicara');
      if (!String(t ?? '').trim()) G(i, 'ada kalimat kosong di kata');
    }
    for (const [d, b] of s.bunyi ?? []) {
      di(d, `bunyi ${b}`);
      if (bunyi && !bunyi.includes(b)) G(i, `bunyi "${b}" tidak ada.${maksud(b, bunyi)}`);
    }
    // pegang
    const tangan = {};
    for (const [b, v] of Object.entries(s.pegang ?? {})) {
      const [h, d] = daftar(v),
        [n, t] = String(h ?? '').split('.');
      if (h == null) continue;
      if (!(n in TOKOH)) G(i, `pegang ${b}: "${n}" tidak ada.${maksud(n, orang)}`);
      else if (!['A', 'B'].includes(t)) G(i, `pegang ${b}: tulis tangannya, '${n}.A' (kanan layar) atau '${n}.B'`);
      else ada(n, `pegang ${b}`);
      if (d !== undefined) di(d, `serah terima ${b}`);
      if (!(b in BENDA) && Object.keys(BENDA).length) G(i, `pegang "${b}": belum ada BENDA.${b}.${maksud(b, Object.keys(BENDA))}`);
    }
    if (Z)
      for (const [b, h] of Object.entries(Z[i].pegang)) {
        if (!h) continue;
        if (tangan[h]) G(i, `${b} dan ${tangan[h]} di tangan yang sama (${h})`);
        tangan[h] = b;
      }
    // aksi
    const aksi = s.aksi ?? [];
    if (!urut(aksi)) saran.push(`shot ${i + 1}: aksi tidak berurutan menurut detik`);
    for (const [d, j, o = {}] of aksi) {
      if (!NAMA_AKSI.includes(j)) {
        G(i, `aksi "${j}" tidak ada.${maksud(j, NAMA_AKSI)}`);
        continue;
      }
      di(d, `aksi ${j}`);
      const J = AKSI[j],
        siapa = o.siapa ?? daftar(s.lihat)[0];
      if (!J.semua) ada(siapa, `aksi ${j}`);
      if (typeof o.ke === 'string' && !['bawah', 'atas'].includes(o.ke)) {
        ada(o.ke, `aksi ${j}, ke`);
        if (o.ke === siapa) G(i, `aksi ${j}: ${siapa} tidak bisa melakukannya ke dirinya sendiri`);
      } else if (J.dua && !o.ke) G(i, `aksi ${j} butuh ke: siapa yang kena`);
      if (o.lama !== undefined && !(o.lama > 0)) G(i, `aksi ${j}: lama harus angka di atas 0`);
      if (Array.isArray(o.ke) && o.ke.some((x) => !angka(x))) G(i, `aksi ${j}: ke berisi angka rusak`);
      const sisa = L - d,
        butuh = J.lama ?? 0.6;
      if (angka(d) && sisa > 0 && sisa < Math.min(butuh, 0.7))
        G(
          i,
          `aksi ${j} mulai ${f1(sisa)} detik sebelum shot habis, geraknya terpotong (butuh sekitar ${f1(butuh)}). Majukan atau panjangkan shotnya`,
        );
      if (['lari', 'kejar'].includes(j) && d > 0.05 && !o.dari)
        G(
          i,
          `aksi ${j} mulai di detik ${d}: badannya akan meloncat ke titik awal larinya. Mulai di detik 0, atau tulis dari: x letaknya sekarang`,
        );
      if (Z && ['panjat', 'merangkak', 'dorong', 'angkat', 'peluk'].includes(j) && siapa in TOKOH && !monsterkah(TOKOH[siapa])) {
        const isi = Object.entries(Z[i].pegang).filter(([, h]) => String(h).split('.')[0] === siapa);
        if (isi.length > 1 || (isi.length && j === 'angkat'))
          G(i, `${siapa} ${j} sambil memegang ${isi.map((x) => x[0]).join(' dan ')}: tangannya tidak cukup. Letakkan dulu, atau serahkan`);
      }
    }
    for (const n of new Set(aksi.map((a) => a[2]?.siapa).filter(Boolean))) {
      const A = aksi.filter((a) => a[2]?.siapa === n && AKSI[a[1]] && !AKSI[a[1]].semua && a[1] !== 'gemetar').sort((x, y) => x[0] - y[0]);
      for (let k = 1; k < A.length; k++) {
        const b = A[k - 1][0] + (A[k - 1][2].lama ?? AKSI[A[k - 1][1]].lama ?? 0.5);
        if (A[k][0] < Math.min(b, A[k - 1][0] + 0.45) - 0.01)
          G(
            i,
            `${n} melakukan ${A[k - 1][1]} (detik ${A[k - 1][0]}) dan ${A[k][1]} (detik ${A[k][0]}) hampir bersamaan: badannya cuma satu. Beri jarak minimal setengah detik`,
          );
      }
    }
    // dunia
    for (const [n, v] of Object.entries(s.dunia ?? {})) {
      const W = set[s.tempat],
        [d, k] = Array.isArray(v) ? v : [0, v];
      if (Array.isArray(v)) di(d, `dunia ${n}`);
      if (!(s.tempat in TEMPAT)) continue;
      if (W && !W.kenal) G(i, 'dunia hanya untuk tempat yang dibuat dengan rancang()');
      else if (W) {
        const B = [...(W.bagian ?? []), 'langit', 'air', 'kabut'];
        if (!B.includes(n)) G(i, `dunia "${n}" bukan bagian tempat "${s.tempat}".${maksud(n, B)}`);
        else if (!W.kenal(n, k))
          G(
            i,
            `dunia ${n}: keadaan "${k}" tidak ada.${n === 'langit' ? " Isi '#rrggbb'" : ['air', 'kabut'].includes(n) ? ' Isi angka' : maksud(k, W.pilihan(n))}`,
          );
      }
    }
    for (const [n, p] of Object.entries(s.letak ?? {})) {
      if (!kenal.has(n)) G(i, `letak menyebut "${n}" yang tidak ada.${maksud(n, kenal)}`);
      if (p !== null && (!Array.isArray(p) || p.length !== 3 || p.some((x) => !angka(x))))
        G(i, `letak ${n}: tulis [x, y, z] angka, atau null kalau dia pergi`);
    }
    // tubuh di ruang
    if (Z) {
      const P = hadir.filter((n) => n in TOKOH && Array.isArray(Z[i].letak[n])),
        W = set[s.tempat],
        air = W?.spek?.dalamAir,
        kunci = `${s.tempat}:${JSON.stringify(Z[i].letak)}`;
      if (!baru.has(kunci)) {
        baru.add(kunci);
        const lebar = (n) =>
            monsterkah(TOKOH[n])
              ? 0.7 * (TOKOH[n].skala ?? 1)
              : (() => {
                  try {
                    const u = ukuran({ proporsi: 'boneka', ...TOKOH[n] });
                    return Math.max(u.bahu, u.baju.pinggang) * (TOKOH[n].tinggi ?? 1);
                  } catch {
                    return 0.45;
                  }
                })(),
          bersama = (a, b) =>
            (s.aksi ?? []).some((q) => AKSI[q[1]]?.dua && [q[2]?.siapa, q[2]?.ke].includes(a) && [q[2]?.siapa, q[2]?.ke].includes(b));
        for (let a = 0; a < P.length; a++)
          for (let b = a + 1; b < P.length; b++) {
            const p = Z[i].letak[P[a]],
              q = Z[i].letak[P[b]],
              dx = Math.abs(p[0] - q[0]),
              dz = Math.abs(p[2] - q[2]),
              dy = Math.abs(p[1] - q[1]);
            if (dy < 1 && dz < 0.3 && dx < 0.75 * (lebar(P[a]) + lebar(P[b])) && !bersama(P[a], P[b]))
              G(
                i,
                `${P[a]} dan ${P[b]} berdiri di titik yang sama (jarak ${f1(Math.hypot(dx, dz))}): badannya saling menembus. Jauhkan x minimal ${f1(lebar(P[a]) + lebar(P[b]))} atau z minimal 0,4`,
              );
          }
        const K = W?.spek?.bagian
          ? Object.entries(W.spek.bagian).flatMap(([nama, b]) => {
              const k = kotakLapis(b.lapis, nama, []);
              return !k
                ? []
                : (b.di ?? [[0, -3]]).map(([x, z, sk = 1, o = {}]) => {
                    const y = (o.y ?? 0) + (b.gantung ? 0 : (W.naikDi?.(z) ?? 0)),
                      q = o.balik ? [-k[2], k[1], -k[0], k[3]] : k;
                    return {
                      nama,
                      b,
                      x0: x + q[0] * sk,
                      x1: x + q[2] * sk,
                      y0: y + q[1] * sk,
                      y1: y + q[3] * sk,
                      z,
                      tersembunyi: ['hilang', 'tersembunyi'].includes(b.awal),
                    };
                  });
            })
          : [];
        for (const n of P) {
          const [x, y, z] = Z[i].letak[n],
            t = tinggiTokoh(TOKOH[n]),
            lw = lebar(n),
            dasar = W?.naikDi?.(z) ?? 0,
            beraksi = aksi.some((q) => melayangOk.has(q[1]) && [q[2]?.siapa, q[2]?.ke].includes(n)),
            terbang = monsterkah(TOKOH[n]) && ['burung', 'roh'].includes(TOKOH[n].spek?.bentuk ?? TOKOH[n].bentuk);
          if (!air && !beraksi && !terbang) {
            const pijak = K.filter((q) => Math.abs(q.z - z) < 1.2 && q.x0 < x + 0.2 && q.x1 > x - 0.2 && Math.abs(q.y1 - y) < 0.35);
            if (y > dasar + 0.06 && !pijak.length)
              G(
                i,
                `${n} melayang ${f1(y - dasar)} di atas tanah tanpa pijakan. Turunkan y jadi ${dasar}, atau taruh benda yang puncaknya setinggi itu di bawah kakinya`,
              );
            if (y < dasar - 0.06)
              G(
                i,
                `${n} tenggelam ${f1(dasar - y)} di lantai${dasar ? ` (di z ${z} tanahnya setinggi ${dasar} karena undak)` : ''}. Isi y: ${dasar}`,
              );
          }
          for (const q of K) {
            if (q.tersembunyi || q.b.jauh || q.b.gantung || air) continue;
            const nutup = Math.min(q.x1, x + lw) - Math.max(q.x0, x - lw);
            if (Math.abs(q.z - z) < 0.16 && nutup > 0.35 * lw && q.y0 < y + 0.6 * t && q.y1 > y + 0.25)
              G(i, `${n} berdiri di dalam "${q.nama}" (z sama-sama sekitar ${f1(z)}). Geser salah satunya minimal 0,4 di z`);
            else if (z < q.z - 0.1 && q.x1 - q.x0 > 6 && q.y1 - q.y0 > 2.4 && daftar(s.lihat).includes(n))
              G(i, `${n} ada di belakang dinding "${q.nama}" (z ${q.z}), jadi tidak kelihatan. Majukan z ke depannya`);
          }
        }
      }
      if (i && SHOT[i - 1].tempat === s.tempat)
        for (const n of P) {
          const p = Z[i - 1].letak[n],
            q = Z[i].letak[n];
          if (!p) continue;
          const d = Math.hypot(q[0] - p[0], q[2] - p[2]);
          if (d / Math.max(0.1, 0.85 * L) > 4.2)
            G(
              i,
              `${n} harus menempuh ${f1(d)} satuan dalam ${f1(L)} detik: terlihat meluncur. Dekatkan letaknya, panjangkan shot, atau pakai aksi lari`,
            );
        }
      for (const n of P) {
        const q = Z[i].letak[n];
        if (Math.abs(q[0]) > 6.5 || q[2] > 4 || q[2] < -12)
          G(i, `${n} di [${q.join(', ')}] berada di luar panggung (x -6 sampai 6, z -10 sampai 3)`);
      }
    }
  });
  // set: melayang dan berebut kedalaman
  for (const [n, W] of Object.entries(set)) {
    const sp = W.spek;
    if (!sp?.bagian) continue;
    const K = Object.entries(sp.bagian).flatMap(([nama, b]) => {
      const k = kotakLapis(b.lapis, nama, []);
      return !k
        ? []
        : (b.di ?? [[0, -3]]).map(([x, z, s = 1, o = {}], i) => {
            const q = o.balik ? [-k[2], k[1], -k[0], k[3]] : k,
              y = (o.y ?? 0) + (b.gantung ? 0 : W.naikDi(z));
            return { nama, b, i, x0: x + q[0] * s, x1: x + q[2] * s, y0: y + q[1] * s, y1: y + q[3] * s, z, y };
          });
    });
    if (!sp.dalamAir)
      for (const q of K) {
        if (q.b.gantung || q.b.apung || q.b.jauh || q.z < -10 || q.y0 - W.naikDi(q.z) < 0.22) continue;
        const topang = K.some(
          (t) =>
            t !== q &&
            t.x0 < q.x1 - 0.02 &&
            t.x1 > q.x0 + 0.02 &&
            ((Math.abs(t.z - q.z) < 1.0 && t.y1 >= q.y0 - 0.3 && t.y0 < q.y0 - 0.05) ||
              (t.z <= q.z + 0.02 && q.z - t.z < 0.9 && t.y0 < q.y0 && t.y1 > q.y0 + 0.1)),
        );
        if (!topang)
          gagal.push(
            `tempat "${n}": "${q.nama}"${q.i ? ` ke-${q.i + 1}` : ''} melayang ${f1(q.y0)} di atas tanah tanpa penyangga. Kalau tergantung: gantung: true. Kalau menempel: taruh z-nya tepat di depan dindingnya. Kalau di atas meja: dekatkan z-nya ke meja`,
          );
        else if (q.y0 > 7) saran.push(`tempat "${n}": "${q.nama}" setinggi ${f1(q.y0)}, kemungkinan di luar layar`);
      }
    for (let a = 0; a < K.length; a++)
      for (let b = a + 1; b < K.length; b++) {
        const p = K[a],
          q = K[b];
        if (Math.abs(p.z - q.z) > 0.025 || (p.nama === q.nama && p.b.bertahap)) continue;
        const ix = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0),
          iy = Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0);
        if (ix > 0.12 && iy > 0.12 && ix * iy > 0.14 * Math.min((p.x1 - p.x0) * (p.y1 - p.y0), (q.x1 - q.x0) * (q.y1 - q.y0)))
          gagal.push(
            `tempat "${n}": "${p.nama}" dan "${q.nama}" bertumpuk di z yang sama (${p.z}), gambarnya akan berkedip berebut tempat. Beri beda z minimal 0,05`,
          );
      }
    for (const q of K)
      if (q.y1 < -0.05) gagal.push(`tempat "${n}": "${q.nama}" seluruhnya di bawah tanah. Gambar dari y 0 ke atas, atau naikkan y-nya`);
  }
  // subtitle
  for (let k = 0; k < SUBS.length; k++) {
    const [a, b, t] = SUBS[k];
    if (b - a < 0.7)
      gagal.push(
        `subtitle "${String(t).slice(0, 40)}" cuma tampil ${f1(b - a)} detik: kalimatnya terpotong pergantian tempat atau kalimat berikutnya. Majukan kalimatnya atau pendekkan`,
      );
    else if (String(t).length / (b - a) > 24)
      gagal.push(
        `subtitle "${String(t).slice(0, 40)}..." ${String(t).length} huruf dalam ${f1(b - a)} detik, tidak terbaca (paling banyak 24 huruf per detik)`,
      );
    if (String(t).length > 92)
      gagal.push(
        `subtitle "${String(t).slice(0, 40)}..." ${String(t).length} huruf: lebih dari dua baris di ponsel. Pecah jadi dua kalimat`,
      );
  }
  for (let k = 1; k < UCAP.length; k++)
    if (UCAP[k].a < UCAP[k - 1].b - 0.05)
      gagal.push(`kalimat ${UCAP[k].id} mulai sebelum ${UCAP[k - 1].id} selesai (tumpang tindih ${f1(UCAP[k - 1].b - UCAP[k].a)} detik)`);
  if (UCAP.length && UCAP.at(-1).b > (meta.duration ?? 1e9))
    gagal.push(`kalimat terakhir melewati akhir film ${f1(UCAP.at(-1).b - meta.duration)} detik`);
  return { gagal: [...new Set(gagal)], saran: [...new Set(saran)] };
}

/** Filmnya dijalankan, tidak digambar. film = create(studio). */
export function simulasi(film, F, { fps = 5 } = {}) {
  const { SHOT, ADEGAN, TOKOH = {}, meta } = F,
    M = new Map(),
    catat = (i, kunci, teks, t) => {
      const k = `${i}:${kunci}`;
      if (!M.has(k)) M.set(k, { i, teks, t, n: 0 });
      M.get(k).n++;
    },
    semua = { ...film.orang, ...film.monster },
    habis = (i) => ADEGAN[i + 1]?.[0] ?? meta.duration,
    a = new THREE.Vector3(),
    lalu = {};
  let rusak = 0;
  for (let i = 0; i < SHOT.length && rusak < 4; i++)
    for (let t = ADEGAN[i][0] + 0.06; t < habis(i) - 0.05; t += 1 / fps) {
      const n = Math.min(Math.round(t * meta.fps), Math.round(meta.duration * meta.fps) - 1),
        d = (t - ADEGAN[i][0]).toFixed(1);
      try {
        film.atur(n);
      } catch (e) {
        rusak++;
        catat(i, 'mati' + e.message, `berhenti di detik ${d}: ${e.message}`, t);
        break;
      }
      const W = film.SET[SHOT[i].tempat];
      W.scene.updateMatrixWorld();
      film.cam.updateMatrixWorld();
      if (film.cam.matrixWorld.elements.some((x) => !Number.isFinite(x))) {
        catat(i, 'kamera', `kameranya rusak di detik ${d} (angka tidak sah): cek letak dan KAM`, t);
        continue;
      }
      if (film.cam.position.y < 0.05) catat(i, 'kamtanah', `kamera masuk ke bawah tanah di detik ${d}`, t);
      const aksi = F.SHOT[i].aksi ?? [],
        air = W.spek?.dalamAir;
      for (const [q, b] of Object.entries(semua)) {
        if (!b.root?.visible || b.root.parent !== W.scene) continue;
        b.root.getWorldPosition(a);
        if (![a.x, a.y, a.z].every(Number.isFinite)) {
          catat(i, q + 'nan', `${q}: posisinya bukan angka di detik ${d}: cek POSE dan letak`, t);
          continue;
        }
        let cacat = null;
        b.root.traverse((o) => {
          if (!cacat && o.visible && o.matrixWorld.elements.some((x) => !Number.isFinite(x))) cacat = o.userData.key ?? 'sendi';
        });
        if (cacat) catat(i, q + 'sendi', `${q}: bagian ${cacat} rusak di detik ${d} (pose berisi angka tidak sah)`, t);
        const sedang = film.peran?.aksiDi?.(q, t, i),
          bebas = air || sedang || b.monster,
          dasar = W.naikDi?.(a.z) ?? 0,
          kp = `${q}`,
          p = lalu[kp];
        if (p && p.i === i && t - p.t < 0.35) {
          const v = Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z) / (t - p.t),
            cepat = sedang ? 16 : 5.5;
          if (v > cepat)
            catat(
              i,
              q + 'loncat',
              `${q} meloncat ${f1(v * (t - p.t))} satuan dalam ${f1(t - p.t)} detik di detik ${d}: hubungkan dengan aksi, atau dekatkan letaknya`,
              t,
            );
        }
        lalu[kp] = { x: a.x, y: a.y, z: a.z, t, i };
        if (q in film.orang && !bebas) {
          const u = b.ukur?.(film.peran.pose(q, t, i));
          const y = u ? Math.min(u.telapakA[1], u.telapakB[1]) : a.y;
          if (y - dasar > 0.5) catat(i, q + 'apung', `${q} melayang ${f1(y - dasar)} di atas tanah di detik ${d}`, t);
          else if (y - dasar < -0.3) catat(i, q + 'tenggelam', `kaki ${q} masuk ${f1(dasar - y)} ke lantai di detik ${d}`, t);
        }
      }
      for (const [x, o] of Object.entries(film.benda ?? {})) {
        if (!o?.visible) continue;
        o.getWorldPosition(a);
        if (![a.x, a.y, a.z].every(Number.isFinite)) catat(i, x + 'nan', `benda ${x}: posisinya bukan angka di detik ${d}`, t);
        else if (a.y < (W.naikDi?.(a.z) ?? 0) - 0.5 && !air) catat(i, x + 'bawah', `benda ${x} ada di bawah tanah di detik ${d}`, t);
      }
    }
  // hilang atau muncul begitu saja di sambungan dua shot yang masih satu take (tempatnya sama, tanpa potongan)
  const lihatan = terlihat(film, F),
    hadir = (i, t) => {
      film.atur(Math.min(Math.round(t * meta.fps), Math.round(meta.duration * meta.fps) - 1));
      const W = film.SET[SHOT[i].tempat];
      return Object.fromEntries(
        Object.entries(semua)
          .filter(([, b]) => b.root?.visible && b.root.parent === W.scene)
          .map(([q, b]) => [q, b.root.getWorldPosition(new THREE.Vector3())]),
      );
    };
  if (!rusak)
    for (let i = 0; i + 1 < SHOT.length; i++) {
      if (SHOT[i].tempat !== SHOT[i + 1].tempat || SHOT[i + 1].potong || SHOT[i + 1].lebur) continue;
      const t = habis(i),
        t0 = t - 1.5 / meta.fps,
        t1 = t + 1.5 / meta.fps,
        A = hadir(i, t0),
        B = hadir(i + 1, t1);
      for (const [P, Q, s, w, kata] of [
        [A, B, i, t0, 'hilang begitu saja dari layar'],
        [B, A, i + 1, t1, 'muncul begitu saja di layar'],
      ])
        for (const q of Object.keys(P)) {
          if (Q[q] || Object.keys(Q).some((x) => !P[x] && Q[x].distanceTo(P[q]) < 0.7)) continue;
          if (lihatan(q, w, s) > 0.25)
            catat(
              i + 1,
              q + kata,
              `${q} ${kata} tepat saat shot ini mulai, padahal kameranya tidak terpotong. Biarkan dia tetap di tempat, suruh dia pergi atau datang dengan aksi, atau pindahkan dia saat tidak terlihat`,
              t,
            );
        }
    }
  return { gagal: [...M.values()].map((x) => `shot ${x.i + 1}: ${x.teks}`), saran: [] };
}

/** Mengimpor film sambil mengumpulkan semua kesalahan bentuk SHOT, dan menerjemahkan galat JavaScript jadi letaknya. */
export async function muatFilm(scene, akar = AKAR) {
  const f = join(akar, 'scenes', `${scene}.js`),
    K = [];
  globalThis.DIORAMA_KUMPUL = K;
  try {
    const F = await import(pathToFileURL(f) + (muatFilm.n ? `?k=${muatFilm.n}` : ''));
    muatFilm.n = (muatFilm.n ?? 0) + 1;
    return { F, gagal: K };
  } catch (e) {
    const b = String(e.stack).match(new RegExp(`${scene}\\.js[^:]*:(\\d+)(?::(\\d+))?`)),
      baris = b ? readFileSync(f, 'utf8').split('\n')[b[1] - 1]?.trim().slice(0, 120) : '';
    return { F: null, gagal: [...K, `berkasnya belum bisa dibaca: ${e.message}${b ? ` (baris ${b[1]}: ${baris})` : ''}`] };
  } finally {
    delete globalThis.DIORAMA_KUMPUL;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
    options: {
      scene: { type: 'string' },
      tahap: { type: 'string', default: 'tulis' },
      format: { type: 'string' },
      fps: { type: 'string', default: '5' },
    },
  });
  if (!/^[\w-]+$/.test(a.scene ?? '') || !existsSync(join(AKAR, 'scenes', `${a.scene}.js`))) {
    console.error('Pakai: node tools/praproduksi.mjs --scene NAMA [--tahap tulis|gambar]');
    process.exit(2);
  }
  const { F, gagal } = await muatFilm(a.scene),
    saran = [];
  if (F) {
    let bunyi;
    try {
      ({ BUNYI: bunyi } = await import('./audio.mjs'));
    } catch {
      /* daftar bunyi tidak wajib */
    }
    const r = periksaTulisan(F, { bunyi });
    gagal.push(...r.gagal);
    saran.push(...r.saran);
    if (a.tahap === 'gambar' && !gagal.length) {
      await import('./x.mjs');
      const { createStudio } = await import('../engine/node-host.js'),
        fmt = a.format ?? F.meta.format,
        [w, h] = fmt === 'landscape' ? [160, 90] : [90, 160];
      let film = null;
      try {
        film = F.create(createStudio({ width: w, height: h }));
      } catch (e) {
        gagal.push(`filmnya tidak bisa dibangun: ${e.message}`);
      }
      if (film?.SET) {
        const s = simulasi(film, F, { fps: +a.fps });
        gagal.push(...s.gagal);
        if (!s.gagal.some((x) => /berhenti di detik/.test(x))) {
          const { periksaKedalaman, cetakLapisan } = await import('./kedalaman.mjs'),
            k = periksaKedalaman(film, F);
          gagal.push(...k.gagal.map((x) => `kedalaman: ${x}`));
          const { buktiTerlihat } = await import('./sebab.mjs'),
            { terlihat } = await import('./terlihat.mjs');
          gagal.push(...buktiTerlihat(F, terlihat(film, F)).map((x) => `sebab: ${x}`));
          {
            const { ukurDetail } = await import('./detail.mjs');
            gagal.push(...ukurDetail(film, F).map((x) => `detail: ${x}`));
          }
          console.log('LAPISAN TIAP TEMPAT\n' + cetakLapisan(k.tabel) + '\n');
        }
      }
    }
  }
  for (const x of gagal) console.log('GAGAL ', x);
  for (const x of saran) console.log('saran ', x);
  console.log(
    gagal.length
      ? `\n${gagal.length} bug ditemukan sebelum render. Betulkan semuanya dalam satu sunting.`
      : '\nTidak ada bug yang terbaca dari sini. Tetap buka gambarnya.',
  );
  process.exit(gagal.length ? 1 : 0);
}
