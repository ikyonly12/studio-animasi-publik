// node tools/audio.mjs --scene X [--vo out/X-vo.wav] : bunyi dan musik dari CUE/EVENTS dan MUSIC adegan, dibuat lokal, lalu diseimbangkan, diukur, dan disetel ke -14 LUFS dengan puncak sejati di bawah -1 dBTP sesudah AAC.
// Keluar: X-dialog, X-efek, X-foley, X-suasana, X-musik, X-mix .wav dan X-bunyi.json (laporan tiap bunyi: terdengar, diangkat, tenggelam). Cara menulis CUE dan MUSIC: references/audio.md.
// Pilihan: --scene boleh jalur berkas .js; --lufs -14; --rumus (abaikan rekaman); --kontak (buka studio untuk membaca film.kontak(); tanpa ini dipakai KONTAK dari berkas adegan atau out/X-kontak.json bila ada).
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { resolve, join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rng, clamp, lerp, ramp } from '../engine/util.js';
import { SR, Bank, saring, gema, benih, dB, mainkan } from './skor.mjs';
const AKAR = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  keDb = (e) => 10 * Math.log10(e + 1e-12);
export const adegan = async (s) => {
  const f = /\.m?js$/.test(s) ? resolve(s) : join(AKAR, 'scenes', s + '.js');
  if (!existsSync(f)) throw new Error(`Adegan ${f} tidak ada`);
  return { nama: basename(f).replace(/\.m?js$/, ''), mod: await import(pathToFileURL(f)) };
};

