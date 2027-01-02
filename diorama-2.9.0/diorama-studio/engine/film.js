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
import { bunyiAksi, monsterkah } from './aksi.js';
import { gudang } from './butir.js';
export { keadaanShot };

const KARTU_ISI = [
  'kenapa',
  'karena',
  'berubah',
  'lihat',
  'ukuran',
  'sudut',
  'serong',
  'lensa',
  'gerak',
  'sisi',
  'jarak',
  'kuasa',
  'benda',
  'emosi',
  'warna',
  'hubungan',
  'tukar',
];
/** Semua kunci yang dikenal di satu blok SHOT. Kunci lain ditolak, supaya salah ketik ketahuan saat itu juga. */
export const ISI_SHOT = [
  'lama',
  'tempat',
  'kutip',
  'gambar',
  'sebab',
  'lebur',
  'potong',
  'kata',
  'bunyi',
  'reaksi',
  'balikan',
  'puncak',
  'tujuan',
  'lawan',
  'letak',
  'tatap',
  'pegang',
  'suasana',
  'rasa',
  'sendiri',
  'aksi',
  'dunia',
  'detail',
  'tanpaDetail',
  ...KARTU_ISI,
];
const bulat = (x) => Math.round(x * 1000) / 1000,
  daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

/** Satu tabel jadi semua tabel yang dibaca alat. */
export function dariShot({ meta, CERITA = {}, SHOT }) {
  // Pemeriksa pra-produksi memasang globalThis.DIORAMA_KUMPUL: kesalahan dikumpulkan semuanya, tidak berhenti di yang pertama.
  const kumpul = globalThis.DIORAMA_KUMPUL,
    tolak = (x) => {
      if (!kumpul) throw new Error(x);
      kumpul.push(x);
    };
  const awal = [];
  let t = 0;
  SHOT.forEach((s, i) => {
    const asing = Object.keys(s).filter((k) => !ISI_SHOT.includes(k));
    if (asing.length) tolak(`SHOT ${i + 1}: kunci "${asing.join(', ')}" tidak dikenal. Yang ada: ${ISI_SHOT.join(', ')}`);
    if (!(s.lama > 0)) {
      tolak(`SHOT ${i + 1}: lama harus angka detik`);
      if (kumpul) s.lama = 3;
    }
    for (const k of ['reaksi', 'balikan', 'puncak'])
      if (s[k] !== undefined && !(Array.isArray(s[k]) && Number.isFinite(s[k][0]))) {
        tolak(`SHOT ${i + 1}: ${k} harus [detik, ...]`);
        if (kumpul) delete s[k];
      }
    for (const k of ['kata', 'bunyi', 'aksi'])
      if (s[k] !== undefined && !(Array.isArray(s[k]) && s[k].every((x) => Array.isArray(x) && Number.isFinite(x[0])))) {
        tolak(`SHOT ${i + 1}: ${k} harus daftar [[detik, ...], ...]`);
        if (kumpul) s[k] = [];
      }
    awal.push(bulat(t));
    t += s.lama;
  });
  const ADEGAN = SHOT.map((s, i) => [awal[i], s.tempat, s.gambar ?? '']),
    ALUR = SHOT.slice(1).map((s) => s.sebab ?? []),
    nomor = {},
    NASKAH = [],
    CUE = [];
  let tujuan = CERITA.tujuan;
  SHOT.forEach((s, i) => {
    daftar(s.kata).forEach(([d, siapa, teks], k) => {
      const p = siapa === 'narator' ? 'n' : siapa,
        id = p + (nomor[p] = (nomor[p] ?? 0) + 1);
      NASKAH.push([id, siapa, bulat(awal[i] + d), teks]);
      if (s.tujuan && !k) tujuan = id;
    });
    daftar(s.bunyi).forEach(([d, bunyi, keras = 0.8, lain = {}]) =>
      CUE.push({ t: bulat(awal[i] + d), bunyi, keras, sebab: s.gambar, ...lain }),
    );
  });
  // Aksi membawa bunyinya sendiri; yang ditulis penulis di detik yang sama menang.
  const palsu = Object.fromEntries(
    SHOT.flatMap((s) => [...daftar(s.lihat), ...(s.aksi ?? []).flatMap((a) => [a[2]?.siapa, a[2]?.ke])])
      .filter((n) => typeof n === 'string')
      .map((n) => [n, Object.assign(() => {}, { monster: n === CERITA.lawan })]),
  );
  for (const { t: d, bunyi, keras, i, ...lain } of bunyiAksi({
    SHOT,
    TOKOH: palsu,
    mulai: awal,
    akhir: (i) => bulat(awal[i] + SHOT[i].lama),
  }))
    if (d >= 0 && !CUE.some((c) => c.bunyi === bunyi && Math.abs(c.t - d) < 0.35))
      CUE.push({ t: bulat(d), bunyi, keras: Math.min(1.4, keras), sebab: SHOT[i].gambar, ...lain });
  CUE.sort((a, b) => a.t - b.t);
  const KARTU = SHOT.map((s, i) => {
    const k = {};
    for (const b of KARTU_ISI) if (s[b] !== undefined) k[b] = s[b];
    k.ukuran = k.ukuran || USUL_UKURAN[s.kenapa];
    if (!k.ukuran) delete k.ukuran;
    k.karena ??= i ? s.sebab?.[2] : CERITA.masalah;
    if (s.reaksi) k.reaksi = [bulat(awal[i] + s.reaksi[0]), ...s.reaksi.slice(1)];
    return k;
  });
  const PINDAH = SHOT.flatMap((s, i) => {
    if (!i) return [];
    const j = s.potong !== undefined ? 'potong' : s.lebur !== undefined ? 'lebur' : null;
    return j ? [[awal[i], j, ...daftar(s[j])]] : [];
  });
  const muncul = SHOT.flatMap((s, i) => (s.lawan ? [i + 1] : [])),
    P = SHOT.findIndex((s) => s.puncak);
  return {
    meta: { ...meta, duration: bulat(t) },
    ADEGAN,
    ALUR,
    KARTU,
    PINDAH,
    NASKAH,
    CUE,
    CERITA: {
      ...CERITA,
      tujuan,
      lawan: Array.isArray(CERITA.lawan) ? CERITA.lawan : [CERITA.lawan, muncul],
      puncak: P < 0 ? CERITA.puncak : [bulat(awal[P] + SHOT[P].puncak[0]), SHOT[P].puncak[1]],
      balikan: CERITA.balikan ?? SHOT.flatMap((s, i) => (s.balikan ? [[bulat(awal[i] + s.balikan[0]), s.balikan[1]]] : [])),
    },
  };
}

/** Take, shot, ucapan, dan subtitle. suara = URL berkas X.suara.json (boleh belum ada). */
export function jadwal({ meta, ADEGAN, PINDAH, NASKAH }, suara) {
  const TAKE = susunTake({ meta, ADEGAN, PINDAH }),
    ada = suara && existsSync(suara) ? JSON.parse(readFileSync(suara, 'utf8')) : {},
    keras = TAKE.filter((k) => k.masuk === 'potong').map((k) => k.a);
  const UCAP = NASKAH.map(([id, siapa, a, teks]) => {
    const s = ada[id],
      b = a + (s?.dur ?? teks.length * 0.062);
    return { id, siapa, a, b, teks, mulut: s ? s.mulut.map(([t, m]) => [a + t, m]) : visemes(teks, a, b) };
  });
  const SUBS = UCAP.map((u, i) => [
    u.a - 0.05,
    Math.min(
      Math.max(u.b + 0.35, u.a + 1.2),
      (UCAP[i + 1]?.a ?? 1e9) - 0.05,
      ...keras.map((b) => b - 0.02).filter((b) => b > u.a && (u.siapa !== 'narator' || b >= u.b - 0.1)),
    ),
    u.teks,
  ]);
  return {
    TAKE,
    SHOTS: TAKE.map((k) => [k.nama, k.a, k.b]),
    BEATS: ADEGAN.map(([a, n], i) => [`${i + 1}-${n}`, a, ADEGAN[i + 1]?.[0] ?? meta.duration]),
    UCAP,
    SUBS,
  };
}

