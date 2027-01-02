// Rangka boneka "lentur": angka saja, tanpa three, jadi bisa diuji tanpa menggambar.
// Satuan dunia sebelum `tinggi`; telapak kaki di y = 0; sudut radian, positif berlawanan jarum jam; lengan dan kaki istirahat menghadap ke -y.
import { ik2, lerp, clamp, smooth } from './util.js';
const R = Math.PI / 180,
  TAU = Math.PI * 2;
/** Badan baku: ukuran boneka lama. Sasaran tangan {to} selalu ditulis dalam satuan ini, lalu dipetakan ke umur masing-masing. */
export const BAKU = { bahuX: 0.41, bahuY: 0.86, lengan: 0.9, kepalaY: 1.58 };
/** Proporsi per umur. H = tinggi sendi pinggul, perut/bahuY/leherY diukur dari pinggul, lengan = [atas, bawah sampai titik pegang], kepala = skala kepala (1 = kepala boneka lama). */
export const UMUR = {
  anak: {
    kepala: 0.76,
    H: 0.5,
    perut: 0.3,
    bahuY: 0.6,
    leherY: 0.7,
    leher: 0.04,
    bahu: 0.255,
    lengan: [0.27, 0.33],
    tebal: 0.098,
    panggul: 0.125,
    paha: 0.088,
    mataKaki: 0.085,
    sepatu: 0.82,
    tangan: 0.86,
    bungkuk: 0,
  },
  remaja: {
    kepala: 0.74,
    H: 0.84,
    perut: 0.38,
    bahuY: 0.76,
    leherY: 0.88,
    leher: 0.09,
    bahu: 0.315,
    lengan: [0.37, 0.44],
    tebal: 0.105,
    panggul: 0.14,
    paha: 0.092,
    mataKaki: 0.095,
    sepatu: 0.96,
    tangan: 0.95,
    bungkuk: 0,
  },
  dewasa: {
    kepala: 0.73,
    H: 0.95,
    perut: 0.43,
    bahuY: 0.86,
    leherY: 1.0,
    leher: 0.1,
    bahu: 0.37,
    lengan: [0.43, 0.5],
    tebal: 0.12,
    panggul: 0.16,
    paha: 0.108,
    mataKaki: 0.1,
    sepatu: 1.05,
    tangan: 1.05,
    bungkuk: 0,
  },
  lansia: {
    kepala: 0.74,
    H: 0.82,
    perut: 0.4,
    bahuY: 0.8,
    leherY: 0.9,
    leher: 0.07,
    bahu: 0.33,
    lengan: [0.42, 0.49],
    tebal: 0.108,
    panggul: 0.15,
    paha: 0.095,
    mataKaki: 0.1,
    sepatu: 1.02,
    tangan: 1.03,
    bungkuk: 17,
  },
};
/** Lebar baju relatif bahu: dada, pinggang, pinggul, keliman; panjang = keliman di bawah sendi pinggul (relatif H). Anak punya siluet sendiri, sama untuk semua sosok. */
export const SOSOK = {
  netral: { bahu: 1, dada: 0.94, pinggang: 0.93, pinggul: 1.04, keliman: 1.16, panjang: 0.31 },
  feminin: { bahu: 0.92, dada: 0.93, pinggang: 0.77, pinggul: 1.08, keliman: 1.46, panjang: 0.45 },
  maskulin: { bahu: 1.1, dada: 0.96, pinggang: 0.89, pinggul: 0.9, keliman: 0.93, panjang: 0.23 },
};
/** proporsi: 'boneka' = kepala sebesar boneka film contoh (sekitar 40% badan) dan kaki lebih pendek, tinggi totalnya sama. Wajah jadi terbaca di ponsel. Bawaan film.js; 'biasa' = badan jangkung berkepala kecil. */
export const PROPORSI = {
  biasa: {},
  boneka: {
    remaja: { kepala: 0.93, H: 0.67, leher: 0.03, bahu: 0.34, tebal: 0.12, tangan: 1.05 },
    dewasa: { kepala: 0.98, H: 0.7, leher: 0.03, bahu: 0.41, tebal: 0.14, paha: 0.118, tangan: 1.15, lengan: [0.42, 0.49] },
    lansia: { kepala: 0.94, H: 0.62, leher: 0.03, bahu: 0.37, tebal: 0.13, tangan: 1.12, lengan: [0.4, 0.47] },
    anak: { kepala: 0.82, H: 0.46, leher: 0.02 },
  },
};
/** Potongan atasan: siluetnya yang beda, bukan warnanya. Yang tidak ditulis mengikuti sosok. panjang = keliman di bawah pinggul, bagian tinggi pinggul. */
export const POTONGAN = {
  tunik: {},
  kaus: { keliman: 0.98, pinggul: 0.98, panjang: 0.1 },
  kemeja: { keliman: 1.02, pinggul: 1.0, pinggang: 0.94, panjang: 0.2 },
  rompi: { keliman: 0.96, pinggul: 0.95, pinggang: 0.9, panjang: 0.14 },
  mantel: { dada: 1.06, pinggang: 1.08, pinggul: 1.22, keliman: 1.5, panjang: 0.72 },
  silang: { pinggang: 0.84, pinggul: 1.0, keliman: 1.1, panjang: 0.34 },
  gamis: { pinggang: 0.96, pinggul: 1.14, keliman: 1.55, panjang: 0.86 },
  gaun: { dada: 0.9, pinggang: 0.7, pinggul: 1.1, keliman: 1.85, panjang: 0.74 },
  telanjang: { dada: 0.88, pinggang: 0.8, pinggul: 0.84, keliman: 0.82, panjang: 0.04 },
  zirah: { dada: 1.14, pinggang: 0.96, pinggul: 1.02, keliman: 1.16, panjang: 0.24 },
  kutang: { dada: 0.88, pinggang: 0.82, pinggul: 0.9, keliman: 0.94, panjang: 0.08 },
  ponco: { dada: 1.3, pinggang: 1.66, pinggul: 1.8, keliman: 1.95, panjang: 0.02 },
};
/** Nama dari POTONGAN, atau angka potongan rancangan sendiri: { dada, pinggang, pinggul, keliman, panjang }. */
export const potonganBaju = (a) => {
  if (a == null) return {};
  if (typeof a === 'string') return pilih(POTONGAN, a, 'Atasan');
  for (const [k, v] of Object.entries(a))
    if (!['dada', 'pinggang', 'pinggul', 'keliman', 'panjang'].includes(k) || !(v >= 0 && v <= 2.2))
      throw new Error(`atasan.${k}: ${v} tidak sah. Isi dada, pinggang, pinggul, keliman, panjang dengan angka 0 sampai 2.2`);
  return a;
};
const ANAK = { bahu: 1, dada: 1.0, pinggang: 1.12, pinggul: 1.36, keliman: 1.64, panjang: 0.42 };
const pilih = (T, n, apa) => {
  if (!T[n]) throw new Error(`${apa} "${n}" tidak ada. Ada: ${Object.keys(T).join(', ')}`);
  return T[n];
};
/** Batas sendi (derajat). Pergelangan lunak: bebas sampai 75% batas, lalu mendekat tanpa sentakan; sisanya dipikul lengan bawah. */
export const BATAS = { siku: 148, lipat: 112, pergelangan: 64, lutut: 135 };
export const lunak = (x, maks) => {
  const a = Math.abs(x),
    k = 0.75 * maks;
  return a <= k ? x : Math.sign(x) * (k + (maks - k) * Math.tanh((a - k) / (maks - k)));
};
const putar2 = ([x, y], a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  },
  tambah = (a, b) => [a[0] + b[0], a[1] + b[1]];
