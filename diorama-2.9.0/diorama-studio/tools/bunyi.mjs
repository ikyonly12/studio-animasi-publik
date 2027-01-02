// node tools/bunyi.mjs --scene X [--out out] : lembar bunyi per shot, dalam sedetik, tanpa gambar dan tanpa membuat audio. Apa yang terdengar, apa yang sengaja sunyi, musiknya sedang apa, dan apa yang janggal.
// Kalau out/X-bunyi.json sudah ada (dari tools/audio.mjs), hasil ukurnya ikut ditulis. Keluar 1 bila ada shot bisu tanpa alasan.
import { parseArgs } from 'node:util';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adegan, bacaCue, bacaKontak } from './audio.mjs';
import { gubah } from './skor.mjs';
const det = (t) => t.toFixed(2).padStart(5),
  alami = (c) =>
    c.lama
      ? c.lama + (c.ekor ?? 0)
      : c.arg > 0.3
        ? c.arg
        : ({
            ombak: 4.2,
            air: 3.4,
            hujan: 6,
            guntur: 3,
            'gelombang-kertas': 3.2,
            angin: 2.4,
            gelembung: 2,
            api: 4,
            raung: 1.7,
            geram: 1.45,
            lonceng: 3,
          }[c.bunyi] ?? 0.8);