/** Ukuran kalau kartunya tidak menulis: dari pekerjaan shot itu. Yang ditulis selalu menang. */
export const USUL_UKURAN = {
  kenalkan: 'lebar',
  ungkap: 'sedang',
  ikuti: 'sedang',
  pandang: 'sedang',
  reaksi: 'dekat',
  tekan: 'sedang',
  kecilkan: 'lebar',
  detail: 'detail',
  lega: 'lebar',
};

/** Kamera dari kartu: satu lintasan per take. KAM[nomor take] boleh diisi sendiri dan menang. POSE diisi = bidikan mengikuti badan dan tangan yang sebenarnya. camera.catatan() = permintaan yang tidak bisa dipenuhi. */
/** Sudut dan lensa kalau kartunya kosong, supaya film tidak dipotret datar dari depan dengan satu lensa. */
const USUL = {
  lensaAksi: (L, ukuran) => {
    const ada = (...J) => L.some((a) => J.includes(a.jenis));
    return ada('kejar', 'tindih', 'seret', 'muncul')
      ? 'lebar'
      : ukuran === 'dekat' || ukuran === 'detail' || ada('putus')
        ? 'panjang'
        : 'normal';
  },
  sudut: (s, T) => {
    const n = daftar(s.lihat)[0];
    return monsterkah(T[n])
      ? 'bawah'
      : s.kenapa === 'kecilkan' ||
          (s.kenapa === 'reaksi' && ['sedih', 'takut'].includes(typeof s.emosi === 'object' ? s.emosi[n] : s.emosi))
        ? 'tinggi'
        : 'mata';
  },
  lensa: (s, T) =>
    s.ukuran === 'dekat' || s.ukuran === 'detail'
      ? 'panjang'
      : s.kenapa === 'kecilkan' || s.kenapa === 'kenalkan' || monsterkah(T[daftar(s.lihat)[0]])
        ? 'lebar'
        : 'normal',
  aksi: (L, T) => {
    for (const a of L) {
      if (['tindih', 'seret'].includes(a.jenis) && a.o.arah !== 'turun') return 13;
      if (a.jenis === 'kejar') return -7;
      if (a.jenis === 'jatuh') return 10;
      if (['muncul', 'angkat', 'tumbang'].includes(a.jenis) && monsterkah(T[a.siapa])) return -11;
      if (a.jenis === 'ayun') return -8;
    }
    return 2;
  },
};
/** Jari-jari muka tiap tokoh di dunia, dipakai kamera dan butir. */
const jariMuka = (T) => (n) => (monsterkah(T[n]) ? T[n].mukaR : (T[n]?.umur === 'anak' ? 0.6 : 0.72) * (T[n]?.tinggi ?? 1));
export function kameraKartu(F) {
  const { meta, SHOT, ADEGAN, TAKE, TOKOH = {}, KAM = {}, SUBS = [] } = F,
    aspek = meta.format === 'landscape' ? 16 / 9 : 9 / 16,
    akhir = (i) => ADEGAN[i + 1]?.[0] ?? meta.duration,
    catatan = [];
  let Q, L; // dibangun saat pertama dipakai: POSE boleh diisi setelah baris ini
  const catat = (i, teks) => {
      const x = `shot ${i + 1}: ${teks}`;
      if (!catatan.includes(x)) catatan.push(x);
    },
    siapa = (i) => {
      const n = daftar(SHOT[i].lihat);
      return n.length ? n : Object.keys(TOKOH).slice(0, 1);
    };
  const pada = (i, n, t, kaki) => {
    const k = Q.Z[i],
      h = k.pegang[n]?.split('.'),
      p = kaki ?? Q.tujuan(n, t, i) ?? (h && Q.tujuan(h[0], t, i)) ?? [0, 0, 0];
    if (n in TOKOH) return { kaki: p, tinggi: Q.tinggi(n) };
    if (h)
      return {
        titik: (F.POSE && Q.benda(n, Math.max(t, (Q.serah.find((s) => s.n === n && s.i === i)?.t ?? 0) + 0.2), i)) || [
          p[0] + (h[1] === 'B' ? -0.3 : 0.3),
          p[1] + 0.8,
          p[2],
        ],
        tinggi: 0.7,
      };
    return { titik: [p[0], p[1] + 0.4, p[2]], tinggi: 0.8 };
  };
  /** Tanpa serong di kartu: dari sisi yang berlawanan dengan lawannya, supaya dua orang tidak berjejer rata. */
  const serong = (i, t) => {
    if (SHOT[i].serong !== undefined) return SHOT[i].serong;
    const [n] = siapa(i),
      a = Q.tujuan(n, t, i),
      b = Object.keys(TOKOH)
        .filter((x) => x !== n && Q.Z[i].letak[x])
        .map((x) => Q.Z[i].letak[x])[0];
    return !a || SHOT[i].kenapa === 'kenalkan' ? 0 : b ? (b[0] >= a[0] ? -12 : 12) : a[0] >= 0 ? -8 : 8;
  };
  const isi = (i, t, o) => {
    const s = SHOT[i],
      n = siapa(i);
    return {
      ukuran: s.ukuran || USUL_UKURAN[s.kenapa] || 'sedang',
      sudut: s.sudut ?? USUL.sudut(s, TOKOH),
      serong: serong(i, t),
      lensa: s.lensa ?? USUL.lensa(s, TOKOH),
      sisi: s.sisi?.[n[0]],
      aspek,
      pada: n.map((x) => pada(i, x, t)),
      ...o,
    };
  };
  /** Orang lain di tempat itu yang wajahnya bakal terbelah tepi layar ikut dimuat, asal muka tokoh utamanya tidak mengecil lebih dari sepertiga. SHOT.sendiri: true mematikannya. */
  const muat = (i, t, o) => {
    const q = isi(i, t, o),
      v = bidik(q);
    if (SHOT[i].sendiri || ['dekat', 'detail'].includes(q.ukuran) || o?.pada) return v;
    const n = siapa(i),
      M = (w, p) => {
        const h = Q.tinggi(p) / 2.98,
          [x, y, z] = layar(w, [Q.tujuan(p, t, i)[0], Q.tujuan(p, t, i)[1] + 2.2 * h, Q.tujuan(p, t, i)[2]], aspek),
          l = (0.7 * h) / (2 * Math.tan((w.fov * Math.PI) / 360) * z * aspek);
        return [x, l, y];
      };
    const belah = (w) =>
        Object.keys(TOKOH)
          .filter((p) => !n.includes(p) && Q.tujuan(p, t, i))
          .filter((p) => {
            const [x, l] = M(w, p);
            return x + l > 0.06 && x - l < 0.94 && (x - l < 0.02 || x + l > 0.98);
          }),
      b = belah(v);
    if (!b.length || !n.every((x) => x in TOKOH)) return v;
    const w = bidik({ ...q, sisi: undefined, pada: [...n, ...b].map((x) => pada(i, x, t)) });
    return M(w, n[0])[1] > 0.66 * M(v, n[0])[1] ? { ...w, catatan: v.catatan } : v;
  };
  const lihat = (i, t, tambah = 1, o) => {
    const v = muat(i, t, o);
    for (const x of v.catatan) catat(i, x);
    return tambah === 1 ? v : { ...v, pos: v.pos.map((x, c) => v.at[c] + (x - v.at[c]) / tambah) };
  };
  // Kamera aksi: semua wajah yang terlibat tetap utuh sepanjang gerakannya, dari pukulan sampai mendarat. Dihitung per saat, lalu dihaluskan, sambil menyerong dan mendekat pelan supaya tidak datar seperti foto.
  const lakon = (i) =>
    [
      ...new Set([
        ...siapa(i).filter((n) => n in TOKOH),
        ...(Q.aksi.daftar[i] ?? []).filter((a) => !a.J.tanpaBadan && !a.J.semua).flatMap((a) => [a.siapa, a.ke]),
      ]),
    ].filter((n) => n && Q.Z[i].letak[n]);
  const punyaAksi = (i) => (Q.aksi.daftar[i] ?? []).some((a) => !a.J.tanpaBadan && !a.J.semua && a.jenis !== 'gemetar');
  const terlihat = (i, n, t) => {
    const a = (Q.aksi.daftar[i] ?? []).filter((x) => x.siapa === n || x.ke === n),
      h = Q.aksiDi(n, t, i);
    if (h?.tampak === false) return false;
    for (const x of a) {
      if (x.jenis === 'muncul' && x.siapa === n && t < x.t0 + 0.55) return false;
      if (x.jenis === 'jatuh' && x.o.ke === 'bawah' && t > x.t0 + 0.55) return false;
      if (x.jenis === 'tenggelam' && t > x.t0 + 0.6 * x.lama && lakon(i).length > 1) return false;
      if (t > x.t0 + 0.55 && ((x.jenis === 'tumbang' && x.siapa === n) || (x.o.hasil === 'tumbang' && x.ke === n)) && lakon(i).length > 1)
        return false;
      if (x.jenis === 'seret' && x.o.arah === 'turun' && x.siapa === n && t < x.t0 + 0.05) return false;
    }
    return true;
  };
  const jari = jariMuka(TOKOH);
  /** Yang tenggelam ke tanah tidak diikuti ke bawah lantai: kameranya tetap melihat permukaannya. */
  const diAir = (i) =>
    SHOT[i].suasana === 'dalam-air' ||
    Math.max(
      ...Object.values(Q.Z[i].letak)
        .filter(Array.isArray)
        .map((p) => p[1]),
    ) > 2;
  const a0 = (i) => ADEGAN[i][0];
  const bidikAksi = (i, a, b) => {
    const N = lakon(i),
      s = SHOT[i],
      ukuran = s.ukuran || USUL_UKURAN[s.kenapa] || 'sedang',
      L0 = { lebar: 50, normal: 36, panjang: 24 }[s.lensa ?? USUL.lensaAksi(Q.aksi.daftar[i], ukuran)],
      dasar = { lebar: 0.8, sedang: 1.05, dekat: 1.4, detail: 1.4 }[ukuran] ?? 1,
      sud = s.sudut ? ({ mata: 3, tinggi: 18, atas: 30, bawah: -14 }[s.sudut] ?? s.sudut) : USUL.aksi(Q.aksi.daftar[i], TOKOH),
      ser0 =
        s.serong ??
        (() => {
          const d = Q.aksi.daftar[i].find((x) => x.ke);
          if (!d) return i % 2 ? 9 : -9;
          const p = Q.tujuan(d.siapa, d.t0, i),
            q = Q.tujuan(d.ke, d.t0, i);
          return (p[0] > q[0] ? -1 : 1) * 11;
        })();
    const T = [];
    for (let t = a; t <= b + 1e-6; t += Math.max(0.1, (b - a) / 40)) T.push(t);
    const R = Math.PI / 180,
      sub = !F.SUBS || SUBS.some(([x, y]) => x < b && y > a);
    // Dikejar ke arah kamera: bingkainya mulai jauh lalu disusul, jadi larinya terasa menempuh jarak.
    const maju = Q.aksi.daftar[i].some(
        (x) => x.J.jalan && Math.abs(x.o.arah ? (x.o.arah === 'depan' ? 1 : 0) : aspek < 1 && x.o.dari === undefined ? 1 : 0),
      ),
      masuk = (u) => (maju ? lerp(1.55, 1, ramp(u, 0, 0.92)) : lerp(1.05, 1, u));
    // Setelah pukulan, wajah: kalau kartunya punya reaksi, kameranya masuk ke muka itu di dalam take yang sama, tanpa potongan. ukuran 'lebar' yang ditulis sendiri mematikannya.
    let kr =
      s.reaksi && s.ukuran !== 'lebar' && s.reaksi[1] in TOKOH
        ? {
            t: a0(i) + s.reaksi[0] - 0.1,
            n: s.reaksi[1],
            b: Math.min(
              1e9,
              ...Q.aksi.daftar[i].filter((x) => !x.J.tanpaBadan && x.t0 > a0(i) + s.reaksi[0] + 0.1).map((x) => x.t0 - 0.35),
            ),
          }
        : null;
    if (kr && Math.min(kr.b, akhir(i)) - kr.t < 0.9) kr = null;
    const dekati = T.map((t) => !!kr && t >= kr.t && t < kr.b && terlihat(i, kr.n, t));
    // Dua lintasan dihitung sendiri-sendiri (semua wajah, lalu satu wajah), baru dicampur 0,7 detik: masuknya terasa seperti didorong, bukan dipotong.
    const lintas = (masukkan) => {
        const satu = T.map((t) => {
          let H = masukkan ? [kr.n] : N.filter((n) => terlihat(i, n, t));
          if (!H.length) H = N;
          return H.map((n) => ({
            p: ((q) => (q[1] < 0.9 && !diAir(i) ? [q[0], 0.9, q[2]] : q))(Q.kepala(n, Math.min(t, akhir(i) - 0.02), i)),
            m: monsterkah(TOKOH[n]),
            r: jari(n) * (Q.aksiDi(n, Math.min(t, akhir(i) - 0.02), i)?.besar ?? 1),
            kaki: Q.posisi(n, Math.min(t, akhir(i) - 0.02), i),
          }));
        });
        const cari = (K, ser, el, fov, rapat = K.length === 1 ? 1.25 : 1) => {
          const tan = Math.tan((fov * R) / 2),
            arah = [Math.sin(ser * R) * Math.cos(el * R), Math.sin(el * R), Math.cos(ser * R) * Math.cos(el * R)];
          let at = [0, 1, 2].map((c) => K.reduce((x, q) => x + q.p[c], 0) / K.length),
            rk = K.filter((q) => !q.m).map((q) => q.r),
            d =
              ((rk.length ? Math.max(...rk) : 0.85 * Math.min(...K.map((q) => q.r))) * 2) /
              (0.25 * (rapat > 1.5 ? rapat : dasar * rapat)) /
              (2 * tan);
          const bawah = sub ? 0.63 : 0.8,
            atas = 0.07;
          for (let k = 0; k < 60; k++) {
            let v;
            for (let m = 0; m < 5; m++) {
              const pos = at.map((x, c) => x + arah[c] * d);
              if (pos[1] < 0.35) pos[1] = 0.35;
              v = { pos, at, fov };
              let x0 = 9,
                x1 = -9,
                y0 = 9,
                y1 = -9,
                yk = 0;
              for (const q of K) {
                if (q.kaki) yk = Math.max(yk, layar(v, q.kaki, aspek)[1]);
                const [x, y, z] = layar(v, q.p, aspek),
                  ry = q.r / (2 * tan * z),
                  rx = ry / aspek;
                x0 = Math.min(x0, x - rx);
                x1 = Math.max(x1, x + rx);
                y0 = Math.min(y0, y - ry);
                y1 = Math.max(y1, y + ry);
              }
              const cx = (x0 + x1) / 2,
                muat = y1 - y0 <= bawah - atas,
                cy = (y0 + y1) / 2,
                sy = clamp(cy + 0.9 - yk, atas + (y1 - y0) / 2, Math.max(atas + (y1 - y0) / 2, bawah - (y1 - y0) / 2 - 0.02)),
                g = 2 * tan * d,
                rr = [Math.cos(ser * R), 0, -Math.sin(ser * R)];
              if (m === 4) {
                if (x1 - x0 <= 0.93 && muat && x0 > 0.02 && x1 < 0.98 && y0 > atas - 0.03 && y1 < bawah + 0.03) return { ...v, d };
                break;
              }
              at = [at[0] + rr[0] * (cx - 0.5) * g * aspek, at[1] - (cy - sy) * g, at[2] + rr[2] * (cx - 0.5) * g * aspek];
            }
            d *= 1.045;
            if (d > 17) return { ...v, d };
          }
          return { pos: at.map((x, c) => x + arah[c] * d), at, fov, d };
        };
        const kasar = T.map((t, k) => {
            const u = (t - a) / Math.max(0.1, b - a),
              ser = clamp(ser0 + (ser0 > 0 ? -1 : 1) * 7 * (u - 0.5), -20, 20);
            const c = cari(satu[k], ser, sud, L0, masukkan ? (aspek > 1 && satu[k][0].m ? 1.55 : 1.82) : undefined);
            return { ...c, d: c.d * masuk(u), ser };
          }),
          lebar = 0.55,
          puncak = T.map((t) => Math.max(...T.map((q, m) => (Math.abs(q - t) <= 0.45 ? kasar[m].d : 0)))),
          halus = T.map((t, k) => {
            const o = { at: [0, 0, 0], d: 0, W: 0 };
            T.forEach((q, m) => {
              const w = Math.max(0, 1 - Math.abs(q - t) / lebar) ** 1.5;
              if (!w) return;
              o.W += w;
              for (let c = 0; c < 3; c++) o.at[c] += w * kasar[m].at[c];
              o.d += w * puncak[m];
            });
            const d = o.d / o.W,
              at = o.at.map((x) => x / o.W),
              e = sud * R,
              g = kasar[k].ser * R;
            const pos = [
                at[0] + Math.sin(g) * Math.cos(e) * d,
                Math.max(0.35, at[1] + Math.sin(e) * d),
                at[2] + Math.cos(g) * Math.cos(e) * d,
              ],
              gambar = 2 * Math.tan((L0 * R) / 2) * d;
            let v = { pos, at, fov: L0, ap: clamp(((3.9 * (d + 4)) / 4) * dasar, 6, 18), sun: clamp(4.6 + 0.68 * gambar, 7, 12) };
            const M = satu[k].map((q) => q.p);
            if (M.length > 1) v = jagaTajam(v, M[0], M.slice(1), 0.024);
            return v;
          });
        return halus;
      },
      L1 = lintas(false),
      L2 = kr && dekati.some(Boolean) ? lintas(true) : null;
    if (!L2) return T.map((t, k) => [t, L1[k]]);
    const campur = (t) => ramp(t, kr.t - 0.1, kr.t + 0.6) * (1 - (kr.b < akhir(i) ? ramp(t, kr.b - 0.35, kr.b + 0.2) : 0));
    return T.map((t, k) => {
      const w = campur(t),
        p = L1[k],
        q = L2[k],
        c = (x, y) => x.map((v, m) => lerp(v, y[m], w));
      return [
        t,
        w <= 0 ? p : w >= 1 ? q : { ...p, pos: c(p.pos, q.pos), at: c(p.at, q.at), ap: lerp(p.ap, q.ap, w), sun: lerp(p.sun, q.sun, w) },
      ];
    });
  };
  // Tiap gerak punya jalannya sendiri. Kembali [bidikan awal, bidikan akhir]; yang tidak mungkin jatuh ke dolly dan dicatat.
  const GERAK = {
    diam: (i, a) => {
      const v = lihat(i, a);
      return [v, v];
    },
    dolly: (i, a, b) => [lihat(i, a), lihat(i, b, SHOT[i].kenapa === 'lega' ? 0.93 : siapa(i).length > 1 ? 1.02 : 1.07)],
    // berputar ke sisi seberang melewati depan tokoh, paling jauh batas serong boneka kartu
    orbit: (i, a, b) => {
      const s = serong(i, a),
        e = clamp(s > 0 ? s - 16 : s + 16, -SERONG.polos, SERONG.polos);
      return [lihat(i, a), lihat(i, b, 1, { serong: e })];
    },
    // menyusul 0,4 detik di belakang tokohnya; naik turunnya diikuti 60%, supaya tingginya tetap terasa
    lacak: (i) => {
      const [n] = siapa(i),
        y0 = Q.Z[i].letak[n]?.[1] ?? 0,
        s = serong(i, ADEGAN[i][0]);
      if (!Q.Z[i].letak[n] && !Q.Z[i].pegang[n]) return null;
      const f = (t) => {
        const m = [0, 0, 0];
        let W = 0;
        for (let j = 0; j <= 10; j++) {
          const w = Math.sin((Math.PI * (j + 0.5)) / 11),
            u = Math.max(ADEGAN[i][0], Math.min(akhir(i), t) - (0.8 * j) / 10),
            h = Q.Z[i].pegang[n]?.split('.')[0],
            p = Q.posisi(h ?? n, u, i);
          W += w;
          for (let c = 0; c < 3; c++) m[c] += w * p[c];
        }
        const p = m.map((x) => x / W);
        p[1] = y0 + 0.6 * (p[1] - y0);
        return bidik(isi(i, t, { serong: s, pada: h0(i, n, t, p) }));
      };
      return [f, f];
    },
    bahu: (i, a) => {
      const [n] = siapa(i),
        d = Q.punggung[i];
      if (!d) {
        catat(
          i,
          'gerak "bahu" butuh lihat: [yang dilihat, pemilik bahu], dan pemilik bahu berdiri paling sedikit 0,5 lebih dekat ke kamera (z lebih besar). Dipakai dolly',
        );
        return null;
      }
      const s = SHOT[i].sisi?.[n],
        v = bahu({
          depan: pada(i, d, a),
          lihat: pada(i, n, a),
          ukuran: isi(i, a).ukuran,
          sudut: SHOT[i].sudut ?? 'mata',
          lensa: SHOT[i].lensa ?? 'normal',
          aspek,
          sisi: s === 'kiri' ? 'kiri' : s === 'kanan' ? 'kanan' : Q.tujuan(d, a, i)[0] <= Q.tujuan(n, a, i)[0] ? 'kanan' : 'kiri',
        });
      for (const x of v.catatan) catat(i, x);
      return [v, v];
    },
    // kameranya diam, ketajamannya yang pindah dari lihat[0] ke lihat[1]; bukaannya dilebarkan sampai pindahnya terlihat tapi yang kabur masih terbaca
    fokus: (i, a) => {
      const n = siapa(i),
        v = lihat(i, a),
        [p, q] = n.map((x) => Q.titik(x, a + 0.3, i)),
        z = (x) => layar(v, x, aspek)[2];
      if (!p || !q || Math.abs(z(p) - z(q)) < 0.6) {
        catat(i, 'gerak "fokus" butuh lihat: [awal, akhir] dengan beda jarak ke kamera paling sedikit 0,6. Dipakai dolly');
        return null;
      }
      const w = { ...v, ap: Math.min(jagaTajam({ ...v, ap: 34 }, p, [q], 0.034).ap, jagaTajam({ ...v, ap: 34 }, q, [p], 0.034).ap) };
      return [w, w];
    },
  };
  const h0 = (i, n, t, p) => (n in TOKOH ? pada(i, n, t, p) : { titik: [p[0] + 0.3, p[1] + 0.8, p[2]], tinggi: 0.7 });
  // Lebur dijembatani sendiri: take baru mulai dari bingkai akhir take lama (digeser sejauh beda letak tokohnya, jadi letak dan besarnya di layar sama persis), lalu dalam sekitar satu detik menuju bingkai kartunya.
  const jembatan = (k, v, t = k.a) => {
    const i = ADEGAN.findIndex(([a]) => Math.abs(a - k.a) < 1e-6),
      K = Q.Z,
      n = [...daftar(SHOT[i - 1].lihat), ...daftar(SHOT[i].lihat), ...Object.keys(TOKOH)].find(
        (x) => x in TOKOH && K[i - 1].letak[x] && K[i].letak[x],
      );
    if (!n) return null;
    const p = Q.tujuan(n, k.a, i - 1),
      d = Q.tujuan(n, t, i).map((x, c) => x - p[c]);
    return { ...v, pos: v.pos.map((x, c) => x + d[c]), at: v.at.map((x, c) => x + d[c]) };
  };
  const susun = () => {
    Q = susunPeran(F);
    catatan.push(...Q.catatan);
    let lalu = null;
    return TAKE.map((k) => {
      const lalu0 = lalu;
      const v = k.no && k.masuk !== 'potong' ? jembatan(k, lalu(k.a + 0.3)) : null;
      return (lalu = take(k, v, v && ((t) => jembatan(k, lalu0(k.a + 0.3), t))));
    });
  };
  function take(k, temu, temuDi) {
    if (KAM[k.no + 1]) return lintasan(KAM[k.no + 1]);
    const kunci = [];
    ADEGAN.forEach(([a], i) => {
      if (a < k.a - 1e-6 || a >= k.b - 1e-6) return;
      const b = akhir(i),
        pertama = a - k.a < 1e-6,
        t0 = pertama ? (temu ? a + Math.min(1.25, 0.5 * (b - a)) : a - 0.35) : a + Math.min(0.7, 0.3 * (b - a)),
        t1 = akhir(i) >= k.b - 1e-6 ? b + 0.35 : b - 0.1,
        g = SHOT[i].gerak || 'dolly';
      if (!SHOT[i].gerak && punyaAksi(i)) {
        if (pertama && temu) for (const d of [-0.35, 0, 0.1, 0.2, 0.3]) kunci.push([a + d, temuDi(a + Math.max(0, d))]);
        const A0 = pertama && temu ? a + Math.min(0.8, 0.35 * (b - a)) : a,
          L = bidikAksi(i, a, b).filter(([t]) => t >= A0 - 1e-6 && t > (kunci.at(-1)?.[0] ?? -9) + (pertama ? 0.05 : 0.45));
        kunci.push(...L);
        return;
      }
      if (!Object.hasOwn(GERAK, g)) throw new Error(`SHOT ${i + 1}: gerak "${g}" tidak ada. Pilihan: ${Object.keys(GERAK).join(', ')}`);
      const [v0, v1] = GERAK[g](i, Math.max(a, t0), Math.min(b, t1)) ?? GERAK.dolly(i, Math.max(a, t0), Math.min(b, t1));
      if (pertama && temu) kunci.push([a - 0.35, temu], [a + 0.3, temu]);
      kunci.push([t0, v0], [t1, v1]);
    });
    // sesaat sebelum lebur kameranya sudah tenang, supaya dua gambar yang bertumpuk tidak saling bergeser
    const z = kunci.at(-1);
    if (TAKE[k.no + 1] && TAKE[k.no + 1].masuk !== 'potong') {
      while (kunci.length > 1 && kunci.at(-1)[0] >= k.b - 0.3 - 1e-6) kunci.pop();
      const y = kunci.at(-1);
      if (k.b - 0.3 > y[0]) kunci.push([k.b - 0.3, z[1]]);
      kunci.push([k.b + 0.35, z[1]]);
    }
    return lintasan(kunci);
  }
  const nomor = (t) => {
      const [i, j, x] = takeDi(TAKE, meta.fps, Math.round(t * meta.fps));
      return j !== null && x >= 0.5 ? j : i;
    },
    camera = (t, i = nomor(t)) => (L ??= susun())[i](t);
  camera.catatan = () => {
    L ??= susun();
    return [...catatan];
  };
  return camera;
}