const norm = (a) => a - Math.round(a / TAU) * TAU,
  halus = (x, a, b) => smooth((x - a) / (b - a));

/** Raga: bentuk badan satu orang, bukan umurnya. Angka pengali (1 = biasa); perut 0 sampai 1. Batasnya supaya sendi dan kain tetap benar. */
export const RAGA = {
  tungkai: [0.68, 1.35],
  batang: [0.82, 1.22],
  bahu: [0.72, 1.4],
  tebal: [0.75, 1.5],
  kepala: [0.84, 1.16],
  leher: [0.5, 2.4],
  perut: [0, 1],
};
const terapRaga = (U, r) => {
  if (!r) return U;
  for (const [k, v] of Object.entries(r)) {
    if (!RAGA[k]) throw new Error(`raga.${k} tidak ada. Ada: ${Object.keys(RAGA).join(', ')}`);
    if (!(v >= RAGA[k][0] && v <= RAGA[k][1])) throw new Error(`raga.${k}: ${v} di luar ${RAGA[k].join(' sampai ')}`);
  }
  const { tungkai = 1, batang = 1, bahu = 1, tebal = 1, kepala = 1, leher = 1 } = r,
    l = 0.35 + 0.4 * batang + 0.25 * tungkai;
  return {
    ...U,
    H: U.H * tungkai,
    perut: U.perut * batang,
    bahuY: U.bahuY * batang,
    leherY: U.leherY * batang,
    bahu: U.bahu * bahu,
    panggul: U.panggul * (0.6 + 0.4 * tebal),
    tebal: U.tebal * tebal,
    paha: U.paha * tebal,
    lengan: U.lengan.map((x) => x * l),
    kepala: U.kepala * kepala,
    leher: U.leher * leher + 0.02 * (leher - 1),
  };
};
/** Ukuran badan jadi dari umur + sosok + lebar. tinggiTotal, pusatKepala, tinggiKepala untuk kamera. */
export function ukuran({ umur = 'dewasa', sosok = 'netral', lebar = 1, bungkuk, proporsi = 'biasa', raga, atasan } = {}) {
  const U = terapRaga({ ...pilih(UMUR, umur, 'Umur'), ...pilih(PROPORSI, proporsi, 'Proporsi')[umur] }, raga),
    gd = clamp(raga?.perut ?? 0, 0, 1),
    pot = potonganBaju(atasan),
    lk = (n, x) => (pot[n] ?? x) * bahu * (1 + gd * { dada: 0.16, pinggang: 0.62, pinggul: 0.5, keliman: 0.34 }[n]),
    so = pilih(SOSOK, sosok, 'Sosok'),
    B = umur === 'anak' ? ANAK : so,
    bahu = U.bahu * B.bahu * lebar,
    Lk = (U.H - U.mataKaki) * 1.018,
    pucuk = U.H + U.leherY + U.leher;
  return {
    ...U,
    umur,
    sosok,
    bahu,
    bungkuk: bungkuk ?? U.bungkuk,
    panggul: U.panggul * (0.5 + 0.5 * lebar),
    kaki: [Lk * 0.5, Lk * 0.5],
    baju: {
      dada: lk('dada', B.dada),
      pinggang: lk('pinggang', B.pinggang),
      pinggul: lk('pinggul', B.pinggul),
      keliman: lk('keliman', B.keliman),
      bawah: -(pot.panjang ?? B.panjang) * U.H,
    },
    tinggiTotal: pucuk + 1.27 * U.kepala,
    tinggiKepala: 1.36 * U.kepala,
    pusatKepala: pucuk + 0.55 * U.kepala,
  };
}
/** Titik satuan baku -> ruang badan boneka ini, dan kebalikannya. Bahu ke bahu, pusat kepala ke pusat kepala, jangkauan ke jangkauan. */
const skala = (u) => {
  const L = (u.lengan[0] + u.lengan[1]) / BAKU.lengan;
  return {
    L,
    atas: (u.leherY + u.leher + 0.5 * u.kepala - u.bahuY) / (BAKU.kepalaY - BAKU.bahuY),
    bawah: u.bahuY / BAKU.bahuY,
    dalam: u.bahu / BAKU.bahuX,
  };
};
export const keBadan = (u, [x, y]) => {
  const k = skala(u),
    a = Math.abs(x);
  return [
    Math.sign(x) * (a <= BAKU.bahuX ? a * k.dalam : u.bahu + (a - BAKU.bahuX) * k.L),
    u.bahuY + (y - BAKU.bahuY) * (y > BAKU.bahuY ? k.atas : k.bawah),
  ];
};
export const keBaku = (u, [x, y]) => {
  const k = skala(u),
    a = Math.abs(x);
  return [
    Math.sign(x) * (a <= u.bahu ? a / k.dalam : BAKU.bahuX + (a - u.bahu) / k.L),
    BAKU.bahuY + (y - u.bahuY) / (y > u.bahuY ? k.atas : k.bawah),
  ];
};

