// Penggubah musik gaya 'skor': musik ditulis dari cerita (bagian, energi, tema tokoh, aksen, hening), bukan pola yang diputar. Dipakai tools/audio.mjs; cara menulisnya di references/audio.md.
// Tempo dilenturkan sedikit supaya awal bagian dan aksen jatuh tepat di ketukan pertama birama. Semua murni terhadap data dan benih: masukan sama, hasil sama.
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rng, clamp, lerp } from '../engine/util.js';
export const SR = 48000;
const TAU = Math.PI * 2,
  BANK = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/bunyi');
export const benih = (...x) => {
  let h = 2166136261;
  for (const c of x.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h ^ (h >>> 15)) >>> 0;
};
export const dB = (x) => 10 ** (x / 20);
/** Puncak runcing dibulatkan ke `b`; di bawah separuhnya tidak berubah. */
const lunak = (x, b) => {
  const a = Math.abs(x),
    k = b / 2;
  return a <= k ? x : Math.sign(x) * (k + k * Math.tanh((a - k) / k));
};

// ---------- 1. Bahan bunyi ----------
const SINC = (() => {
  const P = 256,
    K = 16,
    t = new Float32Array((P + 1) * K);
  for (let p = 0; p <= P; p++)
    for (let k = 0; k < K; k++) {
      const x = k - 7 - p / P,
        w = 0.5 + 0.5 * Math.cos(Math.PI * clamp(x / 8, -1, 1));
      t[p * K + k] = (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)) * w;
    }
  return t;
})();
/** Ubah laju dan nada sekaligus: `langkah` = sampel sumber per sampel keluaran (di atas 1 = lebih tinggi dan lebih pendek). */
export function geser(x, langkah) {
  if (Math.abs(langkah - 1) < 1e-9) return x;
  const n = Math.floor(x.length / langkah),
    y = new Float32Array(n),
    X = x.length;
  for (let i = 0; i < n; i++) {
    const s = i * langkah,
      j = Math.floor(s),
      p = Math.round((s - j) * 256) * 16;
    let v = 0;
    for (let k = 0; k < 16; k++) {
      const q = j + k - 7;
      if (q >= 0 && q < X) v += x[q] * SINC[p + k];
    }
    y[i] = v;
  }
  return y;
}
/** Rekaman di assets/bunyi. Berkas dijahit jadi beberapa paket, dibaca sekali saat dibutuhkan. Tanpa folder itu semua fungsi mengembalikan null dan pemanggil memakai rumus. */
export class Bank {
  constructor(akar = BANK) {
    this.akar = akar;
    this.ram = new Map();
    this.jadi = new Map();
    const f = akar && join(akar, 'bank.json');
    this.isi = f && existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { efek: {}, alas: {}, pukul: {}, nada: {} };
  }
  muat(daftar) {
    for (const f of new Set(daftar.filter(Boolean).map((v) => v.f)))
      if (!this.ram.has(f)) {
        const p = this.isi.paket[f],
          q = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-f', 'f32le', '-'], { cwd: this.akar, maxBuffer: 1 << 29 });
        let x = null;
        if (q.status === 0 && q.stdout.length === p.n * 4)
          x = new Float32Array(q.stdout.buffer.slice(q.stdout.byteOffset, q.stdout.byteOffset + p.n * 4));
        else console.error(`PERINGATAN rekaman ${f} tidak terbaca, dipakai bunyi rumus. ${String(q.stderr ?? q.error).slice(-200)}`);
        this.ram.set(f, x);
      }
  }
  mentah(v) {
    if (!v) return null;
    if (!this.ram.has(v.f)) this.muat([v]);
    return this.ram.get(v.f)?.subarray(v.i, v.i + v.n) ?? null;
  }
  ada(nama) {
    return !!this.isi.efek[nama]?.length;
  }
  /** Satu versi rekaman efek dalam 48 kHz, disamakan kerasnya (RMS 0,1 dtk terkeras = 0,2). laju: 0,7 = lebih berat dan lambat. */
  efek(nama, urut = 0, laju = 1) {
    const V = this.isi.efek[nama];
    if (!V?.length) return null;
    const v = V[urut % V.length],
      x = this.mentah(v);
    if (!x) return null;
    return geser(x, (v.sr / SR) * laju).map((q) => lunak((q * 0.2) / v.keras, 0.75));
  }
  alas(nama) {
    const v = this.isi.alas[nama],
      x = v && this.mentah(v);
    if (!x) return null;
    const k = 'alas' + nama;
    if (!this.jadi.has(k))
      this.jadi.set(
        k,
        geser(x, v.sr / SR).map((q) => lunak((q * 0.2) / v.keras, 0.7)),
      );
    return this.jadi.get(k);
  }
  terdekat(alat, midi) {
    const D = this.isi.nada[alat];
    if (!D) return null;
    const K = Object.keys(D).map(Number);
    let m = midi;
    while (m < K[0] - 4) m += 12;
    while (m > K.at(-1) + 4) m -= 12;
    const d = K.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
    return { v: D[d], beda: m - d };
  }
  nada(alat, midi) {
    const k = alat + midi;
    if (this.jadi.has(k)) return this.jadi.get(k);
    const d = this.terdekat(alat, midi),
      x = d && this.mentah(d.v),
      y = x ? geser(x, (d.v.sr / SR) * 2 ** (d.beda / 12)).map((q) => lunak(q, 0.5)) : rumusNada(alat, midi);
    this.jadi.set(k, y);
    return y;
  }
  pukul(nama, i) {
    const V = this.isi.pukul[nama];
    const v = V?.[i % V.length],
      k = 'pukul' + nama + (V ? i % V.length : 0);
    if (this.jadi.has(k)) return this.jadi.get(k);
    const x = v && this.mentah(v),
      y = x ? geser(x, v.sr / SR).map((q) => q * Math.min(1.6, 0.2 / v.keras)) : rumusPukul(nama);
    this.jadi.set(k, y);
    return y;
  }
}
/** Pengganti saat rekaman tidak ada: petik/ketuk dari parsial yang meluruh, dawai dari parsial yang masuk pelan. */
function rumusNada(alat, midi) {
  const f = 440 * 2 ** ((midi - 69) / 12),
    pad = alat === 'string_pad',
    [d, P] = {
      felt_piano: [1.1, [1, 0.42, 0.16, 0.07, 0.03]],
      harp: [1.3, [1, 0.3, 0.18, 0.05]],
      marimba: [0.35, [1, 0, 0, 0.35, 0, 0, 0, 0, 0, 0.1]],
      pizzicato: [0.28, [1, 0.6, 0.35, 0.2, 0.1]],
      upright_bass: [0.6, [1, 0.5, 0.25, 0.1]],
      celesta: [1.0, [1, 0, 0, 0.3]],
      string_pad: [9, [1, 0.5, 0.36, 0.22, 0.16, 0.1]],
    }[alat] ?? [1, [1, 0.3]];
  const n = Math.round((pad ? 4.2 : Math.min(3, d * 3.2)) * SR),
    y = new Float32Array(n);
  P.forEach((a, k) => {
    const w = (TAU * f * (k + 1) * (1 + 0.0004 * k * k)) / SR;
    if (!a || w > 2.6) return;
    for (const [det, g] of pad
      ? [
          [1.003, 0.5],
          [0.997, 0.5],
        ]
      : [[1, 1]]) {
      const c = 2 * Math.cos(w * det),
        turun = pad ? 1 : Math.exp(-(1 + 0.8 * k) / d / SR),
        masuk = pad ? 0.5 * SR : 0.003 * SR;
      let s1 = 0,
        s2 = -Math.sin(w * det),
        e = a * g;
      for (let i = 0; i < n; i++) {
        y[i] += e * s1 * (i < masuk ? i / masuk : 1);
        const s0 = c * s1 - s2;
        s2 = s1;
        s1 = s0;
        e *= turun;
      }
    }
  });
  const u = Math.min(n, (0.3 * SR) | 0);
  let e = 0;
  for (let i = pad ? n - u : 0, j = 0; j < u; i++, j++) e += y[i] ** 2;
  const g = 0.16 / Math.sqrt(e / u);
  for (let i = 0; i < n; i++) y[i] *= g * (pad ? 1 : Math.min(1, (n - i) / 2400));
  return y;
}
function rumusPukul(nama) {
  const [f, d, h, s] = {
      kocok: [0, 40, 1, 7000],
      'cajon-bas': [72, 16, 0.25, 500],
      'cajon-tepi': [240, 40, 0.7, 2600],
      'bongo-tinggi': [390, 22, 0.15, 1500],
      'bongo-rendah': [260, 17, 0.15, 1100],
      kayu: [1900, 60, 0.05, 3000],
      timpani: [98, 3.2, 0.1, 400],
      'simbal-naik': [0, 0, 1, 6000],
    }[nama] ?? [200, 20, 0.3, 1500],
    r = rng(benih(nama)),
    naik = nama === 'simbal-naik',
    n = Math.round((naik ? 2.2 : Math.min(1.8, 7 / d)) * SR),
    y = new Float32Array(n),
    S = saring('bp', s, 0.8);
  let w = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    w += (TAU * f * (1 + 0.5 * Math.exp(-t * 40))) / SR;
    y[i] = naik
      ? S(r() * 2 - 1) * (t < 1.8 ? (t / 1.8) ** 2.5 : Math.exp(-(t - 1.8) * 6)) * 0.4
      : (Math.sin(w) * (f ? 0.6 : 0) + S(r() * 2 - 1) * h * Math.exp(-t * d)) * Math.exp(-t * d) * 0.7;
  }
  return y;
}
/** Saringan orde dua (RBJ): 'lp' | 'hp' | 'bp'. Mengembalikan fungsi satu sampel. */
export function saring(jenis, f, q = 0.707) {
  const w = (TAU * Math.min(f, SR * 0.48)) / SR,
    c = Math.cos(w),
    al = Math.sin(w) / (2 * q),
    a0 = 1 + al,
    b = jenis === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : jenis === 'hp' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : [al, 0, -al],
    [b0, b1, b2] = b.map((v) => v / a0),
    a1 = (-2 * c) / a0,
    a2 = (1 - al) / a0;
  let z1 = 0,
    z2 = 0;
  return (x) => {
    const y = b0 * x + z1;
    z1 = b1 * x - a1 * y + z2;
    z2 = b2 * x - a2 * y;
    return y;
  };
}
/** Gema murah (empat sisir teredam dan dua allpass per telinga). masuk: mono. Hasil stereo ditambahkan ke `ke`. */
export function gema(masuk, ke, { detik = 0.6, redup = 4000, kuat = 1 }) {
  const N = masuk.length,
    damp = Math.exp((-TAU * redup) / SR);
  [
    [1557, 1617, 1491, 1422, 225, 556],
    [1580, 1640, 1514, 1445, 248, 579],
  ].forEach((L, c) => {
    const out = ke[c],
      sk = detik < 0.5 ? 0.45 : 1,
      D = L.map((v, i) => Math.round(v * (i < 4 ? sk : sk ** 0.5))),
      B = D.map((d) => new Float32Array(d)),
      G = D.slice(0, 4).map((d) => 10 ** ((-3 * d) / SR / detik)),
      lp = [0, 0, 0, 0],
      P = [0, 0, 0, 0, 0, 0],
      norma = kuat * 0.5 * Math.sqrt(1 - G[0] * G[0]);
    for (let i = 0; i < N; i++) {
      let y = 0;
      const x = masuk[i];
      for (let k = 0; k < 4; k++) {
        const b = B[k],
          v = b[P[k]];
        lp[k] = v * (1 - damp) + lp[k] * damp;
        b[P[k]] = x + lp[k] * G[k] + 1e-20;
        if (++P[k] === D[k]) P[k] = 0;
        y += k & 1 ? -v : v;
      }
      for (let k = 4; k < 6; k++) {
        const b = B[k],
          v = b[P[k]],
          w = y + v * 0.5;
        b[P[k]] = w;
        y = v - w * 0.5;
        if (++P[k] === D[k]) P[k] = 0;
      }
      out[i] += y * norma;
    }
  });
}

