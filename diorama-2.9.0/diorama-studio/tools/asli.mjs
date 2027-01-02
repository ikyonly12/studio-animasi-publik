// node tools/asli.mjs --scene X : dua pertanyaan. (1) Apakah film ini BENAR-BENAR dari naskahnya? (2) Apakah dia cuma film lain yang dicat ulang?
// Naskah asli disimpan utuh di scenes/X.naskah.md. Tiap shot menunjuk kalimatnya (kutip), tiap aksi menunjuk kata kerjanya (kata), tiap tokoh, tempat, dan benda menunjuk sebutannya (ASAL).
import { parseArgs } from 'node:util';
import { resolve, join, dirname } from 'node:path';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { monsterkah } from '../engine/aksi.js';
import { ringkasTokoh, bedaTokoh, MIN_BEDA_FILM, SEGI as SEGI_TOKOH } from './tokoh.mjs';
const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  BUMBU = ['gemetar', 'guncang', 'sembur', 'bangkit'],
  daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]),
  persen = (x) => `${Math.round(x * 100)}%`,
  sid = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
const kata = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/['’]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
export const TAMBAHAN = /^tambahan\s*:\s*/i,
  BATAS = { cakupan: 0.85, mundur: 2, aksiTambahan: 0.3, asalTambahan: 2 };
export const berkasNaskah = (scene, akar = AKAR) => join(akar, 'scenes', `${scene}.naskah.md`);
/** Naskah jadi deretan kata yang tahu kalimatnya. Baris yang diawali # atau > dianggap catatan. */
export function bacaNaskah(teks) {
  const K = [],
    kalimat = [];
  for (const x of teks
    .replace(/\r/g, '')
    .split('\n')
    .filter((b) => !/^\s*[#>]/.test(b))
    .join('\n')
    .split(/(?<=[.!?…]["”']?)\s+|\n+/)) {
    const w = kata(x);
    if (!w.length) continue;
    kalimat.push({ teks: x.trim(), n: w.length });
    for (const q of w) K.push([q, kalimat.length - 1]);
  }
  return { K, kalimat };
}
const cari = (K, q, mulai = 0) => {
  const w = kata(q);
  if (!w.length) return -1;
  const di = (a) => {
    for (let i = a; i + w.length <= K.length; i++) if (w.every((x, j) => K[i + j][0] === x)) return i;
    return -1;
  };
  const a = di(mulai);
  return a >= 0 ? a : di(0);
};
/** Kesesuaian dengan naskah. tabel = untuk dibaca manusia: alat cuma tahu kutipannya ada, tidak tahu apakah gambarnya benar. */
export function periksaAsal({ SHOT, ASAL = {}, TOKOH = {}, meta }, teks) {
  const gagal = [],
    saran = [],
    tabel = [];
  if (!SHOT) return { gagal, saran, tabel };
  const nama = meta?.id ?? 'X';
  if (!teks?.trim())
    return {
      gagal: [
        `scenes/${nama}.naskah.md belum ada. Isinya naskah utuh, kata demi kata. Kalau pembuat film cuma memberi judul, tulis ceritanya dulu sebagai prosa, minta persetujuannya, lalu simpan`,
      ],
      saran,
      tabel,
    };
  const { K, kalimat } = bacaNaskah(teks),
    kena = new Set();
  let lalu = 0,
    mundur = [];
  const aksiSemua = [];
  let tambah = 0;
  SHOT.forEach((s, i) => {
    const Q = daftar(s.kutip).filter((x) => String(x).trim()),
      no = `shot ${i + 1}`;
    if (!Q.length) {
      gagal.push(`${no}: kutip kosong. Salin kata-kata naskah yang digambar shot ini, persis`);
      return;
    }
    for (const q of Q) {
      const w = kata(q);
      if (w.length < 3) {
        gagal.push(`${no}: kutip "${q}" terlalu pendek, minimal tiga kata`);
        continue;
      }
      const a = cari(K, q, lalu);
      if (a < 0) {
        gagal.push(`${no}: kutip "${q}" tidak ada di naskah. Salin persis, jangan diterjemahkan atau diringkas`);
        continue;
      }
      if (a < lalu) mundur.push(i + 1);
      lalu = Math.max(lalu, a);
      const n = {};
      for (let j = a; j < a + w.length; j++) n[K[j][1]] = (n[K[j][1]] ?? 0) + 1;
      for (const k in n) if (n[k] >= Math.min(3, kalimat[k].n)) kena.add(+k);
    }
    const sini = Q.map((q) => ` ${kata(q).join(' ')} `).join('|');
    for (const [, jenis, o = {}] of s.aksi ?? []) {
      if (BUMBU.includes(jenis)) continue;
      aksiSemua.push(jenis);
      const d = String(o.kata ?? '');
      if (TAMBAHAN.test(d)) {
        tambah++;
        if (kata(d).length < 5) gagal.push(`${no}: aksi ${jenis}: tulis alasan tambahannya, minimal empat kata`);
      } else if (!d.trim())
        gagal.push(
          `${no}: aksi ${jenis} belum menunjuk naskah. Isi kata: 'kata di kutip yang menyuruh gerak ini'. Kalau tidak ada, ganti aksinya`,
        );
      else if (!sini.includes(` ${kata(d).join(' ')} `)) gagal.push(`${no}: aksi ${jenis}: kata "${d}" tidak ada di kutip shot ini`);
    }
    tabel.push({
      shot: i + 1,
      kutip: Q.join(' / '),
      gambar: s.gambar ?? '',
      aksi: (s.aksi ?? [])
        .filter((x) => !BUMBU.includes(x[1]))
        .map((x) => `${x[1]}${x[2]?.kata ? ` <- ${x[2].kata}` : ''}`)
        .join(', '),
    });
  });
  const sepi = kalimat.map((k, i) => [k, i]).filter(([k, i]) => k.n >= 3 && !kena.has(i)),
    wajib = kalimat.filter((k) => k.n >= 3).length;
  if (wajib && 1 - sepi.length / wajib < BATAS.cakupan)
    gagal.push(
      `cuma ${persen(1 - sepi.length / wajib)} kalimat naskah yang digambar, minimal ${persen(BATAS.cakupan)}. Belum ada shot untuk: ${sepi
        .slice(0, 4)
        .map(([k]) => `"${k.teks.slice(0, 70)}"`)
        .join('; ')}${sepi.length > 4 ? ` dan ${sepi.length - 4} lagi` : ''}`,
    );
  if (mundur.length > BATAS.mundur)
    gagal.push(`urutannya tidak ikut naskah: shot ${mundur.join(', ')} mundur ke kalimat yang lebih awal (paling banyak ${BATAS.mundur})`);
  if (aksiSemua.length && tambah / aksiSemua.length > BATAS.aksiTambahan)
    gagal.push(
      `${tambah} dari ${aksiSemua.length} aksi berlabel tambahan, paling banyak ${persen(BATAS.aksiTambahan)}. Gambarkan kejadian yang memang tertulis`,
    );
  const hadir = new Set(
      SHOT.flatMap((s) => [
        ...daftar(s.lihat).flat(),
        ...Object.keys(s.letak ?? {}),
        ...(s.aksi ?? []).flatMap((a) => [a[2]?.siapa, a[2]?.ke]),
      ]).filter((n) => typeof n === 'string' && !/^(bawah|atas)$/.test(n)),
    ),
    bendanya = new Set(SHOT.flatMap((s) => Object.keys(s.pegang ?? {}))),
    perlu = [
      ...[...new Set([...Object.keys(TOKOH), ...hadir])].map((n) => ['tokoh', n]),
      ...[...new Set(SHOT.map((s) => s.tempat))].map((n) => ['tempat', n]),
      ...[...bendanya].map((n) => ['benda', n]),
    ];
  const kosong = [],
    palsu = [];
  let bebas = 0;
  for (const [jenis, n] of perlu) {
    const q = ASAL[n];
    if (!String(q ?? '').trim()) {
      kosong.push(`${n} (${jenis})`);
      continue;
    }
    if (TAMBAHAN.test(q)) {
      bebas++;
      saran.push(`TAMBAHAN di luar naskah: ${jenis} ${n}, ${String(q).replace(TAMBAHAN, '')}`);
    } else if (cari(K, q) < 0) palsu.push(`${n}: "${q}"`);
  }
  if (kosong.length)
    gagal.push(`ASAL belum diisi untuk: ${kosong.join(', ')}. Tulis ASAL.nama = 'sebutannya di naskah', atau 'tambahan: alasannya'`);
  if (palsu.length) gagal.push(`ASAL menunjuk kata yang tidak ada di naskah: ${palsu.join('; ')}`);
  if (bebas > BATAS.asalTambahan)
    gagal.push(`${bebas} tokoh, tempat, atau benda bukan dari naskah: paling banyak ${BATAS.asalTambahan}. Buang yang tidak disebut`);
  return { gagal, saran, tabel, cakupan: wajib ? 1 - sepi.length / wajib : 1 };
}

// ---- Kemiripan. Yang dibandingkan bentuk dan susunan, bukan warna: mengecat ulang tidak menolong.
const bulat = (x) => Math.round(x / 0.04),
  titik = (p) => (Array.isArray(p?.[0]?.[0]) ? p.flat() : (p ?? []));
/** Sidik satu benda: garis luarnya saja, tak peduli warna, ukuran, dan letak. Satu lapis polos terlalu umum untuk dituduh. */
export function sidikLapis(lapis) {
  const L = daftar(lapis)
    .filter((l) => l?.p)
    .map((l) => titik(l.p))
    .filter((p) => p.length);
  if (L.length < 2) return null;
  const S = L.flat(),
    x0 = Math.min(...S.map((q) => q[0])),
    y0 = Math.min(...S.map((q) => q[1])),
    m = Math.max(...S.map((q) => q[0] - x0), ...S.map((q) => q[1] - y0)) || 1;
  return sid(
    L.map((p) => p.filter((_, i) => i % Math.ceil(p.length / 24) === 0).map(([x, y]) => [bulat((x - x0) / m), bulat((y - y0) / m)])),
  );
}
const MILIK = /^set\./,
  BAWAAN = /^set\.(lidah|sinar)|\.(lantai|air\d*|kabut|bulan|buka)/;
function kitRekam(hasil) {
  const buat = (key, l) => {
    let L;
    try {
      L = typeof l === 'function' ? l({}) : l;
    } catch {
      L = null;
    }
    hasil.push([String(key), L]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), {
      uniforms: { uTint: { value: new THREE.Color() }, uGlow: { value: 0 }, uFlat: { value: 0 } },
    });
    m.userData.key = key;
    return m;
  };
  return { sty: {}, piece: buat, print: buat };
}
const WARNA = /warna|perut|^mata$|tambal|rambut|mahkota|sayap|seed|besar$|cakar|aksen/;
export function sidikFilm({ SHOT, TOKOH = {}, TEMPAT = {}, BENDA = {}, NASKAH = [], meta }) {
  const set = {},
    benda = {},
    lawan = {};
  for (const [n, f] of Object.entries(TEMPAT)) {
    const R = [];
    try {
      f(kitRekam(R));
    } catch {
      /* yang sempat terekam sudah cukup */
    }
    for (const [k, L] of R)
      if (MILIK.test(k) && !BAWAAN.test(k)) {
        const h = sidikLapis(L);
        if (h) set[h] = `${n}.${k.split('.').pop()}`;
      }
  }
  for (const [n, f] of Object.entries(BENDA)) {
    const R = [];
    try {
      f(kitRekam(R));
    } catch {
      /* sama */
    }
    const h = R.map(([, L]) => sidikLapis(L)).filter(Boolean);
    if (h.length) benda[sid(h)] = n;
  }
  for (const [n, f] of Object.entries(TOKOH)) {
    if (!monsterkah(f)) {
      for (const L of [f?.topiLapis, ...(f?.pakai ?? []).map((q) => q.lapis)]) {
        const h = sidikLapis(L);
        if (h) benda[h] = `kostum ${n}`;
      }
      continue;
    }
    const s = f.spek ?? {};
    lawan[n] = {
      bentuk: s.bentuk ?? f.bentuk,
      tulang: Object.fromEntries(
        Object.entries(s)
          .filter(([k, v]) => k !== 'ciri' && k !== 'bentuk' && !WARNA.test(k) && typeof v !== 'function')
          .map(([k, v]) => [k, JSON.stringify(v)]),
      ),
      ada: Object.keys(s)
        .filter((k) => WARNA.test(k) && s[k] && !/seed|besar/.test(k))
        .sort(),
      ciri: (s.ciri ?? []).map(
        (c) =>
          sid(daftar(c.lapis).map((l) => titik(l.p).length)) +
          (sidikLapis(c.lapis) ?? sid(daftar(c.lapis).map((l) => titik(l.p).map((q) => q.map(bulat))))),
      ),
    };
  }
  return {
    id: meta?.id,
    set,
    benda,
    lawan,
    orang: ringkasTokoh(TOKOH),
    aksi: (SHOT ?? []).map((s) => (s.aksi ?? []).map((a) => a[1]).filter((a) => !BUMBU.includes(a))).flat(),
    kartu: (SHOT ?? []).map((s) => `${s.kenapa}/${s.ukuran ?? ''}/${daftar(s.lihat).length}`),
    lama: (SHOT ?? []).map((s) => s.lama),
    kalimat: NASKAH.map((q) => sid(kata(q[3]))),
  };
}
const lcs = (a, b) => {
  const m = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
  return m[a.length][b.length];
};
/** Dua lawan dianggap badan yang sama kalau kerangkanya sama dan tulangnya nyaris tidak dibedakan, atau kalau cirinya disalin. */
export function samaLawan(a, b) {
  const sama = a.ciri.filter((c) => b.ciri.includes(c)).length;
  if (sama) return 'bagian khasnya disalin';
  if (a.bentuk !== b.bentuk) return null;
  const K = [...new Set([...Object.keys(a.tulang), ...Object.keys(b.tulang)])],
    beda =
      K.filter((k) => a.tulang[k] !== b.tulang[k]).length +
      (a.ada.join() === b.ada.join() ? 0 : 1) +
      (a.ciri.length >= 2 && b.ciri.length !== 0 ? 1 : 0);
  return beda < 2
    ? `kerangkanya sama-sama ${a.bentuk} dan nyaris tidak ada yang beda selain warna; ubah tepi, kepala, mataJenis, telinga, tanduk, ekor, atau kerangkanya`
    : null;
}
export function bandingkan(a, b, lanjutan = false) {
  const gagal = [],
    saran = [],
    n = b.id ? `film "${b.id}"` : 'film contoh lama',
    irisan = (x, y) => Object.keys(x).filter((h) => y[h]);
  if (!lanjutan) {
    for (const [x, p] of Object.entries(a.lawan))
      for (const [, q] of Object.entries(b.lawan)) {
        const s = samaLawan(p, q);
        if (s) {
          gagal.push(
            `lawan "${x}" adalah lawan ${n} yang dicat ulang: ${s}. Rancang dari kata-kata naskahnya: badannya dari apa, kenapa bentuknya begitu, bagian mana yang cuma dia punya`,
          );
          break;
        }
      }
    for (const [x, p] of Object.entries(a.orang ?? {}))
      for (const [y, q] of Object.entries(b.orang ?? {})) {
        if (!p.raga || !q.raga) continue;
        let d;
        try {
          d = bedaTokoh(p, q);
        } catch {
          continue;
        }
        if (d.length < MIN_BEDA_FILM) {
          gagal.push(
            `"${x}" adalah orang yang sama dengan "${y}" di ${n}, cuma ganti warna: ${d.length} dari ${SEGI_TOKOH.length} segi yang beda. Rancang badannya, mukanya, dan pakaiannya dari riset cerita ini`,
          );
          break;
        }
      }
    const e = irisan(a.benda, b.benda);
    if (e.length) gagal.push(`benda atau kostum yang sama dengan ${n}: ${e.map((h) => a.benda[h]).join(', ')}. Gambar sendiri dari naskah`);
    const t = irisan(a.set, b.set),
      N = Object.keys(a.set).length;
    if (t.length >= 3 || (N && t.length / N > 0.2))
      gagal.push(
        `${t.length} dari ${N} bagian set sama bentuknya dengan ${n}: ${t
          .slice(0, 5)
          .map((h) => a.set[h])
          .join(', ')}. Tempat cerita ini harus dirancang dari nol`,
      );
  }
  const m = Math.min(a.aksi.length, b.aksi.length);
  if (m >= 6) {
    const l = lcs(a.aksi, b.aksi),
      r = Math.max((2 * l) / (a.aksi.length + b.aksi.length), m >= 10 ? l / m - 0.08 : 0);
    if (r >= 0.68)
      gagal.push(
        `urutan aksinya ${persen(r)} sama dengan ${n} (${a.aksi.slice(0, 8).join(', ')}, ...). Turunkan aksi dari kata kerja di naskah, bukan dari film lain`,
      );
  }
  const k = Math.min(a.kartu.length, b.kartu.length);
  if (k >= 6) {
    const s = a.kartu.slice(0, k).filter((x, i) => x === b.kartu[i] && Math.abs(a.lama[i] - b.lama[i]) < 0.11).length / k;
    if (s >= 0.6) gagal.push(`susunan shot dan panjangnya ${persen(s)} sama dengan ${n}`);
  }
  const z = a.kalimat.filter((h) => b.kalimat.includes(h)).length;
  if (z >= 2) gagal.push(`${z} kalimatnya sama persis dengan ${n}`);
  return { gagal, saran };
}
/** Di dalam satu film pun dua lawan tidak boleh satu badan beda cat. */
export function kembarDiDalam(s) {
  const E = Object.entries(s.lawan),
    o = [];
  for (let i = 0; i < E.length; i++)
    for (let j = i + 1; j < E.length; j++) {
      const q = samaLawan(E[i][1], E[j][1]);
      if (q) o.push(`lawan "${E[i][0]}" dan "${E[j][0]}" satu badan beda cat: ${q}`);
    }
  return o;
}
/** Dibandingkan dengan semua film lain di scenes/ dan dengan sidik contoh lama (angka acak, bukan filmnya). meta.lanjutan: 'nama-film' = pembuat film memang meminta sambungan; tokoh dan tempatnya boleh sama, kejadiannya tidak. */
export async function periksaKembar(F, scene, akar = AKAR) {
  const gagal = [],
    saran = [];
  if (!F.SHOT) return { gagal, saran };
  const a = sidikFilm(F),
    dir = join(akar, 'scenes'),
    lain = [];
  gagal.push(...kembarDiDalam(a));
  const fl = join(akar, 'tools', 'sidik-contoh.json');
  if (existsSync(fl)) lain.push(...JSON.parse(readFileSync(fl, 'utf8')));
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.js') && x !== `${scene}.js`)) {
    const isi = readFileSync(join(dir, f), 'utf8');
    if (!/export const SHOT\b/.test(isi)) continue;
    try {
      lain.push(sidikFilm(await import(pathToFileURL(join(dir, f)))));
    } catch {
      /* film lain yang rusak bukan urusan film ini */
    }
  }
  for (const b of lain) {
    const r = bandingkan(a, b, !!b.id && F.meta?.lanjutan === b.id);
    gagal.push(...r.gagal);
  }
  return { gagal: [...new Set(gagal)], saran };
}
export const cetakTabel = (T) =>
  T.map((x) => `${String(x.shot).padStart(2)}. NASKAH  ${x.kutip}\n    GAMBAR  ${x.gambar}\n    AKSI    ${x.aksi || '-'}`).join('\n');
export async function periksaAsli(F, scene, akar = AKAR) {
  const f = berkasNaskah(scene, akar),
    asal = periksaAsal(F, existsSync(f) ? readFileSync(f, 'utf8') : ''),
    kembar = await periksaKembar(F, scene, akar);
  return {
    gagal: [...asal.gagal.map((x) => `naskah asli: ${x}`), ...kembar.gagal.map((x) => `tiruan: ${x}`)],
    saran: asal.saran,
    tabel: asal.tabel,
    cakupan: asal.cakupan,
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' } } }),
    F = await import(pathToFileURL(join(AKAR, 'scenes', `${a.scene}.js`)));
  if (!F.SHOT) {
    console.log('Film ini tidak memakai tabel SHOT.');
    process.exit(0);
  }
  const r = await periksaAsli(F, a.scene);
  console.log(cetakTabel(r.tabel) + '\n');
  for (const x of r.gagal) console.log('GAGAL ', x);
  for (const x of r.saran) console.log('saran ', x);
  console.log(
    r.gagal.length
      ? `\n${r.gagal.length} hal: filmnya belum lahir dari naskahnya.`
      : `\n${persen(r.cakupan)} kalimat naskah tergambar. Baca tabel di atas: GAMBAR harus menunjukkan yang ditulis NASKAH, bukan sekadar mirip.`,
  );
  process.exit(r.gagal.length ? 1 : 0);
}