/** Lembar sebagai data: { shot: [{ ..., cue, sunyi, musik, catatan }], umum: [], bisu: n }. */
export function lembar(mod, { kontak = [], hasil = null } = {}) {
  const { cue, sunyi, shot } = bacaCue(mod, { kontak }),
    D = mod.meta.duration,
    M = mod.MUSIC,
    ucap = mod.UCAP ?? [],
    umum = [];
  let skor = null;
  if (M?.gaya === 'skor') {
    skor = gubah(M, { durasi: D, ucap: ucap.map((u) => [u.a, u.b]) }).laporan;
    umum.push(...skor.ingat.map((s) => 'musik: ' + s));
  }
  const diam = [...(M?.hening ?? []), ...(M?.diam ?? [])],
    ukur = new Map((hasil?.cue ?? []).map((c) => [c.bunyi + c.t.toFixed(2), c])),
    S = shot.map((s) => ({
      ...s,
      catatan: [],
      cue: cue.filter((c) => c.t < s.b && (c.t >= s.a || c.t + alami(c) > s.a + (c.stem === 'suasana' ? 0.05 : 0.6))),
      sunyi: sunyi.filter((x) => x.t >= s.a - 0.01 && x.t < s.b),
    }));
  let bisu = 0;
  S.forEach((s, i) => {
    const mulai = s.cue.filter((c) => c.t >= s.a - 0.7),
      q = S[i - 1],
      pindah = q && q.tempat !== s.tempat;
    s.musik = !M
      ? 'tidak ada musik'
      : skor
        ? skor.bagian
            .filter((b) => b.a < s.b - 0.05 && b.b > s.a + 0.05)
            .map((b) => `${b.suasana} energi ${b.energi.join('>')} tema ${b.tema}`)
            .join(' | ') || 'diam'
        : `gaya lama ${M.gaya ?? 'petikan'}`;
    s.aksen = skor?.aksen.filter((k) => k.t >= s.a && k.t < s.b) ?? [];
    s.hening = diam.filter(([a, b]) => a < s.b && b > s.a);
    if (!s.cue.length && !s.sunyi.length) {
      bisu++;
      s.catatan.push('BISU: gambar bergerak tanpa bunyi. Tambah kontak atau bunyi tempat, atau tulis { t, sunyi: alasannya }');
    } else if (!mulai.length && !s.sunyi.length) s.catatan.push('tidak ada bunyi baru; hanya sisa shot sebelumnya');
    if (!s.cue.some((c) => c.stem === 'suasana'))
      s.catatan.push('tidak ada bunyi tempat (stem suasana), jadi ruangnya terdengar kosong saat musik menipis');
    if (pindah) {
      const lewat = s.cue.filter((c) => c.t < s.a - 0.05);
      if (!lewat.length)
        s.catatan.push(
          `pindah dari ${q.tempat}: tidak ada bunyi yang menyeberang. Mulai suasana ${s.tempat} 0,3 sampai 0,7 dtk lebih awal, atau beri ekor pada suasana ${q.tempat}`,
        );
    }
    for (const u of ucap)
      for (const c of s.cue)
        if (c.t >= s.a && c.stem === 'efek' && c.keras >= 0.8 && c.t > u.a + 0.1 && c.t < u.b - 0.1)
          s.catatan.push(`${c.bunyi} di ${c.t} jatuh di tengah kalimat "${(u.teks ?? '').slice(0, 28)}"; geser ke jedanya`);
    for (const k of s.aksen)
      if (!s.cue.some((c) => Math.abs(c.t - k.t) < 0.25) && ['hentak', 'naik', 'mekar'].includes(k.jenis))
        s.catatan.push(`aksen ${k.jenis} di ${k.t} tidak ditemani bunyi apa pun`);
  });
  // pengulangan: bunyi sama, keras sama, jarak waktu sama
  const kel = {};
  for (const c of cue) (kel[c.bunyi] ??= []).push(c);
  for (const [b, L] of Object.entries(kel)) {
    for (let i = 0; i + 3 < L.length; i++) {
      const X = L.slice(i, i + 4),
        d = X.slice(1).map((c, j) => c.t - X[j].t);
      if (Math.max(...d) - Math.min(...d) < 0.02 && d[0] < 1.5 && X.every((c) => Math.abs(c.keras - X[0].keras) < 0.04)) {
        umum.push(
          `${b} mulai ${X[0].t}: jarak ${d[0].toFixed(2)} dtk dan keras yang persis sama berkali-kali; beri variasi keras atau waktu`,
        );
        break;
      }
    }
    const jarang = L.filter((c) => c.stem === 'efek');
    if (jarang.length >= 5) umum.push(`${b} dipakai ${jarang.length} kali sebagai efek; bedakan keras, jarak, atau ganti sebagian`);
  }
  const tanpa = cue.filter((c) => c.asal === 'CUE' && !c.sebab).length;
  if (tanpa) umum.push(`${tanpa} CUE belum punya sebab`);
  const puncak = mod.CERITA?.puncak?.[0];
  if (
    puncak !== undefined &&
    M &&
    !diam.some(([a, b]) => Math.min(Math.abs(a - puncak), Math.abs(b - puncak)) < 2.5) &&
    !skor?.aksen.some((k) => ['henti', 'gantung'].includes(k.jenis) && Math.abs(k.t - puncak) < 2.5) &&
    D > 12
  )
    umum.push(`tidak ada hening di dekat puncak (${puncak})`);
  for (const s of S) for (const c of s.cue) c.ukur ??= ukur.get(c.bunyi + c.t.toFixed(2));
  return { shot: S, umum, bisu };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' }, out: { type: 'string', default: 'out' } } });
  if (!a.scene) {
    console.error('Pakai --scene NAMA');
    process.exit(2);
  }
  const { nama, mod } = await adegan(a.scene),
    f = join(resolve(a.out), nama + '-bunyi.json'),
    hasil = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null,
    L = lembar(mod, { kontak: bacaKontak(mod, join(resolve(a.out), nama + '-kontak.json')), hasil });
  for (const s of L.shot) {
    console.log(`\nSHOT ${s.no}  ${det(s.a)} - ${det(s.b)}  ${s.tempat} (${s.ruang})${s.gambar ? '  ' + s.gambar : ''}`);
    const L1 = s.cue.filter((c) => c.stem !== 'foley'),
      langkah = s.cue.filter((c) => c.stem === 'foley');
    for (const c of L1)
      console.log(
        `  ${c.t < s.a ? ' ...' : '    '}${det(c.t)}  ${c.bunyi}${c.jarak !== 'dekat' ? ' ' + c.jarak : ''} [${c.stem} ${c.keras}]${c.sebab ? '  ' + c.sebab : ''}${c.ukur ? `  -> ${c.ukur.status} ${c.ukur.akhir ?? ''} dB` : ''}`,
      );
    if (langkah.length)
      console.log(
        `      foley  ${Object.entries(langkah.reduce((o, c) => ((o[c.bunyi] ??= []).push(c.t.toFixed(2)), o), {}))
          .map(([k, v]) => `${k} ${v.length > 6 ? `x${v.length} (${v[0]} sampai ${v.at(-1)})` : v.join(' ')}`)
          .join(
            ', ',
          )}${langkah.some((c) => c.ukur?.status === 'tenggelam') ? `  TENGGELAM ${langkah.filter((c) => c.ukur?.status === 'tenggelam').length}` : ''}`,
      );
    for (const x of s.sunyi) console.log(`      sunyi  ${x.t}  ${x.sunyi}`);
    console.log(
      `      musik  ${s.musik}${s.aksen.map((k) => `; ${k.jenis} ${k.t} (${k.sebab ?? 'tanpa sebab'})`).join('')}${s.hening.map(([p, q]) => `; HENING ${p} sampai ${q}`).join('')}`,
    );
    for (const c of s.catatan) console.log('      ! ' + c);
  }
  if (L.umum.length) console.log('\nSELURUH FILM\n' + L.umum.map((s) => '  ! ' + s).join('\n'));
  console.log(
    `\n${L.shot.length} shot, ${L.bisu} bisu tanpa alasan.${hasil ? '' : ' Belum ada hasil ukur; jalankan tools/audio.mjs untuk status tiap bunyi.'}`,
  );
  process.exit(L.bisu ? 1 : 0);
}