// ---------- 2. Kosakata ----------
const MODUS = {
  mayor: [0, 2, 4, 5, 7, 9, 11],
  lidia: [0, 2, 4, 6, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  frigia: [0, 1, 3, 5, 7, 8, 10],
};
export const NADA_DASAR = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
/** Suasana: geser = setengah nada dari nada dasar film (-3 = minor relatifnya), akor = jalan akor empat birama dalam derajat. */
export const RASA = {
  hangat: {
    arti: 'akrab, rumah, saling percaya',
    geser: 0,
    modus: 'mayor',
    tempo: 86,
    akor: [
      [0, 5, 3, 4],
      [0, 2, 3, 4],
      [0, 3, 1, 4],
    ],
    iring: 'alir',
    lagu: 'felt_piano',
    alat: 'harp',
    basah: 0.26,
  },
  riang: {
    arti: 'berangkat, langkah ringan',
    geser: 0,
    modus: 'mayor',
    tempo: 114,
    akor: [
      [0, 3, 0, 4],
      [0, 5, 1, 4],
      [0, 2, 3, 4],
    ],
    iring: 'jinjit',
    lagu: 'marimba',
    alat: 'pizzicato',
    basah: 0.15,
  },
  penasaran: {
    arti: 'mencari tahu, mengendap',
    geser: 2,
    modus: 'dorian',
    tempo: 98,
    akor: [
      [0, 3, 0, 6],
      [0, 1, 3, 6],
      [0, 6, 3, 0],
    ],
    iring: 'renggang',
    lagu: 'pizzicato',
    alat: 'marimba',
    basah: 0.22,
  },
  jahil: {
    arti: 'usil, lawan yang lucu',
    geser: -3,
    modus: 'minor',
    tempo: 108,
    akor: [
      [0, 0, 3, 4],
      [0, 5, 3, 4],
      [0, 1, 4, 0],
    ],
    iring: 'jinjit',
    lagu: 'pizzicato',
    alat: 'pizzicato',
    basah: 0.16,
  },
  kejar: {
    arti: 'badan bergerak cepat ke satu tujuan',
    geser: -3,
    modus: 'minor',
    tempo: 144,
    akor: [
      [0, 0, 5, 6],
      [0, 3, 5, 4],
      [0, 2, 3, 4],
      [0, 5, 2, 6],
    ],
    iring: 'pacu',
    lagu: 'marimba',
    alat: 'pizzicato',
    basah: 0.13,
  },
  tegang: {
    arti: 'taruhan naik, waktu menyempit',
    geser: -3,
    modus: 'minor',
    tempo: 108,
    akor: [
      [0, 5, 0, 4],
      [0, 1, 3, 4],
      [0, 3, 1, 4],
    ],
    iring: 'detak',
    lagu: 'felt_piano',
    alat: 'pizzicato',
    basah: 0.22,
  },
  mencekam: {
    arti: 'ancaman besar hadir, nyaris tanpa lagu',
    geser: -3,
    modus: 'frigia',
    tempo: 66,
    akor: [
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 5, 1, 0],
    ],
    iring: 'dengung',
    lagu: null,
    alat: 'felt_piano',
    basah: 0.4,
  },
  cemas: {
    arti: 'ragu, sendirian',
    geser: -3,
    modus: 'minor',
    tempo: 72,
    akor: [
      [0, 5, 3, 4],
      [0, 3, 5, 4],
      [0, 2, 5, 4],
    ],
    iring: 'renggang',
    lagu: 'felt_piano',
    alat: 'harp',
    basah: 0.36,
  },
  melayang: {
    arti: 'waktu melambat, tanpa ketukan',
    geser: 5,
    modus: 'lidia',
    tempo: 64,
    akor: [
      [0, 1, 0, 1],
      [0, 1, 4, 1],
    ],
    iring: 'apung',
    lagu: 'celesta',
    alat: 'harp',
    basah: 0.44,
  },
  sepi: {
    arti: 'menunggu, hampir diam',
    geser: -3,
    modus: 'minor',
    tempo: 60,
    akor: [
      [0, 5, 0, 3],
      [0, 3, 0, 5],
    ],
    iring: 'diam',
    lagu: null,
    alat: 'felt_piano',
    basah: 0.44,
  },
  haru: {
    arti: 'dekat tanpa kata',
    geser: 5,
    modus: 'mayor',
    tempo: 68,
    akor: [
      [0, 4, 5, 3],
      [0, 2, 3, 4],
      [3, 4, 2, 5],
    ],
    iring: 'alun',
    lagu: 'felt_piano',
    alat: 'harp',
    basah: 0.36,
  },
  duka: {
    arti: 'kehilangan, menyesal',
    geser: -3,
    modus: 'minor',
    tempo: 58,
    akor: [
      [0, 5, 2, 6],
      [0, 3, 0, 4],
      [5, 3, 0, 4],
    ],
    iring: 'alun',
    lagu: 'felt_piano',
    alat: 'felt_piano',
    basah: 0.42,
  },
  megah: {
    arti: 'kedatangan, tekad, kemenangan',
    geser: 0,
    modus: 'mayor',
    tempo: 96,
    akor: [
      [0, 4, 5, 3],
      [0, 3, 5, 4],
      [5, 3, 0, 4],
    ],
    iring: 'baris',
    lagu: 'felt_piano',
    alat: 'pizzicato',
    basah: 0.26,
  },
  lega: {
    arti: 'masalah selesai, akor pulang',
    geser: 0,
    modus: 'mayor',
    tempo: 80,
    akor: [
      [0, 4, 5, 3],
      [3, 4, 0, 5],
      [0, 5, 3, 4],
    ],
    iring: 'alir',
    lagu: 'felt_piano',
    alat: 'harp',
    basah: 0.32,
  },
};
const GELAP = new Set(['tegang', 'mencekam', 'cemas', 'duka', 'kejar']);
export const AKSEN = {
  hentak: 'satu pukulan bersama: tabrakan, benda direbut',
  naik: 'desakan yang memuncak TEPAT di titik ini',
  henti: 'musik putus, dunia tetap berbunyi',
  mekar: 'akor terbuka: cahaya menyala, rahasia terungkap',
  lega: 'akor pulang yang dibiarkan berdering',
  jenaka: 'tiga nada penutup lelucon',
  turun: 'nada merosot mulai titik ini',
  gantung: 'semua berhenti kecuali satu nada tinggi',
};
export const TEMA = {
  buka: 'separuh pertama tema, terbuka',
  potong: 'hanya kepala temanya, lalu putus',
  tanya: 'tema yang berakhir menggantung',
  jawab: 'separuh penutup',
  utuh: 'tema lengkap yang pulang; simpan untuk penyelesaian',
  tidak: 'tanpa lagu, iringan saja',
};
// Kepala tema (satu birama), ekor terbuka, ekor bertanya, ekor menjawab: [derajat, lama ketuk]
const KEPALA = [
  [
    [0, 1],
    [2, 0.5],
    [4, 0.5],
    [7, 1.5],
    [5, 0.5],
  ],
  [
    [4, 1.5],
    [5, 0.5],
    [4, 1],
    [2, 1],
  ],
  [
    [0, 0.5],
    [1, 0.5],
    [2, 1],
    [4, 1.5],
    [2, 0.5],
  ],
  [
    [4, 0.5],
    [4, 0.5],
    [7, 1],
    [5, 1],
    [4, 1],
  ],
  [
    [2, 1],
    [1, 0.5],
    [2, 0.5],
    [5, 1.5],
    [4, 0.5],
  ],
  [
    [0, 1.5],
    [4, 0.5],
    [3, 1],
    [2, 1],
  ],
  [
    [7, 1],
    [5, 0.5],
    [4, 0.5],
    [5, 1],
    [2, 1],
  ],
];
const EKOR = [
    [
      [4, 1],
      [2, 0.5],
      [3, 0.5],
      [4, 2],
    ],
    [
      [6, 1],
      [5, 0.5],
      [3, 0.5],
      [4, 2],
    ],
    [
      [3, 0.5],
      [4, 0.5],
      [5, 1],
      [4, 2],
    ],
    [
      [2, 1.5],
      [3, 0.5],
      [4, 2],
    ],
  ],
  TANYA = [
    [
      [3, 1],
      [2, 0.5],
      [3, 0.5],
      [1, 2],
    ],
    [
      [2, 1],
      [0, 0.5],
      [2, 0.5],
      [1, 2],
    ],
    [
      [4, 0.5],
      [3, 0.5],
      [2, 1],
      [1, 2],
    ],
  ],
  JAWAB = [
    [
      [3, 1],
      [2, 0.5],
      [1, 0.5],
      [0, 2],
    ],
    [
      [2, 1],
      [1, 0.5],
      [-1, 0.5],
      [0, 2],
    ],
    [
      [1, 0.5],
      [2, 0.5],
      [1, 1],
      [0, 2],
    ],
  ];