// ---------- 1. Bunyi ----------
/** Bunyi rumus. Tiap panggilan menulis ke kanvasnya sendiri, dengan acak sendiri, jadi menambah satu bunyi tidak mengubah yang lain. */
function rumus(r) {
  const O = [],
    fx = O,
    nz = () => r() * 2 - 1;
  const add = (b, t, len, f, pan = 0) => {
    const s = Math.round(t * SR),
      n = Math.round(len * SR),
      v = new Float32Array(n);
    for (let i = 0; i < n; i++) v[i] = f(i / SR);
    O.push([s, v, Math.cos(((pan + 1) * Math.PI) / 4), Math.sin(((pan + 1) * Math.PI) / 4)]);
  };
  const bp = pita2,
    pluck = petik,
    drum = (b, t, g, f = 62, d = 7, pan = 0) => {
      const h = bp(900, 0.7);
      let w = 0;
      add(
        b,
        t,
        0.7,
        (x) => {
          w += (6.2832 * f * (1 + 1.4 * Math.exp(-x * 34))) / SR;
          return (Math.sin(w) * Math.exp(-x * d) + h(nz()) * 0.5 * Math.exp(-x * 60)) * g;
        },
        pan,
      );
    };
  /** Tenggorokan monster: denyut pita suara yang goyah acak (bukan getar sinus yang terdengar mesin), dua lipatan suara, napas yang mengikuti denyut, dan empat rongga yang bergerak. */
  const monster = (t, g, len, f0, naik, serak) => {
    const F = [saring('bp', 260, 1.8), 0, 0, saring('bp', 3100, 1.6)],
      A = bp(420, 2.4),
      B = bp(900, 2.8),
      C = bp(1900, 2.4);
    let w = 0,
      w2 = 0,
      goyah = 0,
      tuju = 0,
      keras = 1,
      kt = 1,
      sisa = 0;
    add(fx, t, len, (x) => {
      const u = x / len,
        e = Math.min(1, u / 0.18) ** 1.3 * Math.min(1, (1 - u) / 0.38) ** 1.2;
      if (sisa-- <= 0) {
        sisa = (SR / (f0 * 1.1)) | 0;
        tuju = nz();
        kt = 0.55 + 0.45 * r();
      }
      goyah += (tuju - goyah) * 0.0016;
      keras += (kt - keras) * 0.004;
      const f = f0 * (1 + (naik - 1) * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 0.22 * u) * (1 + 0.16 * goyah);
      w = (w + f / SR) % 1;
      w2 = (w2 + (f * 0.503) / SR) % 1;
      const buka = w < 0.42 ? Math.sin((Math.PI * w) / 0.42) ** 2 : 0,
        denyut = buka * 2.2 - 0.46 + 0.5 * (w2 < 0.3 ? Math.sin((Math.PI * w2) / 0.3) : 0) - 0.1,
        napas = nz() * serak * (0.35 + 0.9 * buka),
        src = (denyut + napas) * keras;
      return (
        (F[0](src) * 1.2 + A(src, 360 + 230 * e) * 1.5 + B(src, 760 + 380 * e) + C(src, 1700 + 500 * e) * 0.5 + F[3](napas) * 0.4) * e * g
      );
    });
  };
  const kerumun = (t, g, n, lo, hi, len, formant) => {
    for (let k = 0; k < n; k++) {
      const f0 = lo + r() * (hi - lo),
        q = r(),
        A = bp(formant[0] * (0.88 + 0.24 * q), 4),
        B = bp(formant[1] * (0.9 + 0.2 * q), 6),
        C = bp(2650 + 300 * q, 7),
        d = r() * 0.28,
        l = len * (0.75 + 0.5 * r()),
        vib = 4.6 + 1.6 * r(),
        fase = r() * 6;
      let w = 0,
        j = 0;
      add(
        fx,
        t + d,
        l,
        (x) => {
          const u = x / l;
          j += (nz() - j) * 0.002;
          w =
            (w +
              (f0 * (1 + 0.13 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 0.1 * u + 0.014 * Math.sin(6.2832 * vib * x + fase) + 0.5 * j)) /
                SR) %
            1;
          const s = (w < 0.5 ? Math.sin((Math.PI * w) / 0.5) ** 2 : 0) * 2 - 0.5 + nz() * 0.22;
          return (
            (A(s, formant[0] * (0.8 + 0.25 * Math.min(1, u * 4))) + B(s) * 0.6 + C(s) * 0.25) *
            Math.min(1, u / 0.12) *
            Math.min(1, (1 - u) / 0.4) ** 1.4 *
            g *
            0.2
          );
        },
        r() * 1.6 - 0.8,
      );
    }
  };
  const S = {
    hantam: (t, g) => {
      drum(fx, t, 0.75 * g, 48, 8);
      const f = bp(320, 0.6),
        h = bp(1700, 0.7);
      add(fx, t, 0.4, (x) => (f(nz()) * Math.exp(-x * 15) + h(nz()) * 0.35 * Math.exp(-x * 45)) * g * 0.75);
    },
    pecah: (t, g) => {
      for (let k = 0; k < 13; k++) {
        const fc = 380 + r() * 1500,
          f = bp(fc, 5),
          d = k * k * 0.0042 + r() * 0.03;
        add(
          fx,
          t + d,
          0.16,
          (x) => (f(nz()) * 1.6 + Math.sin(6.2832 * fc * 0.6 * x) * 0.25) * Math.exp(-x * 42) * g * (0.6 - k * 0.03),
          r() * 1.4 - 0.7,
        );
      }
    },
    pedang: (t, g) => {
      for (const [f, k, d] of [
        [1240, 1, 4],
        [2067, 0.8, 5],
        [3390, 0.6, 6.5],
        [4710, 0.35, 9],
        [6120, 0.2, 13],
      ])
        add(fx, t, 1.3, (x) => Math.sin(6.2832 * f * x + 0.6 * Math.sin(x * 40)) * Math.exp(-x * d) * k * g * 0.11, 0.2);
      const h = bp(5200, 0.8);
      add(fx, t, 0.06, (x) => h(nz()) * Math.exp(-x * 70) * g * 0.6);
    },
    tebas: (t, g) => {
      const f = bp(900, 1.3);
      add(
        fx,
        t - 0.08,
        0.36,
        (x) => {
          const u = x / 0.36;
          return f(nz(), 500 + 2600 * Math.sin(Math.PI * u)) * Math.sin(Math.PI * u) ** 1.6 * g * 0.75;
        },
        0.1,
      );
    },
    kain: (t, g) => {
      const f = bp(1300, 0.6);
      add(fx, t, 0.5, (x) => f(nz(), 700 + 900 * x) * Math.sin((Math.PI * x) / 0.5) * (0.7 + 0.3 * Math.sin(x * 90)) * g * 0.35);
    },
    regang: (t, g) => {
      const f = bp(1500, 1.5);
      for (let k = 0, u = 0; k < 16; k++) {
        u += 0.075 - k * 0.0028;
        add(
          fx,
          t + u,
          0.05,
          (x) => (f(nz()) * 0.8 + Math.sin(6.2832 * (190 + k * 14) * x) * 0.5) * Math.exp(-x * 85) * g * (0.18 + k * 0.022),
          k % 2 ? 0.2 : -0.2,
        );
      }
    },
    detak: (t, g) => {
      drum(fx, t, 0.5 * g, 46, 13);
      drum(fx, t + 0.2, 0.34 * g, 41, 15);
    },
    langkahB: (t, g) => {
      drum(fx, t, 0.45 * g, 40, 9);
      const f = bp(500, 0.7);
      add(fx, t, 0.2, (x) => f(nz()) * Math.exp(-x * 26) * g * 0.35);
    },
    cebur: (t, g) => {
      drum(fx, t, 0.4 * g, 70, 10);
      const f = bp(900, 0.5),
        h = bp(3200, 0.7);
      add(
        fx,
        t,
        1.3,
        (x) => (f(nz(), 1500 - 900 * clamp(x)) * Math.exp(-x * 4.2) + h(nz()) * 0.4 * Math.exp(-x * 7)) * (1 - Math.exp(-x * 90)) * g * 0.7,
      );
      for (let k = 0; k < 12; k++) {
        const u = 500 + r() * 900;
        add(fx, t + 0.3 + r() * 0.8, 0.09, (x) => Math.sin(6.2832 * u * x * (1 + 5 * x)) * Math.exp(-x * 40) * 0.08 * g, r() - 0.5);
      }
    },
    gelembung: (t, g, len = 2) => {
      const l = bp(180, 0.7);
      add(fx, t, len, (x) => l(nz()) * Math.min(1, x / 0.3, (len - x) / 0.4) * g * 0.35);
      for (let q = t; q < t + len - 0.1; q += 0.03 + r() * 0.08) {
        const u = 260 + r() * 620;
        add(fx, q, 0.11, (x) => Math.sin(6.2832 * u * x * (1 + 4.5 * x)) * Math.sin((Math.PI * x) / 0.11) * 0.09 * g, r() * 1.2 - 0.6);
      }
    },
    api: (t, g, len = 4) => {
      const l = bp(260, 0.6);
      add(fx, t, len, (x) => l(nz()) * (0.7 + 0.3 * Math.sin(x * 11)) * Math.min(1, x / 0.6, (len - x) / 0.5) * g * 0.16);
      for (let q = t; q < t + len - 0.2; q += 0.04 + r() * 0.2) {
        const h = bp(1800 + r() * 2600, 2);
        add(fx, q, 0.03, (x) => h(nz()) * Math.exp(-x * 160) * g * 0.4 * r(), r() - 0.5);
      }
    },
    ombak: (t, g) => {
      const f = bp(420, 0.6),
        h = bp(2300, 0.6);
      add(
        fx,
        t,
        4.2,
        (x) => {
          const e = Math.sin(Math.PI * Math.pow(clamp(x / 4.2), 0.7)) ** 1.5,
            q = clamp((x - 1.3) / 2.9);
          return (f(nz(), 300 + 420 * e) * 0.6 + h(nz(), 2600 - 1300 * q) * 0.16 * Math.sin(Math.PI * q)) * e * g * 0.34;
        },
        r() * 0.8 - 0.4,
      );
    },
    sobek: (t, g) => {
      const f = bp(2400, 0.7),
        h = bp(700, 0.9);
      let q = 0;
      for (let u = 0; u < 0.62; u += 0.012 + r() * 0.014) {
        const k = 0.5 + r() * 0.5;
        add(fx, t + u, 0.05, (x) => (f(nz()) * 0.8 + h(nz()) * 0.5) * Math.exp(-x * 75) * k * g * 0.5, 0.2 * Math.sin(q++));
      }
    },
    air: (t, g) => {
      const f = bp(620, 0.8),
        h = bp(1500, 1.2);
      add(
        fx,
        t,
        3.4,
        (x) => (f(nz(), 520 + 260 * Math.sin(x * 2.1)) * 0.4 + h(nz()) * 0.1) * Math.sin(Math.PI * clamp(x / 3.4)) * g * 0.22,
      );
    },
    hujan: (t, g, len = 6) => {
      const f = bp(2600, 0.5),
        l = bp(900, 0.6);
      add(fx, t, len, (x) => (f(nz()) * 0.3 + l(nz()) * 0.35) * Math.min(1, x / 1.3, (len - x) / 1.6) * g * 0.2);
      for (let q = t + 0.6; q < t + len - 0.8; q += 0.05 + r() * 0.12) {
        const u = 900 + r() * 1500;
        add(fx, q, 0.06, (x) => Math.sin(6.2832 * u * x * (1 + x * 6)) * Math.exp(-x * 90) * 0.035 * g, r() * 1.6 - 0.8);
      }
    },
    guntur: (t, g) => {
      const f = bp(90, 0.7),
        h = bp(230, 0.6);
      add(
        fx,
        t,
        2.8,
        (x) => (f(nz()) * 1.6 + h(nz()) * 0.4) * Math.exp(-x * 1.5) * (1 - Math.exp(-x * 9)) * (0.7 + 0.3 * Math.sin(x * 13)) * g * 0.55,
      );
    },
    kayuh: (t, g) => {
      const f = bp(800, 0.9);
      add(fx, t, 0.65, (x) => f(nz(), 1300 - 1100 * x) * Math.sin(Math.PI * clamp(x / 0.65)) ** 2 * g * 0.4, r() * 0.6 - 0.3);
    },
    tuang: (t, g) => {
      const f = bp(900, 4);
      add(
        fx,
        t,
        1.15,
        (x) =>
          (f(nz(), 650 + 900 * x) * 0.9 + 0.08 * Math.sin(6.2832 * (520 + 460 * x) * x) * (0.5 + 0.5 * Math.sin(x * 90))) *
          Math.min(1, x * 12, (1.15 - x) * 9) *
          g *
          0.42,
      );
    },
    'gelombang-kertas': (t, g) => {
      for (let i = 0; i < 46; i++) {
        const f = bp(1000 + r() * 1700, 1.1),
          d = 0.03 + r() * 0.05;
        add(fx, t + Math.pow(i / 46, 1.3) * 3.1 + r() * 0.05, d * 5, (x) => f(nz()) * Math.exp(-x / d) * 0.16 * g, r() * 1.4 - 0.7);
      }
    },
    kartu: (t, g) => {
      const f = bp(1500, 0.9),
        h = bp(210, 1.2);
      add(fx, t, 0.3, (x) => (f(nz()) * Math.exp(-x * 26) * 0.55 + h(nz()) * Math.exp(-x * 34) * 1.2) * g * 0.5, r() - 0.5);
    },
    langkah: (t, g) => {
      const f = bp(340, 1.1),
        h = bp(2100, 0.8);
      add(fx, t, 0.16, (x) => (f(nz()) * Math.exp(-x * 48) + 0.12 * h(nz()) * Math.exp(-x * 80)) * g * 0.45);
    },
    angin: (t, g) => {
      const f = bp(500, 0.7),
        w = bp(900, 5);
      add(fx, t - 0.1, 2.3, (x) => {
        const e = Math.sin(Math.PI * clamp(x / 2.3)) ** 1.6;
        return (f(nz(), 300 + 520 * e) * 0.5 + w(nz(), 640 + 330 * e) * 0.5) * e * g * 0.75;
      });
    },
    padam: (t, g) => {
      const f = bp(700, 0.8);
      add(fx, t, 0.5, (x) => f(nz(), 1500 - 2200 * x) * Math.exp(-x * 9) * g * 0.6);
    },
    tutup: (t, g) => {
      add(fx, t, 0.2, (x) => (Math.sin(6.2832 * 620 * x) + 0.5 * Math.sin(6.2832 * 1490 * x)) * Math.exp(-x * 60) * g * 0.22);
    },
    kelip: (t, g) => [1568, 2093, 2637, 3136].forEach((f, i) => add(fx, t + i * 0.085, 1.2, pluck(f, 0.06 * g, 1.1), 0.25)),
    lampu: (t, g, i = 0) => {
      add(fx, t, 1.6, pluck([392, 440, 523.25, 587.33, 659.25, 783.99, 880][i % 7], 0.17 * g, 1.9), (i % 7) / 4 - 0.75);
    },
    iris: (t, g) => {
      const f = bp(900, 0.9);
      add(fx, t, 0.9, (x) => f(nz(), 1300 - 900 * x) * Math.sin(Math.PI * clamp(x / 0.9)) * 0.22 * g);
    },
  };
  Object.assign(S, {
    geram: (t, g) => {
      monster(t, g * 0.5, 1.45, 46, 1.14, 0.6);
      monster(t + 0.03, g * 0.2, 1.3, 69, 1.1, 0.8);
    },
    raung: (t, g) => {
      monster(t, g * 0.55, 1.7, 84, 1.5, 0.75);
      monster(t + 0.03, g * 0.36, 1.55, 57, 1.38, 0.5);
    },
    sorak: (t, g) => kerumun(t, g, 12, 105, 240, 0.95, [640, 1080]),
    gumam: (t, g, len = 3) => {
      for (let q = 0; q < len; q += 0.3 + r() * 0.25) kerumun(t + q, g * 0.35, 2, 95, 200, 0.4, [420 + 260 * r(), 1000 + 700 * r()]);
    },
    camar: (t, g) => {
      for (const [d, k, h] of [
        [0, 1, 0.34],
        [0.42, 0.8, 0.3],
        [0.8, 0.55, 0.26],
      ]) {
        const dd = d + r() * 0.05,
          f0 = 1020 + r() * 160,
          A = bp(1900, 2),
          B = bp(3300, 2.5);
        let w = 0;
        add(
          fx,
          t + dd,
          h,
          (x) => {
            const u = x / h;
            w = (w + (f0 * (0.82 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.5)) - 0.25 * u + 0.02 * Math.sin(x * 210))) / SR) % 1;
            const s = 2 * w - 1 + nz() * 0.25;
            return (A(s) * 0.9 + B(s) * 0.5) * Math.sin(Math.PI * clamp(u) ** 0.7) ** 1.3 * 0.13 * g * k;
          },
          0.4,
        );
      }
    },
    bebek: (t, g) => {
      for (const [d, k] of [
        [0, 1],
        [0.25, 0.8],
      ]) {
        const A = bp(1050, 3),
          B = bp(2300, 4),
          f0 = 210 + 20 * r();
        let w = 0;
        add(fx, t + d, 0.19, (x) => {
          const u = x / 0.19;
          w = (w + (f0 * (1.12 - 0.3 * u)) / SR) % 1;
          const s = (w < 0.25 ? 1 : -0.33) + nz() * 0.25;
          return (A(s) + B(s) * 0.6) * Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.3) * 0.3 * g * k;
        });
      }
    },
    // bunyi baru
    'langkah-salju': (t, g) => {
      const n = (26 + r() * 10) | 0,
        a = 0.15 + r() * 0.05;
      for (let k = 0; k < n; k++) {
        const u = (k + r()) / n,
          f = bp(1500 + r() * 2600, 1.6),
          w = Math.sin(Math.PI * Math.min(1, u * 1.25));
        add(fx, t + u * a, 0.03, (x) => f(nz()) * Math.exp(-x * 170) * g * 0.42 * w);
      }
      const h = bp(260, 0.9);
      add(fx, t, 0.16, (x) => h(nz()) * Math.exp(-x * 30) * (1 - Math.exp(-x * 300)) * g * 0.5);
    },
    lentera: (t, g) => {
      for (const [d, k] of [
        [0, 1],
        [0.13 + 0.05 * r(), 0.45],
      ])
        for (const [f, a, l] of [
          [1310, 1, 13],
          [2140, 0.6, 18],
          [3480, 0.4, 26],
          [640, 0.35, 30],
        ])
          add(
            fx,
            t + d,
            0.45,
            (x) => Math.sin(6.2832 * f * (1 + 0.01 * k) * x) * Math.exp(-x * l) * (1 - Math.exp(-x * 1500)) * a * k * g * 0.09,
            0.1,
          );
    },
    derit: (t, g) => {
      let u = 0,
        k = 0;
      const A = bp(620, 5),
        B = bp(1480, 6);
      while (u < 0.9) {
        u += 0.012 + 0.022 * Math.abs(Math.sin(u * 3.1)) + r() * 0.003;
        const q = 0.5 + 0.5 * Math.sin(u * 3.3);
        add(
          fx,
          t + u,
          0.03,
          (x) => (A(nz(), 520 + 260 * q) + B(nz(), 1300 + 500 * q) * 0.7) * Math.exp(-x * 130) * g * 0.75 * Math.sin((Math.PI * u) / 0.95),
        );
        k++;
      }
    },
    lonceng: (t, g) => {
      for (const [m, a, d] of [
        [0.5, 0.35, 0.7],
        [1, 1, 1],
        [1.19, 0.55, 1.4],
        [1.5, 0.4, 1.8],
        [2, 0.5, 2],
        [2.74, 0.25, 3.2],
        [3.76, 0.14, 5],
      ])
        add(
          fx,
          t,
          3.6,
          (x) => Math.sin(6.2832 * 523 * m * x) * Math.exp(-x * d * 1.3) * (1 - Math.exp(-x * 900)) * a * g * 0.11,
          0.1 * m - 0.1,
        );
    },
    jangkrik: (t, g, len = 4) => {
      for (const [f, p, laju, k] of [
        [4300, -0.6, 2.3, 1],
        [4720, 0.5, 1.9, 0.7],
        [3950, 0.1, 1.4, 0.4],
      ]) {
        const fase = r();
        add(
          fx,
          t,
          len,
          (x) => {
            const u = (x * laju + fase) % 1;
            return (
              Math.sin(6.2832 * f * x) *
              (u < 0.42 ? Math.sin((Math.PI * u) / 0.42) * (0.5 + 0.5 * Math.sin(6.2832 * 31 * x)) ** 2 : 0) *
              Math.min(1, x / 0.5, (len - x) / 0.5) *
              0.05 *
              g *
              k
            );
          },
          p,
        );
      }
    },
    nyala: (t, g) => {
      const f = bp(500, 0.7),
        h = bp(2600, 0.9);
      add(
        fx,
        t,
        0.75,
        (x) => (f(nz(), 400 + 900 * Math.min(1, x * 5)) + h(nz()) * 0.35) * Math.min(1, x / 0.05) * Math.exp(-x * 5.5) * g * 0.8,
      );
    },
    napas: (t, g) => {
      const f = bp(1100, 1.1),
        h = bp(2700, 1.6);
      add(fx, t, 0.75, (x) => {
        const u = x / 0.75;
        return (f(nz(), 1400 - 600 * u) + h(nz()) * 0.5) * Math.sin(Math.PI * u ** 0.6) ** 2 * g * 0.3;
      });
    },
  });
  return {
    S,
    hasil: () => {
      const a = Math.min(...O.map((o) => o[0])),
        z = Math.max(...O.map((o) => o[0] + o[1].length)),
        y = [new Float32Array(z - a), new Float32Array(z - a)];
      for (const [s, v, l, k] of O)
        for (let i = 0, p = s - a; i < v.length; i++, p++) {
          y[0][p] += v[i] * l;
          y[1][p] += v[i] * k;
        }
      return { geser: a, y };
    },
  };
}
const pita2 = (fc, q) => {
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return (x, f = fc) => {
    const w = (2 * Math.PI * f) / SR,
      al = Math.sin(w) / (2 * q),
      c = Math.cos(w),
      y = (al * x - al * x2 + 2 * c * y1 - (1 - al) * y2) / (1 + al);
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
};
const petik =
  (f, g, d = 1.6) =>
  (t) =>
    g *
    Math.exp((-t / d) * 3) *
    (1 - Math.exp(-t * 900)) *
    (Math.sin(6.2832 * f * t) +
      0.35 * Math.exp(-t * 7) * Math.sin(6.2832 * f * 2.98 * t) +
      0.12 * Math.exp(-t * 18) * Math.sin(6.2832 * f * 5.8 * t));
const RUMUS = Object.keys(rumus(() => 0).S);
/** Rekaman yang mewakili nama bunyi. e: efek di bank, laju: di bawah 1 lebih berat, lp/hp: digelapkan atau dibuang gemuruhnya, campur: seberapa banyak bunyi rumus tetap ikut (badan dan ekor yang tidak ada di rekaman). */
const REKAMAN = {
  langkah: { e: 'langkah-batu', lp: 4200, hp: 200, campur: 1, kuat: 3.2 },
  langkahB: { e: 'mendarat-batu', laju: 0.68, campur: 0.7 },
  hantam: { e: 'jatuh-badan', laju: 0.85, campur: 0.75 },
  cebur: { e: 'mendarat-air', laju: 0.75, campur: 0.6 },
  kain: { e: 'kain-kibar' },
  tebas: { e: 'desir-cepat', campur: 0.35 },
  guntur: { e: 'guntur-jauh', campur: 1, kuat: 1.9 },
  iris: { e: 'desir-besar' },
  padam: { e: 'desir-udara', laju: 0.85, lp: 4200, campur: 0.4 },
  angin: { alas: 'angin-atap' },
  hujan: { alas: 'hujan-atap' },
};
/** Pengganti rumus untuk nama rekaman, saat assets/bunyi tidak ada. */
const JATUH = {
  'langkah-batu': 'langkah',
  'langkah-kayu': 'langkah',
  'langkah-basah': 'cebur',
  'mendarat-batu': 'langkahB',
  'mendarat-air': 'cebur',
  'jatuh-badan': 'hantam',
  'kucing-ngeong': 'camar',
  'kain-sambar': 'kain',
  'kain-kibar': 'kain',
  genggam: 'kain',
  'cakar-kucing': 'langkah',
  'pintu-kayu': 'derit',
  'korek-nyala': 'nyala',
  'desir-udara': 'tebas',
  'desir-cepat': 'tebas',
  'desir-besar': 'iris',
  'guntur-jauh': 'guntur',
};
export const BUNYI = [...new Set([...RUMUS, ...Object.keys(JATUH)])];
const SUASANA = new Set(['ombak', 'air', 'hujan', 'api', 'angin', 'gelembung', 'camar', 'jangkrik', 'gumam']),
  PANJANG = new Set(['hujan', 'api', 'gelembung', 'jangkrik', 'gumam', 'angin']),
  FOLEY = new Set([
    'langkah',
    'langkahB',
    'langkah-salju',
    'langkah-batu',
    'langkah-kayu',
    'langkah-basah',
    'cakar-kucing',
    'mendarat-batu',
    'mendarat-air',
    'jatuh-badan',
    'kain',
    'kain-sambar',
    'kain-kibar',
    'genggam',
    'pintu-kayu',
    'kartu',
    'kayuh',
    'tuang',
    'tutup',
    'derit',
    'lentera',
    'napas',
  ]);
export const stemDari = (b) => (SUASANA.has(b) ? 'suasana' : FOLEY.has(b) ? 'foley' : 'efek');
const kerasDi = (y, w = 0.1) => {
  const n = Math.min(y[0].length, (w * SR) | 0),
    h = n >> 2 || 1;
  let m = 0;
  for (let i = 0; i + n <= y[0].length; i += h) {
    let e = 0;
    for (let k = i; k < i + n; k += 2) e += y[0][k] ** 2 + y[1][k] ** 2;
    m = Math.max(m, e / n);
  }
  return Math.sqrt(m * 2) + 1e-9;
};
/** Satu bunyi utuh, stereo, 48 kHz: { y, geser, versi }. geser = sampel sebelum/sesudah titik cue. */
function bunyikan(c, bank, versi) {
  const r = rng(benih(c.bunyi, c.t, c.no)),
    nama = c.bunyi,
    dasar = JATUH[nama] ?? nama,
    R = REKAMAN[nama] ?? (JATUH[nama] && bank.ada(nama) ? { e: nama } : null),
    hidup = c.stem === 'suasana' && c.lama,
    total = hidup ? c.lama + c.ekor : 0;
  const sekali = (t0 = 0) => {
    const K = rumus(r);
    K.S[dasar](t0, c.keras, PANJANG.has(dasar) && dasar !== 'angin' ? total || c.arg || c.lama || undefined : c.arg);
    return K.hasil();
  };
  if (R?.alas && bank.alas(R.alas)) {
    const x = bank.alas(R.alas),
      len = Math.round((total || (c.arg ?? (nama === 'angin' ? 2.6 : 6))) * SR),
      y = [new Float32Array(len), new Float32Array(len)],
      F = 1.2 * SR,
      acuan = nama === 'hujan' ? 0.042 : 0.055,
      a = (acuan * c.keras) / 0.2; // dua telinga membaca rekaman di tempat berbeda, jadi suasana melebar tanpa gema
    for (let ch = 0; ch < 2; ch++) {
      let p = 0,
        i = (r() * x.length * 0.5) | 0;
      while (p < len) {
        const n = Math.min(x.length - i, len - p + F),
          f = Math.min(F, (n / 3) | 0);
        for (let k = 0; k < n && p + k < len; k++)
          y[ch][p + k] +=
            x[i + k] *
            a *
            (p && k < f ? Math.sin(((k / f) * Math.PI) / 2) : 1) *
            (k > n - f ? Math.cos((((k - n + f) / f) * Math.PI) / 2) : 1);
        p += n - f;
        i = (r() * x.length * 0.6) | 0;
      }
    }
    const f1 = r() * 6,
      f2 = r() * 6;
    for (let k = 0; k < len; k++) {
      const s = k / SR,
        u = k / len,
        g = hidup
          ? 1 + (nama === 'angin' ? 0.32 * Math.sin(s * 0.9 + f1) + 0.2 * Math.sin(s * 2.1 + f2) : 0.08 * Math.sin(s * 0.7 + f1))
          : nama === 'angin'
            ? Math.sin(Math.PI * u) ** 1.4 * 1.5
            : Math.min(1, s / 1.3, (len / SR - s) / 1.6);
      y[0][k] *= g;
      y[1][k] *= g;
    }
    return { y, geser: nama === 'angin' && !hidup ? (-0.1 * SR) | 0 : 0, versi: 'rekaman ' + R.alas };
  }
  if (R?.e && bank.ada(R.e)) {
    const jumlah = bank.isi.efek[R.e].length,
      v = versi(R.e, jumlah),
      x0 = bank.efek(R.e, v, (R.laju ?? 1) * (0.95 + 0.1 * r()));
    if (x0) {
      let x = x0;
      for (const k of ['lp', 'hp'])
        if (R[k]) {
          const f = saring(k, R[k]);
          x = x.map((q) => f(q));
        }
      const K = RUMUS.includes(dasar) ? sekali() : null,
        target = Math.min(0.32, (R.kuat ?? 1) * (K ? kerasDi(K.y) : 0.1 * c.keras)),
        pan = nama === 'langkah' ? 0 : 0.2 * (r() - 0.5),
        y0 = [x, x],
        g = (target * (0.88 + 0.24 * r())) / kerasDi(y0),
        L = Math.cos(((pan + 1) * Math.PI) / 4) * g * 1.414,
        Q = Math.sin(((pan + 1) * Math.PI) / 4) * g * 1.414,
        a = R.campur ? K.geser : 0,
        len = Math.max(x.length, R.campur ? K.y[0].length + a : 0) - Math.min(0, a),
        y = [new Float32Array(len), new Float32Array(len)],
        o = -Math.min(0, a);
      for (let i = 0; i < x.length; i++) {
        y[0][i + o] = x[i] * L;
        y[1][i + o] = x[i] * Q;
      }
      if (R.campur)
        for (let i = 0; i < K.y[0].length; i++) {
          y[0][i + a + o] += K.y[0][i] * R.campur;
          y[1][i + a + o] += K.y[1][i] * R.campur;
        }
      return { y, geser: -o, versi: `rekaman ${R.e} ${v + 1}/${jumlah}` };
    }
  }
  let h = sekali();
  if (hidup && !PANJANG.has(dasar)) {
    const P = [h],
      jeda = h.y[0].length * 0.62;
    for (let s = jeda; s < total * SR; s += jeda * (0.85 + 0.3 * r())) {
      const q = sekali();
      q.geser += s | 0;
      P.push(q);
    }
    const len = Math.min((total * SR) | 0, Math.max(...P.map((q) => q.geser + q.y[0].length))),
      y = [new Float32Array(len), new Float32Array(len)];
    for (const q of P)
      for (let ch = 0; ch < 2; ch++)
        for (let i = Math.max(0, -q.geser); i < q.y[ch].length && i + q.geser < len; i++) y[ch][i + q.geser] += q.y[ch][i];
    h = { y, geser: 0 };
  }
  return { ...h, versi: 'rumus' };
}

// ---------- 2. Membaca adegan ----------
export const JARAK = { menempel: 0, dekat: 0, sedang: 0.35, jauh: 0.8 };
/** detik = panjang gema, pra = jeda sebelum gema, basah = banyaknya, redup = gelapnya. kering = tanpa ruang (EVENTS lama). */
export const RUANG = {
  kering: null,
  luar: { detik: 0.32, pra: 0.018, basah: 0.1, redup: 3000 },
  hutan: { detik: 0.8, pra: 0.03, basah: 0.2, redup: 2600 },
  kamar: { detik: 0.38, pra: 0.004, basah: 0.24, redup: 4600 },
  aula: { detik: 1.5, pra: 0.022, basah: 0.34, redup: 4200 },
  gua: { detik: 2.3, pra: 0.034, basah: 0.44, redup: 2800 },
};
const DALAM = new Set(['kamar', 'aula']),
  tebakRuang = (s = '') =>
    /kamar|rumah|dalam|loteng|gubuk|dapur|kabin/i.test(s)
      ? 'kamar'
      : /balai|aula|istana|kuil|gereja/i.test(s)
        ? 'aula'
        : /gua|sarang|sumur/i.test(s)
          ? 'gua'
          : /hutan|rimba/i.test(s)
            ? 'hutan'
            : 'luar';
/** Shot dengan tempat dan ruangnya. Tebakan dari nama tempat bisa diganti: export const RUANG = { balai: 'aula' }. */
export function shotDari(mod) {
  const D = mod.meta.duration,
    A =
      mod.ADEGAN?.map(([a, tempat, gambar], i, S) => ({ no: i + 1, tempat, gambar, a, b: S[i + 1]?.[0] ?? D })) ??
      (mod.SHOTS ?? [['film', 0, D]]).map(([n, a, b], i) => ({ no: i + 1, tempat: String(n).replace(/^\d+-/, ''), a, b }));
  return A.map((s) => {
    const r = mod.RUANG?.[s.tempat] ?? tebakRuang(s.tempat);
    if (!(r in RUANG)) throw new Error(`RUANG.${s.tempat} "${r}" tidak ada. Pilihan: ${Object.keys(RUANG)}`);
    return { ...s, ruang: r };
  });
}
const wajib = (nama, nilai, pilihan, di) => {
  if (!pilihan.includes(nilai)) throw new Error(`${di}: ${nama} "${nilai}" tidak ada. Pilihan: ${pilihan.join(', ')}`);
};
/** CUE + EVENTS + kontak -> { cue, sunyi, shot }. EVENTS: [detik, bunyi, keras, panjang?]. Bunyi kontak mengalah pada cue bernama sama di dekatnya dan pada cue sunyi. */
export function bacaCue(mod, { kontak = [] } = {}) {
  const shot = shotDari(mod),
    di = (t) => shot.find((s) => t >= s.a && t < s.b) ?? (t < 0 ? shot[0] : shot.at(-1)),
    sunyi = [],
    cue = [];
  const isi = (o) => {
    o.no = cue.length;
    o.keras ??= 0.7;
    o.stem ??= stemDari(o.bunyi);
    o.pan ??= 0;
    o.jarak ??= 'dekat';
    const s = di(o.t);
    o.shot = s.no;
    o.ruang ??= s.ruang;
    if (o.stem === 'suasana') {
      o.ekor ??= o.lama ? 0.9 : 0;
      o.masuk ??= o.lama ? 0.6 : 0;
    }
    cue.push(o);
  };
  (mod.CUE ?? []).forEach((c, i) => {
    const w = `CUE[${i}]${c.t !== undefined ? ` di ${c.t}` : ''}`;
    if (!Number.isFinite(c.t)) throw new Error(`${w}: t harus angka detik`);
    if (c.sunyi !== undefined) return sunyi.push({ t: c.t, lama: c.lama ?? 0.3, sunyi: String(c.sunyi) });
    for (const k of Object.keys(c))
      wajib(
        'bidang',
        k,
        ['t', 'bunyi', 'keras', 'jarak', 'ruang', 'pan', 'stem', 'lama', 'sebab', 'dahulu', 'masuk', 'ekor', 'arg', 'sunyi'],
        w,
      );
    wajib('bunyi', c.bunyi, BUNYI, w);
    if (c.jarak !== undefined) wajib('jarak', c.jarak, Object.keys(JARAK), w);
    if (c.ruang !== undefined) wajib('ruang', c.ruang, Object.keys(RUANG), w);
    if (c.stem !== undefined) wajib('stem', c.stem, ['efek', 'foley', 'suasana'], w);
    isi({ ...c, t: Math.max(0, c.t - (c.dahulu ?? 0)), tulis: { ruang: c.ruang }, asal: 'CUE' });
  });
  for (const [t, bunyi, keras, arg] of mod.EVENTS ?? []) {
    wajib('bunyi', bunyi, BUNYI, `EVENTS di ${t}`);
    if (cue.some((c) => c.asal === 'CUE' && c.bunyi === bunyi && Math.abs(c.t - t) < 0.1)) continue;
    isi({ t, bunyi, keras, arg, ruang: 'kering', asal: 'EVENTS' });
  }
  const tulis = cue.length;
  for (const k of kontak) {
    const bunyi = k.bunyi ?? 'langkah';
    wajib('bunyi', bunyi, BUNYI, `kontak di ${k.t}`);
    const kel = bunyi.split('-')[0];
    if (
      k.t < 0 ||
      k.t >= mod.meta.duration ||
      sunyi.some((s) => k.t > s.t - 0.15 && k.t < s.t + s.lama) ||
      cue.slice(0, tulis).some((c) => c.bunyi.split('-')[0] === kel && Math.abs(c.t - k.t) < 0.15)
    )
      continue;
    isi({
      t: k.t,
      bunyi,
      keras: k.keras ?? 0.4,
      pan: clamp((k.x ?? 0) * 0.7, -0.8, 0.8),
      jarak: k.jarak,
      sebab: k.sebab ?? 'kontak dari gerakan',
      asal: 'kontak',
    });
  }
  return { cue: cue.sort((p, q) => p.t - q.t), sunyi: sunyi.sort((p, q) => p.t - q.t), shot };
}
/** Kontak dari KONTAK / kontak() berkas adegan, atau berkas out/X-kontak.json. */
export function bacaKontak(mod, berkas) {
  const k = typeof mod.kontak === 'function' ? mod.kontak() : typeof mod.KONTAK === 'function' ? mod.KONTAK() : mod.KONTAK;
  return k ?? (berkas && existsSync(berkas) ? JSON.parse(readFileSync(berkas, 'utf8')) : []);
}

// ---------- 3. Mengukur ----------
/** Delapan pita oktaf (63 Hz sampai 8 kHz) dengan bobot A, dari satu potong mono. */
const FFT = 8192,
  HAN = Float32Array.from({ length: FFT }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / FFT)),
  PUTAR = Array.from({ length: FFT / 2 }, (_, i) => [Math.cos((2 * Math.PI * i) / FFT), -Math.sin((2 * Math.PI * i) / FFT)]),
  BOBOT = [-26.2, -16.1, -8.6, -3.2, 0, 1.2, 1, -1.1];
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let L = 2; L <= n; L <<= 1) {
    const h = L >> 1,
      s = (n / L) * (FFT / n);
    for (let i = 0; i < n; i += L)
      for (let k = 0; k < h; k++) {
        const [c, d] = PUTAR[k * s],
          a = i + k,
          b = a + h,
          x = re[b] * c - im[b] * d,
          y = re[b] * d + im[b] * c;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
  }
}
export function pita(ambil, i0, n) {
  const P = new Float64Array(8),
    langkah = FFT >> 1;
  let banyak = 0;
  for (let p = i0; p === i0 || p + FFT * 0.75 <= i0 + n; p += langkah) {
    const re = new Float32Array(FFT),
      im = new Float32Array(FFT),
      m = Math.min(FFT, i0 + n - p);
    for (let i = 0; i < m; i++) re[i] = ambil(p + i) * (m < FFT ? 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / m) : HAN[i]);
    fft(re, im);
    for (let k = 7; k < FFT / 2; k++) {
      const f = (k * SR) / FFT,
        o = Math.round(Math.log2(f / 62.5));
      if (o >= 0 && o < 8) P[o] += re[k] ** 2 + im[k] ** 2;
    }
    banyak += m;
  }
  return Array.from(P, (e, o) => keDb((e / Math.max(1, banyak) / FFT) * 4) + BOBOT[o]);
}
/** Seberapa menonjol bunyi x di atas alas (dB), dijumlah hanya di pita milik bunyi itu sendiri (dalam 10 dB dari pita terkuatnya). */
export const tonjol = (x, alas) => {
  const k = Math.max(...x),
    S = (P) => keDb(P.reduce((s, v, i) => s + (x[i] > k - 10 ? 10 ** (v / 10) : 0), 0));
  return S(x) - S(alas);
};
/** Potongan 0,25 dtk paling keras dari satu bunyi: [mulai, panjang] dalam sampel. */
function puncakDi(y, w = 0.25) {
  const n = Math.min(y[0].length, (w * SR) | 0),
    h = 240,
    E = [];
  for (let i = 0; i < y[0].length; i += h) {
    let e = 0;
    for (let k = i; k < Math.min(i + h, y[0].length); k++) e += y[0][k] ** 2 + y[1][k] ** 2;
    E.push(e);
  }
  const m = Math.max(1, (n / h) | 0);
  let s = 0,
    best = -1,
    di = 0;
  for (let i = 0; i < E.length; i++) {
    s += E[i] - (i >= m ? E[i - m] : 0);
    if (s > best) {
      best = s;
      di = Math.max(0, i - m + 1);
    }
  }
  return [di * h, n];
}
/** LUFS terpadu menurut BS.1770, dengan gerbang. */
export function lufs(S) {
  const N = S[0].length,
    h = 4800,
    E = new Float64Array(Math.ceil(N / h));
  for (const x of S) {
    let a1 = 0,
      a2 = 0,
      b1 = 0,
      b2 = 0;
    for (let i = 0; i < N; i++) {
      const w = x[i] + 1.69065929318241 * a1 - 0.73248077421585 * a2,
        y = 1.53512485958697 * w - 2.69169618940638 * a1 + 1.19839281085285 * a2;
      a2 = a1;
      a1 = w;
      const v = y + 1.99004745483398 * b1 - 0.99007225036621 * b2,
        z = v - 2 * b1 + b2;
      b2 = b1;
      b1 = v;
      E[(i / h) | 0] += z * z;
    }
  }
  const B = [];
  for (let i = 0; i + 4 <= E.length; i++) B.push((E[i] + E[i + 1] + E[i + 2] + E[i + 3]) / (4 * h));
  const L = (l) => -0.691 + keDb(l.reduce((p, q) => p + q, 0) / Math.max(1, l.length)),
    A = B.filter((e) => -0.691 + keDb(e) > -70);
  if (!A.length) return -70;
  const g = L(A) - 10;
  return L(A.filter((e) => -0.691 + keDb(e) > g));
}
/** Kurva limiter lihat-depan 4 ms dengan lepas halus; puncak dibaca juga di antara sampel. */
function pembatas(S, langit) {
  const N = S[0].length,
    w = 192,
    m = new Float32Array(N).fill(1);
  for (const x of S)
    for (let i = 2; i < N - 2; i++) {
      const a = x[i - 1],
        b = x[i],
        c = x[i + 1],
        d = x[i + 2];
      let p = Math.abs(b);
      if (p > langit * 0.6)
        p = Math.max(
          p,
          Math.abs((b + c) * 0.6345 - (a + d) * 0.1345),
          Math.abs(b * 0.905 + c * 0.2745 - a * 0.113 - d * 0.0665),
          Math.abs(c * 0.905 + b * 0.2745 - d * 0.113 - a * 0.0665),
        );
      if (p > langit) m[i] = Math.min(m[i], langit / p);
    }
  const lihat = new Float32Array(N),
    Q = new Int32Array(N);
  let a = 0,
    z = 0;
  for (let i = 0, j = 0; i < N; i++) {
    for (; j < Math.min(N, i + w); j++) {
      while (z > a && m[Q[z - 1]] >= m[j]) z--;
      Q[z++] = j;
    }
    while (Q[a] < i) a++;
    lihat[i] = m[Q[a]];
  }
  const naik = 1 - Math.exp(-1 / (0.09 * SR));
  let g = 1;
  for (let i = 0; i < N; i++) {
    g = lihat[i] < g ? lihat[i] : g + (lihat[i] - g) * naik;
    lihat[i] = g;
  }
  let s = w;
  const G = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    s += lihat[i] - (i >= w ? lihat[i - w] : 1);
    G[i] = Math.min(1, s / w);
  }
  return G;
}
const ff = (...x) => {
  const q = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...x], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (q.status) throw new Error(q.stderr?.slice(-800) ?? 'ffmpeg tidak ditemukan');
  return q.stderr;
};
export const ukur = (f) => {
  const e = ff('-i', f, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'),
    s = e.slice(e.lastIndexOf('Summary:')),
    a = (k) => +(s.match(new RegExp(k + '\\s+(-?[\\d.]+|-inf)'))?.[1].replace('-inf', '-99') ?? NaN);
  return { lufs: a('I:'), lra: a('LRA:'), puncak: a('Peak:') };
};
export function tulisWav(b, f) {
  const N = b[0].length,
    o = Buffer.alloc(44 + N * 4),
    d = new Int16Array(N * 2);
  o.write('RIFF', 0);
  o.writeUInt32LE(36 + N * 4, 4);
  o.write('WAVEfmt ', 8);
  o.writeUInt32LE(16, 16);
  o.writeUInt16LE(1, 20);
  o.writeUInt16LE(2, 22);
  o.writeUInt32LE(SR, 24);
  o.writeUInt32LE(SR * 4, 28);
  o.writeUInt16LE(4, 32);
  o.writeUInt16LE(16, 34);
  o.write('data', 36);
  o.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    d[2 * i] = Math.round(clamp(b[0][i], -1, 1) * 32767);
    d[2 * i + 1] = Math.round(clamp(b[1][i], -1, 1) * 32767);
  }
  Buffer.from(d.buffer).copy(o, 44);
  writeFileSync(f, o);
}
/** Dua gaya lama ('perang' dan petikan pentatonik) dipertahankan apa adanya. ketuk: bagian hangat yang tetap memakai drum. */
const KETUK_LAMA = {};
function musikLama(M, N, nama) {
  const mu = [new Float32Array(N), new Float32Array(N)],
    r = rng(77),
    MUSIC = M,
    bp = pita2,
    pluck = petik,
    nz = () => r() * 2 - 1;
  const add = (b, t, len, f, pan = 0) => {
    const s = Math.round(t * SR),
      n = Math.round(len * SR),
      L = Math.cos(((pan + 1) * Math.PI) / 4),
      R = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < n && s + i < N; i++) {
      const v = f(i / SR);
      if (s + i >= 0) {
        b[0][s + i] += v * L;
        b[1][s + i] += v * R;
      }
    }
  };
  const drum = (b, t, g, f = 62, d = 7, pan = 0) => {
      const h = bp(900, 0.7);
      let w = 0;
      add(
        b,
        t,
        0.7,
        (x) => {
          w += (6.2832 * f * (1 + 1.4 * Math.exp(-x * 34))) / SR;
          return (Math.sin(w) * Math.exp(-x * d) + h(nz()) * 0.5 * Math.exp(-x * 60)) * g;
        },
        pan,
      );
    },
    ketuk = M.ketuk ?? KETUK_LAMA[nama] ?? M.hangat;
  /** Musik "perang": drum, dawai rendah, dan terompet dalam D minor. Bagian: tegang (dengung dan detak), hentak (drum penuh), hangat (petikan pelan), diam. */
  const perang = (M) => {
    const B = 60 / 126,
      ada = (d, t) => d?.some(([x, y]) => t >= x && t < y),
      D = 73.42,
      akor = [1, 1, 1.189, 0.891],
      mel = [2, 2.378, 2.997, 2.67, 2.378, 2, 1.782, 2];
    const dawai = (t, len, f, g, pan) => {
      const A = bp(700, 0.6),
        h = bp(1500, 0.8);
      let w = 0,
        v = 0;
      add(
        mu,
        t,
        len,
        (x) => {
          w += f / SR;
          v += (f * 1.006) / SR;
          const s = 2 * (w % 1) - 1 + 2 * (v % 1) - 1;
          return (A(s) * 0.8 + h(s) * 0.25) * Math.min(1, x / 0.02, (len - x) / 0.05) * g;
        },
        pan,
      );
    };
    let k = 0;
    for (let t = M.from; t < M.to - 0.2; t += B / 2, k++) {
      if (ada(M.diam, t)) continue;
      const bar = (k >> 3) % 4,
        st = k % 8,
        a = akor[bar];
      if (ada(M.hentak, t)) {
        if ([0, 3, 6].includes(st)) drum(mu, t, st ? 0.22 : 0.32, 56, 8, -0.1);
        if (st === 4) drum(mu, t, 0.22, 92, 12, 0.2);
        if (st % 2) drum(mu, t, 0.07, 150, 24, 0.4);
        dawai(t, B * 0.42, D * 2 * a * (st === 7 ? 1.122 : 1), 0.055, st % 2 ? 0.3 : -0.3);
        if (st === 0) for (const q of [2, 3]) dawai(t, B * 3.6, D * q * a * 2, 0.03, q - 2.5);
      } else if (ada(M.tegang, t)) {
        if (st === 0) {
          dawai(t, B * 4.1, D * a, 0.075, 0);
          dawai(t, B * 4.1, D * a * 2.119, 0.03, 0.4);
        }
        if (st === 0 || st === 1) drum(mu, t, st ? 0.13 : 0.2, 48, 10);
        if (st % 2 === 0) dawai(t, 0.09, D * 4 * a, 0.03, 0.5);
      } else if (ada(M.hangat, t)) {
        add(mu, t, 1.8, pluck(D * 2 * mel[(k * 3 + bar) % 8], 0.075), st / 8 - 0.4);
        if (st % 4 === 0) {
          add(mu, t, 2.4, pluck(D * a, 0.15, 2.4), 0);
          if (ada(ketuk, t)) drum(mu, t, 0.2, 80, 12);
        }
        if (ada(ketuk, t) && st % 4 === 2) drum(mu, t, 0.13, 140, 20, 0.3);
      }
    }
  };
  if (MUSIC?.gaya === 'perang') perang(MUSIC);
  else if (MUSIC) {
    const B = 60 / 84,
      P = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
    const ph = [
        [0, 3, 5, 4, 3, 1, 2, 3],
        [0, 2, 4, 5, 6, 5, 4, 3],
        [1, 3, 4, 6, 5, 4, 3, 1],
        [0, 3, 4, 5, 7, 5, 4, 3],
      ],
      bass = [130.81, 98, 110, 98];
    let k = 0;
    for (let t = MUSIC.from; t < MUSIC.to - 0.6; t += B / 2, k++) {
      const ada = (d) => d?.some(([x, y]) => t >= x && t < y);
      if (ada(MUSIC.diam)) continue;
      const mol = ada(MUSIC.minor)
        ? (f) => (Math.abs(f / 329.63 - 1) < 0.01 || Math.abs(f / 659.25 - 1) < 0.01 || Math.abs(f / 440 - 1) < 0.01 ? f * 0.9439 : f)
        : (f) => f;
      const bar = (k >> 3) % 4,
        st = k % 8,
        dip = MUSIC.dip?.some(([x, y]) => t >= x && t < y);
      if (dip && st % 4) continue;
      const g = dip ? 0.05 : 0.085 + (st % 4 === 0 ? 0.03 : 0);
      if (!(r() < 0.12 && st % 2)) add(mu, t + r() * 0.012, 1.8, pluck(mol(P[ph[bar][st]]) * (dip ? 0.5 : 1), g), st / 8 - 0.4);
      if (st === 0 || (st === 4 && !dip)) add(mu, t, 2.2, pluck(bass[bar] * (st ? 1.5 : 1), dip ? 0.09 : 0.13, 2.4));
    }
  }
  return mu;
}