/** Dua ruas yang boleh memendek: arah = -1..1 sisi tekukan. Di 0 ruasnya hampir lurus (memendek karena menghadap kamera), jadi pindah sisi tidak pernah meloncat dan ujungnya tetap di sasaran. Kembali [sudut1, sudut2, faktor panjang, jarak]. */
export function duaRuas(S, T, a, b, arah, { min = 0.5, lipat = BATAS.siku } = {}) {
  const L = a + b,
    e = clamp(arah, -1, 1),
    dx = T[0] - S[0],
    dy = T[1] - S[1],
    d0 = Math.hypot(dx, dy) || 1e-6,
    f = lerp(clamp(d0 / (L * 0.9995), min, 1), 1, e * e);
  const A = a * f,
    B = b * f,
    dekat = Math.sqrt(A * A + B * B + 2 * A * B * Math.cos(lipat * R)),
    d = clamp(d0, dekat, (A + B) * 0.9995),
    k = d / d0,
    [p, q] = ik2(S[0], S[1], S[0] + dx * k, S[1] + dy * k, A, B, e < 0 ? -1 : 1);
  return [p, q, f, d];
}
/** Siku manusia. Penulis cukup memberi letak tangan; sisi sikunya aturan badan, bukan pilihan bebas:
 *  tangan di bawah atau menyilang dada = siku di luar-bawah; tangan ke samping = siku di bawah; tangan di atas = siku keluar. Pergantian sisi lewat lengan yang sejenak mengarah ke kamera, jadi tidak meloncat.
 *  Tangan dekat bahu = lengan maju ke kamera (memendek), bukan dilipat balik seperti huruf Z. Lengan atas tidak menyilang dada lebih dari yang dibutuhkan tangan.
 *  S = bahu, P = pergelangan (ruang dada), l1/l2 = tulang, luar = -1..1 (1 siku lebih terbuka, -1 lebih rapat), angkat = 0..1 siku setinggi bahu. Kembali [sudut1, sudut2, pendek1, pendek2]. */