/** Tema tokoh dari sebuah nama (nama sama, lagu sama), atau dari { buka, tanya, jawab } tulisan sendiri: tiap bagian daftar birama, tiap birama [[derajat, ketuk], ...]. */
export function temaDari(x) {
  if (x && typeof x === 'object') {
    for (const k of ['buka', 'tanya', 'jawab'])
      if (!Array.isArray(x[k]?.[0]?.[0]))
        throw new Error(`MUSIC.tema.${k} harus daftar birama, misalnya [[[0, 1], [2, 1], [4, 2]], [[5, 2], [4, 2]]]`);
    return x;
  }
  const h = benih('tema', x ?? 'film'),
    K = KEPALA[h % KEPALA.length],
    pindah = (h >>> 8) & 1 ? -1 : 1;
  return {
    buka: [K, EKOR[(h >>> 4) % EKOR.length]],
    tanya: [K.map(([d, n]) => [d + pindah, n]), TANYA[(h >>> 12) % TANYA.length]],
    jawab: [K.map(([d, n], i) => [i > 2 ? d - 1 : d, n]), JAWAB[(h >>> 16) % JAWAB.length]],
  };
}

// ---------- 3. Rencana ----------
/** Periksa dan lengkapi MUSIC gaya 'skor'. Melempar galat yang menyebut pilihan yang ada; peringatan penyutradaraan dikembalikan. */
export function bacaSkor(M, durasi) {
  const ingat = [],
    salah = (s) => {
      throw new Error('MUSIC: ' + s);
    };
  if (!M.bagian?.length) salah(`gaya 'skor' perlu bagian: [{ a, b, suasana, energi: [0.2, 0.6], kenapa }]. Suasana: ${Object.keys(RASA)}`);
  const from = M.from ?? M.bagian[0].a ?? 0,
    to = Math.min(durasi, M.to ?? durasi);
  const B = [...M.bagian]
    .sort((p, q) => p.a - q.a)
    .map((b, i, S) => {
      if (!RASA[b.suasana]) salah(`suasana "${b.suasana}" tidak ada. Pilihan: ${Object.keys(RASA)}`);
      if (b.tema !== undefined && !TEMA[b.tema])
        salah(`tema bagian "${b.tema}" tidak ada. Pilihan: ${Object.keys(TEMA)} (nama tokohnya ditulis di MUSIC.tema)`);
      const e = typeof b.energi === 'number' ? [b.energi, b.energi] : (b.energi ?? [0.4, 0.4]);
      if (e.length !== 2 || !e.every((v) => v >= 0 && v <= 1)) salah(`energi bagian ${i + 1} harus [awal, akhir] antara 0 dan 1`);
      const a = Math.max(from, b.a ?? from),
        z = Math.min(to, S[i + 1]?.a ?? Infinity, b.b ?? Infinity);
      if (!(z - a > 0.4)) salah(`bagian ${i + 1} (${b.suasana}) kosong: ${a} sampai ${z}`);
      if (!b.kenapa) ingat.push(`bagian ${i + 1} (${b.suasana}) belum punya "kenapa": alasan dari cerita`);
      return {
        ...b,
        a,
        b: z,
        e,
        R: {
          ...RASA[b.suasana],
          ...Object.fromEntries(['tempo', 'lagu', 'alat', 'iring'].filter((k) => b[k] !== undefined).map((k) => [k, b[k]])),
        },
      };
    });
  const ada = B.findLastIndex((b) => !GELAP.has(b.suasana) && b.suasana !== 'sepi'),
    selesai = ada === B.length - 1;
  B.forEach((b, i) => {
    b.tema ??=
      b.R.lagu === null || b.suasana === 'mencekam'
        ? 'tidak'
        : i === B.length - 1 && B.length > 1 && selesai
          ? 'utuh'
          : i === 0 && B.length > 1
            ? 'buka'
            : b.suasana === 'kejar' || b.suasana === 'tegang'
              ? 'potong'
              : i > B.length / 2
                ? 'tanya'
                : 'potong';
  });
  const K = (M.aksen ?? [])
      .map(([t, jenis, sebab, o = {}]) => {
        if (!AKSEN[jenis]) salah(`aksen "${jenis}" di ${t} tidak ada. Pilihan: ${Object.keys(AKSEN)}`);
        if (!sebab) ingat.push(`aksen ${jenis} di ${t} belum punya sebab`);
        return { t, jenis, sebab, kuat: o.kuat ?? 0.7, lama: o.lama ?? { henti: 0.8, gantung: 1, naik: 0.9, turun: 0.8 }[jenis] ?? 0 };
      })
      .sort((p, q) => p.t - q.t),
    H = (M.hening ?? M.diam ?? []).map(([a, b]) => [a, b]);
  B.forEach((b, i) => {
    if (b.b - b.a > 14)
      ingat.push(`bagian ${i + 1} (${b.suasana}) ${(b.b - b.a).toFixed(1)} dtk tanpa perubahan; pecah di perubahan cerita terdekat`);
    const p = B[i - 1];
    if (p && p.suasana === b.suasana && Math.abs(p.e[1] - b.e[0]) < 0.12)
      ingat.push(`bagian ${i} dan ${i + 1} sama-sama ${b.suasana} dengan energi serupa`);
    if (['utuh', 'jawab'].includes(b.tema) && b.a < durasi * 0.5)
      ingat.push(`tema "${b.tema}" di ${b.a} muncul terlalu awal; simpan sampai masalahnya selesai`);
  });
  if (durasi > 12 && !H.length && !K.some((k) => k.jenis === 'henti' || k.jenis === 'gantung') && !B.some((b) => b.suasana === 'sepi'))
    ingat.push('tidak ada satu pun jeda musik; hening di dekat kejadian terbesar membuatnya terasa');
  if (K.length > Math.max(3, durasi / 1.6)) ingat.push(`${K.length} aksen terlalu rapat; paling banyak satu per 1,6 dtk`);
  return {
    B,
    K,
    H,
    from,
    to,
    tema: temaDari(M.tema),
    dasar: 62 + (((M.nada ? NADA_DASAR.indexOf(M.nada) : [2, 0, 5, 7, 4][benih('dasar', M.tema ?? '') % 5]) - 2 + 18) % 12) - 6,
    benih: benih('skor', M.benih ?? 0, typeof M.tema === 'string' ? M.tema : ''),
    ingat,
  };
}
/** Birama untuk satu bagian: sambungan (aksen, tepi hening) selalu jatuh di ketukan pertama. Tempo boleh bergeser beberapa persen. */
function birama(b, titik) {
  const J = [b.a],
    bpm0 = b.R.tempo;
  for (const t of titik) if (t - J.at(-1) > 48 / bpm0 && b.b - t > 40 / bpm0) J.push(t);
  J.push(b.b);
  const S = J.slice(1).map((z, i) => [J[i], z]),
    bulat = (x) => (x < 6 ? Math.max(1, Math.round(x * 2) / 2) : Math.round(x));
  let best;
  for (let k = -16; k <= 16; k++) {
    const bpm = bpm0 * (1 + k * 0.005),
      biaya =
        S.reduce((q, [p, z]) => {
          const x = ((z - p) * bpm) / 60;
          return q + (z - p) * Math.abs(bulat(x) / x - 1);
        }, 0) /
          (b.b - b.a) +
        Math.abs(k) * 0.0016;
    if (!best || biaya < best[0]) best = [biaya, bpm];
  }
  const O = [];
  for (const [p, z] of S) {
    const n = bulat(((z - p) * best[1]) / 60),
      P = [];
    let s = n;
    while (s > 0) {
      if (s >= 8 || s === 4) {
        P.push(4);
        s -= 4;
      } else if (s > 4 && s < 6) {
        P.push(s);
        s = 0;
      } else if (s > 4) {
        P.push(4);
        s -= 4;
      } else {
        P.push(s);
        s = 0;
      }
    }
    let q = 0;
    for (const m of P) {
      O.push({ n: m, t0: p + ((z - p) * q) / n, t1: p + ((z - p) * (q + m)) / n, sambung: q === 0 });
      q += m;
    }
  }
  return O;
}
/** Suara akor yang bergerak sesedikit mungkin dari akor sebelumnya. */
function susun(kelas, lama, lo, hi, r) {
  const K = kelas.map((m) => {
    const o = [];
    for (let v = m - 48; v <= hi; v += 12) if (v >= lo) o.push(v);
    return o;
  });
  let best;
  const coba = (i, V) => {
    if (i === K.length) {
      const s = [...V].sort((a, b) => a - b);
      let c = r() * 1.5 + (s.at(-1) - s[0] > 16 ? 8 : 0) + (s[1] - s[0] < 3 ? 4 : 0);
      if (lama)
        s.forEach((v, j) => {
          c += Math.abs(v - (lama[j] ?? v));
        });
      else c += Math.abs(s[1] - (lo + hi) / 2);
      if (!best || c < best[0]) best = [c, s];
      return;
    }
    for (const v of K[i]) coba(i + 1, [...V, v]);
  };
  coba(0, []);
  return best[1];
}
/** Rencana -> daftar nada: { t, alat, midi | pukul, v, d, pan, lapis }. ucap: [[a, b]] saat orang bicara; lagu mengalah di situ. */
export function gubah(M, { durasi, ucap = [] }) {
  const P = bacaSkor(M, durasi),
    { B, K, H, tema } = P,
    r = rng(P.benih),
    N = [],
    lap = [],
    semua = [],
    bicara = (t) => ucap.some(([a, b]) => t > a - 0.12 && t < b),
    pilih = (L) => L[Math.floor(r() * L.length) % L.length];
  let lama = null,
    basLama = null,
    akorLama = '',
    melPusat = 4;
  const titikDi = (b) =>
    [...new Set([...K.flatMap((k) => (['henti', 'gantung'].includes(k.jenis) ? [k.t, k.t + k.lama] : [k.t])), ...H.flat()])]
      .filter((t) => t > b.a + 0.05 && t < b.b - 0.05)
      .sort((p, q) => p - q);
  B.forEach((b, ib) => {
    const { R } = b,
      sk = MODUS[R.modus],
      o = P.dasar + R.geser,
      G = birama(b, titikDi(b)),
      nB = G.length,
      lanjut = B[ib + 1],
      tutup = ['utuh', 'jawab'].includes(b.tema) || (!lanjut && !GELAP.has(b.suasana));
    const nada = (d, c = 0) =>
      o + sk[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) + (R.modus === 'minor' && c === 4 && ((d % 7) + 7) % 7 === 6 ? 1 : 0);
    // frasa: empat birama, atau dua bila sisanya pendek
    for (let i = 0, f = 0; i < nB; f++) {
      const p = nB - i >= 6 || nB - i === 4 ? 4 : nB - i >= 4 ? 2 : nB - i;
      for (let k = 0; k < p; k++) Object.assign(G[i + k], { f, k, p });
      i += p;
    }
    // birama tema: ditaruh di awal (buka) atau diselesaikan tepat di akhir bagian (tanya, jawab, utuh)
    const T = {
      buka: tema.buka,
      potong: null,
      tanya: [...tema.buka, ...tema.tanya],
      jawab: tema.jawab,
      utuh: [...tema.buka, ...tema.jawab],
    }[b.tema];
    let isi = T;
    if (T && T.length > nB) isi = nB >= 2 ? T.slice(-2) : T.slice(-1);
    const awalT = !isi ? 0 : b.tema === 'buka' ? 0 : nB - isi.length;
    isi?.forEach((x, i) => {
      G[awalT + i].lagu = x;
    });
    if (b.tema === 'potong')
      G.forEach((g) => {
        if (g.k === 0)
          g.lagu = tema.buka[0]
            .slice(0, g.f % 2 ? 3 : 4)
            .map(([d, n], i, S) => [d + (g.f ? pilih([-2, -1, 1, 2]) : 0), i === S.length - 1 ? Math.min(n, 0.5) : n]);
      });
    // jalan akor: birama bertema diselaraskan dengan nadanya, sisanya dari kosakata suasana, lalu kadens di ujung frasa
    let jalan;
    G.forEach((g, i) => {
      if (g.k === 0) {
        const pil = R.akor.filter((x) => x.join() !== akorLama);
        jalan = pilih(pil.length ? pil : R.akor);
        akorLama = jalan.join();
      }
      g.c = jalan[g.k % jalan.length];
      if (g.lagu && b.tema !== 'potong') {
        let q = 0;
        const w = g.lagu.map(([d, n]) => {
            const x = [((d % 7) + 7) % 7, n * (q % 2 === 0 ? 1.6 : 1)];
            q += n;
            return x;
          }),
          nilai = (c) =>
            w.reduce((s, [d, u]) => s + ([0, 2, 4].includes((d - c + 7) % 7) ? u : 0), 0) +
            { 0: 0.5, 3: 0.4, 4: 0.35, 5: 0.3, 1: 0.15 }[c] +
            (c === G[i - 1]?.c ? -0.6 : 0);
        g.c = [0, 3, 4, 5, 1].reduce((x, y) => (nilai(y) > nilai(x) ? y : x));
      }
      if (g.k === g.p - 1 && g.p > 1 && i < nB - 1 && !(g.lagu && isi)) g.c = R.modus === 'dorian' ? 6 : R.modus === 'frigia' ? 1 : 4;
    });
    const akhir = G[nB - 1],
      sblm = G[nB - 2];
    let kadens = 'terbuka';
    if (tutup) {
      akhir.c = 0;
      if (sblm) sblm.c = 4;
      kadens = 'pulang';
    } else if (lanjut && nB > 1 && !GELAP.has(b.suasana) && GELAP.has(lanjut.suasana)) {
      sblm.c = 4;
      akhir.c = 5;
      kadens = 'tipuan';
    } else if (lanjut && nB > 1 && R.modus !== 'frigia' && R.modus !== 'lidia') {
      akhir.c = R.modus === 'dorian' ? 6 : 4;
      kadens = 'setengah';
    }
    G.forEach((g, i) => {
      const e = lerp(b.e[0], b.e[1], nB > 1 ? i / (nB - 1) : 0.5),
        rit =
          (g.k === g.p - 1 && ['alir', 'alun', 'renggang', 'apung', 'diam'].includes(R.iring) ? 0.07 : 0) +
          (tutup && i === nB - 1 ? 0.1 : 0),
        W = (q) => {
          const u = q / g.n;
          return u >= 1 ? g.t1 : g.t0 + (g.t1 - g.t0) * (u + rit * u * (u - 1));
        },
        L = (q, n) => W(Math.min(g.n, q + n)) - W(q) + (Math.max(0, q + n - g.n) * (g.t1 - g.t0)) / g.n,
        lengkung = 0.92 + 0.13 * Math.sin((Math.PI * (g.k + 0.6)) / g.p),
        c = g.c,
        sunyi =
          H.some(([a, z]) => g.t0 > a - 0.03 && g.t0 < z - 0.03) ||
          K.some((k) => ['henti', 'gantung'].includes(k.jenis) && g.t0 > k.t - 0.03 && g.t0 < k.t + k.lama - 0.03);
      if (sunyi) return;
      const tri = [c, c + 2, c + 4].map((d) => nada(d, c)),
        warna =
          ['haru', 'melayang', 'hangat'].includes(b.suasana) && r() < 0.35 && c !== 4
            ? [nada(c, c), nada(c + 2, c), nada(c + (b.suasana === 'melayang' ? 6 : 8), c)]
            : tri,
        V = susun(warna, lama, 53, 74, r);
      lama = V;
      const naikan = [...V, ...V.map((m) => m + 12)];
      let bas = nada(c, c) - 24;
      if (basLama && r() < 0.3 && !(tutup && i === nB - 1) && c !== 0) {
        const t3 = nada(c + 2, c) - 24;
        if (Math.abs(t3 - basLama) <= 2) bas = t3;
      }
      while (bas < 34) bas += 12;
      while (bas > 50) bas -= 12;
      basLama = bas;
      const cBrk = G[i + 1]?.c,
        dekat = bicara(g.t0 + 0.2) ? 0.82 : 1;
      let pilihan;
      for (let coba = 0; coba < 7; coba++) {
        const X = [],
          g1 = (dq, alat, midi, v, n, pan, lapis = 'iring') => {
            if (dq < g.n - 1e-6 && dq >= 0) X.push({ dq, alat, midi: Math.round(midi), v: v * lengkung * dekat, n, pan, lapis });
          },
          pk = (dq, pukul, v, pan = 0) => {
            if (dq < g.n - 1e-6) X.push({ dq, pukul, v: v * lengkung * dekat, n: 9, pan, lapis: 'ketuk' });
          };
        IRING[R.iring]({
          g: g1,
          pk,
          n: g.n,
          e,
          V,
          naikan,
          bas,
          r,
          pilih,
          alat: R.alat,
          i,
          k: g.k,
          p: g.p,
          tutup: tutup && i === nB - 1,
          mayor: R.modus === 'mayor',
          bawah: nada(c - 1, c) - 24,
          nada: (d) => nada(d, c),
          c,
        });
        if (e > 0.42 && cBrk !== undefined && cBrk !== c && g.n >= 4 && r() < 0.55 && !['diam', 'apung', 'dengung'].includes(R.iring)) {
          const tuju = nada(cBrk) - 24,
            dr = X.some((x) => x.lapis === 'bas');
          if (dr)
            g1(
              g.n - 0.5,
              'upright_bass',
              bas + clamp(Math.round(((((tuju - bas) % 12) + 12) % 12) / 2), 1, 5) * (tuju < bas ? -1 : 1),
              0.3 + 0.2 * e,
              0.45,
              0,
              'bas',
            );
        }
        const tanda = new Set(X.map((x) => `${x.dq.toFixed(2)}|${x.alat ?? x.pukul}|${x.midi ?? ''}`)),
          sama = semua
            .slice(-12)
            .reduce((m, s) => Math.max(m, [...tanda].filter((q) => s.has(q)).length / Math.max(1, tanda.size, s.size)), 0);
        if (!pilihan || sama < pilihan.sama) pilihan = { X, tanda, sama };
        if (sama < 0.4) break;
      }
      semua.push(pilihan.tanda);
      // lagu: tema bila gilirannya, selain itu pengembangan dari kepala tema (urutan, balikan, geser irama) dan napas di ujung frasa
      let lagu = null;
      if (R.lagu && b.tema !== 'tidak') {
        if (g.lagu) lagu = g.lagu.map((x) => [...x]);
        else if (g.k !== g.p - 1 || (g.p === 2 && r() < 0.4)) {
          const k0 = tema.buka[0],
            arah = pilih([1, 1, -1]),
            potong = e < 0.35 ? 3 : k0.length,
            asal = k0[0][0],
            tuju = [c, c + 2, c + 4]
              .map((d) => d + 7 * Math.round((melPusat - d) / 7))
              .reduce((p, q) => (Math.abs(q - melPusat) < Math.abs(p - melPusat) ? q : p));
          lagu = k0.slice(0, potong).map(([d, n]) => [tuju + arah * (d - asal), n]);
          const op = Math.floor(r() * 5);
          if (op === 1) lagu.unshift([null, 0.5]);
          else if (op === 2 && lagu.length > 2) [lagu[0][1], lagu[1][1]] = [lagu[1][1], lagu[0][1]];
          else if (op === 3) {
            const j = lagu.findIndex(([, n]) => n >= 1);
            if (j >= 0) {
              const [d, n] = lagu[j];
              lagu.splice(j, 1, [d, n / 2], [d + pilih([-1, 1]), n / 2]);
            }
          } else if (op === 4) lagu[lagu.length - 1][1] += 0.5;
          melPusat = clamp(melPusat + pilih([-1, 0, 1, 1]), 2, 7);
          if (r() < 0.14) lagu = null;
        } else if (g.p > 2 && r() < 0.5) lagu = [[pilih([c, c + 2, c + 4]), Math.min(2, g.n)]];
      }
      if (lagu) {
        let q = 0;
        const tinggi = ['marimba', 'celesta', 'pizzicato'].includes(R.lagu) ? 12 : 0;
        lagu.forEach(([d, n], j) => {
          if (d !== null && q < g.n - 1e-6) {
            if (!g.lagu && q % 2 === 0 && n >= 1 && ![0, 2, 4].includes((((d - c) % 7) + 7) % 7))
              d += [0, 2, 4].includes((((d + 1 - c) % 7) + 7) % 7) ? 1 : -1;
            let m = nada(d, c) + tinggi;
            while (m > 90) m -= 12;
            while (m < 59) m += 12;
            const t = W(q),
              diucap = bicara(t),
              kuat =
                (0.46 + 0.36 * e + (q === 0 ? 0.06 : 0) - (j === lagu.length - 1 ? 0.04 : 0)) *
                (diucap ? (b.tema === 'utuh' && g.lagu ? 0.45 : 0) : 1),
              nn = j === lagu.length - 1 && q + n < g.n && g.lagu ? g.n - q : n;
            if (kuat > 0) {
              N.push({
                t,
                alat: R.lagu,
                midi: m,
                v: kuat * lengkung,
                d: L(q, nn) * (R.lagu === 'pizzicato' ? 0.6 : 1.08),
                pan: 0.1,
                lapis: 'lagu',
              });
              if (e > 0.62 && g.lagu && !diucap)
                N.push({
                  t,
                  alat: R.lagu === 'harp' ? 'celesta' : 'harp',
                  midi: m + 12,
                  v: kuat * 0.45,
                  d: L(q, nn),
                  pan: -0.28,
                  lapis: 'lagu',
                });
              if (e > 0.72 && g.lagu && n >= 1 && !diucap)
                N.push({ t, alat: 'string_pad', midi: m, v: kuat * 0.42, d: L(q, nn), pan: 0.3, lapis: 'alas' });
            }
          }
          q += n;
        });
      }
      for (const x of pilihan.X) N.push({ ...x, t: W(x.dq), d: x.pukul ? 9 : Math.max(0.08, L(x.dq, x.n)), dq: undefined, n: undefined });
      if (lanjut && i === nB - 1 && lanjut.e[0] > e + 0.12 && g.n >= 3 && !['diam', 'apung', 'dengung'].includes(R.iring)) {
        const F = pilih([
          [1, 0.75, 0.5, 0.25],
          [1, 0.5, 0.25],
          [1.5, 1, 0.75, 0.5, 0.25],
        ]);
        F.forEach((q, j) =>
          N.push({
            t: W(g.n - q),
            pukul: j % 2 || j > 2 ? 'bongo-tinggi' : 'bongo-rendah',
            v: 0.3 + 0.09 * j,
            d: 9,
            pan: -0.25 + 0.1 * j,
            lapis: 'ketuk',
          }),
        );
      }
    });
    lap.push({
      suasana: b.suasana,
      a: +b.a.toFixed(2),
      b: +b.b.toFixed(2),
      energi: b.e,
      tema: b.tema,
      birama: nB,
      bpm: G.map((g) => Math.round((g.n * 600) / (g.t1 - g.t0)) / 10).filter((v, i, S) => S.indexOf(v) === i),
      kadens,
      akor: G.map((g) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][g.c]).join(' '),
      kenapa: b.kenapa,
      garis: G.map((g) => +g.t0.toFixed(4)),
    });
  });
  for (const k of K) aksen(k, B.findLast((b) => b.a <= k.t + 1e-6) ?? B[0], P, N, r);
  for (const [a, z] of H) putus(N, a, z);
  return {
    nada: N.filter((n) => n.v > 0.02 && n.t < P.to).sort((p, q) => p.t - q.t),
    laporan: { bagian: lap, aksen: K, hening: H, ingat: P.ingat },
    rencana: P,
  };
}
const putus = (N, a, z) => {
  for (const n of N) {
    if (n.t >= a - 0.02 && n.t < z - 0.02) n.v = 0;
    else if (n.t < a && n.t + n.d > a) {
      n.d = a - n.t;
      n.putus = true;
    }
  }
};