// ---------- 4. Campuran ----------
const STEM = ['dialog', 'efek', 'foley', 'suasana', 'musik'],
  PERLU = { efek: 6, foley: 4, suasana: -1 },
  CUKUP = { efek: 3, foley: 1, suasana: -4 };
/** Kurva halus per blok 5 ms dari daftar [awal, akhir, nilai dB]; masuk 40 ms, lepas 280 ms. */
function lekuk(N, L, masuk = 0.04, lepas = 0.28) {
  const h = 240,
    y = new Float32Array(Math.ceil(N / h) + 1);
  for (const [a, b, v] of L)
    for (let i = Math.max(0, (((a - 0.05) * SR) / h) | 0); i <= Math.min(y.length - 1, ((b * SR) / h) | 0); i++) y[i] = Math.max(y[i], v);
  let s = 0;
  const kA = 1 - Math.exp(-h / SR / masuk),
    kB = 1 - Math.exp(-h / SR / lepas);
  for (let i = 0; i < y.length; i++) {
    s += (y[i] - s) * (y[i] > s ? kA : kB);
    y[i] = s;
  }
  return (i) => {
    const q = i / h,
      j = q | 0;
    return y[j] + (y[j + 1] - y[j]) * (q - j) || 0;
  };
}
const terap = (S, turun) => {
  let g = 1,
    d = 0;
  for (let i = 0; i < S[0].length; i++) {
    if (i % 24 === 0) {
      const g1 = dB(-turun(i));
      d = (g1 - g) / 24;
      if (i === 0) {
        g = g1;
        d = 0;
      }
    }
    g += d;
    S[0][i] *= g;
    S[1][i] *= g;
  }
};
export function campur({ mod, nama, vo = null, kontak = [], lufsTuju = -14, bank = new Bank(), ukurAac = null }) {
  const D = mod.meta.duration,
    N = Math.round(D * SR),
    { cue, sunyi, shot } = bacaCue(mod, { kontak }),
    st = Object.fromEntries(STEM.map((k) => [k, [new Float32Array(N), new Float32Array(N)]])),
    M = mod.MUSIC,
    ucap = (mod.UCAP ?? []).map((u) => [u.a, u.b]);
  let info = null;
  if (M?.gaya === 'skor') {
    const s = mainkan(M, { N, durasi: D, ucap, bank });
    st.musik = s.stereo;
    info = s.laporan;
  } else if (M) {
    if (M.gaya && M.gaya !== 'perang')
      throw new Error(`MUSIC.gaya "${M.gaya}" tidak ada. Pilihan: skor, perang, atau tanpa gaya (petikan)`);
    st.musik = musikLama(M, N, nama);
    info = { gaya: M.gaya ?? 'petikan' };
  }
  // bunyikan tiap cue, lalu tempatkan: jarak (pelan, gelap, menyempit), dinding, dan kiriman ke ruang gema
  const terakhir = {},
    versi = (n, jumlah) => {
      const L = (terakhir[n] ??= []),
        pilih = [...Array(jumlah).keys()].filter((v) => !L.includes(v)),
        v = (pilih.length ? pilih : [0])[benih(n, L.length, L.join(), jumlah) % Math.max(1, pilih.length)];
      L.push(v);
      if (L.length > Math.min(2, jumlah - 1)) L.shift();
      return v;
    };
  bank.muat(
    cue.flatMap((c) => {
      const R = REKAMAN[c.bunyi];
      return R?.alas ? [bank.isi.alas[R.alas]] : (bank.isi.efek[R?.e ?? c.bunyi] ?? []);
    }),
  );
  const dalam = shot.filter((s) => DALAM.has(s.ruang)),
    diDalam = (t) => Math.max(0, ...dalam.map((s) => Math.min(ramp(t, s.a - 0.25, s.a + 0.25), 1 - ramp(t, s.b - 0.25, s.b + 0.25))));
  for (const c of cue) {
    const b = bunyikan(c, bank, versi),
      j = JARAK[c.jarak],
      [L, R] = b.y,
      n = L.length;
    c.versi = b.versi;
    c.mulai = Math.round(c.t * SR) + b.geser;
    c.y = b.y;
    if (j > 0.1 || c.pan) {
      const lp = [0, 1].map(() => saring('lp', 15000 * (1 - j) ** 1.6 + 1800)),
        g = dB(-7 * j),
        a = ((clamp(c.pan, -1, 1) + 1) * Math.PI) / 4,
        gl = Math.cos(a) * 1.414,
        gr = Math.sin(a) * 1.414;
      for (let i = 0; i < n; i++) {
        let x = L[i],
          y = R[i];
        if (j > 0.1) {
          const m = (x + y) / 2;
          x = lp[0](x + (m - x) * j) * g;
          y = lp[1](y + (m - y) * j) * g;
        }
        L[i] = x * gl;
        R[i] = y * gr;
      }
    }
    if (c.stem === 'suasana' && c.lama)
      for (let i = 0; i < n; i++) {
        const s = i / SR,
          g = Math.sin((clamp(s / c.masuk) * Math.PI) / 2) * Math.cos((clamp((s - c.lama) / c.ekor) * Math.PI) / 2);
        L[i] *= g;
        R[i] *= g;
      }
    // cuaca dan bunyi luar terdengar lewat dinding selama gambarnya di dalam ruangan
    if (
      c.asal !== 'EVENTS' &&
      dalam.length &&
      (c.tulis?.ruang === 'luar' ||
        (c.stem === 'suasana' && !c.tulis?.ruang && ['hujan', 'angin', 'ombak', 'jangkrik', 'camar'].includes(c.bunyi)))
    ) {
      const lp = [saring('lp', 800), saring('lp', 800), saring('lp', 1400), saring('lp', 1400)];
      const tebal = c.jarak === 'jauh' ? 1.4 : 0.7;
      /* yang jauh sudah dipelankan oleh jaraknya */ let k = 0,
        maks = 0;
      for (let i = 0; i < n; i++) {
        if (i % 64 === 0) {
          k = diDalam((c.mulai + i) / SR);
          maks = Math.max(maks, k);
        }
        const x = lp[2](lp[0](L[i])),
          y = lp[3](lp[1](R[i]));
        L[i] += (x * tebal - L[i]) * k;
        R[i] += (y * tebal - R[i]) * k;
      }
      if (maks > 0.5) {
        c.dinding = true;
        c.ruang = shot.find((s) => DALAM.has(s.ruang) && c.t < s.b && (c.mulai + n) / SR > s.a)?.ruang ?? c.ruang;
      }
    }
    c.g = 1;
    [c.p, c.w] = puncakDi(c.y);
  }
  if (vo) {
    const e = new Float32Array(N);
    for (let i = 0; i < Math.min(N, vo.length); i++) e[i] = vo[i] * 1.5;
    let s = 0,
      n = 0;
    for (const v of e)
      if (Math.abs(v) > 0.015) {
        s += v * v;
        n++;
      }
    const G = pembatas([e], Math.max(0.05, 3.6 * Math.sqrt(s / Math.max(1, n))));
    /* puncak kata dirapikan di sini, jadi limiter akhir tidak menekan seluruh film */ const d = e.map((v, i) => v * G[i] * 0.84);
    st.dialog = [d, d.slice()];
  }
  // kapan orang benar-benar bicara
  const bicara = [];
  if (vo) {
    const h = 960,
      x = st.dialog[0];
    let a = -1;
    for (let i = 0; i < N; i += h) {
      let e = 0;
      for (let k = i; k < Math.min(N, i + h); k++) e += x[k] ** 2;
      const ya = e / h > 1.5e-4;
      if (ya && a < 0) a = i / SR;
      if ((!ya && a >= 0) || (ya && i + h >= N)) {
        const p = bicara.at(-1);
        if (p && a - p[1] < 0.25) p[1] = i / SR;
        else if (i / SR - a > 0.06) bicara.push([a, i / SR]);
        a = -1;
      }
    }
  }
  const rata = (S, L) => {
    let e = 0,
      n = 0;
    for (const [a, b] of L)
      for (let i = (a * SR) | 0; i < b * SR && i < N; i += 3) {
        e += S[0][i] ** 2 + S[1][i] ** 2;
        n++;
      }
    return keDb(e / Math.max(1, n));
  };
  for (const c of cue) if (c.stem === 'suasana') tambah(st.suasana, c);
  const duck = {};
  if (bicara.length)
    for (const [k, jarak, maks] of [
      ['musik', 15, 14],
      ['suasana', 17, 10],
    ]) {
      const turun = clamp(rata(st[k], bicara) - rata(st.dialog, bicara) + jarak, k === 'musik' ? 4 : 0, maks);
      if (turun > 0) {
        const f = lekuk(
          N,
          bicara.map(([a, b]) => [a, b + 0.1, turun]),
          0.08,
          0.4,
        );
        terap(st[k], f);
        duck[k] = +turun.toFixed(1);
      }
    }
  function tambah(S, c, k = 1) {
    for (let ch = 0; ch < 2; ch++) {
      const x = c.y[ch],
        o = S[ch],
        a = Math.max(0, -c.mulai),
        z = Math.min(x.length, N - c.mulai);
      for (let i = a; i < z; i++) o[i + c.mulai] += x[i] * k;
    }
  }
  const mono = (S) => (i) => (i >= 0 && i < N ? (S[0][i] + S[1][i]) * 0.5 : 0),
    alas = (tanpaSuasana) => {
      const m = mono(st.musik),
        a = mono(st.suasana);
      return tanpaSuasana ? m : (i) => m(i) + a(i);
    },
    kosong = (i0, n) => i0 + n <= 0 || i0 >= N;
  // angkat yang tenggelam (paling banyak 8 dB, tidak melewati puncak 0,6), sisanya ditutup dengan menundukkan musik sebentar
  const tunduk = [],
    titik = (c) => {
      if (c.stem !== 'suasana') return [c.mulai + c.p];
      const a = Math.max(0, c.mulai),
        z = Math.min(N, c.mulai + c.y[0].length) - c.w;
      return z <= a ? [a] : [0.15, 0.3, 0.45, 0.6, 0.75].map((k) => Math.round(a + (z - a) * k));
    },
    tengah = (L) => [...L].sort((p, q) => p - q)[L.length >> 1],
    cek = (c, S, k = () => 1) =>
      tengah(
        titik(c).map((i0) =>
          tonjol(
            pita((i) => (c.y[0][i - c.mulai] + c.y[1][i - c.mulai]) * 0.5 * c.g * k(i) || 0, i0, c.w),
            pita(S, i0, c.w),
          ),
        ),
      );
  const ucapDi = (c) =>
    bicara.some(([a, b]) => {
      const p = (c.mulai + c.p) / SR;
      return p < b && p + c.w / SR > a;
    });
  for (const c of cue) {
    if (kosong(c.mulai + c.p, c.w)) {
      c.awal = null;
      continue;
    }
    const s = c.stem === 'suasana';
    c.awal = cek(c, alas(s));
    if (s) {
      continue;
    }
    let m = 0;
    for (const x of c.y) for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
    const perlu = PERLU[c.stem] - (c.jarak === 'jauh' ? 2 : 0) - (ucapDi(c) ? 2 : 0) + (c.keras > 0.9 ? 1 : 0),
      kurang = perlu - c.awal;
    if (kurang > 0) {
      const naik = Math.min(kurang, 8, Math.max(0, 20 * Math.log10(0.6 / (m + 1e-9))));
      c.g = dB(naik);
      c.angkat = naik;
      const sisa = kurang - naik;
      if (sisa > 0.3) {
        c.tunduk = Math.min(c.stem === 'foley' ? 5 : c.keras >= 0.9 ? 9 : 6, sisa * 1.25);
        tunduk.push([(c.mulai + c.p) / SR, (c.mulai + c.p + c.w) / SR, c.tunduk]);
      }
    }
  }
  // suasana yang tertutup musik: seluruh cue dinaikkan, paling banyak 8 dB
  for (const c of cue)
    if (c.stem === 'suasana' && c.awal !== null && c.awal < PERLU.suasana) {
      c.angkat = Math.min(8, PERLU.suasana - c.awal);
      c.g = dB(c.angkat);
      tambah(st.suasana, c, c.g - 1);
    }
  if (tunduk.length) {
    terap(st.musik, lekuk(N, tunduk));
    terap(
      st.suasana,
      lekuk(
        N,
        tunduk.map(([a, b, v]) => [a, b, v * 0.6]),
      ),
    );
  }
  // efek mengalah pada kata: di rentang bicara, jangan lebih dekat dari 6 dB di pita ucapan
  if (bicara.length)
    for (const c of cue) {
      if (c.stem === 'suasana') continue;
      const a = c.mulai / SR,
        z = a + c.y[0].length / SR,
        L = bicara.filter(([p, q]) => p < z && q > a);
      if (!L.length) continue;
      let turun = 0;
      for (const [p, q] of L) {
        const i0 = (Math.max(p, a) * SR) | 0,
          n = (Math.min(q, z) * SR - i0) | 0;
        if (n < 1500) continue;
        for (let i = i0; i < i0 + n; i += 6000) {
          const m = Math.min(12000, i0 + n - i);
          if (m < 1500) break;
          const e = pita((k) => (c.y[0][k - c.mulai] + c.y[1][k - c.mulai]) * 0.5 * c.g || 0, i, m),
            v = pita(mono(st.dialog), i, m),
            jml = (P) => keDb([2, 3, 4, 5, 6].reduce((s, o) => s + 10 ** (P[o] / 10), 0));
          if (jml(v) > -50) turun = Math.max(turun, jml(e) - jml(v) + 6);
        }
      }
      if (turun > 0.5) {
        c.tahan = Math.min(10, turun);
        const f = lekuk(
          N,
          L.map(([p, q]) => [p - 0.03, q, c.tahan]),
          0.03,
          0.12,
        );
        for (let i = 0; i < c.y[0].length; i++) {
          const k = dB(-f(clamp(i + c.mulai, 0, N - 1)));
          c.y[0][i] *= k;
          c.y[1][i] *= k;
        }
      }
    }
  // ruang gema per stem, dan jumlahkan
  const susun = () => {
    const kirim = {};
    for (const k of ['efek', 'foley']) st[k] = [new Float32Array(N), new Float32Array(N)];
    for (const c of cue) {
      if (c.stem !== 'suasana') tambah(st[c.stem], c, c.g);
      const R = RUANG[c.ruang];
      if (!R || c.stem === 'suasana') continue;
      const b = (kirim[c.stem + '|' + c.ruang] ??= new Float32Array(N)),
        j = JARAK[c.jarak],
        o = c.mulai + ((R.pra * (1 - 0.6 * j) * SR) | 0),
        g = c.g * (0.6 + 1.3 * j) * 0.7;
      for (let i = Math.max(0, -o); i < c.y[0].length && i + o < N; i++) b[i + o] += (c.y[0][i] + c.y[1][i]) * g;
    }
    for (const [k, b] of Object.entries(kirim)) {
      const [s, r] = k.split('|'),
        R = RUANG[r];
      gema(b, st[s], { detik: R.detik, redup: R.redup, kuat: R.basah });
    }
  };
  const jumlah = () => {
    const T = [new Float32Array(N), new Float32Array(N)];
    for (const k of STEM)
      for (let ch = 0; ch < 2; ch++) {
        const x = st[k][ch],
          o = T[ch];
        for (let i = 0; i < N; i++) o[i] += x[i];
      }
    return T;
  };
  // master: cue yang memaksa limiter lebih dari 3 dB dijinakkan sendiri (sebagian besar di puncaknya saja), jadi sisa filmnya tidak ikut tertekan
  susun();
  let T = jumlah(),
    tuju = lufsTuju,
    langit = dB(-1.7),
    gain,
    G,
    jinak = 0;
  if (!T[0].some((v) => Math.abs(v) > 1e-6)) throw new Error('Campuran kosong: tidak ada CUE, EVENTS, MUSIC, atau --vo');
  const kali = (S, g) => S.map((x) => x.map((v) => v * g)),
    tekan = () => {
      let m = 1;
      for (const v of G) if (v < m) m = v;
      return -20 * Math.log10(m);
    },
    pasang = () => {
      gain = dB(tuju - lufs(T));
      G = pembatas(kali(T, gain), langit);
      const kurang = tuju - lufs(kali(T, gain).map((x) => x.map((v, i) => v * G[i])));
      if (kurang > 0.2) {
        gain *= dB(kurang);
        G = pembatas(kali(T, gain), langit);
      }
    };
  for (let putar = 0; ; putar++) {
    pasang();
    if (putar === 3 || tekan() < 3.5) break;
    let ubah = 0;
    for (const c of cue) {
      if (c.stem === 'suasana') continue;
      let m = 1,
        di = 0;
      for (let i = Math.max(0, c.mulai); i < Math.min(N, c.mulai + c.y[0].length); i += 8)
        if (G[i] < m) {
          m = G[i];
          di = i;
        }
      const gr = -20 * Math.log10(m);
      if (gr < 3) continue;
      let sendiri = 0,
        semua = 0;
      for (let i = Math.max(0, di - 200); i < Math.min(N, di + 400); i++) {
        sendiri += ((c.y[0][i - c.mulai] || 0) * c.g) ** 2;
        semua += T[0][i] ** 2;
      }
      const t = Math.min(6 - (c.jinak ?? 0), (gr - 2.5) * 0.85);
      /* paling banyak 6 dB, supaya jarak dan keras pilihan sutradara tidak terhapus */ if (sendiri > 0.2 * semua && t > 0.3) {
        let m = 0;
        for (const x of c.y) for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
        const P = pembatas(c.y, m * dB(-t * 0.65));
        for (const x of c.y) for (let i = 0; i < x.length; i++) x[i] *= P[i];
        c.g *= dB(-t * 0.35);
        c.jinak = (c.jinak ?? 0) + t;
        ubah++;
      }
    }
    if (!ubah) break;
    jinak += ubah;
    susun();
    T = jumlah();
  }
  while (tekan() > 6 && tuju > lufsTuju - 2) {
    tuju -= 0.5;
    pasang();
  }
  const akhir = () => {
    const Y = [new Float32Array(N), new Float32Array(N)],
      p = N - 0.5 * SR;
    for (let i = 0; i < N; i++) {
      const g = gain * G[i] * (i > p ? Math.max(0, (N - i) / (0.5 * SR)) : 1);
      Y[0][i] = T[0][i] * g;
      Y[1][i] = T[1][i] * g;
    }
    return Y;
  };
  let Y = akhir(),
    u = null,
    jejak = 0;
  if (ukurAac)
    for (; jejak < 5; jejak++) {
      u = ukurAac(Y);
      const naik = u.puncak > -1.02;
      if (tuju - u.lufs > 0.2 && tekan() > 6 && tuju > lufsTuju - 2) tuju = Math.max(lufsTuju - 2, u.lufs);
      /* jangan mengejar angka dengan menggencet */ const geser = tuju - u.lufs;
      if (!naik && Math.abs(geser) < 0.25) break;
      if (jejak === 4) break;
      if (naik) langit *= dB(-1.2 - u.puncak);
      if (Math.abs(geser) >= 0.2) gain *= dB(geser);
      G = pembatas(kali(T, gain), langit);
      Y = akhir();
    }
  let kena = 0;
  for (let i = 0; i < N; i += 16) if (G[i] < 0.94) kena += 16;
  const p = N - 0.5 * SR;
  for (const k of STEM)
    for (let i = 0; i < N; i++) {
      const g = gain * G[i] * (i > p ? Math.max(0, (N - i) / (0.5 * SR)) : 1);
      st[k][0][i] *= g;
      st[k][1][i] *= g;
    }
  // penilaian terakhir memakai stem yang sudah jadi
  const bul = (x) => (x === null || x === undefined ? x : +x.toFixed(1)),
    laporan = cue.map((c) => {
      let a = null;
      if (c.awal !== null) {
        a = cek(c, alas(c.stem === 'suasana'), (i) => gain * (G[i] ?? 0));
      }
      const kurang = CUKUP[c.stem];
      return {
        id: `${c.asal === 'kontak' ? 'k' : 'c'}${c.no + 1}`,
        t: +c.t.toFixed(3),
        sampai: +Math.min(D, (c.mulai + c.y[0].length) / SR).toFixed(2),
        shot: c.shot,
        bunyi: c.bunyi,
        stem: c.stem,
        keras: c.keras,
        jarak: c.jarak,
        ruang: c.ruang,
        status: a === null ? 'di luar film' : a < kurang ? 'tenggelam' : (c.angkat ?? 0) + (c.tunduk ?? 0) > 0.5 ? 'diangkat' : 'terdengar',
        awal: bul(c.awal),
        akhir: bul(a),
        angkat: bul(c.angkat ?? 0),
        musikTunduk: bul(c.tunduk ?? 0),
        mengalahKeDialog: bul(c.tahan ?? 0),
        ...(c.jinak ? { diturunkanDemiPuncak: bul(c.jinak) } : {}),
        ...(c.dinding ? { lewatDinding: true } : {}),
        versi: c.versi,
        asal: c.asal,
        sebab: c.sebab,
      };
    });
  return {
    stem: st,
    mix: Y,
    laporan: {
      film: nama,
      durasi: D,
      master: {
        target: tuju,
        diminta: lufsTuju,
        ...(u ? { lufs: u.lufs, lra: u.lra, puncakAac: u.puncak } : { lufs: bul(lufs(Y)) }),
        limiterMaksDb: bul(tekan()),
        limiterPersen: +((100 * kena) / N).toFixed(2),
        efekDijinakkan: cue.filter((c) => c.jinak).length,
      },
      stemDb: Object.fromEntries(STEM.map((k) => [k, bul(rata(st[k], [[0, D]]))])),
      tundukSaatBicara: duck,
      ringkas: Object.fromEntries(['terdengar', 'diangkat', 'tenggelam'].map((s) => [s, laporan.filter((c) => c.status === s).length])),
      cue: laporan,
      sunyi,
      bicara: bicara.map((q) => q.map((v) => +v.toFixed(2))),
      musik: info,
      catatan: 'Angka ini mengukur, bukan mendengar. Enak atau tidaknya diputuskan telinga manusia.',
    },
  };
}