/** Tangan lebih dekat ke bahu daripada ini (bagian panjang lengan) ditahan menjauh, karena lengan kain yang tebal akan terlihat buntung. */
export const JARAK_TEPAT = 0.52;
export function sikuManusia(S, P, l1, l2, s, { yaw = 0, luar = 0, angkat = 0 } = {}) {
  const L = (l1 + l2) * 0.9995,
    dx0 = (P[0] - S[0]) * s,
    dy0 = P[1] - S[1],
    d0 = Math.hypot(dx0, dy0) || 1e-6,
    d = d0 >= JARAK_TEPAT * L ? Math.min(d0, L) : L * (JARAK_TEPAT - 0.1 + 0.1 * (d0 / (JARAK_TEPAT * L)) ** 5.2),
    dx = (dx0 / d0) * d,
    dy = (dy0 / d0) * d,
    arah = Math.atan2(dx, -dy),
    hadap = (s * yaw) / R; // sejak sini +x = keluar badan
  const der = arah / R,
    ganti = Math.max(8, 26 + 24 * luar - 0.8 * hadap) + 60 * clamp(angkat, 0, 1),
    e = der > ganti - 14 ? 1 - 2 * halus(der, ganti - 14, ganti + 14) : -1 + 2 * halus(der, -156, -120);
  const wajar = Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(BATAS.lipat * R)),
    f = lerp(clamp(d / L, 0.35, 1), clamp(d / wajar, 0.6, 1), Math.min(1, 1.3 * Math.abs(e)) ** 2),
    l = [l1 * f, l2 * f],
    k = clamp((l[0] * l[0] + d * d - l[1] * l[1]) / (2 * l[0] * d), -1, 1);
  let A = arah + Math.sign(e || 1) * Math.acos(k),
    n1 = l[0];
  const batas = -(32 + 0.5 * Math.max(0, hadap)) * R;
  if (e > 0 && A < batas) {
    const perlu = arah + Math.asin(clamp(l[1] / d, 0, 1));
    A = Math.max(A, Math.min(batas, perlu));
    const g = A - arah,
      q = l[1] * l[1] - (d * Math.sin(g)) ** 2;
    n1 = clamp(d * Math.cos(g) - Math.sqrt(Math.max(0, q)), 0.3 * l1, l1);
  }
  // Batas lengan atas: ke dalam ditahan badan, ke luar tidak naik melewati bahu selama tangannya di bawah bahu. Sisanya dipikul lengan bawah yang memendek ke arah kamera.
  const dalam = -(16 + 0.6 * Math.abs(hadap)) * R,
    atas = (72 + 23 * (1 - halus(d / L, 0.25, 0.42)) + 80 * halus(dy / L, -0.12, 0.35) + 50 * clamp(angkat, 0, 1)) * R,
    tahan = e <= 0 && arah > dalam && A < dalam ? dalam : e > 0 && arah < atas && A > atas ? atas : null;
  if (tahan !== null) {
    A = tahan;
    const maju = d * Math.cos(arah - A),
      lintang = Math.abs(d * Math.sin(arah - A)),
      min = 0.36 * l2;
    if (Math.hypot(maju - n1, lintang) < min) n1 = clamp(maju - Math.sqrt(Math.max(0, min * min - lintang * lintang)), 0.3 * l1, l1);
  }
  const E = [Math.sin(A) * n1, -Math.cos(A) * n1],
    F = [dx - E[0], dy - E[1]],
    B = Math.atan2(F[0], -F[1]);
  return [s * A, s * norm(B - A), n1 / l1, Math.min(1, Math.hypot(...F) / l2)];
}
/** Lengan di ruang dada. s = 1 (A) atau -1 (B), S = bahu, q = pose lengan, phi = putaran dada terhadap badan, yaw = arah hadap dada. Kembali {a, c, w, f, f2, puntir}: sudut bahu, siku, pergelangan, lalu pemendekan lengan atas dan bawah. */
export function lenganLentur(u, s, S, q, phi = 0, yaw = 0) {
  if (Array.isArray(q)) {
    if (q.length === 3) return { a: q[0], c: q[1], w: q[2], f: 1, f2: 1, puntir: 0 };
    // sudut tangan sendiri: siku yang menekuk keluar hanya boleh penuh kalau lengan atasnya terangkat; badan yang menyamping dibebaskan (tekukannya memang ke arah hadap)
    const keluar = lerp(lerp(70, BATAS.siku, halus(q[0] * s, 20, 80)), BATAS.siku, halus(Math.abs(yaw) / R, 10, 25));
    return { a: q[0] * R, c: s * clamp(q[1] * s, -BATAS.siku, keluar) * R, w: 0, f: 1, f2: 1, puntir: 0 };
  }
  if (!q?.to) return { a: s * 9 * R - phi, c: -s * 13 * R, w: -s * 3 * R, f: 1, f2: 1, puntir: 0 };
  const [a, b] = u.lengan,
    h = 0.11 * u.tangan,
    t = keBadan(u, q.to),
    T = putar2([t[0], t[1] - u.perut], -phi),
    opsi = { yaw, luar: clamp((q.bend ?? 0) * s, -1, 1), angkat: q.siku ?? 0 },
    ik = (P, l2) => sikuManusia(S, P, a, l2, s, opsi);
  if (q.wrist === undefined || q.wrist === null) {
    const [x, y, f, f2] = ik(T, b);
    return { a: x, c: y, w: 0, f, f2, puntir: 0 };
  }
  const mau = q.wrist * R - phi;
  let arah = mau,
    r,
    w = 0,
    minta = 0;
  for (let i = 0; i < 24; i++) {
    r = ik([T[0] - Math.sin(arah) * h, T[1] + Math.cos(arah) * h], b - h);
    minta = norm(mau - r[0] - r[1]);
    w = lunak(minta, BATAS.pergelangan * R) * clamp((Math.PI - Math.abs(minta)) / (25 * R));
    arah = lerp(arah, arah + norm(r[0] + r[1] + w - arah), i ? 0.5 : 1);
  }
  return { a: r[0], c: r[1], w, f: r[2], f2: r[3], puntir: minta - w };
}
/** Satu daur langkah. fase dalam putaran (1 = dua langkah). Separuh pertama kaki menapak dan mundur lurus terhadap badan, separuh kedua melayang ke depan.
 *  Supaya telapak tidak meluncur, badan maju 4 x jauh per fase: fase = faseJalan(jarakTempuh, jauh). */