// ---------- 4. Iringan ----------
/** Tiap iringan menulis satu birama. Isian, bobot, dan irama dipilih ulang tiap birama; birama yang terlalu mirip 12 birama terakhir ditulis lagi. */
const IRING = {
  alir({ g, n, e, V, naikan, bas, pilih, r, alat, tutup }) {
    if (tutup) {
      [bas, ...V].forEach((m, i) => g(i * 0.18, i ? alat : 'felt_piano', m, 0.42 + 0.2 * e, n, -0.3 + 0.2 * i));
      return e > 0.35 ? V.slice(0, 2).forEach((m, i) => g(0, 'string_pad', m, 0.26 + 0.2 * e, n, i - 0.5, 'alas')) : undefined;
    }
    const P = pilih([
        [0, 1, 2, 3, 2, 1, 2, 1],
        [0, 2, 1, 3, 2, 4, 3, 1],
        [0, 1, 3, 2, 4, 2, 3, 1],
        [0, 2, 3, 1, 4, 3, 2, 3],
        [1, 0, 2, 1, 3, 2, 4, 2],
        [0, 3, 2, 1, 2, 3, 4, 5],
      ]),
      lubang = 1 + Math.floor(r() * 7),
      ke = pilih([0, 4]);
    for (let k = 0; k < n * 2; k++) {
      if (e < 0.35 && k % 2 && r() < 0.8) continue;
      if (k % 8 === lubang && e < 0.8) continue;
      g(k / 2, alat, naikan[P[k % 8]], 0.3 + 0.26 * e + (k % 8 === ke ? 0.09 : 0) + 0.06 * (r() - 0.5), 1.6, -0.34 + 0.12 * P[k % 8]);
    }
    if (e > 0.22) {
      g(0, 'upright_bass', bas, 0.42 + 0.2 * e, 1.9, 0, 'bas');
      const l = pilih([
        [2, 7],
        [2.5, 0],
        [3, 7],
        [2, 0],
      ]);
      if (e > 0.45) g(l[0], 'upright_bass', bas + l[1], 0.34 + 0.18 * e, 1.3, 0, 'bas');
    }
    if (e > 0.42)
      pilih([
        [0, 1],
        [1, 2],
        [0, 2],
      ]).forEach((j, i) => g(0, 'string_pad', V[j], 0.2 + 0.24 * e, n, i ? 0.42 : -0.42, 'alas'));
  },
  jinjit({ g, pk, n, e, V, bas, pilih, r, alat, k, p }) {
    const geser2 = pilih([0, 0, 0.5]),
      kosong = Math.floor(r() * 4);
    for (let q = 0; q < n; q++) {
      if (q % 2 === 0) g(q, 'pizzicato', bas + (q % 4 ? pilih([7, 7, -5, 12]) : 0), 0.46 + 0.24 * e, 0.5, -0.12, 'bas');
      else if (q !== kosong || e > 0.6) {
        const h = q === 3 ? geser2 : 0;
        pilih([
          [0, 2],
          [1, 2],
          [0, 1],
        ]).forEach((j, i) => g(q + h, alat, V[j], 0.3 + 0.22 * e, 0.35, i ? 0.35 : -0.35));
        if (r() < 0.25 + 0.3 * e) g(q + 0.5, alat, V[pilih([0, 1, 2])] + 12, 0.24 + 0.2 * e, 0.3, 0.2);
      }
    }
    if (e > 0.4) for (let q = 0.5; q < n; q++) if (r() < 0.65) pk(q, 'kayu', 0.16 + 0.2 * e, q % 2 > 1 ? 0.35 : 0.1);
    if (e > 0.55) {
      pk(0, 'cajon-bas', 0.3 + 0.3 * e);
      if (k === p - 1) [n - 1, n - 0.5].forEach((q, i) => pk(q, i ? 'bongo-tinggi' : 'bongo-rendah', 0.28 + 0.2 * e, -0.3));
    }
  },
  pacu({ g, pk, n, e, V, bas, pilih, r, alat, k, p, naikan }) {
    const kel = pilih([
        [3, 3, 2],
        [3, 2, 3],
        [2, 3, 3],
        [4, 4],
        [3, 3, 2],
      ]),
      tekan = new Set();
    let s = 0;
    for (const q of kel) {
      tekan.add(s);
      s += q;
    }
    const U = pilih([
      [0, 0, 2, 0, 1, 0, 2, 1],
      [0, 2, 1, 2, 0, 3, 1, 2],
      [0, 0, 1, 0, 2, 1, 0, 3],
      [0, 1, 2, 3, 2, 1, 0, 1],
      [0, 0, 3, 0, 2, 0, 1, 0],
    ]);
    for (let h = 0; h < n * 2; h++) {
      const t = tekan.has(h % 8);
      if (!t && r() < 0.08) continue;
      g(h / 2, alat, naikan[U[h % 8]] - 12, 0.34 + 0.28 * e + (t ? 0.16 : 0), 0.32, -0.28 + 0.05 * h);
      if (e > 0.25) pk(h / 2, 'kocok', 0.12 + 0.18 * e + (h % 2 ? 0.08 : 0) - 0.05 * r(), 0.35);
      if (e > 0.4 && t) pk(h / 2, 'cajon-bas', 0.36 + 0.34 * e);
      if (e > 0.4 && h % 4 === 2) pk(h / 2, 'cajon-tepi', 0.28 + 0.34 * e, 0.1);
      if (e > 0.7 && r() < 0.3) pk(h / 2 + 0.25, pilih(['bongo-tinggi', 'bongo-rendah']), 0.2 + 0.2 * e, -0.35);
    }
    for (const h of tekan) g(h / 2, 'upright_bass', bas + (h && r() < 0.35 ? pilih([7, 12]) : 0), 0.48 + 0.26 * e, 0.7, 0, 'bas');
    if (e > 0.6) V.slice(1).forEach((m, i) => g(0, 'string_pad', m, 0.18 + 0.22 * e, n, i ? 0.4 : -0.4, 'alas'));
    if (e > 0.5 && k === 0) pk(0, 'timpani', 0.3 + 0.35 * e);
    if (k === p - 1 && e > 0.45)
      pilih([
        [1, 0.75, 0.5, 0.25],
        [1.5, 1, 0.5, 0.25],
        [0.75, 0.5, 0.25],
      ]).forEach((q, i) => pk(n - q, i % 2 ? 'bongo-tinggi' : 'bongo-rendah', 0.3 + 0.24 * e + 0.05 * i, -0.3 + 0.15 * i));
  },
  detak({ g, pk, n, e, V, bas, pilih, r, alat, k, i }) {
    const rapat = e > 0.55 ? 0.5 : 1,
      U = pilih([
        [0, 1, 0, 2],
        [1, 0, 2, 0],
        [0, 2, 1, 2],
        [2, 1, 0, 1],
      ]),
      lewat = Math.floor(r() * 4);
    for (let q = 0, h = 0; q < n; q += rapat, h++) {
      g(q, 'pizzicato', bas + (h % 4 === 3 && r() < 0.4 ? 12 : 0), 0.32 + 0.32 * e + (q === 0 ? 0.1 : 0), 0.4, -0.1, 'bas');
      if (h % 4 !== lewat) g(q + rapat / 2, alat, V[U[h % 4]] + (r() < 0.14 ? 1 : 0), 0.2 + 0.26 * e, 0.3, 0.32);
      if (e > 0.35 && r() < 0.8) pk(q + (h % 2 ? rapat / 2 : 0), 'kayu', 0.1 + 0.16 * e, 0.45);
    }
    g(0, 'felt_piano', bas, 0.4 + 0.28 * e, n, 0, 'bas');
    g(0, 'string_pad', V[pilih([0, 1])], 0.18 + 0.26 * e, n, 0.3, 'alas');
    if (e > 0.5) g(n / 2, 'string_pad', V[2] + (i % 2 ? 1 : 0), 0.14 + 0.24 * e, n / 2, -0.4, 'alas');
    if (e > 0.45 && k % 2 === 0) {
      pk(0, 'timpani', 0.22 + 0.3 * e);
      if (r() < 0.5) pk(n - 0.5, 'timpani', 0.14 + 0.2 * e);
    }
  },
  renggang({ g, pk, n, e, V, naikan, bas, pilih, r, alat }) {
    g(pilih([0, 0, 0.5]), alat === 'harp' ? 'felt_piano' : 'upright_bass', bas, 0.36 + 0.2 * e, n * 0.9, -0.1, 'bas');
    const Q = [1, 1.5, 2, 2.5, 3, 3.5].sort(() => r() - 0.5).slice(0, e < 0.4 ? 2 : e < 0.65 ? 3 : 4);
    Q.forEach((q) => g(q, alat, pilih(naikan.slice(1, 5)), 0.24 + 0.24 * e + 0.06 * r(), 1.3, 0.1 + 0.3 * r()));
    if (alat === 'harp' || e > 0.5) g(0, 'string_pad', V[pilih([0, 1, 2])], 0.16 + 0.22 * e, n, 0.35, 'alas');
    if (alat !== 'harp' && e > 0.45) pilih([[1.5], [2.5, 3], [0.5, 2]]).forEach((q) => pk(q, 'kayu', 0.14 + 0.18 * e, -0.35));
  },
  apung({ g, n, e, V, naikan, pilih, r, alat }) {
    V.forEach((m, i) => g(0, 'string_pad', m, 0.24 + 0.2 * e, n, i * 0.45 - 0.45, 'alas'));
    let q = pilih([0.5, 1, 0.25]);
    while (q < n - 0.4) {
      g(q, alat, pilih(naikan) + 12, 0.18 + 0.2 * e, 2, 0.8 * r() - 0.4);
      q += pilih([0.5, 0.75, 1]);
    }
  },
  alun({ g, n, e, V, bas, pilih, alat, tutup }) {
    g(0, 'felt_piano', bas, 0.38 + 0.2 * e, n, -0.15, 'bas');
    if (tutup) V.forEach((m, i) => g(0.12 * (i + 1), 'felt_piano', m, 0.34 + 0.18 * e, n, 0.1 * i));
    else {
      const Q = pilih([
          [1, 2, 3],
          [1, 1.5, 2.5],
          [0.5, 1.5, 3],
          [1, 2.5, 3],
          [1, 2, 2.5, 3.5],
        ]),
        U = pilih([
          [0, 1, 2, 1],
          [1, 2, 0, 2],
          [0, 2, 1, 0],
          [2, 1, 0, 1],
        ]);
      Q.forEach((q, i) => g(q, e < 0.45 ? 'felt_piano' : alat, V[U[i]], 0.26 + 0.22 * e, 2.2, -0.2 + 0.2 * i));
    }
    if (e > 0.32)
      pilih([
        [0, 1],
        [1, 2],
        [0, 2],
      ]).forEach((j, i) => g(0, 'string_pad', V[j], 0.18 + 0.24 * e, n, i ? 0.4 : -0.4, 'alas'));
    if (e > 0.6) g(2, 'upright_bass', bas, 0.3 + 0.2 * e, 1.8, 0, 'bas');
  },
  baris({ g, pk, n, e, V, bas, pilih, r, alat, k, p, tutup }) {
    g(0, 'upright_bass', bas, 0.5 + 0.24 * e, 1.6, 0, 'bas');
    g(0, 'felt_piano', bas, 0.4 + 0.24 * e, tutup ? n : 1.8, -0.1, 'bas');
    if (!tutup) g(2, 'upright_bass', bas + pilih([7, 0, -5]), 0.42 + 0.22 * e, 1.4, 0, 'bas');
    const Q = tutup
      ? [0]
      : pilih([
          [0, 1.5, 2, 3],
          [0, 1, 2, 2.5, 3],
          [0, 0.75, 1, 2, 3],
          [0, 1.5, 2, 3.5],
        ]);
    for (const q of Q)
      V.forEach((m, i) =>
        g(q, q === 0 && e > 0.5 ? 'felt_piano' : alat, m, 0.32 + 0.26 * e + (q === 0 ? 0.08 : 0), tutup ? n : 0.7, i * 0.3 - 0.3),
      );
    V.forEach((m, i) => g(0, 'string_pad', m, 0.2 + 0.28 * e, n, i * 0.4 - 0.4, 'alas'));
    if (e > 0.4) {
      pk(0, 'timpani', 0.3 + 0.4 * e);
      if (!tutup) {
        for (const q of [1, 3]) pk(q, 'cajon-tepi', 0.26 + 0.3 * e, 0.12);
        pk(pilih([2, 2.5, 1.5]), 'cajon-bas', 0.34 + 0.3 * e);
        if (r() < 0.5) pk(3.5, 'cajon-tepi', 0.16 + 0.16 * e, 0.2);
        if (k === p - 1) [0.75, 0.5, 0.25].forEach((q, i) => pk(n - q, 'timpani', 0.22 + 0.2 * e + 0.05 * i));
      }
    }
  },
  dengung({ g, pk, n, e, V, bas, pilih, r, i, nada }) {
    g(0, 'felt_piano', bas - (bas > 45 ? 12 : 0), 0.4 + 0.3 * e, n, -0.1, 'bas');
    g(0, 'string_pad', nada(0) - 12, 0.3 + 0.3 * e, n + 0.5, 0.25, 'alas');
    g(pilih([1, 2]), 'string_pad', V[0] + (i % 2 ? 1 : 0), 0.16 + 0.26 * e, n * 0.7, -0.35, 'alas');
    if (e > 0.5) g(n / 2, 'string_pad', V[2] + 1, 0.12 + 0.24 * e, n / 2, 0.45, 'alas');
    const d = pilih([0, 0, 0.5]);
    pk(d, 'timpani', 0.26 + 0.34 * e);
    pk(d + 0.5, 'timpani', 0.16 + 0.24 * e);
    if (r() < 0.6) g(pilih([1.5, 2.5, 3, 3.5]), 'felt_piano', V[pilih([0, 1])] - 12 + pilih([0, 1]), 0.24 + 0.24 * e, 1.6, 0.3);
    if (e > 0.6 && n >= 3) [0.75, 0.5, 0.25].forEach((q, j) => pk(n - q, 'timpani', 0.12 + 0.12 * e + 0.05 * j));
  },
  diam({ g, n, e, V, pilih, i, k, nada, tutup }) {
    if (i === 0 || k === 0) g(0, 'string_pad', nada(pilih([4, 0])), 0.18 + 0.2 * e, n * 2, 0.2, 'alas');
    g(tutup ? 0 : pilih([0, 1, 1.5, 2]), 'felt_piano', pilih([...V, V[0] + 12]), 0.24 + 0.2 * e, 3, 0.1);
    if (e > 0.3 && !tutup) g(pilih([2.5, 3]), 'felt_piano', pilih(V), 0.2 + 0.18 * e, 2, -0.1);
  },
};
/** Aksen: jatuh TEPAT di t (tanpa humanisasi). */
function aksen(k, b, P, N, r) {
  const o = P.dasar + b.R.geser,
    sk = MODUS[b.R.modus],
    d = (x) => o + sk[((x % 7) + 7) % 7] + 12 * Math.floor(x / 7),
    v = 0.5 + 0.45 * k.kuat,
    { t, jenis: j, lama: l } = k,
    n = (dt, alat, midi, g, lm, pan = 0) => N.push({ t: t + dt, alat, midi, v: g * v, d: lm, pan, lapis: 'aksen' }),
    pk = (dt, pukul, g, x = {}) => N.push({ t: t + dt, pukul, v: g * v, d: 9, pan: 0, lapis: 'aksen', ...x });
  if (j === 'henti' || j === 'gantung') putus(N, t, t + l);
  else if (['hentak', 'mekar', 'lega'].includes(j))
    for (const q of N)
      if (q.lapis !== 'aksen' && Math.abs(q.t - t) < 0.06) q.v *= 0.5;
      else if (q.lapis !== 'aksen' && q.t > t && q.t < t + 0.22) q.v *= 0.35;
  if (j === 'hentak') {
    [
      [0, -24, 0],
      [0, -12, -0.3],
      [2, 0, 0.3],
      [4, 0, -0.2],
      [7, 0, 0.2],
    ].forEach(([x, s, p]) => n(0, 'pizzicato', d(x) + s, 1, 0.45, p));
    n(0, 'felt_piano', d(0) - 24, 1, 0.9);
    [0, 4].forEach((x, i) => n(0, 'string_pad', d(x) - 12, 0.5, 0.4, i - 0.5));
    pk(0, 'timpani', 0.85);
    pk(0, 'cajon-bas', 0.85);
  } else if (j === 'naik') {
    const m = Math.max(5, Math.round(l / 0.075));
    for (let i = 0; i < m; i++) n(-l * (1 - (i / m) ** 0.8), 'harp', d(i - 2), 0.2 + (0.45 * i) / m, 1.1, -0.4 + (0.8 * i) / m);
    for (let i = 0; i < 6; i++) pk(-l * (1 - i / 6) ** 1.2, 'timpani', 0.14 + 0.07 * i);
    pk(0, 'simbal-naik', 0.5, { puncakDi: true });
  } else if (j === 'gantung') {
    n(0, 'string_pad', d(7) + 12, 0.36, l, 0.25);
    n(0, 'string_pad', d(4) + 12, 0.28, l, -0.25);
    n(0, 'celesta', d(7) + 12, 0.34, 2);
  } else if (j === 'turun') {
    const m = Math.max(5, Math.round(l / 0.09));
    for (let i = 0; i < m; i++)
      n(l * (i / m) ** 0.85, i % 2 ? 'pizzicato' : 'marimba', d(9) - i, 0.62 - (0.2 * i) / m, 0.25, 0.4 - (0.8 * i) / m);
  } else if (j === 'mekar') {
    [0, 4, 7, 9, 11, 14, 16].forEach((x, i) => n(0.045 * i, 'harp', d(x) - 12, 0.75 - 0.03 * i, 3, -0.4 + 0.12 * i));
    n(0, 'felt_piano', d(0) - 24, 0.7, 3);
    n(0, 'felt_piano', d(4) - 12, 0.5, 3);
    [4, 7, 9].forEach((x, i) => n(0.3 + 0.16 * i, 'celesta', d(x) + 12, 0.36, 2, 0.3 - 0.2 * i));
    [0, 2, 4].forEach((x, i) => n(0, 'string_pad', d(x), 0.36, 2.4, i * 0.4 - 0.4));
  } else if (j === 'jenaka') {
    [
      [0, 4, 0.7],
      [0.15, 3, 0.6],
      [0.42, 0, 0.9],
    ].forEach(([a, x, g], i) => n(a, 'pizzicato', d(x) - 12, g, 0.3, i * 0.2 - 0.2));
    pk(0.42, 'kayu', 0.55);
  } else if (j === 'lega')
    [-7, 0, 4, 7, 9, 11].forEach((x, i) => n(0.06 * i, i < 3 ? 'felt_piano' : 'harp', d(x) - 12, 0.62 - 0.04 * i, 4, -0.3 + 0.12 * i));
}

