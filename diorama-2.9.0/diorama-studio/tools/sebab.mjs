// node tools/sebab.mjs --scene X [--gambar] : sebab-akibat antarshot yang TERLIHAT, bukan cuma tertulis.
// SHOT.sebab = ['makanya', NOMOR, 'kenapa', 'BUKTI']. BUKTI = nama tokoh, benda, atau bagian dunia yang berubah di shot sebab dan masih terlihat di awal shot ini. Itu yang membuat penonton menyambungkan dua gambar tanpa narator.
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { keadaanShot } from '../engine/peran.js';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  daftar = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]),
  nk = (s) =>
    String(s ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
/** Kejadian yang mengenai NAMA di shot k: [[detik, apa]]. */
export function kejadianPada(SHOT, Z, k, n) {
  const s = SHOT[k],
    o = [];
  for (const [d, j, q = {}] of s.aksi ?? []) {
    const p = q.siapa ?? daftar(s.lihat)[0];
    if (p === n || q.ke === n) o.push([d, `${p} ${j}${q.ke && typeof q.ke === 'string' ? ' ' + q.ke : ''}`]);
    const pg = Object.entries(Z[k].pegang).find(([b, h]) => b === n && String(h).split('.')[0] === p);
    if (pg) o.push([d, `${n} di tangan ${p} waktu ${j}`]);
  }
  const v = s.dunia?.[n];
  if (v !== undefined) o.push(Array.isArray(v) ? [v[0], `${n} jadi ${v[1]}`] : [0, `${n} sudah ${v}`]);
  if (s.reaksi?.[1] === n) o.push([s.reaksi[0], `${n} ${s.reaksi[2] ?? 'bereaksi'}`]);
  if (s.pegang && n in s.pegang && String(daftar(s.pegang[n])[0]) !== String(Z[k - 1]?.pegang[n] ?? ''))
    o.push([daftar(s.pegang[n])[1] ?? 0, `${n} pindah ke ${daftar(s.pegang[n])[0]}`]);
  if (s.letak && n in s.letak && Z[k - 1]?.letak[n] && SHOT[k - 1].tempat === s.tempat) o.push([0, `${n} berpindah tempat`]);
  return o.sort((a, b) => a[0] - b[0]);
}
const hadirDi = (SHOT, Z, i, n) =>
  !!Z[i].letak[n] ||
  !!(Z[i].pegang[n] && Z[i].letak[String(Z[i].pegang[n]).split('.')[0]]) ||
  SHOT[i].dunia?.[n] !== undefined ||
  SHOT.slice(0, i).some((s) => s.tempat === SHOT[i].tempat && s.dunia?.[n] !== undefined);
export function periksaSebab({ SHOT, LETAK = {}, TOKOH = {} }) {
  const gagal = [],
    saran = [],
    tabel = [];
  if (!SHOT) return { gagal, saran, tabel };
  let Z;
  try {
    Z = keadaanShot(SHOT, LETAK, TOKOH);
  } catch {
    return { gagal, saran, tabel };
  }
  const pakai = {};
  SHOT.forEach((s, i) => {
    if (!i) return;
    const [kata, dari, kenapa, bukti] = s.sebab ?? [],
      no = `shot ${i + 1}`,
      D = daftar(dari).filter((d) => Number.isInteger(d) && d >= 1 && d <= i);
    if (!D.length) return;
    if (!bukti) {
      gagal.push(
        `${no}: sebab belum punya bukti. Isi yang keempat: nama tokoh, benda, atau bagian dunia yang berubah di shot ${D.join(' atau ')} dan masih terlihat di awal shot ini`,
      );
      return;
    }
    if (nk(kenapa) < 4) gagal.push(`${no}: kenapa-nya terlalu pendek untuk jadi sebab ("${kenapa ?? ''}")`);
    const K = D.flatMap((d) => kejadianPada(SHOT, Z, d - 1, bukti).map((e) => [d, ...e]));
    pakai[bukti] = (pakai[bukti] ?? 0) + 1;
    if (!K.length)
      gagal.push(
        `${no}: buktinya "${bukti}", tetapi di shot ${D.join(', ')} tidak terjadi apa-apa pada ${bukti}. Gambar kejadiannya di sana (aksi, dunia, reaksi, atau pindah tangan), atau pilih bukti yang benar-benar berubah`,
      );
    if (!hadirDi(SHOT, Z, i, bukti))
      gagal.push(
        `${no}: bukti "${bukti}" tidak ada di shot ini, jadi penonton tidak melihat sambungannya. Hadirkan dia, atau pilih bukti yang ikut ke sini`,
      );
    const d = D.at(-1),
      akhir = K.filter((e) => e[0] === d).at(-1);
    if (d === i && akhir && akhir[1] < 0.3 * SHOT[i - 1].lama)
      saran.push(
        `${no}: kejadian "${akhir[2]}" sudah lewat jauh sebelum shot ${d} habis. Taruh di separuh akhir supaya langsung disambung`,
      );
    tabel.push({
      shot: i + 1,
      kata,
      dari: D,
      kenapa,
      bukti,
      kejadian:
        K.map((e) => e[2])
          .slice(0, 2)
          .join('; ') || '-',
      jadi: s.gambar ?? '',
    });
  });
  const n = tabel.length,
    [x, k] = Object.entries(pakai).sort((a, b) => b[1] - a[1])[0] ?? [];
  if (n >= 6 && k / n > 0.7)
    gagal.push(
      `${k} dari ${n} sambungan memakai bukti yang sama ("${x}"): itu cuma berarti tokohnya ada terus. Pakai juga benda, bagian dunia, atau orang lain yang berubah`,
    );
  return { gagal, saran, tabel };
}
export const cetakSebab = (T) =>
  T.map(
    (x) =>
      `${String(x.dari.at(-1)).padStart(2)} -> ${String(x.shot).padStart(2)}  KARENA  ${x.kejadian}\n          ${String(x.kata).toUpperCase().padEnd(8)}${x.jadi}   [terlihat lewat: ${x.bukti}]`,
  ).join('\n');
/** Di gambar: bukti itu benar-benar masuk bingkai, di shot sebab dan di awal shot akibat. potret(t) -> { tokoh, benda, set } bagian yang terlihat 0..1. */
export function buktiTerlihat({ SHOT, ADEGAN, meta, LETAK = {}, TOKOH = {} }, terlihat) {
  const gagal = [],
    Z = keadaanShot(SHOT, LETAK, TOKOH),
    habis = (i) => ADEGAN[i + 1]?.[0] ?? meta.duration;
  SHOT.forEach((s, i) => {
    const [, dari, , bukti] = s.sebab ?? [];
    if (!i || !bukti) return;
    const a = ADEGAN[i][0],
      L = habis(i) - a,
      awal = Math.max(...[0.25, 0.5, 0.8, 1.2].filter((d) => d < L).map((d) => terlihat(bukti, a + d, i)));
    if (awal < 0.25)
      gagal.push(
        `shot ${i + 1}: bukti "${bukti}" tidak masuk layar di awal shot, jadi sambungannya tidak terlihat. Ubah ukuran atau letaknya, atau masukkan ke lihat`,
      );
    const K = daftar(dari).flatMap((d) => kejadianPada(SHOT, Z, d - 1, bukti).map(([t]) => [d, t]));
    if (
      K.length &&
      !K.some(([d, t]) =>
        [0, 0.3, 0.6].some((u) => terlihat(bukti, Math.min(ADEGAN[d - 1][0] + Math.max(0, t) + u, habis(d - 1) - 0.05), d - 1) >= 0.25),
      )
    )
      gagal.push(`shot ${daftar(dari).join(', ')}: kejadian pada "${bukti}" terjadi di luar layar, padahal itu sebabnya shot ${i + 1}`);
  });
  return gagal;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
    options: { scene: { type: 'string' }, gambar: { type: 'boolean', default: false }, size: { type: 'string', default: '216x384' } },
  });
  if (!/^[\w-]+$/.test(a.scene ?? '') || !(await import('node:fs')).existsSync(join(AKAR, 'scenes', `${a.scene}.js`))) {
    console.error('Pakai: node tools/sebab.mjs --scene NAMA [--gambar]');
    process.exit(2);
  }
  const F = await import(pathToFileURL(join(AKAR, 'scenes', `${a.scene}.js`))),
    r = periksaSebab(F);
  console.log(cetakSebab(r.tabel) + '\n');
  for (const x of r.gagal) console.log('GAGAL ', x);
  for (const x of r.saran) console.log('saran ', x);
  if (a.gambar) {
    const at = F.SHOT.flatMap((s, i) => {
        const [, dari, , bukti] = s.sebab ?? [];
        if (!i || !bukti) return [];
        const d = daftar(dari).at(-1),
          K = kejadianPada(F.SHOT, keadaanShot(F.SHOT, F.LETAK ?? {}, F.TOKOH ?? {}), d - 1, bukti),
          a0 = F.ADEGAN[d - 1][0],
          b0 = F.ADEGAN[d]?.[0] ?? F.meta.duration,
          t = K.length ? K.at(-1)[0] + 0.35 : F.SHOT[d - 1].lama - 0.5;
        return [Math.min(a0 + t, b0 - 0.3), F.ADEGAN[i][0] + 0.7];
      }),
      out = join(AKAR, 'out', `${a.scene}-sebab.png`);
    spawnSync(
      process.execPath,
      [
        join(AKAR, 'tools/lembar.mjs'),
        '--scene',
        a.scene,
        '--at',
        at.map((t) => t.toFixed(2)).join(','),
        '--size',
        a.size,
        '--kolom',
        '8',
        '--pasang',
        '--out',
        out,
      ],
      { cwd: AKAR, stdio: 'inherit' },
    );
    console.log(
      `Pasangan sebab lalu akibat, kiri ke kanan: ${out}. Tutup teksnya: apakah gambar kedua jelas terjadi karena gambar pertama?`,
    );
  }
  process.exit(r.gagal.length ? 1 : 0);
}
