// PERAN: satu sumber untuk letak, pose, tatapan, dan benda di tangan pada detik t. Boneka, kamera, fokus, dan pemeriksa membaca dari sini, jadi kameranya tidak pernah membidik tempat yang sudah ditinggalkan tokohnya.
// Angka saja, tanpa GL dan tanpa keadaan: frame boleh diminta acak.
import * as A from './akting.js';
import { TUBUH } from './kamera.js';
import { ukuran, rangka, keBaku, _alat } from './anatomi.js';
import { ramp, lerp, clamp, track } from './util.js';
import { mesinAksi, monsterkah } from './aksi.js';

const daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]),
  campur3 = (a, b, k) => a.map((v, c) => lerp(v, b[c], k)),
  R = Math.PI / 180;
export const tinggiTokoh = (q) =>
  typeof q === 'function' ? (q.tinggi ?? 3) : TUBUH.tinggi * (q?.tinggi ?? 1) * (q?.umur === 'anak' ? 0.78 : 1) * faktorRaga(q);
/** Badan pendek atau jangkung ikut dihitung kamera dan tatapan. */
const faktorRaga = (q) => {
  if (!q?.raga) return 1;
  const d = { umur: q.umur ?? 'dewasa', sosok: q.sosok ?? 'netral', proporsi: q.proporsi ?? 'boneka' };
  return ukuran({ ...d, raga: q.raga }).tinggiTotal / ukuran(d).tinggiTotal;
};

/** Yang tidak ditulis di sebuah shot diteruskan dari shot sebelumnya. Letak tokoh diteruskan selama tempatnya sama; benda yang diletakkan tetap di sana saat tempat itu didatangi lagi. pegang: 'mira.A', atau ['mira.A', detik serah terima]. */
export function keadaanShot(SHOT, LETAK = {}, TOKOH) {
  let k = { pegang: {}, suasana: 'siang', letak: {} };
  const ruang = {};
  return SHOT.map((s, i) => {
    const sama = i && SHOT[i - 1].tempat === s.tempat,
      waktu = {},
      pegang = { ...k.pegang };
    for (const [n, v] of Object.entries(s.pegang ?? {})) {
      pegang[n] = Array.isArray(v) ? v[0] : v;
      if (Array.isArray(v)) waktu[n] = v[1];
    }
    k = {
      pegang,
      waktu,
      suasana: s.suasana ?? k.suasana,
      rasa: s.rasa ?? 'tenang',
      letak: { ...(sama ? k.letak : { ...LETAK[s.tempat], ...ruang[s.tempat] }), ...s.letak },
      tatap: { ...(sama ? k.tatap : {}), ...s.tatap },
    };
    if (TOKOH) ruang[s.tempat] = Object.fromEntries(Object.entries(k.letak).filter(([n]) => !(n in TOKOH) && !k.pegang[n]));
    return k;
  });
}

/** Wajah monster per emosi. */
export const RUPA_MONSTER = {
  netral: { alis: [0, 10], mulut: 'tutup', buka: 0.9 },
  marah: { alis: [0, 24], mulut: 'raung', buka: 1.05 },
  lapar: { alis: [0.1, 14], mulut: 'seringai', buka: 1.0 },
  licik: { alis: [0, 20], mulut: 'seringai', buka: 0.7 },
  kaget: { alis: [1.3, -8], mulut: 'buka', buka: 1.25 },
  takut: { alis: [1.3, -16], mulut: 'lemas', buka: 1.25 },
  sedih: { alis: [0.6, -20], mulut: 'lemas', buka: 0.6 },
  tekad: { alis: [0, 22], mulut: 'tutup', buka: 0.85 },
  gembira: { alis: [0.8, 0], mulut: 'seringai', buka: 1.0 },
  bangga: { alis: [0.4, 6], mulut: 'seringai', buka: 0.75 },
  lega: { alis: [0.5, -6], mulut: 'tutup', buka: 0.6 },
  tidur: { alis: [0.2, 0], mulut: 'tutup', buka: 0.03, kepala: 12, angguk: -0.3 },
  mabuk: { alis: [0.9, -8], mulut: 'lemas', buka: 0.35, kepala: 9 },
};