export const faseJalan = (jarak, jauh) => jarak / (4 * jauh);
export function jejak(fase, jauh = 0.2, angkat = 0.12) {
  const o = {};
  for (const [n, g] of [
    ['A', 0],
    ['B', 0.5],
  ]) {
    const v = (((fase + g) % 1) + 1) % 1;
    if (v < 0.5)
      o[n] = { x: jauh * (1 - 4 * v), y: 0, r: 16 * (1 - halus(v, 0, 0.1)) - 20 * halus(v, 0.4, 0.5), tapak: v > 0.1 && v < 0.4 };
    else {
      const k = (v - 0.5) * 2;
      o[n] = { x: -jauh * Math.cos(Math.PI * k), y: angkat * Math.sin(Math.PI * k), r: lerp(-20, 16, smooth(k)), tapak: false };
    }
  }
  return o;
}

/** Seluruh rangka dari satu pose. Semua letak kaki di ruang akar; {x, y, r} per sendi. Fungsi murni. */
export function rangka(u, p = {}) {
  const yaw = clamp(p.putar ?? 0, -80, 80) * R,
    sn = Math.sin(yaw),
    cs = Math.cos(yaw),
    w = clamp(p.berat ?? 0, -1, 1),
    k = u.H / 0.95,
    lean = (p.lean ?? 0) * R,
    pg = p.pinggul ?? [0, 0],
    dd = p.dada ?? [0, 0],
    lh = p.leher ?? [0, 0],
    lk = (p.lengkung ?? 0) * R,
    bk = u.bungkuk * R,
    yawD = clamp((p.putar ?? 0) + dd[1], -85, 85) * R;
  const hadap = Math.abs(p.putar ?? 0) < 1e-6 ? 1 : Math.sign(p.putar),
    LK = p.langkah,
    J = LK ? jejak(LK.fase ?? 0, LK.jauh ?? 0.22 * k, LK.angkat ?? 0.12 * k) : null,
    sisi = LK ? halus(Math.abs(p.putar ?? 0), 6, 24) : 0,
    ay = LK ? Math.cos(TAU * (LK.fase ?? 0)) * clamp((LK.jauh ?? 0.22 * k) / (0.2 * k)) : 0;
  const P = {
    x: (pg[0] ?? 0) + 0.115 * w * k,
    y: u.H + (p.bob ?? 0) - 0.01 * Math.abs(w),
    r: pg[1] * R + 5.5 * w * R - 0.35 * lk - 0.2 * lean + ay * 2.5 * R * hadap * sisi,
  };
  const badan = lean + 2.5 * w * R - 0.35 * bk * sn,
    dada = 0.3 * lean + dd[0] * R - 8.5 * w * R - 0.65 * bk * sn + 0.6 * lk - ay * 3 * R * hadap * sisi,
    leher = lh[0] * R + 0.4 * lk;
  const o = { yaw, yawD, badan, dada, leher, kaki: {}, lengan: {} },
    tuju = {};
  for (const [n, s] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const f = p['telapak' + n] ?? [0, 0, 0],
      j = J?.[n],
      r = (f[2] ?? 0) * R + (j ? j.r * R * hadap * sisi : 0);
    const S = putar2([s * u.panggul * cs, 0], P.r),
      santai = Math.max(0, -s * w);
    tuju[n] = {
      S,
      x: s * u.panggul * 1.06 * cs + s * 0.05 * k * santai + (f[0] ?? 0) + (j ? j.x * hadap * sisi : 0),
      y: u.mataKaki + (f[1] ?? 0) + (j ? j.y : 0) + Math.abs(Math.sin(r)) * 0.13 * u.sepatu,
      r,
      z: -s * 0.03 * sn + (j ? j.x * (1 - sisi) * 0.6 : 0),
      santai,
      tapak: j ? j.tapak : (f[1] ?? 0) < 1e-6,
    };
    // pinggul turun seperlunya supaya kaki yang menapak selalu terjangkau: telapaknya yang tetap, badannya yang mengalah
    const Lm = (u.kaki[0] + u.kaki[1]) * 0.998,
      dx = tuju[n].x - P.x - S[0];
    P.y = Math.min(P.y, tuju[n].y - S[1] + Math.sqrt(Math.max(Lm * Lm - dx * dx, 0.0025)));
  }
  o.pinggul = P;
  for (const [n, s] of [
    ['A', 1],
    ['B', -1],
  ]) {
    const t = tuju[n],
      T = [t.x - P.x, t.y - P.y],
      e = clamp(1.8 * sn + s * (0.7 * t.santai + 0.16), -1, 1),
      [a, c, f, d] = duaRuas(t.S, T, ...u.kaki, e, { min: 0.62, lipat: BATAS.lutut });
    const lutut = tambah(t.S, putar2([0, -u.kaki[0] * f], a));
    o.kaki[n] = {
      S: t.S,
      a,
      c,
      f,
      z: t.z,
      r: t.r,
      lutut,
      tumit: tambah(lutut, putar2([0, -u.kaki[1] * f], a + c)),
      tapak: t.tapak,
      tuju: [t.x, t.y],
      tekuk: Math.abs(c),
    };
  }
  const naik = Array.isArray(p.angkatBahu) ? p.angkatBahu : [p.angkatBahu ?? 0, p.angkatBahu ?? 0];
  for (const [n, s, i] of [
    ['A', 1, 0],
    ['B', -1, 1],
  ]) {
    const S = [s * u.bahu * Math.cos(yawD) + 0.12 * bk * sn, u.bahuY - u.perut + naik[i]];
    let q = p['len' + n];
    if (!q && J) q = [s * 8 - 24 * s * ay * hadap * sisi - dada / R, s * 4 + hadap * sisi * 22];
    o.lengan[n] = { S, ...lenganLentur(u, s, S, q, dada, yawD) };
  }
  // kepala tetap hampir setegak badan walau dada miring; `kepala` menambah di atasnya
  const maju = (lh[1] ?? 0) + bk / (17 * R);
  o.kepala = {
    r: badan * 0.9 + (p.kepala ?? 0) * R + leher * 0.5 + 1.5 * w * R - badan - dada - leher,
    x: 0.13 * maju * Math.sin(yawD),
    y: u.leher - 0.045 * maju,
    z: 0.09 * maju,
  };
  const D = tambah([P.x, P.y], putar2([0, u.perut], badan)),
    Lh = tambah(D, putar2([0, u.leherY - u.perut], badan + dada)),
    Kp = tambah(Lh, putar2([o.kepala.x, o.kepala.y], badan + dada + leher)),
    rk = badan + dada + leher + o.kepala.r;
  o.titik = { pinggul: [P.x, P.y], dada: D, leher: Lh, kepala: Kp, pusatKepala: tambah(Kp, putar2([0, 0.55 * u.kepala], rk)) };
  for (const n of ['A', 'B']) {
    const q = o.lengan[n],
      g = badan + dada,
      bahu = tambah(D, putar2(q.S, g)),
      siku = tambah(bahu, putar2([0, -u.lengan[0] * q.f], g + q.a)),
      h = 0.11 * u.tangan,
      gel = tambah(siku, putar2([0, -(u.lengan[1] - h) * q.f2], g + q.a + q.c));
    q.arah = g + q.a + q.c + q.w;
    o.titik['bahu' + n] = bahu;
    o.titik['siku' + n] = siku;
    o.titik['pergelangan' + n] = gel;
    o.titik['pegang' + n] = tambah(gel, putar2([0, -h], q.arah));
    o.titik['lutut' + n] = tambah([P.x, P.y], o.kaki[n].lutut);
    o.titik['tumit' + n] = tambah([P.x, P.y], o.kaki[n].tumit);
  }
  return o;
}
export const _alat = { putar2, tambah, halus, R };