/** Tempat lengkap dari sedikit data: langit, tanah berbercak, pembuka lipatan (lipat: true), benda berdiri, latar depan, dan yang jatuh. isi = [{ kunci, lapis, at: [x, z], skala, silang, jenis }]. Bentuk bendanya tetap harus dirancang untuk cerita ini. */
export function panggung(
  kit,
  {
    kunci,
    tanah,
    bercak = [shade(tanah, 0.12), shade(tanah, -0.12)],
    langit,
    langitAwal = '#eee0c2',
    lipat = false,
    isi = [],
    depan,
    jatuh,
    lamps = [],
    lapisTanah = [],
    ayun = false,
  },
) {
  const scene = new THREE.Scene(),
    W = { scene, isi: {} },
    noda = Array.from({ length: 18 }, (_, i) => ({
      p: S.blob(-6 + 12 * hash(i, 1), -5 + 12 * hash(i, 2), 0.8 + hash(i, 3), 0.4 + 0.4 * hash(i, 4), i + 2, 0.2),
      c: bercak[i % 2],
      h: 0.2,
      r: 0.2,
      line: false,
      lip: false,
      drop: 0.15,
    }));
  const L = kit.piece('film.langit', [{ p: S.rrect(-42, 0, 84, 34, 0.1), c: '#ffffff', h: 0.02, line: false, lip: false, burn: 0 }], {
    craft: { ppu: 14, sil: 0 },
    noShadow: true,
    mat: { flat: 1 },
  });
  L.position.set(0, -6, -20);
  scene.add(L);
  const warna = L.material.uniforms.uTint.value,
    dari = new THREE.Color(langitAwal),
    ke = new THREE.Color(langit);
  warna.set(langit);
  if (lipat)
    W.buka = bukaan(kit, scene, {
      kunci,
      rect: [-7, -6, 14, 14],
      pusat: [0, 0.2],
      laju: 5.2,
      dasar: shade(tanah, -0.25),
      sketsa: isi
        .filter((x) => x.jenis === 'rumah')
        .map((x) => x.at)
        .slice(0, 4),
      warna: [{ c: tanah }, ...noda, ...lapisTanah],
    });
  else {
    const g = kit.piece(
      kunci + '.tanah',
      [{ p: S.rrect(-9, -8, 18, 18, 0.01), c: tanah, h: 0.1, r: 0.3, lip: false, line: false }, ...noda, ...lapisTanah],
      { craft: { ppu: 50, sil: 0 } },
    );
    g.rotation.x = -Math.PI / 2;
    scene.add(g);
  }
  const goyang = [];
  isi.forEach(({ kunci: n, lapis, at: [x, z], skala = 1, silang = false, jenis, yaw = 0 }, i) => {
    const o = standee(kit, `${kunci}.${n}`, lapis, { at: [x, 0, z], scale: skala, cross: silang, craft: { ppu: 95 } });
    if (yaw) o.rotation.y = yaw;
    if (W.buka) W.buka.tambah(o, x, z, jenis ? { jenis } : undefined);
    else {
      scene.add(o);
      if (ayun && !silang) goyang.push(o);
    }
    W.isi[n] ??= o;
  });
  const turun = jatuh ? jatuhan(kit, scene, { n: 45, jenis: jatuh }) : null;
  if (depan) W.depan = latarDepan(kit, scene, depan, { sisi: 'kiri', gelap: 0.3, masuk: 0.05 });
  W.update = (t, u = 99) => {
    W.buka?.set(u);
    const g = lipat ? ramp(u, 1.1, 2.3) : 1;
    warna.copy(dari).lerp(ke, g);
    turun?.(t, g);
    if (goyang.length) tiup(t, goyang);
    return { gelap: g, lamps: lamps.map((l) => ({ ...l, i: l.i * g })) };
  };
  return W;
}
const kardus = (kit, nama, lipat) => panggung(kit, { kunci: 'kardus.' + nama, tanah: '#b8a78a', langit: '#d9ccb2', lipat });

