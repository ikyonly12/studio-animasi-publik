// Pemeriksa satu kanal, bukan satu film: YouTube dan Facebook menilai pola di seluruh kanal.
// node mutu/kanal.mjs daftar            : film yang sudah tercatat, dari gaya mana pun
// node mutu/kanal.mjs audit daftar.csv  : mencari pola berulang di kanal yang sudah berjalan. Kolomnya tanggal,judul (tanggal 2027-01-31)
// Catatannya satu berkas untuk kelima gaya: kanal-video.json di sebelah folder paket, atau KANAL=/jalur/berkas.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CATATAN = () =>
  path.resolve(
    process.env.KANAL ||
      (process.env.SERI_DIR ? path.join(process.env.SERI_DIR, 'kanal-video.json') : path.join(AKAR, '..', 'kanal-video.json')),
  );

export const PILIHAN = {
  pembuka: ['pertanyaan', 'larangan', 'tindakan', 'akibat', 'penemuan', 'percakapan', 'janji'],
  selesai: ['akal', 'kekuatan', 'pengorbanan', 'pengakuan', 'kerja sama', 'melepas', 'kabur', 'kalah', 'tukar'],
  nada: ['tegang', 'hangat', 'lucu', 'sedih', 'misteri', 'kagum'],
};
const NAMA = { pembuka: 'bentuk pembuka', selesai: 'cara masalahnya selesai', nada: 'nada' };
const UMUM = new Set(
  'the a an of to and in on at for with his her their its he she it they you who that this was is be as by from'.split(' '),
);
const kata = (t) =>
  (
    String(t || '')
      .toLowerCase()
      .match(/[\p{L}\p{N}']+/gu) || []
  ).filter((w) => !UMUM.has(w));
const mirip = (a, b) => {
  const A = new Set(kata(a));
  const B = new Set(kata(b));
  if (!A.size || !B.size) return 0;
  return [...A].filter((w) => B.has(w)).length / Math.min(A.size, B.size);
};
const KAGET =
  /\b(shocking|shocked|you won'?t believe|gone wrong|insane|disturbing|horrifying|terrifying|brutal|gore|bloody|must watch|wait for it|watch till the end|will make you cry)\b/i;
const KEJAM = /\b(kill(s|ed|ing)?|murder(s|ed|er)?|blood|corpse|dead|dies|died|death|slaughter(ed)?|torture[ds]?|behead(ed)?|massacre)\b/i;

// Rangka judul: kata isinya dibuang, yang tersisa polanya. "The King Who Lost X" dan "The Girl Who Lost Y" berangka sama.
const rangka = (t) =>
  String(t || '')
    .toLowerCase()
    .match(/[\p{L}\p{N}']+|[?!:]/gu)
    ?.map((w) => (UMUM.has(w) || /^(how|why|what|when|never|no|one|but|until|if|then|[?!:])$/.test(w) ? w : '_'))
    .join(' ')
    .replace(/(_ )+_/g, '_') || '';

export const bacaKanal = () => {
  try {
    return JSON.parse(fs.readFileSync(CATATAN(), 'utf8'));
  } catch {
    return [];
  }
};
/** Dicatat waktu naskahnya disetujui. Film yang ditolak atau batal dikeluarkan lagi. */
export function catatKanal(slug, gaya, e) {
  const L = bacaKanal();
  const i = L.findIndex((q) => q.slug === slug && q.gaya === gaya);
  const q = e && { slug, gaya, judul: e.tayang.judul, kalimat: e.satu_kalimat, kejam: KEJAM.test(isi(e)), ...e.kanal };
  if (i < 0) {
    if (!q) return;
    L.push(q);
  } else L.splice(i, 1, ...(q ? [q] : []));
  fs.writeFileSync(CATATAN(), JSON.stringify(L, null, 1));
}
const isi = (e) => [e.tayang?.judul, e.satu_kalimat, ...(e.ucapan || []).map((u) => u.teks)].join(' ');

/** Daftar masalah dan saran untuk film ini dibanding film lain di kanal. */
export function periksaKanal(slug, gaya, e) {
  const salah = [];
  const saran = [];
  const k = e.kanal || {};
  for (const [n, L] of Object.entries(PILIHAN))
    if (!L.includes(k[n])) salah.push(`kanal.${n} (${NAMA[n]}) diisi salah satu: ${L.join(', ')}`);
  if (kata(k.situasi).length < 5)
    salah.push('kanal.situasi: apa yang dialami tokoh dari awal sampai akhir, tanpa nama dan tempat, minimal 5 kata isi');
  if (kata(k.penonton_dapat).length < 5)
    salah.push('kanal.penonton_dapat: yang dibawa pulang penonton dan tidak ada di video lain tentang cerita ini, minimal 5 kata isi');
  const judul = e.tayang?.judul || '';
  if (KAGET.test(judul) || /[A-Z]{3,}\s+[A-Z]{3,}/.test(judul))
    salah.push(`judul "${judul}" memancing kaget. Sebut kejadiannya, bukan reaksinya`);
  // Yang dibandingkan cuma film yang tercatat lebih dulu, supaya film yang sudah disetujui tidak gugur karena film sesudahnya.
  const semua = bacaKanal();
  const urutan = semua.findIndex((q) => q.slug === slug && q.gaya === gaya);
  const lain = urutan < 0 ? semua : semua.slice(0, urutan);
  const baru = lain.slice(-20);
  for (const q of baru) {
    if (k.situasi && mirip(q.situasi, k.situasi) > 0.6)
      salah.push(`situasinya sama dengan "${q.judul}" (${q.gaya}): ${q.situasi}. Ganti masalah atau akibatnya`);
    if (mirip(q.judul, judul) > 0.75) salah.push(`judul hampir sama dengan "${q.judul}" (${q.gaya})`);
  }
  for (const n of Object.keys(PILIHAN)) {
    const dua = lain.slice(-2);
    if (k[n] && dua.length === 2 && dua.every((q) => q[n] === k[n]))
      salah.push(`${NAMA[n]} "${k[n]}" sudah dipakai dua film terakhir berturut-turut`);
  }
  const lima = lain.slice(-4);
  if (k.selesai === 'kekuatan' && lima.filter((q) => q.selesai === 'kekuatan').length >= 2)
    salah.push('tiga dari lima film selesai dengan kekuatan. Cari cara lain yang lahir dari tokohnya');
  const kejam = KEJAM.test(isi(e));
  if (kejam && kata(k.alasan_kejam).length < 4)
    salah.push('ada kematian atau kekerasan di ucapan atau judul. Isi kanal.alasan_kejam: apa yang berubah di cerita karenanya');
  if (kejam && lima.filter((q) => q.kejam).length >= 2)
    salah.push('tiga dari lima film memakai kematian atau kekerasan. Selingi dengan cerita lain');
  const tiga = lain.slice(-3);
  if (judul && tiga.length >= 2 && tiga.filter((q) => rangka(q.judul) === rangka(judul)).length >= 2)
    saran.push(`rangka judul sama dengan dua film terakhir: ${rangka(judul)}`);
  return { salah, saran };
}

/** Pola berulang di daftar judul kanal yang sudah berjalan. */
export function auditJudul(L) {
  const hasil = [];
  const grup = new Map();
  for (const q of L) grup.set(rangka(q.judul), [...(grup.get(rangka(q.judul)) || []), q.judul]);
  for (const [r, J] of grup)
    if (J.length >= 3 && J.length / L.length >= 0.2)
      hasil.push(`${J.length} dari ${L.length} judul berangka sama (${r}): ${J.slice(0, 3).join(' | ')}`);
  const pasangan = [];
  L.forEach((a, i) => L.slice(i + 1).forEach((b) => mirip(a.judul, b.judul) > 0.75 && pasangan.push(`"${a.judul}" dan "${b.judul}"`)));
  if (pasangan.length) hasil.push(`${pasangan.length} pasang judul hampir sama: ${pasangan.slice(0, 5).join('; ')}`);
  const kaget = L.filter((q) => KAGET.test(q.judul));
  if (kaget.length)
    hasil.push(
      `${kaget.length} judul memancing kaget: ${kaget
        .slice(0, 5)
        .map((q) => q.judul)
        .join(' | ')}`,
    );
  const kejam = L.filter((q) => KEJAM.test(q.judul));
  if (kejam.length / L.length >= 0.3) hasil.push(`${kejam.length} dari ${L.length} judul memakai kematian atau kekerasan`);
  const hari = new Map();
  for (const q of L) hari.set(q.tanggal, (hari.get(q.tanggal) || 0) + 1);
  const padat = [...hari].filter(([t, n]) => t && n >= 3);
  if (padat.length)
    hasil.push(
      `${padat.length} hari dengan tiga unggahan atau lebih, terbanyak ${Math.max(...padat.map((q) => q[1]))}. Terlihat seperti produksi massal`,
    );
  return hasil;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [mode, berkas] = process.argv.slice(2);
  if (mode === 'daftar') {
    const L = bacaKanal();
    for (const q of L) console.log(`${q.gaya} | ${q.judul} | ${q.pembuka} | ${q.selesai} | ${q.nada}${q.kejam ? ' | ada kekerasan' : ''}`);
    console.log(`${L.length} film di ${CATATAN()}`);
  } else if (mode === 'audit' && berkas && fs.existsSync(berkas)) {
    const L = fs
      .readFileSync(berkas, 'utf8')
      .split(/\r?\n/)
      .map((b) => /^\s*"?(\d{4}-\d\d-\d\d)[^,;\t]*[,;\t]\s*(.+?)\s*$/.exec(b))
      .filter(Boolean)
      .map((m) => ({ tanggal: m[1], judul: m[2].replace(/^"|"$/g, '').replaceAll('""', '"') }));
    if (L.length < 3) {
      console.log('butuh minimal tiga baris: 2027-01-31,Judul videonya');
      process.exit(1);
    }
    const H = auditJudul(L);
    for (const h of H) console.log('POLA ' + h);
    console.log(H.length ? `${L.length} video, ${H.length} pola` : `${L.length} video, tidak ada pola di judul dan jadwalnya`);
    console.log('Yang tidak terbaca dari sini: isi videonya. Tonton lima terbaru dan lima terbanyak ditonton berurutan.');
  } else {
    console.log('contoh: node mutu/kanal.mjs daftar | node mutu/kanal.mjs audit daftar.csv');
    process.exit(1);
  }
}