/** Satu film: posisi(n, t, i), pose(n, t, i), tangan(n, 'A', t, i), benda(n, t, i), titik(n, t, i), serah. i = nomor shot (dari 0) yang sedang direkam; di ekor lebur ia tetap shot take itu. */
export function susunPeran({ meta, SHOT, ADEGAN, TAKE, UCAP = [], TOKOH = {}, LETAK = {}, POSE = {} }) {
  const Z = keadaanShot(SHOT, LETAK, TOKOH),
    mulai = ADEGAN.map((a) => a[0]),
    akhir = (i) => mulai[i + 1] ?? meta.duration,
    awalTake = new Set(TAKE.map((k) => mulai.findIndex((a) => Math.abs(a - k.a) < 1e-3))),
    sambung = (i) => i > 0 && !awalTake.has(i),
    orang = Object.keys(TOKOH).filter((n) => typeof TOKOH[n] !== 'function');
  const diShot = (t) => {
      let i = 0;
      while (i + 1 < mulai.length && mulai[i + 1] <= t) i++;
      return i;
    },
    mundur = (t, i) => {
      while (t < mulai[i] && sambung(i)) i--;
      return i;
    },
    tinggi = (n) => tinggiTokoh(TOKOH[n]),
    U = Object.fromEntries(orang.map((n) => [n, ukuran({ proporsi: 'boneka', ...TOKOH[n] })])),
    skala = (n) => TOKOH[n]?.tinggi ?? 1;

  // Pindah letak di dalam take: tokoh BERJALAN ke sana dengan telapak yang menapak; benda dan boneka khusus bergeser halus.
  const jalur = new Map();
  const pindah = (n, i) => {
    const key = `${n}:${i}`;
    if (jalur.has(key)) return jalur.get(key);
    const q = Z[i].letak[n],
      p = sambung(i) ? Z[i - 1].letak[n] : null;
    let o = null;
    if (p && q && Math.hypot(...q.map((x, c) => x - p[c])) > 1e-6) {
      const a = mulai[i],
        d = Math.hypot(q[0] - p[0], q[2] - p[2]),
        lama = Math.min(Math.max(0.8, d / 1.9), 0.85 * SHOT[i].lama);
      o = {
        p,
        q,
        a,
        b: a + lama,
        kaki:
          orang.includes(n) && d > 0.12
            ? A.langkah(
                [
                  [a, [p[0], p[2]]],
                  [a + lama, [q[0], q[2]]],
                ],
                { tinggi: skala(n), tungkai: [(U[n].H - U[n].mataKaki) * 1.018, U[n].H - U[n].mataKaki] },
              )
            : null,
      };
    }
    jalur.set(key, o);
    return o;
  };
  const letak = (n, t, i) => {
    i = mundur(t, i);
    const q = Z[i].letak[n];
    if (!q) return null;
    const g = pindah(n, i);
    if (!g || t >= g.b) return q;
    const k = ramp(t, g.a, g.b);
    if (!g.kaki) return campur3(g.p, g.q, k);
    const [x, z] = track(t, [
      [g.a, [g.p[0], g.p[2]]],
      [g.b, [g.q[0], g.q[2]]],
    ]);
    return [x, lerp(g.p[1], g.q[1], k), z];
  };

  // Pose tulisan penulis: tiap kunci satu lapis di atas pose hidup (emosi, tatapan, jalan). Sebelum kunci pertamanya, emosi yang bermain; null mengembalikan kanal itu ke emosi.
  const tulis = {};
  for (const n of Object.keys(TOKOH)) {
    const P = POSE[n];
    tulis[n] =
      typeof P === 'function'
        ? (t, i) => ({ ...P(t, i + 1) })
        : A.lapis(
            Object.entries(P ?? {})
              .flatMap(([i, L]) =>
                L.map(([d, ...x]) => {
                  if (!(i in ADEGAN) && !ADEGAN[i - 1]) throw new Error(`POSE.${n}: shot ${i} tidak ada`);
                  return [mulai[i - 1] + d, ...x];
                }),
              )
              .sort((a, b) => a[0] - b[0]),
          );
  }
  const punyaAt = Object.fromEntries(
    Object.keys(TOKOH).map((n) => [n, typeof POSE[n] === 'function' || Object.values(POSE[n] ?? {}).some((L) => L.some(([, p]) => p.at))]),
  );
  const letakTulis = (n, t, i, at) => {
    if (!punyaAt[n]) return at;
    const q = tulis[n]?.(t, i);
    if (!q) return at;
    let o = q.at ?? at;
    for (const [p, k] of q._lapis ?? []) if (p.at && k.at) o = o ? campur3(o, p.at, k.at) : p.at;
    return o;
  };
  const dasarLetak = (n, t, i) => {
    const at = letak(n, t, i);
    return n in TOKOH && at ? letakTulis(n, t, mundur(t, i), at) : at;
  };
  // Aksi (engine/aksi.js) menggeser dan memutar badan di atas letak itu. Tangan yang sedang memegang benda tidak diayun percuma.
  const AK = mesinAksi({
    SHOT,
    TOKOH,
    mulai,
    akhir,
    format: meta.format,
    bantu: {
      sambung,
      letak: dasarLetak,
      tinggi: (n) => tinggi(n),
      skala: (n) => (monsterkah(TOKOH[n]) ? TOKOH[n].skala : skala(n) * (TOKOH[n]?.umur === 'anak' ? 0.78 : 1)),
      isi: (n, h, t, i) => isiTangan(n, h, t, i),
    },
  });
  const aksiDi = (n, t, i) => (AK.ada && n in TOKOH ? AK.aksi(n, t, mundur(t, i)) : null),
    tambah3 = (p, g) => (g ? p.map((x, c) => x + g[c]) : p);
  const posisi = (n, t, i) => {
    const at = dasarLetak(n, t, i);
    return at && n in TOKOH ? tambah3(at, aksiDi(n, t, i)?.geser) : at;
  };
  /** Pusat muka, ikut badan yang rebah atau terlempar. */
  const kepala = (n, t, i) => {
    const p = posisi(n, t, i);
    if (!p) return null;
    const A = aksiDi(n, t, i),
      P = monsterkah(TOKOH[n])
        ? null
        : (A?.lapis ?? []).reduce(
            (o, [q, k]) => {
              const w = clamp(k);
              for (const x of ['lean', 'bob']) if (typeof q[x] === 'number') o[x] = lerp(o[x], q[x], w);
              return o;
            },
            { lean: 0, bob: 0 },
          ),
      h = (monsterkah(TOKOH[n]) ? TOKOH[n].kepalaY : 0.74 * tinggi(n)) * (A?.besar ?? 1),
      a = (A?.putar ?? 0) * R,
      l = Math.sin((P?.lean ?? 0) * R) * h * 0.62;
    return [p[0] - Math.sin(a) * h - l, p[1] + Math.cos(a) * h + (Math.min(0, P?.bob ?? 0) * tinggi(n)) / 2.98, p[2]];
  };
  /** Letak setelah perpindahan di shot ini selesai: sasaran bidikan kamera. */
  const tujuan = (n, t, i) => {
    const q = Z[i].letak[n],
      p = q && n in TOKOH ? letakTulis(n, t, i, q) : q;
    return p && AK.ada && n in TOKOH ? tambah3(p, aksiDi(n, t, i)?.geser) : p;
  };
  const mata = (n, p) => [p[0], p[1] + (n in TOKOH ? 0.74 * tinggi(n) : 0.4), p[2]],
    sisiTangan = (h) => (h === 'B' ? -1 : 1),
    kiraTangan = (p, h, n) => [p[0] + 0.3 * sisiTangan(h), p[1] + 0.8 * (n in TOKOH ? tinggi(n) / TUBUH.tinggi : 1), p[2]];

  // Benda berpindah tangan. t = detik kedua tangan bertemu; sebelum itu benda masih di tangan lama.
  const serah = [];
  for (let i = 0; i < SHOT.length; i++)
    for (const n of new Set([...Object.keys(Z[i].pegang), ...(sambung(i) ? Object.keys(Z[i - 1].pegang) : [])])) {
      const ke = Z[i].pegang[n] ?? null,
        dari = sambung(i) ? (Z[i - 1].pegang[n] ?? null) : Z[i].waktu[n] === undefined ? ke : null;
      if (dari === ke || (!dari && !Z[i].letak[n] && !(sambung(i) && Z[i - 1].letak[n])) || (!ke && !Z[i].letak[n])) continue;
      serah.push({ n, i, dari, ke, t: mulai[i] + (Z[i].waktu[n] ?? Math.min(0.5, 0.35 * SHOT[i].lama)) });
    }
  const serahDi = (n, i) => serah.find((s) => s.n === n && s.i === i);
  /** Siapa yang memegang di detik t: { dari, ke, k } dengan k 0..1 pindahnya; dari/ke = 'mira.A' atau null (di letaknya). */
  const pemegang = (n, t, i) => {
    const s = serahDi(n, i),
      ke = Z[i].pegang[n] ?? null;
    return s ? { dari: s.dari, ke: s.ke, k: ramp(t, s.t - 0.06, s.t + 0.14), serah: s } : { dari: ke, ke, k: 1 };
  };
  const isiTangan = (n, h, t, i) => {
    for (const b of Object.keys(Z[i].pegang).concat(serah.filter((s) => s.i === i).map((s) => s.n))) {
      const p = pemegang(b, t, i);
      if ((p.k < 0.6 ? p.dari : p.ke) === `${n}.${h}`) return true;
    }
    return false;
  };

  const opsi = {};
  orang.forEach((n) => {
    const k = Object.keys(TOKOH)
        .filter((x) => orang.includes(x))
        .indexOf(n),
      a0 = (s, x) => (s.reaksi?.[1] === n ? s.reaksi[0] : x);
    const emosi = SHOT.flatMap((s, i) => {
      const l = daftar(s.lihat),
        e = s.emosi && typeof s.emosi === 'object' ? s.emosi[n] : l.includes(n) || !l.some((x) => orang.includes(x)) ? s.emosi : 'netral';
      return Object.hasOwn(A.EMOSI, e ?? '') ? [[mulai[i] + a0(s, i ? 0.3 : 0), e]] : [];
    });
    if (!emosi.length || emosi[0][0] > 0) emosi.unshift([0, 'netral']);
    // Tatapan ke nama mengikuti sasarannya yang bergerak, dihitung dari mata tokoh ini, dan tahu depan dari belakang. Setelah kunci berikutnya mulai, yang lama berhenti di sudut terakhirnya.
    const kunci = SHOT.flatMap((s, i) => {
      let q = s.tatap?.[n],
        o;
      if (q === undefined && sambung(i)) return [];
      if (Array.isArray(q) && typeof q[0] === 'string') [q, o] = q;
      return [[mulai[i] + a0(s, i ? 0.3 : 0), q ?? [0, 0.1], o, i]];
    }).sort((a, b) => a[0] - b[0]);
    const tatap = kunci.map(([a, q, o, i], m) => [
      a,
      typeof q === 'string' && q !== 'kamera'
        ? (t) => {
            const s = clamp(t, Math.min(a, mulai[i]), kunci[m + 1]?.[0] ?? 1e9),
              j = Math.min(Math.max(diShot(s), i), kunci[m + 1] ? Math.max(i, kunci[m + 1][3] - 1) : 1e9),
              saya = posisi(n, s, j),
              dia = sasaran(q, s, j);
            if (!saya || !dia) return [0, 0.1];
            const [x, y] = A.arahKe({ at: saya }, dia, { tinggi: tinggi(n) / TUBUH.tinggi });
            return [x / 60, y];
          }
        : q,
      ...(o ? [o] : []),
    ]);
    if (tatap[0]?.[0] > 0) tatap.unshift([0, [0, 0.1]]);
    opsi[n] = {
      seed: 7 + k * 13,
      siapa: n,
      ucap: UCAP,
      emosi,
      tatap,
      hadap: (t) => {
        const i = diShot(t);
        return sambung(i) ? lerp(lawanDi(n, t, i - 1), lawanDi(n, t, i), ramp(t, mulai[i], mulai[i] + 0.6)) : lawanDi(n, t, i);
      },
    };
  });
  function sasaran(q, t, i) {
    const h = Z[i].pegang[q]?.split('.');
    if (h) {
      const p = posisi(h[0], t, i);
      return p && kiraTangan(p, h[1], h[0]);
    }
    if (q in TOKOH) return kepala(q, t, i);
    const p = posisi(q, t, i);
    return p && mata(q, p);
  }
  /** Lawan ada di sebelah mana: takut menjauhinya, marah mendekatinya. Yang ditatap didahulukan, lalu yang terdekat. Sendirian: 1. */
  function lawanDi(n, t, i) {
    const p = letak(n, t, i);
    if (!p) return 1;
    const lain = Object.keys(TOKOH).filter((x) => x !== n && Z[i].letak[x]),
      g = daftar(Z[i].tatap[n])[0],
      q = lain.includes(g)
        ? g
        : lain.sort(
            (a, b) =>
              Math.hypot(Z[i].letak[a][0] - p[0], Z[i].letak[a][2] - p[2]) - Math.hypot(Z[i].letak[b][0] - p[0], Z[i].letak[b][2] - p[2]),
          )[0];
    return q ? clamp((letak(q, t, i)[0] - p[0]) / 0.7, -1, 1) : 1;
  }

  // Bahu siapa yang dilewati kamera di shot `bahu`; bonekanya membelakangi kita selama shot itu.
  const punggung = SHOT.map((s, i) => {
    if (s.gerak !== 'bahu') return null;
    const [q, m] = daftar(s.lihat),
      a = Z[i].letak[q];
    if (!a) return null;
    const c = (m ? [m] : orang.filter((x) => x !== q).sort((x, y) => (Z[i].letak[y]?.[2] ?? -99) - (Z[i].letak[x]?.[2] ?? -99))).find(
      (x) => orang.includes(x) && Z[i].letak[x],
    );
    return c && Z[i].letak[c][2] - a[2] >= 0.5 ? c : null;
  });
  const balikDi = (n, t, i) => {
    const kini = punggung[i] === n ? 1 : 0,
      dulu = sambung(i) && punggung[i - 1] === n ? 1 : 0;
    return kini === dulu ? kini : lerp(dulu, kini, ramp(t, mulai[i], mulai[i] + 0.3));
  };

  const dasar = (n, s, i, raih = true) => {
    const j = mundur(s, i),
      at = letak(n, s, j),
      w = tulis[n](s, j),
      o = { at },
      L = [];
    for (const h of ['A', 'B']) if (isiTangan(n, h, s, j)) o['tangan' + h] = 'genggam';
    const bk = balikDi(n, s, j);
    if (bk) o.balik = bk;
    const g = pindah(n, j);
    if (g?.kaki && s < g.b) {
      const J = g.kaki(s),
        y = J.jalan,
        ay = A.ayunLengan(J, { putar: 0 }),
        x = { bob: J.bob, sarung: J.sarung, lenA: ay.lenA, lenB: ay.lenB };
      o.telapakA = J.telapakA;
      o.telapakB = J.telapakB;
      o.jalan = y;
      L.push([x, { bob: y, sarung: y, lenA: isiTangan(n, 'A', s, j) ? 0 : 0.7 * y, lenB: isiTangan(n, 'B', s, j) ? 0 : 0.7 * y }]);
    }
    const { _lapis, ...tetap } = w;
    L.push(...(_lapis ?? []));
    if (raih)
      for (const r of raihan[n] ?? [])
        if (r.i === j || (r.i === j + 1 && sambung(r.i))) {
          const k = r.k(s);
          if (k > 0) L.push([r.pose(s), { ['len' + r.h]: k, ['tangan' + r.h]: r.buka(s) }]);
        }
    return { ...o, ...tetap, ...(L.length ? { _lapis: L } : {}) };
  };
  // Pose masa lalu (untuk rambut dan kain yang menyusul) jatuh di detik yang sama dari frame ke frame, jadi cukup dihitung sekali. Detiknya dibulatkan dulu, supaya hasilnya tidak bergantung urutan frame.
  const lampau = new Map(),
    jadi = new Map(),
    simpan = (M, k, f, maks) => {
      let v = M.get(k);
      if (v === undefined) {
        v = f();
        if (M.size >= maks) M.delete(M.keys().next().value);
        M.set(k, v);
      }
      return v;
    };
  /** Tangan yang digerakkan emosi tidak menyapu muka orang di sebelahnya: ulurannya dibatasi jarak ke tetangga. Pose tulisan penulis dan serah terima tidak disentuh. */
  const sopan = (n, P, t, i) => {
    const j = mundur(t, i),
      p = letak(n, t, j);
    if (!p) return P;
    const o = { ...P };
    for (const [h, s] of [
      ['A', 1],
      ['B', -1],
    ]) {
      const v = P['len' + h];
      if (
        !v?.to ||
        v.to[1] < 0.3 ||
        typeof POSE[n] === 'function' ||
        (POSE[n]?.[j + 1] ?? []).some(([, q]) => q['len' + h]) ||
        (raihan[n] ?? []).some((r) => r.h === h && Math.abs(r.i - j) < 2)
      )
        continue;
      let maks = 9;
      for (const q of Object.keys(TOKOH)) {
        const a = q !== n && letak(q, t, j);
        if (!a || Math.abs(a[2] - p[2]) > 1.8) continue;
        const d = (a[0] - p[0]) * s;
        if (d > 0.2 && d < 2) maks = Math.min(maks, Math.max(0.12, (d - 0.85) / skala(n)));
      }
      if (v.to[0] * s > maks) o['len' + h] = { ...v, to: [s * maks, Math.min(v.to[1], 0.62)] };
    }
    return o;
  };
  const pose = (n, t, i, raih = true) => {
    const h = () =>
      sopan(
        n,
        A.rakit((s) => dasar(n, s, i, raih), t, {
          ...opsi[n],
          ingat: (s, f) => {
            const m = Math.round(s * 1e5);
            return simpan(lampau, `${n}:${i}:${raih}:${m}`, () => f(m / 1e5), 20000);
          },
        }),
        t,
        i,
      );
    const P = { ...simpan(jadi, `${n}:${i}:${raih}:${t}`, h, 64) },
      a = raih ? aksiDi(n, t, i) : null;
    return a ? terap(n, P, a, t) : P;
  };
  /** Pose hidup + aksi: tiap lapis menimpa kanalnya sebesar bobotnya; tangan diarahkan ke titik di dunia. Mulut yang sedang bicara tidak ditimpa. */
  const bicaraDi = (n, t) => UCAP.some((u) => u.siapa === n && t >= u.a && t < u.b),
    tuang = (o, pose, k, n, t) => {
      for (const [q, v] of Object.entries(pose)) {
        if (q === 'mulut' && bicaraDi(n, t)) continue;
        o[q] =
          o[q] === undefined || o[q] === null
            ? k > 0.5 || typeof v === 'number'
              ? typeof v === 'number'
                ? v * k
                : v
              : o[q]
            : A.campur(
                { [q]: o[q] },
                { [q]: q.startsWith('len') && v.to ? { bend: o[q].bend ?? (q === 'lenA' ? 1 : -1), wrist: o[q].wrist ?? 0, ...v } : v },
                k,
              )[q];
        if (o[q] === undefined) delete o[q];
      }
    };
  const lurus = (at, W, putar) => {
    const c = Math.cos(-putar),
      s = Math.sin(-putar),
      x = W[0] - at[0],
      y = W[1] - at[1];
    return [at[0] + x * c - y * s, at[1] + x * s + y * c];
  };
  function terap(n, P, a, t) {
    const o = { ...P, at: tambah3(P.at, a.geser), rebah: a.putar * R };
    for (const [pose, k] of a.lapis) tuang(o, pose, k, n, t);
    for (const [T, k] of a.tangan)
      for (const [h, W] of Object.entries(T)) tuang(o, { ['len' + h]: { to: keTangan(n, o, lurus(o.at, W, o.rebah)) } }, k, n, t);
    if (a.lapis.length) delete o.susulLama;
    return o;
  }
  /** Monster: pose lengkap dari emosi, tatapan, jalan, tulisan penulis, dan aksi. */
  const emosiMonster = (n, i) => {
    const e = SHOT[i].emosi,
      x = e && typeof e === 'object' ? e[n] : daftar(SHOT[i].lihat)[0] === n ? e : null;
    return RUPA_MONSTER[x] ?? RUPA_MONSTER.licik;
  };
  const poseMonster = (n, t, i) => {
    const j = mundur(t, i),
      at = dasarLetak(n, t, j);
    if (!at) return null;
    const a = aksiDi(n, t, j),
      p = tambah3(at, a?.geser),
      k = TOKOH[n].skala * (a?.besar ?? 1),
      u = t - mulai[j],
      e = ((E, L, w) => (w <= 0 ? { ...E } : { ...E, alis: E.alis.map((x, c) => lerp(x, L.alis[c], w)), buka: lerp(E.buka, L.buka, w) }))(
        emosiMonster(n, j),
        emosiMonster(n, Math.max(0, j - 1)),
        sambung(j) ? 1 - ramp(t, mulai[j], mulai[j] + 0.35) : 0,
      ),
      g = pindah(n, j),
      jalan = g && t < g.b ? Math.min(1, (t - g.a) / 0.2, (g.b - t) / 0.2) : 0,
      w = t * 6.2,
      s = Math.sin(w),
      dx = g && jalan ? Math.sign(g.q[0] - g.p[0]) : 0;
    const nama = daftar(SHOT[j].tatap?.[n])[0],
      lain =
        typeof nama === 'string'
          ? nama
          : Object.keys(TOKOH)
              .filter((x) => x !== n && Z[j].letak[x])
              .sort((x, y) => Math.abs(Z[j].letak[x][0] - at[0]) - Math.abs(Z[j].letak[y][0] - at[0]))[0],
      q = lain && sasaran(lain, t, j),
      m = kepala(n, t, j),
      X = q ? clamp((q[0] - m[0]) / 1.6, -1, 1) : 0,
      Y = q ? clamp((q[1] - m[1]) / 2, -1, 1) : 0;
    const o = {
      at: p,
      skala: a?.besar ?? 1,
      rebah: (a?.putar ?? 0) * R,
      hadap: 0.72 * X,
      dongak: 0.6 * Y,
      mata: [0.85 * X, 0.8 * Y],
      ...e,
      buka: (t * 0.9 + n.length * 0.7) % 3.3 < 0.1 ? Math.min(0.1, e.buka) : e.buka,
      bob: 0.04 * Math.sin(t * 2.6) - 0.08 * jalan * Math.abs(s),
      lean: 2.2 * Math.sin(t * 1.3 + n.length) - 6 * dx * jalan + 4 * s * jalan,
      kepala: 2.5 * Math.sin(t * 1.1) + (e.kepala ?? 0),
      kepak: 0.3 + 0.3 * Math.sin(t * 2),
      lenA: { to: [1.5, 1.15 + 0.12 * Math.sin(t * 1.9) + 0.5 * s * jalan], bend: 1, wrist: 0 },
      lenB: { to: [-1.5, 1.15 - 0.12 * Math.sin(t * 1.9 + 0.6) - 0.5 * s * jalan], bend: -1, wrist: 0 },
      kakiA: [0.66 + 0.24 * dx * s * jalan, 0.34 * Math.max(0, s) * jalan],
      kakiB: [-0.66 - 0.24 * dx * s * jalan, 0.34 * Math.max(0, -s) * jalan],
    };
    const w0 = tulis[n](t, j);
    if (w0) {
      const { _lapis, at: _, ...tetap } = w0;
      Object.assign(o, tetap);
      for (const [ps, b] of _lapis ?? [])
        for (const [c, v] of Object.entries(ps)) {
          if (c === 'at' || v === undefined || v === null) continue;
          const kb = typeof b === 'number' ? b : (b[c] ?? 0);
          tuang(o, { [c]: v }, kb, n, t);
        }
    }
    for (const [ps, b] of a?.lapis ?? []) tuang(o, ps, b, n, t);
    for (const [T, b] of a?.tangan ?? [])
      for (const [h, W] of Object.entries(T)) {
        const L = lurus(p, W, o.rebah),
          [bx, by] = TOKOH[n].bahu,
          [fx, fy] = TOKOH[n].faktor,
          sx = h === 'A' ? bx : -bx,
          tx = (L[0] - p[0]) / k,
          ty = (L[1] - p[1]) / k,
          ln = Math.hypot(tx - sx, ty - by) || 1,
          c = Math.max(0, ln - 0.5) / ln;
        tuang(
          o,
          {
            ['len' + h]: {
              to: [(sx + (tx - sx) * c) / fx, (by + (ty - by) * c) / fy],
              bend: (h === 'A' ? 1 : -1) * (ty > 3.1 ? -1 : 1),
              wrist: 0,
            },
          },
          b,
          n,
          t,
        );
      }
    if (o.gelap) delete o.gelap;
    return o;
  };
  const dunia = (n, p, [x, y]) => {
      const k = skala(n);
      return [p.at[0] + x * k, p.at[1] + y * k, p.at[2] + 0.1];
    },
    titikTangan = (n, h, p) => {
      const q = p.balik > 0.5 ? -1 : 1,
        [x, y] = rangka(U[n], p).titik['pegang' + h];
      return dunia(n, p, [x * q, y]);
    };
  const tangan = (n, h, t, i) => (orang.includes(n) ? titikTangan(n, h, pose(n, t, i)) : kiraTangan(posisi(n, t, i) ?? [0, 0, 0], h, n));

  // Serah terima: kedua tangan mengulur ke titik temu. Kalau penulis sudah menggerakkan lengan itu di sekitar detiknya, tulisannya yang dipakai.
  const raihan = {},
    keTangan = (n, p, [x, y]) => {
      const r = rangka(U[n], p),
        k = skala(n),
        a = r.badan,
        dx = (x - p.at[0]) / k - r.pinggul.x,
        dy = (y - p.at[1]) / k - r.pinggul.y;
      return keBaku(U[n], _alat.putar2([dx, dy], -a));
    };
  const sendiri = (n, h, a, b) =>
      typeof POSE[n] === 'function' ||
      Object.entries(POSE[n] ?? {}).some(([i, L]) => L.some(([d, q]) => q['len' + h] && mulai[i - 1] + d > a && mulai[i - 1] + d < b)),
    catatan = [];
  for (const s of serah) {
    const P = [s.dari, s.ke].map((x) => x?.split('.')),
      hadir = P.map((x) => x && orang.includes(x[0]) && Z[s.i].letak[x[0]]),
      badan = P.map((x, m) => (hadir[m] ? pose(x[0], s.t, s.i, false) : null)),
      dada = P.map((x, m) => (hadir[m] ? [badan[m].at[0], badan[m].at[1] + (U[x[0]].H + 0.62 * U[x[0]].bahuY) * skala(x[0])] : null)),
      tempat = Z[s.i].letak[s.n] ?? Z[s.i - 1]?.letak[s.n];
    const M =
      dada[0] && dada[1]
        ? [(dada[0][0] + dada[1][0]) / 2, (dada[0][1] + dada[1][1]) / 2]
        : tempat
          ? [tempat[0], tempat[1] + 0.1]
          : (dada[0] ?? dada[1]);
    if (!M) continue;
    s.temu = M;
    P.forEach((x, m) => {
      if (!hadir[m] || sendiri(x[0], x[1], s.t - 0.7, s.t + 0.5)) return;
      const [n, h] = x,
        to = keTangan(n, badan[m], M),
        beri = m === 0;
      (raihan[n] ??= []).push({
        i: s.i,
        h,
        k: (t) => ramp(t, s.t - (beri ? 0.85 : 0.7), s.t - 0.08) * (1 - ramp(t, s.t + (beri ? 0.2 : 0.4), s.t + (beri ? 0.9 : 1.2))),
        buka: (t) => (beri ? (t > s.t + 0.05 ? 1 : 0) : t > s.t - 0.45 && t < s.t ? 1 : 0),
        // Beratnya pindah: tangan penerima turun sedikit lalu menahan, tangan pemberi terangkat.
        pose: (t) => {
          const u = clamp((t - s.t) / 0.4),
            b = Math.sin(Math.PI * u) * (1 - u);
          return {
            ['len' + h]: { to: [to[0], to[1] + (beri ? 0.05 : -0.16) * b], bend: h === 'A' ? 1 : -1, wrist: h === 'A' ? 80 : -80 },
            ['tangan' + h]: 'buka',
          };
        },
      });
    });
    if (hadir[0] && hadir[1]) {
      const [a, b] = P.map(([n, h]) => titikTangan(n, h, pose(n, s.t, s.i))),
        j = Math.hypot(a[0] - b[0], a[1] - b[1]);
      s.celah = j;
      if (j > 0.45)
        catatan.push(
          `shot ${s.i + 1}: ${s.n} berpindah dari ${s.dari} ke ${s.ke}, tetapi tangannya berjarak ${j.toFixed(1)}. Dekatkan kaki keduanya lewat letak`,
        );
    }
  }

  const benda = (n, t, i) => {
    const { dari, ke, k } = pemegang(n, t, i),
      di = (x) => {
        if (x) {
          const [q, h] = x.split('.');
          return posisi(q, t, i) ? tangan(q, h ?? 'A', t, i) : null;
        }
        const p = letak(n, t, i) ?? Z[i - 1]?.letak[n];
        return p && [p[0], p[1] + 0.4, p[2]];
      },
      a = k < 1 ? di(dari) : null,
      b = k > 0 ? di(ke) : null;
    return a && b ? campur3(a, b, k) : (a ?? b);
  };
  /** Yang harus tajam dan terlihat: muka tokoh, atau bendanya, di detik t. */
  const titik = (n, t, i) => (n in TOKOH ? kepala(n, t, i) : benda(n, t, i));
  return {
    aksi: AK,
    aksiDi,
    kepala,
    poseMonster,
    Z,
    mulai,
    akhir,
    sambung,
    orang,
    diShot,
    posisi,
    tujuan,
    letak,
    pose,
    tangan,
    benda,
    titik,
    tinggi,
    pemegang,
    serah,
    punggung,
    opsi,
    catatan,
  };
}