// ---------- 5. Memainkan ----------
/** MUSIC gaya 'skor' -> { stereo: [L, R], laporan, nada }. Keras tiap bagian mengikuti energinya (0 = -36 dB, 1 = -21 dB), jadi bagian tenang sungguh tenang. */
export function mainkan(M, { N, durasi = N / SR, ucap = [], bank = new Bank() }) {
  const { nada: S, laporan, rencana: P } = gubah(M, { durasi, ucap }),
    r = rng(P.benih ^ 0x51ce),
    y = [new Float32Array(N), new Float32Array(N)],
    kirim = new Float32Array(N),
    putaran = {};
  const versi = (p) => (putaran[p] = (putaran[p] ?? benih(p)) + 1 + Math.floor(r() * 2));
  bank.muat(S.map((n) => (n.pukul ? null : bank.terdekat(n.alat, n.midi)?.v)).filter(Boolean));
  bank.muat([...new Set(S.map((n) => n.pukul).filter(Boolean))].flatMap((p) => bank.isi.pukul[p] ?? []));
  const HUMAN = { lagu: [0.006, 0.007], bas: [-0.002, 0.004], ketuk: [0, 0.004], iring: [0.002, 0.008], alas: [-0.06, 0.012] };
  for (const n of S) {
    let x = n.pukul ? bank.pukul(n.pukul, versi(n.pukul)) : bank.nada(n.alat, n.midi);
    const pad = n.alat === 'string_pad',
      h = HUMAN[n.lapis],
      t = n.t + (h ? h[0] + h[1] * (r() + r() + r() - 1.5) : 0);
    let i0 = Math.round(t * SR);
    if (n.puncakDi) {
      let m = 0;
      for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > Math.abs(x[m])) m = i;
      i0 -= m;
    }
    const lepas = n.putus ? 0.05 : pad ? 0.5 : n.alat === 'harp' || n.alat === 'celesta' ? 0.45 : 0.16,
      mau = Math.round((n.d + lepas) * SR),
      m = Math.min(pad ? mau : x.length, mau),
      k = Math.min(m, Math.round(lepas * SR)),
      v = clamp(n.v * (h ? 0.95 + 0.1 * r() : 1), 0.03, 1),
      g = v ** 1.5,
      terang = clamp(0.3 + v, 0, 1),
      sudut = ((clamp(n.pan, -1, 1) + 1) * Math.PI) / 4,
      gl = g * Math.cos(sudut),
      gr = g * Math.sin(sudut),
      a1 = 1 - Math.exp((-TAU * 1500) / SR),
      X = x.length,
      silang = (0.7 * SR) | 0,
      lingkar = X - silang - ((0.8 * SR) | 0),
      masuk = pad ? 0.12 * SR : 1;
    let lp = 0;
    for (let i = 0; i < m; i++) {
      const q = i0 + i;
      let s;
      if (i < X) s = x[i];
      else {
        const u = (i - X) % lingkar;
        s = x[X - lingkar + u];
      }
      if (pad && i >= X - silang) {
        const w = (i - (X - silang)) % lingkar;
        if (w < silang) {
          const f = w / silang;
          s = (i < X ? x[i] : x[X - silang + w]) * Math.cos((f * Math.PI) / 2) + x[X - silang - lingkar + w] * Math.sin((f * Math.PI) / 2);
        } else s = x[X - silang - lingkar + w];
      }
      lp += a1 * (s - lp);
      s = terang * s + (1 - terang) * lp;
      if (i > m - k) s *= Math.cos((((i - m + k) / k) * Math.PI) / 2) ** 2;
      if (i < masuk) s *= i / masuk;
      if (q < 0 || q >= N) continue;
      y[0][q] += s * gl;
      y[1][q] += s * gr;
      kirim[q] += s * g * (n.lapis === 'bas' ? 0.25 : 1);
    }
  }
  // keras tiap bagian ditata ke energinya, lalu ruangan ditambahkan supaya ekornya melewati hening secara wajar
  const H = 480,
    E = new Float32Array(Math.ceil(N / H));
  let s = 0;
  const hp = [saring('hp', 90), saring('hp', 90)];
  for (let i = 0; i < N; i++) {
    const a = hp[0](y[0][i]),
      b = hp[1](y[1][i]);
    s += (a * a + b * b) / 2;
    if (i % H === H - 1) {
      E[(i / H) | 0] = s / H;
      s = 0;
    }
  }
  const T = [],
    V = [];
  for (const b of P.B) {
    const e = E.slice((b.a * SR) / H, (b.b * SR) / H)
        .filter((q) => q > 1e-9)
        .sort(),
      keras = e.length
        ? 10 * Math.log10(e.slice((e.length * 0.45) | 0).reduce((p, q) => p + q, 0) / Math.max(1, e.length - ((e.length * 0.45) | 0)))
        : -30,
      f = Math.min((b.b - b.a) / 4, 0.12);
    for (const [t, q] of [
      [b.a + f, b.e[0]],
      [b.b - f, b.e[1]],
    ]) {
      T.push(t);
      V.push(clamp(-36 + 15 * q - keras, -24, 14));
    }
  }
  for (let i = 0, j = 0, g = 1; i < N; i++) {
    if (i % 48 === 0) {
      const t = i / SR;
      while (j < T.length - 1 && t > T[j + 1]) j++;
      g = dB(t <= T[0] ? V[0] : j >= T.length - 1 ? V.at(-1) : lerp(V[j], V[j + 1], clamp((t - T[j]) / (T[j + 1] - T[j]))));
    }
    y[0][i] *= g;
    y[1][i] *= g;
    kirim[i] *= g;
  }
  const lamaT = P.B.reduce((q, b) => q + b.b - b.a, 0),
    basah = P.B.reduce((q, b) => q + b.R.basah * (b.b - b.a), 0) / lamaT;
  gema(kirim, y, { detik: 1.5, redup: 4200, kuat: basah });
  const pudar = Math.min(1.1, (P.to - P.from) / 4),
    a = (P.to - pudar) * SR;
  for (let i = Math.max(0, a | 0); i < N; i++) {
    const g = Math.cos((clamp((i - a) / (pudar * SR)) * Math.PI) / 2);
    y[0][i] *= g;
    y[1][i] *= g;
  }
  return { stereo: y, laporan, nada: S };
}