// ---------- 5. Perintah ----------
async function utama() {
  const { values: a } = parseArgs({
      options: {
        scene: { type: 'string' },
        out: { type: 'string', default: 'out' },
        vo: { type: 'string' },
        lufs: { type: 'string', default: '-14' },
        rumus: { type: 'boolean', default: false },
        kontak: { type: 'boolean', default: false },
      },
    }),
    { nama, mod } = await adegan(a.scene),
    out = resolve(a.out);
  mkdirSync(out, { recursive: true });
  const F = (n) => join(out, `${nama}-${n}`);
  let vo = null;
  if (a.vo) {
    const q = spawnSync('ffmpeg', ['-v', 'error', '-i', resolve(a.vo), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], {
      maxBuffer: 1 << 29,
    });
    if (q.status) throw new Error(`--vo tidak terbaca: ${String(q.stderr ?? q.error).slice(-300)}`);
    vo = new Float32Array(q.stdout.buffer.slice(q.stdout.byteOffset, q.stdout.byteOffset + (q.stdout.length & ~3)));
  }
  let kontak = bacaKontak(mod, F('kontak.json'));
  if (a.kontak) {
    const { createStudio } = await import('../engine/node-host.js'),
      film = mod.create(createStudio({ width: 180, height: 320 }), {});
    kontak = film.kontak?.() ?? kontak;
    writeFileSync(F('kontak.json'), JSON.stringify(kontak));
  }
  const tmp = [F('.tmp.wav'), F('.tmp.m4a')],
    ukurAac = (Y) => {
      tulisWav(Y, tmp[0]);
      ff('-i', tmp[0], '-c:a', 'aac', '-b:a', '192k', tmp[1]);
      return ukur(tmp[1]);
    };
  try {
    const { stem, mix, laporan } = campur({
      mod,
      nama,
      vo,
      kontak,
      lufsTuju: +a.lufs,
      bank: new Bank(a.rumus ? null : undefined),
      ukurAac,
    });
    for (const k of STEM) tulisWav(stem[k], F(k + '.wav'));
    tulisWav(mix, F('mix.wav'));
    writeFileSync(F('bunyi.json'), JSON.stringify(laporan, null, 1));
    const m = laporan.master,
      r = laporan.ringkas;
    console.log(
      `${F('mix.wav')}  ${m.lufs} LUFS, LRA ${m.lra}, puncak sesudah AAC ${m.puncakAac} dBTP, limiter paling dalam ${m.limiterMaksDb} dB (${m.limiterPersen}% waktu)`,
    );
    console.log(
      `${laporan.cue.length} bunyi: ${r.terdengar} terdengar, ${r.diangkat} diangkat, ${r.tenggelam} tenggelam; ${laporan.sunyi.length} sengaja sunyi. Rincian: ${F('bunyi.json')}`,
    );
    for (const c of laporan.cue)
      if (c.status === 'tenggelam')
        console.log(`TENGGELAM  ${c.t} ${c.bunyi} (${c.akhir} dB): tipiskan musik di situ, atau buang bunyinya`);
    for (const s of laporan.musik?.ingat ?? []) console.log('MUSIK  ' + s);
    if (m.target !== m.diminta) console.log(`Sasaran diturunkan ke ${m.target} LUFS supaya dinamikanya tidak tergencet.`);
  } finally {
    for (const f of tmp) rmSync(f, { force: true });
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await utama();
