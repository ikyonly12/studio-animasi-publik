// node tools/tokoh.mjs --scene X : apakah orang-orang di film ini benar-benar orang yang berbeda? Warna tidak dihitung: yang dibandingkan badan, muka, rambut, dan potongan bajunya.
import { parseArgs } from 'node:util';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ukuran, potonganBaju } from '../engine/anatomi.js';
import { periksaRupa } from '../engine/rupa.js';
import { monsterkah } from '../engine/aksi.js';
const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'),
  jauh = (a, b, L) => L.some(([k, d, dasar = 1]) => Math.abs((a?.[k] ?? dasar) - (b?.[k] ?? dasar)) >= d),
  kata = (x) => JSON.stringify(x ?? null);
export const SEGI = ['badan', 'umur', 'muka', 'hidung dan mata', 'rambut', 'baju', 'bawahan dan alas kaki', 'tambahan'];
export const MIN_BEDA = 5,
  MIN_BEDA_FILM = 4;
const isiRambut = (q) => {
  const r = q.rambut;
  if (q.topiLapis || q.topi || q.mahkota) return { jenis: 'tutup', lapis: (q.topiLapis ?? []).length + ':' + (q.topi ?? '') };
  if (typeof r !== 'object') return { jenis: String(r ?? 'bawaan') };
  return {
    jenis: 'angka',
    ...r,
    lebat: r.lebat ?? 0.2,
    panjang: r.panjang ?? 0.15,
    poni: r.poni ?? 0.3,
    tepi: r.tepi ?? 'lurus',
    ikat: r.ikat ?? '-',
  };
};
/** Segi yang berbeda di antara dua orang. */
export function bedaTokoh(a, b) {
  const o = [],
    ua = ukuran({ proporsi: 'boneka', ...a }),
    ub = ukuran({ proporsi: 'boneka', ...b }),
    ta = ua.tinggiTotal * (a.tinggi ?? 1),
    tb = ub.tinggiTotal * (b.tinggi ?? 1),
    la = Math.max(ua.baju.pinggang, ua.bahu) / ta,
    lb = Math.max(ub.baju.pinggang, ub.bahu) / tb;
  if (Math.abs(ta - tb) / Math.max(ta, tb) >= 0.08 || Math.abs(la - lb) / Math.max(la, lb) >= 0.15) o.push('badan');
  if ((a.umur ?? 'dewasa') !== (b.umur ?? 'dewasa') || (a.sosok ?? 'netral') !== (b.sosok ?? 'netral')) o.push('umur');
  if (
    jauh(a.wajah, b.wajah, [
      ['lebar', 0.08],
      ['panjang', 0.08],
      ['rahang', 0.22],
      ['dagu', 0.14],
      ['dahi', 0.14],
    ]) ||
    !!a.jenggot !== !!b.jenggot ||
    (a.jenggot &&
      b.jenggot &&
      (Math.abs((a.jenggot.panjang ?? 0.3) - (b.jenggot.panjang ?? 0.3)) > 0.25 || (a.jenggot.ujung ?? '') !== (b.jenggot.ujung ?? '')))
  )
    o.push('muka');
  if (
    jauh(a.hidungRupa, b.hidungRupa, [
      ['lebar', 0.3],
      ['panjang', 0.35],
    ]) ||
    jauh(a.mata, b.mata, [
      ['besar', 0.16],
      ['sipit', 0.18],
      ['miring', 6, 0],
    ]) ||
    jauh(a.alis, b.alis, [
      ['tebal', 0.5],
      ['miring', 7, 0],
    ]) ||
    jauh(a.telinga, b.telinga, [['besar', 0.35]])
  )
    o.push('hidung dan mata');
  const ra = isiRambut(a),
    rb = isiRambut(b);
  if (
    ra.jenis !== rb.jenis ||
    (ra.jenis === 'tutup' && ra.lapis !== rb.lapis) ||
    (ra.jenis === 'angka' &&
      (ra.tepi !== rb.tepi || ra.ikat !== rb.ikat || Math.abs(ra.panjang - rb.panjang) >= 0.25 || Math.abs(ra.poni - rb.poni) >= 0.5))
  )
    o.push('rambut');
  const pa = potonganBaju(a.atasan),
    pb = potonganBaju(b.atasan);
  if (
    kata(a.atasan) !== kata(b.atasan) &&
    (typeof a.atasan !== 'object' ||
      typeof b.atasan !== 'object' ||
      Object.keys({ ...pa, ...pb }).some((k) => Math.abs((pa[k] ?? 1) - (pb[k] ?? 1)) > 0.12))
  )
    o.push('baju');
  if (
    (a.bawahan ?? 'celana') !== (b.bawahan ?? 'celana') ||
    (a.alas ?? 'sepatu') !== (b.alas ?? 'sepatu') ||
    !!(a.rok ?? a.sarung) !== !!(b.rok ?? b.sarung)
  )
    o.push('bawahan dan alas kaki');
  const T = (q) => [
    !!q.jubah,
    !!q.hias,
    !!q.sabuk,
    (q.pakai ?? [])
      .map((x) => x.nama)
      .sort()
      .join(),
    q.lengan ?? '-',
    q.leherBaju ?? '-',
    (q.lusuh ?? 0) > 0.3,
  ];
  if (T(a).filter((x, i) => x !== T(b)[i]).length >= 2) o.push('tambahan');
  return o;
}
const WAJIB = [
  ['raga', (q) => q.raga && Object.keys(q.raga).length >= 2, 'raga: minimal dua angka badan (tungkai, bahu, tebal, perut, ...)'],
  ['wajah', (q) => q.wajah && Object.keys(q.wajah).length >= 2, 'wajah: minimal dua angka (lebar, rahang, dagu, ...)'],
  [
    'rambut',
    (q) => (q.rambut && typeof q.rambut === 'object') || q.rambut === 'kerudung' || q.topiLapis,
    'rambut: { panjang, lebat, poni, belah, tepi, ikat } atau penutup kepala yang digambar sendiri',
  ],
  ['atasan', (q) => q.atasan, 'atasan: potongan bajunya'],
  ['bawah', (q) => q.bawahan || q.rok || q.sarung || q.alas, 'bawahan atau alas: celana, kain, atau alas kakinya'],
];
export function periksaTokoh({ TOKOH = {}, SHOT }) {
  const gagal = [],
    saran = [];
  if (!SHOT) return { gagal, saran, tabel: [] };
  const O = Object.entries(TOKOH).filter(([, q]) => q && typeof q === 'object' && !monsterkah(q)),
    tabel = [];
  for (const [n, q] of O) {
    if (q.babak) {
      if (!TOKOH[q.babak]) gagal.push(`${n}: babak "${q.babak}" tidak ada di TOKOH`);
      else {
        const b = bedaTokoh(q, TOKOH[q.babak]),
          B = b.filter((x) => ['baju', 'tambahan', 'rambut', 'umur', 'bawahan dan alas kaki', 'badan'].includes(x));
        if (!B.length)
          gagal.push(
            `${n} adalah ${q.babak} di babak lain, tetapi penampilannya tidak berubah. Ganti pakaian, rambut, atau umurnya menurut cerita`,
          );
        if (kata(q.wajah) !== kata(TOKOH[q.babak].wajah) && b.includes('hidung dan mata'))
          saran.push(`${n}: mukanya berubah dari ${q.babak}, penonton bisa mengira orang lain`);
      }
      continue;
    }
    const k = WAJIB.filter(([, f]) => !f(q)).map(([, , t]) => t);
    if (k.length) gagal.push(`${n} masih boneka bawaan, belum dirancang: ${k.join('; ')}`);
    gagal.push(...periksaRupa(q).map((x) => `${n}: ${x}`));
  }
  const P = O.filter(([, q]) => !q.babak);
  for (let i = 0; i < P.length; i++)
    for (let j = i + 1; j < P.length; j++) {
      let b;
      try {
        b = bedaTokoh(P[i][1], P[j][1]);
      } catch (e) {
        continue;
      }
      tabel.push([P[i][0], P[j][0], b]);
      if (b.length < MIN_BEDA)
        gagal.push(
          `${P[i][0]} dan ${P[j][0]} terlalu mirip: cuma ${b.length} dari ${SEGI.length} segi yang beda (${b.join(', ') || 'tidak ada'}). Ubah juga: ${SEGI.filter(
            (x) => !b.includes(x),
          )
            .slice(0, 4)
            .join(', ')}. Ganti warna tidak dihitung`,
        );
      else if (!b.includes('badan'))
        gagal.push(`${P[i][0]} dan ${P[j][0]} sama tinggi dan sama besar: bayangan hitamnya tidak bisa dibedakan. Ubah raga`);
    }
  return { gagal, saran, tabel };
}
/** Tokoh film ini lawan tokoh film lain: dipakai tools/asli.mjs. */
export const ringkasTokoh = (TOKOH = {}) =>
  Object.fromEntries(
    Object.entries(TOKOH)
      .filter(([, q]) => q && typeof q === 'object' && !monsterkah(q))
      .map(([n, q]) => [
        n,
        {
          umur: q.umur,
          sosok: q.sosok,
          tinggi: q.tinggi,
          raga: q.raga,
          wajah: q.wajah,
          mata: q.mata,
          alis: q.alis,
          hidungRupa: q.hidungRupa,
          telinga: q.telinga,
          rambut: typeof q.rambut === 'object' ? { ...q.rambut, belakang: undefined, depan: undefined } : q.rambut,
          topiLapis: q.topiLapis ? q.topiLapis.map(() => 0) : undefined,
          topi: q.topi,
          atasan: q.atasan,
          bawahan: q.bawahan,
          alas: q.alas,
          rok: !!(q.rok ?? q.sarung) || undefined,
          jubah: !!q.jubah || undefined,
          hias: !!q.hias || undefined,
          sabuk: !!q.sabuk || undefined,
          jenggot: q.jenggot && { panjang: q.jenggot.panjang, ujung: q.jenggot.ujung },
          lengan: q.lengan,
          leherBaju: q.leherBaju,
          lusuh: q.lusuh,
          pakai: (q.pakai ?? []).map((x) => ({ nama: x.nama })),
        },
      ]),
  );
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' } } });
  if (!/^[\w-]+$/.test(a.scene ?? '') || !(await import('node:fs')).existsSync(join(AKAR, 'scenes', `${a.scene}.js`))) {
    console.error('Pakai: node tools/tokoh.mjs --scene NAMA');
    process.exit(2);
  }
  const F = await import(pathToFileURL(join(AKAR, 'scenes', `${a.scene}.js`))),
    r = periksaTokoh(F);
  for (const [x, y, b] of r.tabel) console.log(`${x} lawan ${y}: ${b.length} dari ${SEGI.length} segi beda (${b.join(', ')})`);
  for (const x of r.gagal) console.log('GAGAL ', x);
  for (const x of r.saran) console.log('saran ', x);
  process.exit(r.gagal.length ? 1 : 0);
}
