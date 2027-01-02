// node tools/dinamika.mjs --scene X : apakah filmnya BERGERAK sebagai cerita? Banyak tempat, badan yang beradu, dunia yang berubah, tokoh yang sempat kalah. Dibaca dari tabel SHOT, jadi sudah ketahuan sebelum satu gambar pun dibuat.
// Angkanya dari film 66 detik yang dinilai pembuat film paling bagus, lalu dilonggarkan supaya cerita tanpa pertarungan tetap lolos. Yang ditolak: orang berdiri bicara di satu tempat.
import { parseArgs } from 'node:util';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { KALAH, BENTROK, KEJARAN } from '../engine/aksi.js';
/** Aksi yang cuma bumbu: tidak dihitung sebagai kejadian. */
const BUMBU = ['gemetar', 'guncang', 'sembur', 'bangkit'],
  persen = (x) => `${Math.round(x * 100)}%`,
  unik = (L) => [...new Set(L)];
/** Batas menurut durasi. 66 detik: 3 tempat, 4 jenis gerak, 3 perubahan dunia. Isinya dari naskah: cerita yang tenang tidak dipaksa berkelahi. */
export const batas = (D) => ({
  tempat: D >= 40 ? 3 : 2,
  usul: Math.max(3, Math.min(6, Math.round(D / 14))),
  porsiTempat: D >= 40 ? 0.5 : 0.65,
  aksi: 0.45,
  jenis: Math.max(3, Math.min(5, Math.round(D / 16))),
  lawan: 0.3,
  dunia: Math.max(2, Math.round(D / 22)),
  sepi: 12,
});
export function ukurDinamika({ SHOT, meta, CERITA }) {
  const D = meta.duration,
    awal = [];
  let t = 0;
  for (const s of SHOT) {
    awal.push(t);
    t += s.lama;
  }
  const per = {};
  for (const s of SHOT) per[s.tempat] = (per[s.tempat] ?? 0) + s.lama;
  const aksi = SHOT.map((s) => (s.aksi ?? []).filter((a) => !BUMBU.includes(a[1]))),
    utama = CERITA?.tokohKunci ?? CERITA?.tokoh;
  let sepi = 0,
    lari = 0,
    mulaiSepi = 0,
    sepiDi = 0;
  SHOT.forEach((s, i) => {
    if (aksi[i].length) lari = 0;
    else {
      if (!lari) mulaiSepi = awal[i];
      lari += s.lama;
      if (lari > sepi) {
        sepi = lari;
        sepiDi = mulaiSepi;
      }
    }
  });
  // Perubahan dunia hanya dihitung kalau terjadi di depan mata: [detik, keadaan]. Yang sudah berubah sejak awal shot tidak.
  const dunia = SHOT.flatMap((s, i) =>
    Object.entries(s.dunia ?? {})
      .filter(([, v]) => Array.isArray(v))
      .map(([n, v]) => `${s.tempat}.${n}.${v[1]}`),
  );
  return {
    D,
    tempat: per,
    terbanyak: Object.entries(per).sort((a, b) => b[1] - a[1])[0],
    porsiAksi: SHOT.reduce((x, s, i) => x + (aksi[i].length ? s.lama : 0), 0) / t,
    jenis: unik(aksi.flat().map((a) => a[1])),
    aksi,
    lawan: (CERITA?.lawan?.[1] ?? []).length / SHOT.length,
    dunia: unik(dunia),
    sepi,
    sepiDi,
    kalah: aksi.flat().some((a) => KALAH.includes(a[1]) || (a[1] === 'hantam' && !['tahan', 'mental'].includes(a[2]?.hasil))),
    beradu: aksi.flat().some((a) => BENTROK.includes(a[1])),
    jauh: aksi.flat().some((a) => KEJARAN.includes(a[1])),
  };
}
export function periksaDinamika(F) {
  const { SHOT, meta } = F,
    gagal = [],
    saran = [];
  if (!SHOT || meta.tempo === 'pelan') return { gagal, saran, angka: null };
  const u = ukurDinamika(F),
    B = batas(u.D),
    T = Object.keys(u.tempat);
  if (T.length < B.tempat)
    gagal.push(
      `cuma ${T.length} tempat dalam ${Math.round(u.D)} detik (${T.join(', ')}): minimal ${B.tempat}. Cari tempat lain yang disebut atau disiratkan naskah. Tiap babak pindah ke tempat yang LAIN bentuk, warna, dan bahayanya, bukan taman yang sama diganti cuaca`,
    );
  if (T.length >= B.tempat && T.length < B.usul)
    saran.push(`${T.length} tempat; ${B.usul} terasa lebih kaya untuk durasi ini, asal naskahnya memang pindah ke sana`);
  if (u.terbanyak[1] / u.D > B.porsiTempat)
    gagal.push(
      `${persen(u.terbanyak[1] / u.D)} film terjadi di "${u.terbanyak[0]}": paling banyak ${persen(B.porsiTempat)}. Pindahkan satu kejadian ke tempat lain`,
    );
  if (u.porsiAksi < B.aksi)
    gagal.push(
      `badan tokohnya cuma beraksi di ${persen(u.porsiAksi)} durasi: minimal ${persen(B.aksi)}. Cari kata kerja di kutip tiap shot, lalu pilih geraknya di references/aksi.md. Berdiri sambil bicara bukan kejadian`,
    );
  if (u.jenis.length < B.jenis)
    gagal.push(
      `cuma ${u.jenis.length} jenis aksi${u.jenis.length ? ` (${u.jenis.join(', ')})` : ''}: minimal ${B.jenis}. Daftarnya di references/aksi.md`,
    );
  if (u.lawan < B.lawan)
    gagal.push(
      `lawannya terlihat di ${persen(u.lawan)} shot: minimal ${persen(B.lawan)}. Lawan boleh bukan orang (emas yang menjalar, air naik, api), tapi harus tampak bergerak mendekat. Tandai shot-nya lawan: true`,
    );
  if (u.jenis.length && !u.kalah)
    saran.push('badan tokohnya tidak pernah kalah. Kalau naskahnya punya saat terburuk, perlihatkan di badannya, bukan cuma diucapkan');
  if (u.jenis.length && !u.jauh) saran.push(`tidak ada yang menempuh jarak: ${KEJARAN.join(', ')} memberi napas di antara bentrokan`);
  if (u.dunia.length < B.dunia)
    gagal.push(
      `dunianya cuma berubah ${u.dunia.length} kali di depan mata: minimal ${B.dunia}. Isi SHOT.dunia, misalnya { lampu: [0.9, 'mati'], jembatan: [1.4, 'roboh'] }`,
    );
  if (u.sepi > B.sepi)
    gagal.push(`${u.sepi.toFixed(1)} detik tanpa kejadian fisik mulai detik ${u.sepiDi.toFixed(1)}: paling lama ${B.sepi}`);
  const urut = u.aksi.map((L) => L[0]?.[1]);
  for (let i = 2; i < urut.length; i++)
    if (urut[i] && urut[i] === urut[i - 1] && urut[i] === urut[i - 2]) {
      gagal.push(`shot ${i - 1}, ${i}, ${i + 1}: aksinya sama terus (${urut[i]}). Cari kata kerja lain di naskah`);
      break;
    }
  return { gagal, saran, angka: u };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' } } }),
    F = await import(pathToFileURL(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'scenes', a.scene + '.js'))),
    { gagal, saran, angka: u } = periksaDinamika(F);
  if (!u) {
    console.log('Film ini tidak memakai tabel SHOT (atau temponya pelan), jadi dinamikanya tidak diukur.');
    process.exit(0);
  }
  const B = batas(u.D);
  console.log(
    `tempat   ${Object.entries(u.tempat)
      .map(([n, x]) => `${n} ${persen(x / u.D)}`)
      .join(
        ', ',
      )}\naksi     ${persen(u.porsiAksi)} durasi (minimal ${persen(B.aksi)}): ${u.jenis.join(', ') || '-'}\nlawan    ${persen(u.lawan)} shot\ndunia    ${u.dunia.join(', ') || '-'}\nsepi     paling lama ${u.sepi.toFixed(1)} detik\nkalah    ${u.kalah ? 'pernah' : 'tidak pernah'}\n`,
  );
  for (const x of gagal) console.log('GAGAL ', x);
  for (const x of saran) console.log('saran ', x);
  console.log(
    gagal.length
      ? `${gagal.length} hal membuat filmnya monoton.`
      : 'Filmnya bergerak. Apakah geraknya sesuai cerita, baca tabel dari tools/asli.mjs.',
  );
  process.exit(gagal.length ? 1 : 0);
}