/** create() lengkap. POSE[nama] = { nomor shot: [[detik, pose], ...] } atau fungsi (t, nomor shot) => pose; TEMPAT[nama] = (kit) => W; TOKOH[nama] = spek boneka atau (kit) => boneka; BENDA[nama] = (kit) => Object3D. MAIN[nama tempat] = (t, K) => tambahan { lamps, gobo, fokus, look } untuk hal yang khusus. */
export function buatFilm(studio, F, { style = F.meta.defaultStyle } = {}) {
  const { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH = {}, LETAK = {}, TEMPAT = {}, BENDA = {}, POSE = {}, MAIN = {} } = F,
    sty = STYLES[style];
  if (!sty) throw new Error(`Gaya "${style}" tidak ada. Pilihan: ${Object.keys(STYLES)}`);
  const kit = new Kit(studio, sty),
    butiran = gudang(kit),
    cam = new THREE.PerspectiveCamera(36, studio.W / studio.H, 0.3, 70),
    T = new Titles(studio.W, studio.H),
    Q = susunPeran(F),
    Z = Q.Z,
    orang = {},
    monster = {},
    benda = {},
    SET = {};
  ADEGAN.forEach(([, n], i) => {
    SET[n] ??= TEMPAT[n] ? TEMPAT[n](kit) : kardus(kit, n, !i);
  });
  for (const [n, q] of Object.entries(TOKOH))
    (typeof q === 'function' ? monster : orang)[n] =
      typeof q === 'function'
        ? q(kit, n)
        : tokoh(kit, `${meta.id}.${n}`, {
            umur: 'dewasa',
            proporsi: 'boneka',
            ...(Q.punggung.includes(n) ? { belakang: true } : {}),
            ...q,
          });
  const namaBenda = new Set([...Object.keys(BENDA), ...Z.flatMap((k) => Object.keys(k.pegang))]);
  for (const n of namaBenda) {
    benda[n] =
      BENDA[n]?.(kit) ??
      kit.piece(`kardus.${n}`, [{ p: S.ellipse(0, -0.2, 0.2, 0.2, 24), c: '#b8a78a', h: 0.6, r: 0.08 }], { craft: { ppu: 120 } });
  }
  // Keadaan dunia: tiap perubahan menetap di tempat itu, juga saat didatangi lagi.
  const dunia = {};
  SHOT.forEach((s, i) => {
    for (const [n, v] of Object.entries(s.dunia ?? {})) {
      const W = SET[s.tempat],
        [d, ke, lama] = Array.isArray(v) ? v : [0, v];
      if (!W.kenal) throw new Error(`SHOT ${i + 1}: dunia hanya untuk tempat yang dibuat dengan rancang()`);
      if (!W.kenal(n, ke)) throw new Error(`SHOT ${i + 1}: dunia ${n}: "${ke}" tidak dikenal. Ada: ${W.pilihan(n).join(', ')}`);
      const L = ((dunia[s.tempat] ??= {})[n] ??= []);
      L.push({ t0: ADEGAN[i][0] + d, ke, lama, dari: L.at(-1)?.ke });
    }
  });
  const kiniDi = (tempat, t) => (n) => {
    const L = dunia[tempat]?.[n];
    if (!L) return null;
    let o = null;
    for (const x of L) if (x.t0 <= t + 1e-6) o = x;
    return o;
  };
  const busur = Q.aksi.daftar.some((L) => L.some((a) => a.J.busur))
    ? kit.piece(
        'aksi.busur',
        [
          {
            p: [
              ...Array.from({ length: 24 }, (_, i) => {
                const a = -0.5 + (2.8 * i) / 23;
                return [2.9 * Math.cos(a), 2.9 * Math.sin(a)];
              }),
              ...Array.from({ length: 24 }, (_, i) => {
                const a = 2.2 - (2.55 * i) / 23;
                return [2.42 * Math.cos(a), 2.42 * Math.sin(a)];
              }),
            ],
            c: '#fff3c4',
            h: 0.3,
            line: false,
            lip: false,
            burn: 0,
            glow: 1,
          },
        ],
        { craft: { ppu: 60, sil: 0 }, noShadow: true, mat: { flat: 1 } },
      )
    : null;
  if (busur) busur.visible = false;
  const siapaPutus = [
      ...new Set(
        Q.aksi.daftar
          .flat()
          .filter((a) => a.jenis === 'putus')
          .map((a) => a.siapa),
      ),
    ],
    lenganLepas = Object.fromEntries(
      siapaPutus
        .filter((n) => monster[n]?.lengan)
        .map((n) => {
          const m = kit.piece('aksi.lengan.' + n, monster[n].lengan, { craft: { ppu: 95 }, mat: { even: 0.5 } });
          m.visible = false;
          return [n, m];
        }),
    );
  const semua = { ...orang, ...monster },
    akhir = (i) => ADEGAN[i + 1]?.[0] ?? meta.duration,
    G1 = new THREE.Vector3(),
    G2 = new THREE.Vector3(),
    S1 = new THREE.Vector3(),
    S2 = new THREE.Vector3(),
    tersisih = new Map();
  const shotDi = (k, t) => {
    let i = ADEGAN.findIndex(([a]) => Math.abs(a - k.a) < 1e-3);
    const mulai = i;
    while (i + 1 < ADEGAN.length && ADEGAN[i + 1][0] <= t && ADEGAN[i + 1][0] < k.b - 1e-6) i++;
    return [i, i > mulai ? ramp(t, ADEGAN[i][0], ADEGAN[i][0] + 0.8) : 1];
  };
  /** Suasana: yang ditulis di shot ini atau shot sebelumnya di tempat yang sama; kalau tidak ada, bawaan tempatnya (latar); kalau tidak ada juga, yang terakhir ditulis. */
  const suasanaDi = (i) => {
    const W = SET[SHOT[i].tempat];
    for (let j = i; j >= 0; j--) if (SHOT[j].tempat === SHOT[i].tempat && SHOT[j].suasana) return [SHOT[j].suasana];
    return W?.suasana ? [W.suasana, W.ubah] : [Z[i].suasana];
  };
  const lookDi = (i) => {
    const [n, u] = suasanaDi(i);
    return rasa(suasana(sty.looks, n, u), Z[i].rasa);
  };
  /** Yang tajam: lihat[0] di detik ini juga. Berganti shot di dalam take = fokus berpindah 0,45 detik; gerak fokus berpindah ke lihat[1] di detik reaksinya. */
  const jari = jariMuka(TOKOH);
  const tajam = (i, t) => {
    const [p, q] = daftar(SHOT[i].lihat).sort(
        (x, y) => (Q.aksiDi(x, t, i)?.tampak === false ? 1 : 0) - (Q.aksiDi(y, t, i)?.tampak === false ? 1 : 0),
      ),
      di = (n) => n && (Q.titik(n, t, i) ?? null),
      a = di(p) ?? [0, 1.6, 0.3],
      b = SHOT[i].gerak === 'fokus' ? di(q) : null;
    if (!b) return a;
    const m = ADEGAN[i][0] + Math.max(0.5, SHOT[i].reaksi?.[0] ?? 0.45 * SHOT[i].lama),
      k = ramp(t, m - 0.2, m + 0.25);
    return a.map((x, c) => lerp(x, b[c], k));
  };
  /** Benda tempat yang menutup muka siapa pun di sebuah take disingkirkan untuk SELURUH take itu, jadi tidak ada yang muncul atau hilang di tengah gambar. Benda yang memang harus menutup (pintu, tirai): beri userData.biar = true. Benda di tangan tidak disentuh; itu urusan pose. */
  const singkir = [],
    pernah = new Set();
  const jaga = (no) => {
    if (singkir[no]) return;
    singkir[no] = new Set();
    const k = TAKE[no],
      W = SET[k.tempat],
      tokohnya = Object.values(semua),
      bawa = Object.values(benda),
      boleh = (m) => {
        if (
          m.layers.mask === SINGKIR ||
          /^(dunia\.|depan\.|film\.langit|warga\.|butir\.|aksi\.)|\.(lantai|tanah|air\d|undak[\w.-]*|undakAtas[\w.-]*)$|buka/.test(
            m.userData.key ?? '',
          )
        )
          return false;
        for (let o = m; o; o = o.parent) if (o.userData.biar || tokohnya.some((q) => q.root === o) || bawa.includes(o)) return false;
        return true;
      },
      kena = new Set();
    for (let t = Math.max(0, k.a - 0.2); t < k.b + 0.2; t += 0.25) {
      atur(no, Math.min(Math.round(t * meta.fps), Math.round(meta.duration * meta.fps) - 1));
      W.scene.updateMatrixWorld();
      for (const m of penutupWajah(tokohnya, cam, W.scene, boleh)) kena.add(m);
    }
    singkir[no] = kena;
    for (const m of kena) {
      m.userData.lapis ??= m.layers.mask;
      pernah.add(m);
    }
  };
  /** Muka monster selalu punya cahaya sendiri dari depan atas, warnanya dari matanya, supaya tidak menyatu dengan dinding gelap. */
  const lampuMonster = (q, t, i) => {
    const p = Q.kepala(q, t, i),
      k = TOKOH[q].skala;
    return [{ p: [p[0] + 0.5 * k, p[1] + 0.9 * k, p[2] + 2.3 * k], c: '#dfe9f2', i: 2.3, r: 5.4 * k, sebab: 'monster.' + q }];
  };
  function atur(no, n) {
    const t = n / meta.fps,
      _ = jaga(no),
      k = TAKE[no],
      [i, x] = shotDi(k, t),
      W = SET[k.tempat],
      kini = kiniDi(k.tempat, t);
    const sembur = (t0, o) => butiran.sembur(W.scene, t, { ...o, t: t0 }),
      pandang = camera(t, no);
    butiran.mulai(
      [...Object.keys(orang), ...Object.keys(monster)]
        .filter((q) => Q.letak(q, t, i) && Q.aksiDi(q, t, i)?.tampak !== false)
        .map((q) => [...Q.kepala(q, t, i), jari(q) * 0.92 * (Q.aksiDi(q, t, i)?.besar ?? 1)]),
      pandang.pos,
    );
    const U = W.update?.(t, no ? 99 : t, { kini, kam: pandang.pos, butir: sembur }) ?? {},
      cahaya = [];
    for (const b of Q.aksi.butir(t, i)) butiran.sembur(W.scene, t, b);
    for (const [q, b] of Object.entries(semua)) {
      const at = Q.letak(q, t, i);
      b.root.visible = !!at;
      if (!at) continue;
      if (b.root.parent !== W.scene) W.scene.add(b.root);
      const h = Q.aksiDi(q, t, i);
      if (h?.tampak === false) {
        b.root.visible = false;
        continue;
      }
      if (q in orang) {
        const p = Q.pose(q, t, i);
        A.pasang(b, p, t);
        b.root.rotation.z = p.rebah ?? 0;
      } else if (b.monster) {
        const p = Q.poseMonster(q, t, i);
        b.pose(p, t);
        b.root.rotation.z = p.rebah;
        cahaya.push(lampuMonster(q, t, i));
      } else {
        b.pose({ at: Q.posisi(q, t, i), ...(typeof POSE[q] === 'function' ? POSE[q](t, i + 1) : {}) }, t);
        b.root.rotation.z = ((h?.putar ?? 0) * Math.PI) / 180;
      }
    }
    for (const [q, o] of Object.entries(benda)) {
      const h = Q.pemegang(q, t, i),
        at = Q.letak(q, t, i) ?? (h.k < 1 ? Z[i - 1]?.letak[q] : null),
        di = (p) => {
          if (!p) return at ? { induk: W.scene, at } : null;
          const [siapa, tangan] = p.split('.'),
            g = semua[siapa]?.gantung?.[tangan ?? 'A'];
          return g && semua[siapa].root.visible ? { induk: g, at: [0, 0, 0.05] } : g ? null : at ? { induk: W.scene, at } : null;
        },
        a = h.k < 1 ? di(h.dari) : null,
        b = h.k > 0 ? di(h.ke) : null,
        d = a && b ? null : (a ?? b);
      o.visible = !!(a || b);
      if (!o.visible) continue;
      o.scale.setScalar(1);
      o.rotation.z = 0;
      const pg = h.k > 0.5 ? h.ke : h.dari,
        [ps, pt = 'A'] = pg?.split('.') ?? [],
        ha = ps && Q.aksiDi(ps, t, i);
      if (pg) {
        const s0 = o.userData.sudut ?? 0;
        o.rotation.z = ((ha?.benda[pt] !== undefined ? ha.benda[pt] : s0) * Math.PI) / 180;
      }
      if (ha?.lepas[pt]) {
        const { u, s } = ha.lepas[pt],
          p0 = Q.tangan(ps, pt, t - u, i),
          v = Math.min(u, 1.1);
        if (o.parent !== W.scene) W.scene.add(o);
        o.position.set(p0[0] - s * 1.0 * v, Math.max(0.12, p0[1] + 4.2 * v - 5 * v * v), p0[2] - 0.5 * v);
        o.rotation.z = -s * 1.2 + s * 12 * v;
        continue;
      }
      if (d) {
        if (o.parent !== d.induk) d.induk.add(o);
        o.position.set(...d.at);
      } else {
        for (const [e, G, S] of [
          [a, G1, S1],
          [b, G2, S2],
        ]) {
          e.induk.updateWorldMatrix(true, false);
          G.set(...e.at).applyMatrix4(e.induk.matrixWorld);
          S.setFromMatrixScale(e.induk.matrixWorld);
        }
        if (o.parent !== W.scene) W.scene.add(o);
        o.position.lerpVectors(G1, G2, h.k);
        o.scale.lerpVectors(S1, S2, h.k);
      } // di antara dua tangan: ruang dunia, jadi tidak melompat
      o.updateWorldMatrix(true, false);
      if (o.userData.nyala) {
        const v = new THREE.Vector3(0, -0.25, 0).applyMatrix4(o.matrixWorld);
        cahaya.push(lentera(t, { at: [v.x, v.y, v.z], kuat: o.userData.nyala }));
      }
    }
    const K = { shot: i + 1, sejak: t - ADEGAN[i][0], sisa: akhir(i) - t, W, orang, monster, benda, kit, letak: (q) => Q.posisi(q, t, i) },
      E = MAIN[k.tempat]?.(t, K) ?? {},
      look = E.look ?? (x < 1 ? campurLook(lookDi(i - 1), lookDi(i), x) : lookDi(i)),
      ganti = x < 1 ? ramp(t, ADEGAN[i][0], ADEGAN[i][0] + 0.45) : 1,
      f1 = E.fokus ?? tajam(i, t),
      fokus = ganti < 1 && !E.fokus ? tajam(i - 1, t).map((v, c) => lerp(v, f1[c], ganti)) : f1;
    for (const m of pernah) m.layers.mask = singkir[no].has(m) ? SINGKIR : m.userData.lapis;
    const view = { ...pandang },
      [gx, gy, gr] = Q.aksi.guncang(t, i),
      kilat = Q.aksi.kilat(t, i);
    if (gx || gy) {
      view.pos = [view.pos[0] + gx, view.pos[1] + gy, view.pos[2]];
      view.at = [view.at[0] + gx * 0.7, view.at[1] + gy * 0.7, view.at[2]];
      view.roll = (view.roll ?? 0) + (gr * Math.PI) / 180;
    }
    for (const m of Object.values(lenganLepas)) m.visible = false;
    const lg = Q.aksi.lengan(t, i),
      lm = lg && lenganLepas[lg.siapa];
    if (lm) {
      if (lm.parent !== W.scene) W.scene.add(lm);
      lm.visible = true;
      lm.position.set(...lg.at);
      lm.rotation.z = lg.putar;
      lm.scale.setScalar(lg.skala);
    }
    if (busur) {
      const [x] = Q.aksi.busur(t, i);
      busur.visible = !!x;
      if (x) {
        if (busur.parent !== W.scene) W.scene.add(busur);
        busur.position.set(...x.at);
        busur.scale.set(x.s * 0.62, 0.62, 1);
        busur.rotation.z = x.s * lerp(0.7, -1.0, x.k);
        busur.material.uniforms.uAlpha.value = x.pudar;
      }
    }
    aim(cam, view, 1);
    cam.aspect = studio.W / studio.H;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    W.depan?.userData.set(cam, t, {
      jaga: [...Object.keys(orang), ...daftar(SHOT[i].lihat)].flatMap((q) => {
        const p = Q.titik(q, t, i);
        return p ? [p] : [];
      }),
    });
    const f = new THREE.Vector3(...fokus).applyMatrix4(cam.matrixWorldInverse),
      L = lampu(cahaya, U.lamps ?? [], E.lamps ?? []);
    if (L.tersisih?.length && !tersisih.has(i)) tersisih.set(i, L.tersisih);
    let sub = null;
    for (const [a, b, s] of SUBS)
      if (t >= a && t < b) sub = T.get(s, Math.round(Math.min(ramp(t, a, a + 0.1), 1 - ramp(t, b - 0.1, b)) * 5) / 5);
    return () =>
      studio.render({
        scene: W.scene,
        camera: cam,
        focus: -f.z,
        aperture: view.ap,
        maxBlur: 13,
        sharp: 0.8,
        sun: { at: [view.at[0], Math.max(0.5, view.at[1] - 1.5), Math.max(-3, view.at[2])], size: view.sun },
        lamps: L,
        look: kilat > 0.01 ? { ...look, exp: (look.exp ?? 1) * (1 + 0.55 * kilat) } : look,
        gobo: E.gobo,
        overlay: sub,
        fade: ramp(t, meta.duration - 0.25, meta.duration),
        frame: n,
      });
  }
  return {
    ...perekat({ studio, TAKE, fps: meta.fps, atur, boneka: Object.values(orang) }),
    kit,
    SET,
    cam,
    orang,
    monster,
    benda,
    peran: Q,
    tersisih,
    singkir,
  };
}

/** Orang yang berubah jadi emas, batu, es, atau kayu: spek yang sama, satu warna, badannya membeku. TOKOH.patungAnak = patung(TOKOH.anak, '#d9a63c', pose). Tukar di pergantian shot dalam take yang sama: letak: { anak: null, patungAnak: [x, 0, z] }. */
export function patung(spek, warna, pose = {}) {
  const f = (kit) => {
    const g = shade(warna, -0.22),
      t = shade(warna, 0.3),
      b = tokoh(kit, `patung.${warna}.${spek.umur ?? 'dewasa'}.${spek.rambut ?? ''}`, {
        umur: 'dewasa',
        proporsi: 'boneka',
        ...spek,
        kulit: warna,
        kulit2: g,
        baju: g,
        baju2: shade(warna, -0.4),
        aksen: t,
        aksen2: t,
        warnaRambut: shade(warna, -0.32),
        warnaAlis: shade(warna, -0.5),
        pipi: g,
        hidung: t,
        sepatu: shade(warna, -0.4),
        kerah: warna,
        celana: g,
        ...(spek.jubah ? { jubah: shade(warna, -0.3) } : {}),
        ...(spek.jenggot ? { jenggot: shade(warna, -0.1) } : {}),
        warnaTopi: warna,
      }),
      lama = b.pose;
    b.pose = (p) => lama({ mata: 'kedip', mulut: 'M', ...pose, at: p.at }, 0);
    return b;
  };
  f.tinggi = tinggiTokoh(spek);
  f.patung = true;
  return f;
}

/** Yang masih kardus: dipakai tools/cek.mjs, supaya papan kasar tidak pernah dikira gambar jadi. */
export function belumDigambar({ SHOT, TOKOH = {}, TEMPAT = {}, BENDA = {}, POSE = {}, LETAK = {} }) {
  const o = [],
    beraksi = new Set(SHOT.flatMap((s) => (s.aksi ?? []).flatMap((a) => [a[2]?.siapa ?? daftar(s.lihat)[0], a[2]?.ke]))),
    tempat = [...new Set(SHOT.map((s) => s.tempat))],
    Z = keadaanShot(SHOT, LETAK, TOKOH);
  for (const n of tempat) if (!TEMPAT[n]) o.push(`tempat "${n}" masih kardus: isi TEMPAT.${n}`);
  for (const n of new Set(Z.flatMap((k) => Object.keys(k.pegang)))) if (!BENDA[n]) o.push(`benda "${n}" masih kardus: isi BENDA.${n}`);
  for (const n of Object.keys(TOKOH))
    if (!TOKOH[n]?.patung && !beraksi.has(n) && (!POSE[n] || (typeof POSE[n] !== 'function' && !Object.keys(POSE[n]).length)))
      o.push(`"${n}" masih berdiri diam: isi POSE.${n}`);
  const kenal = new Set([
    ...Object.keys(TOKOH),
    ...Object.keys(BENDA),
    ...Z.flatMap((k) => Object.keys(k.pegang)),
    ...Object.values(LETAK).flatMap((l) => Object.keys(l)),
  ]);
  SHOT.forEach((s, i) => {
    for (const n of daftar(s.lihat))
      if (!kenal.has(n)) o.push(`shot ${i + 1}: lihat "${n}" tidak ada di TOKOH, BENDA, atau LETAK`);
      else if (n in TOKOH && !Z[i].letak[n]) o.push(`shot ${i + 1}: "${n}" dilihat tetapi tidak punya letak di "${s.tempat}"`);
  });
  return o;
}
