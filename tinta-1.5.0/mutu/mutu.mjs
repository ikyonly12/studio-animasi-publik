#!/usr/bin/env node
// Pagar mutu bersama. Tanpa pustaka tambahan, sama persis di kelima gaya. Yang berbeda cuma gaya.json di sebelahnya.
// node mutu/mutu.mjs mulai|naskah|suara|lihat|nilai|kunci|kirim|tutup|putusan|status <slug> ...
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { periksaVideo, gambarLoncat, barisKilat, barisLoncat, barisGerak } from './video.mjs';
import { periksaKanal, catatKanal } from './kanal.mjs';
import { cekUcapan, ucapanTertutup, barisUcapan } from './dengar.mjs';
const SINI = path.dirname(fileURLToPath(import.meta.url)),
  AKAR = path.resolve(SINI, '..'),
  G = JSON.parse(fs.readFileSync(path.join(SINI, 'gaya.json'), 'utf8'));
const SERI = path.resolve(process.env.SERI_DIR || path.join(AKAR, 'seri-mutu')),
  [, , mode, slug, ...sisa] = process.argv;
const salah = [],
  catat = [],
  E = (s) => salah.push(s),
  C = (s) => catat.push(s),
  baca = (f, d = null) => {
    try {
      return JSON.parse(fs.readFileSync(f, 'utf8'));
    } catch (e) {
      if (fs.existsSync(f) && d !== undefined && e instanceof SyntaxError) {
        console.log(`${path.basename(f)} bukan JSON yang sah: ${e.message}`);
        process.exit(2);
      }
      return d;
    }
  },
  tulis = (f, x) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(x, null, 2) + '\n');
  };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 20),
  shaF = (f) => sha(fs.readFileSync(f));
const kata = (s) =>
    String(s || '')
      .trim()
      .split(/\s+/)
      .filter((w) => /[\p{L}\p{N}]/u.test(w)),
  pokok = (s) =>
    new Set(
      kata(s)
        .map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''))
        .filter((w) => w.length > 3),
    );
const mirip = (a, b) => {
  const A = pokok(a),
    B = pokok(b);
  if (!A.size || !B.size) return 0;
  let n = 0;
  for (const w of A) if (B.has(w)) n++;
  return n / Math.min(A.size, B.size);
};
const ID =
  /\b(yang|dan|tidak|dengan|untuk|dari|ini|itu|adalah|aku|kamu|dia|mereka|sudah|belum|jangan|karena|tapi|saya|kita|ada|akan|bisa|ke|di|nggak|sang|para|lalu|kemudian)\b/gi;
const bukanInggris = (s) => {
  const n = (String(s).match(ID) || []).length;
  return n >= 2 || (n >= 1 && kata(s).length <= 6);
};
// segel: sidik mesin dan pagar waktu paket dibuat. Mesin yang diubah ditolak, kecuali dicatat: setuju <slug> mesin "alasan"
const shaT = (f) => sha(fs.readFileSync(f, 'latin1').replaceAll('\r\n', '\n')),
  SEGEL = path.join(SINI, 'segel.json'),
  berubahMesin = () => {
    const L = baca(SEGEL, null);
    if (!L) return ['mutu/segel.json hilang'];
    return Object.entries(L)
      .filter(([f, h]) => {
        const p = path.join(AKAR, f);
        return !fs.existsSync(p) || shaT(p) !== h;
      })
      .map(([f]) => f);
  },
  sidikMesin = () => {
    const L = berubahMesin();
    return L.length ? sha(L.map((f) => f + (fs.existsSync(path.join(AKAR, f)) ? shaT(path.join(AKAR, f)) : 'hilang')).join('|')) : 'utuh';
  };
const periksaMesin = (s) => {
  const L = berubahMesin();
  if (!L.length) return;
  const q = ((seri().episode[s] || {}).setuju || {}).mesin;
  if (q && q.sidik === sidikMesin()) C(`mesin diubah, tercatat ("${q.kata}"): ${L.join(', ')}`);
  else
    E(
      `mesin atau pemeriksa berbeda dari isi zip: ${L.slice(0, 6).join(', ')}${L.length > 6 ? ` dan ${L.length - 6} lagi` : ''}. Berkas aslinya ada di zip. Perubahan yang disengaja dicatat: setuju ${s} mesin "alasan"`,
    );
};
const DIR = (s) => path.join(SERI, s),
  EP = (s) => path.join(DIR(s), 'episode.json'),
  NL = (s) => path.join(DIR(s), 'nilai.json'),
  SJ = path.join(SERI, 'seri.json');
const seri = () => baca(SJ) || { gaya: G.nama, lantai: { skor: G.lantaiAwal, dari: 'awal, belum dikalibrasi' }, episode: {}, suara: {} };
const selesai = (pesan) => {
  if (catat.length) console.log('CATATAN:\n- ' + catat.join('\n- '));
  if (salah.length) {
    console.log(`BELUM LOLOS (${salah.length}):\n- ` + salah.join('\n- '));
    process.exit(2);
  }
  console.log(pesan);
  process.exit(0);
};
if (!mode || (!slug && !['status', 'kanal'].includes(mode))) {
  console.log(`Pagar mutu ${G.nama}
  mulai <slug>                     buka episode baru, menolak kalau episode sebelumnya belum ditutup
  naskah <slug>                    periksa episode.json: kata, durasi, bahasa, pembuka, sumber, ulangan seri
  lihat <slug> <gambar...>         pecah lembar jadi halaman yang terbaca, tiap halaman berkode
  nilai <slug>                     periksa nilai.json
  suara <slug> [folder]            daftar rekaman dan jumlah huruf, lalu periksa berkas rekamannya
  kunci <slug>                     dipanggil mesin sebelum render master
  kirim <slug> <master.mp4>        periksa master, buat versi ringan, putar keduanya sampai habis, buat gambar sampul
  setuju <slug> naskah|gambar|suara|master|mesin "alasan atau jawabannya"   gugur sendiri kalau isinya berubah
  hasil <slug> platform=youtube umur=7 tayangan=.. tahan3=.. rata=.. tamat=..   angka sesudah tayang
  kanal nama=".." janji=".."       kunci identitas kanal
  putusan <slug> lolos|tolak "..." catat penilaian pembuat film
  tutup <slug>                     periksa postmortem dan simpan pelajaran seri
  laporan <slug>                   tabel yang sudah dan belum selesai
  status                           keadaan seri dan langkah berikutnya`);
  process.exit(1);
}
if (slug && mode !== 'kanal' && !/^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)) {
  console.log('slug cuma huruf kecil, angka, dan tanda hubung');
  process.exit(1);
}
function ffm() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  if (!spawnSync('ffmpeg', ['-version']).error) return 'ffmpeg';
  for (const d of [AKAR, path.join(AKAR, 'mesin')])
    try {
      const p = createRequire(path.join(d, 'x.js'))('ffmpeg-static');
      if (p) return p;
    } catch {}
  console.log('ffmpeg tidak ketemu. Pasang paket ffmpeg, atau isi FFMPEG=/jalur/ffmpeg');
  process.exit(1);
}
// berkas sumber episode: gambar harus dinilai dari isi yang sama dengan yang dirender
const sumber = (s) => {
  const e = baca(EP(s), null) || {},
    L = (e.berkas || []).map((f) => path.resolve(AKAR, f)),
    R = [];
  const jalan = (f) => {
    const st = fs.statSync(f);
    if (st.isDirectory()) for (const q of fs.readdirSync(f).sort()) /^(node_modules|cache|out|hasil|\.)/.test(q) || jalan(path.join(f, q));
    else if (!/\.(mp4|png|jpe?g|wav|mp3|m4a|ogg)$/i.test(f)) R.push(f);
  };
  for (const f of L) {
    if (!fs.existsSync(f)) {
      E(`berkas "${path.relative(AKAR, f)}" di episode.json tidak ada`);
      continue;
    }
    jalan(f);
  }
  return { R, sidik: R.length ? sha(R.map((f) => path.relative(AKAR, f) + shaF(f)).join('|')) : '' };
};
function periksaNaskah(s) {
  const e = baca(EP(s));
  if (!e) {
    E(`belum ada ${path.relative(AKAR, EP(s))}. Jalankan: mulai ${s}`);
    return null;
  }
  const wajib = (k, v, n = 3) => {
    if (kata(v).length < n) E(`${k} belum diisi atau terlalu pendek (${kata(v).length} kata)`);
  };
  wajib('judul', e.judul, 2);
  wajib('satu_kalimat', e.satu_kalimat, 8);
  wajib('hook.suara', (e.hook || {}).suara, 3);
  wajib('hook.gambar', (e.hook || {}).gambar, 6);
  wajib('tokoh_mau', e.tokoh_mau, 4);
  wajib('halangan', e.halangan, 4);
  wajib('akhir_berubah', e.akhir_berubah, 5);
  const U = e.ucapan || [],
    semua = U.map((u) => u.teks || '').join(' '),
    n = kata(semua).length,
    d = n / G.kataPerDetik + U.length * (G.jedaBaris || 0);
  if (!U.length) E('ucapan kosong. Tulis semua kalimat yang terdengar, urut: {"siapa","teks"}');
  else {
    console.log(
      `${U.length} kalimat, ${n} kata, kira-kira ${d.toFixed(0)} detik bicara. Target film ${G.durasi[0]} sampai ${G.durasi[1]} detik, ${G.kata[0]} sampai ${G.kata[1]} kata.`,
    );
    if (n < G.kata[0]) E(`kata terlalu sedikit: ${n}, paling sedikit ${G.kata[0]}. Yang kurang biasanya kejadian`);
    if (n > G.kata[1])
      E(
        `kata terlalu banyak: ${n}, paling banyak ${G.kata[1]}. Film akan jadi sekitar ${(d * 1.06).toFixed(0)} detik. Buang kalimat yang mengulang gambar`,
      );
    const w1 = kata(U[0].teks).length;
    if (w1 > 14) E(`kalimat pertama ${w1} kata. Pembuka paling banyak 14 kata`);
    if (
      !/[?!]/.test(
        U.slice(0, 2)
          .map((u) => u.teks)
          .join(''),
      ) &&
      !/\b(never|no one|nobody|die|dead|kill|steal|wrong|last|must|can't|cannot|won't|don't|if)\b/i.test(
        U.slice(0, 2)
          .map((u) => u.teks)
          .join(' '),
      )
    )
      C('dua kalimat pertama belum berisi pertanyaan, larangan, atau bahaya. Pastikan masalahnya terdengar');
    if (bukanInggris(semua)) {
      const b = U.findIndex((u) => bukanInggris(u.teks));
      E(`ucapan harus bahasa Inggris. Yang masih Indonesia, kalimat ${b + 1}: "${(U[b] || U[0]).teks}"`);
    }
    for (const [i, u] of U.entries()) {
      if (!u.siapa) E(`ucapan ${i + 1} belum punya "siapa"`);
      if (kata(u.teks).length > 22) E(`ucapan ${i + 1} ${kata(u.teks).length} kata, tidak bisa diucapkan satu napas. Pecah`);
    }
    const S = new Set(U.map((u) => u.siapa)),
      V = e.suara || {};
    const pk = {};
    for (const q of S) {
      const v = V[q];
      if (!v) {
        E(`suara untuk "${q}" belum ditentukan di "suara"`);
        continue;
      }
      if (pk[v]) E(`"${q}" dan "${pk[v]}" memakai suara yang sama (${v})`);
      pk[v] = q;
    }
    const sr = seri().suara;
    for (const q of S)
      if (sr[q] && V[q] && sr[q] !== V[q])
        E(`suara tetap "${q}" di seri ini "${sr[q]}", episode ini menulis "${V[q]}". Suara tetap berlaku untuk seluruh seri`);
    const nama = [...new Set(semua.match(/(?<![.!?]\s)(?<!^)\b[A-Z][a-z]{3,}\b/g) || [])].filter(
      (w) => !(e.lafal || {})[w] && !/^(English|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/.test(w),
    );
    if (nama.length) C(`nama tanpa cara baca di "lafal": ${nama.join(', ')}. Nama asing wajib ditulis bunyinya`);
  }
  if (e.cerita_nyata !== false) {
    if (!Array.isArray(e.sumber) || e.sumber.length < 2)
      E(
        'cerita dari dongeng, legenda, atau sejarah butuh minimal dua sumber di "sumber": {"fakta","asal"}. Cerita karangan sendiri: "cerita_nyata": false',
      );
    else
      e.sumber.forEach((q, i) => {
        if (kata(q.fakta).length < 4 || kata(q.asal).length < 1) E(`sumber ${i + 1}: tulis fakta yang dipakai dan asalnya`);
        if (/^https?:/.test(q.asal || '') && kata(q.kutipan).length < 6)
          E(`sumber ${i + 1}: "kutipan" diisi minimal 6 kata yang disalin persis dari halaman itu, untuk dicocokkan`);
      });
    if (!e.sumber.some((q) => /^https?:/.test(q.asal || ''))) E('sumber: minimal satu "asal" berupa alamat halaman yang dibuka');
    wajib('sering_salah (versi keliru yang dihindari)', e.sering_salah, 4);
  }
  const T = e.detail_wajib || [];
  if (T.length < 1 || T.length > 6) E('detail_wajib: 1 sampai 6 hal yang kalau tidak terbaca ceritanya batal, tulis {"apa","kapan"}');
  const H = seri().episode;
  for (const [k, q] of Object.entries(H)) {
    if (k === s) continue;
    if (mirip(q.judul, e.judul) > 0.7) E(`judul hampir sama dengan episode ${k}: "${q.judul}"`);
    const sama = ['satu_kalimat', 'halangan', 'akhir_berubah'].filter((f) => q[f] && mirip(q[f], e[f]) > 0.6);
    if (sama.length >= 2) E(`terlalu mirip episode ${k} di ${sama.join(' dan ')}. Ganti masalah atau cara berakhirnya, bukan warnanya`);
  }
  const t = e.tayang || {};
  if (kata(t.judul).length < 3 || String(t.judul || '').length > 70)
    E('tayang.judul: 3 kata sampai 70 huruf, harus benar-benar terjadi di film');
  else if (bukanInggris(t.judul)) E('tayang.judul harus bahasa Inggris');
  if (kata(t.keterangan).length < 8) E('tayang.keterangan belum diisi');
  if (!/\?/.test(t.ajakan || '')) E('tayang.ajakan: satu pertanyaan yang bisa dijawab penonton di komentar');
  const kn = periksaKanal(s, G.nama, e);
  kn.salah.forEach((x) => E(x));
  kn.saran.forEach((x) => C(x));
  if (typeof t.sampul_detik !== 'number')
    C('tayang.sampul_detik diisi sesudah lembarnya ada: detik yang wajah dan taruhannya paling terbaca');
  return e;
}
const pasang = (L) =>
  Object.fromEntries(
    L.map((q) => /^([a-z0-9]+)=(.*)$/s.exec(q))
      .filter(Boolean)
      .map((m) => [m[1], /^-?[\d.]+$/.test(m[2]) ? +m[2] : m[2]]),
  );
const isiSetuju = (s, a) => {
  const e = baca(EP(s), null) || {};
  return a === 'mesin'
    ? sidikMesin()
    : a === 'suara'
      ? fs.existsSync(path.join(DIR(s), 'suara.json'))
        ? shaF(path.join(DIR(s), 'suara.json'))
        : sha(JSON.stringify(e.ucapan || []))
      : a === 'naskah'
        ? sha(JSON.stringify([e.ucapan, e.judul, e.satu_kalimat]))
        : a === 'gambar'
          ? (baca(NL(s), null) || {}).sidik || ''
          : (baca(path.join(DIR(s), 'kirim', 'laporan.json'), null) || {}).sidik || '';
};
const sahSetuju = (s, a) => {
  const q = ((seri().episode[s] || {}).setuju || {})[a];
  return !!q && q.sidik === isiSetuju(s, a);
};
const lihatSetuju = (s) =>
  ['naskah', 'gambar', 'suara', 'master']
    .map((a) => {
      const q = ((seri().episode[s] || {}).setuju || {})[a];
      return q
        ? `${a}: ${q.sidik === isiSetuju(s, a) ? `disetujui ("${q.kata}")` : 'SUDAH BASI, isinya berubah sesudah disetujui'}`
        : `${a}: belum`;
    })
    .join(' | ');
if (mode === 'setuju') {
  const S = seri(),
    a = sisa[0];
  if (!['naskah', 'gambar', 'suara', 'master', 'mesin'].includes(a) || kata(sisa[1]).length < 1) {
    console.log('contoh: setuju <slug> naskah "jawabannya"');
    process.exit(1);
  }
  if (a === 'naskah') periksaNaskah(slug);
  if (a === 'gambar' && (baca(NL(slug), null) || {}).total === undefined) E(`gambarnya belum dinilai: nilai ${slug}`);
  if (a === 'master' && ((baca(path.join(DIR(slug), 'kirim', 'laporan.json'), null) || {}).masalah || ['x']).length)
    E(`master belum lolos: kirim ${slug} master.mp4`);
  const i = isiSetuju(slug, a);
  if (!i) E(`${a} belum ada, belum bisa disetujui`);
  for (const [k, q] of Object.entries((S.episode[slug] || {}).setuju || {}))
    if (k !== a && q.kata === sisa[1]) C(`kata ini sudah dipakai untuk menyetujui ${k}. Satu persetujuan berlaku untuk satu tahap`);
  if (!salah.length) {
    S.episode[slug] = {
      ...(S.episode[slug] || {}),
      setuju: { ...((S.episode[slug] || {}).setuju || {}), [a]: { kata: sisa[1], sidik: i } },
    };
    tulis(SJ, S);
    if (a === 'naskah') catatKanal(slug, G.nama, baca(EP(slug)));
  }
  selesai(`${a} dicatat disetujui`);
}
if (mode === 'hasil') {
  const S = seri(),
    h = pasang(sisa);
  if (!h.platform || typeof h.umur !== 'number' || typeof h.tayangan !== 'number') {
    console.log(
      'contoh: hasil <slug> platform=youtube umur=7 tayangan=1200 tahan3=61 rata=34 tamat=22   (umur hari, sisanya persen atau detik)',
    );
    process.exit(1);
  }
  if (!S.episode[slug]) E(`episode ${slug} tidak ada`);
  else {
    const q = S.episode[slug];
    q.hasil = [...(q.hasil || []).filter((x) => !(x.platform === h.platform && x.umur === h.umur)), h];
    tulis(SJ, S);
  }
  if (h.tayangan < 1000) C('di bawah 1.000 tayangan: catat saja, jangan disimpulkan. Bandingkan cuma angka di umur yang sama');
  selesai('Dicatat');
}
if (mode === 'kanal') {
  const S = seri(),
    h = pasang([slug, ...sisa].filter(Boolean));
  if (Object.keys(h).length) {
    S.kanal = { ...(S.kanal || {}), ...h };
    tulis(SJ, S);
  }
  console.log(JSON.stringify(S.kanal || {}, null, 1));
  process.exit(0);
}
if (mode === 'mulai') {
  const S = seri(),
    buka = Object.entries(S.episode)
      .filter(([k, q]) => k !== slug && q.status !== 'tutup')
      .map(([k]) => k);
  if (buka.length) E(`episode ${buka.join(', ')} belum ditutup. Tulis postmortemnya dulu: tutup ${buka[0]}`);
  if (salah.length) selesai();
  if (!fs.existsSync(EP(slug)))
    tulis(EP(slug), {
      '//': 'Semua tulisan yang terdengar atau terlihat penonton berbahasa Inggris. Arti tiap isian ada di mutu/ISIAN.md',
      judul: '',
      satu_kalimat: '',
      cerita_nyata: true,
      sumber: [],
      sering_salah: '',
      hook: { suara: '', gambar: '' },
      tokoh_mau: '',
      halangan: '',
      akhir_berubah: '',
      detail_wajib: [],
      ucapan: [],
      suara: {},
      lafal: {},
      berkas: [],
      tayang: { judul: '', keterangan: '', ajakan: '', sampul_detik: null },
      kanal: { situasi: '', penonton_dapat: '', pembuka: '', selesai: '', nada: '', alasan_kejam: '' },
    });
  S.episode[slug] = { ...(S.episode[slug] || {}), status: 'dikerjakan' };
  tulis(SJ, S);
  const pm = Object.entries(S.episode)
    .filter(([, q]) => q.pelajaran)
    .slice(-3);
  console.log(`IDENTITAS ${G.nama}: ${G.identitas}`);
  console.log(`Lantai mutu sekarang ${S.lantai.skor} (${S.lantai.dari}).`);
  if (pm.length)
    console.log('Pelajaran tiga episode terakhir, pakai semuanya:\n' + pm.map(([k, q]) => `- ${k}: ${q.pelajaran}`).join('\n'));
  if (Object.keys(S.suara).length)
    console.log(
      'Suara tetap: ' +
        Object.entries(S.suara)
          .map((q) => q.join(' = '))
          .join(', '),
    );
  selesai(`Isi ${path.relative(AKAR, EP(slug))}, lalu: naskah ${slug}`);
}
const polosT = (t) =>
  String(t)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&[a-z]+;/g, ' ')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, ' ');
if (mode === 'naskah') {
  const e0 = periksaNaskah(slug);
  if (e0 && e0.cerita_nyata !== false && !salah.length) {
    const B = [];
    for (const [i, q] of e0.sumber.entries()) {
      if (!/^https?:/.test(q.asal)) {
        C(`sumber ${i + 1} (${q.asal}) bukan halaman web, tidak bisa dicocokkan alat`);
        B.push({ asal: q.asal, bukti: 'tidak bisa dicocokkan' });
        continue;
      }
      try {
        const r = await fetch(q.asal, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0' } });
        if ([404, 410].includes(r.status)) {
          E(`sumber ${i + 1}: halaman ${q.asal} tidak ada (${r.status}). Periksa alamatnya`);
          continue;
        }
        if (!r.ok || !/html|text/.test(r.headers.get('content-type') || '')) throw Error('jawaban ' + r.status);
        const t = polosT(await r.text());
        if (t.length < 400) throw Error('halaman kosong tanpa peramban');
        if (!t.includes(polosT(q.kutipan).trim()))
          E(`sumber ${i + 1}: kutipannya tidak ada di ${q.asal}. Salin persis dari halamannya, atau ganti sumbernya`);
        else B.push({ asal: q.asal, bukti: 'kutipan cocok dengan halamannya' });
      } catch (x) {
        C(`sumber ${i + 1} tidak bisa dibuka alat ini (${x.cause?.code || x.message}). Belum terbukti`);
        B.push({ asal: q.asal, bukti: 'BELUM TERBUKTI, halamannya tidak bisa dibuka alat' });
      }
    }
    if (!salah.length) tulis(path.join(DIR(slug), 'sumber.json'), B);
  }
  if (!salah.length) {
    const S = seri(),
      e = baca(EP(slug));
    S.episode[slug] = {
      ...(S.episode[slug] || {}),
      judul: e.judul,
      satu_kalimat: e.satu_kalimat,
      halangan: e.halangan,
      akhir_berubah: e.akhir_berubah,
      status: (S.episode[slug] || {}).status || 'dikerjakan',
    };
    tulis(SJ, S);
  }
  selesai(`NASKAH LOLOS. Berikutnya: setuju ${slug} naskah, lalu gambarnya`);
}
// Kode tujuh ruas di kaki tiap halaman. Cuma terbaca kalau halamannya dibuka. Yang disimpan cuma sidiknya.
const RUAS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' },
  sandi = (k, g) => crypto.scryptSync(k, g, 24, process.env.MUTU_UJI ? { N: 2 } : {}).toString('hex'),
  gambarKode = (k, x, y, t) => {
    const l = t * 0.55,
      d = t * 0.13,
      P = {
        a: [0, 0, l, d],
        b: [l - d, 0, d, t / 2],
        c: [l - d, t / 2, d, t / 2],
        d: [0, t - d, l, d],
        e: [0, t / 2, d, t / 2],
        f: [0, 0, d, t / 2],
        g: [0, t / 2 - d / 2, l, d],
      };
    return [...k].flatMap((c, i) =>
      [...RUAS[c]].map((r) => {
        const [a, b, w, h] = P[r];
        return `drawbox=x=${Math.round(x + i * l * 1.6 + a)}:y=${Math.round(y + b)}:w=${Math.round(w)}:h=${Math.round(h)}:color=black:t=fill`;
      }),
    );
  };
const ukurG = (f) => {
  const m = /Video:.*?(\d{2,5})x(\d{2,5})/.exec(spawnSync(ffm(), ['-hide_banner', '-i', f], { encoding: 'utf8' }).stderr || '');
  return m ? [+m[1], +m[2]] : null;
};
// Gambar raksasa dikecilkan sebelum sampai ke matamu, jadi dipecah per baris ubin
const potongG = (w, h) => {
  if (h <= w * 1.35) return [[0, h]];
  let b = 0,
    s = 0.06;
  for (let c = 2; c <= 10; c++)
    for (const r of [16 / 9, 9 / 16]) {
      const t = (w / c) * r,
        n = h / t,
        x = Math.abs(n - Math.round(n)) / Math.max(1, Math.round(n));
      if (Math.round(n) > 1 && x < s) {
        s = x;
        b = h / Math.round(n);
      }
    }
  if (!b) {
    const p = Math.round(w * 1.15),
      o = Math.round(w * 0.15),
      L = [];
    for (let y = 0; ; y += p - o) {
      const q = Math.min(p, h - y);
      L.push([y, q]);
      if (y + q >= h) break;
    }
    return L;
  }
  const k = Math.max(1, Math.floor((w * 1.25) / b)),
    L = [];
  for (let y = 0; y < h - 2; y += b * k) L.push([Math.round(y), Math.round(Math.min(b * k, h - y))]);
  return L;
};
if (mode === 'lihat') {
  const e = periksaNaskah(slug);
  const f = sumber(slug);
  if (e && !(e.berkas || []).length)
    E('episode.json "berkas" kosong. Tulis berkas atau folder sumber film ini, supaya nilai gugur kalau filmnya diubah');
  if (sisa.length < 1) E('sebutkan gambar lembarnya');
  const L = sisa.map((q) => path.resolve(q)).filter((q) => (fs.existsSync(q) ? true : (E(`gambar ${q} tidak ada`), false))),
    H = [];
  if (!salah.length) {
    const d = path.join(DIR(slug), 'halaman');
    fs.rmSync(d, { recursive: true, force: true });
    fs.mkdirSync(d, { recursive: true });
    for (const q of L) {
      const u = ukurG(q);
      if (!u) {
        E(`${path.basename(q)} bukan gambar yang bisa dibuka`);
        continue;
      }
      for (const [y, h] of potongG(...u)) {
        const o = path.join(d, `hal-${H.length + 1}.jpg`),
          t = Math.round(Math.max(u[0], h) * 0.035),
          k = String(crypto.randomInt(1e4, 1e5)),
          g = crypto.randomBytes(8).toString('hex'),
          r = spawnSync(
            ffm(),
            [
              '-y',
              '-v',
              'error',
              '-i',
              q,
              '-frames:v',
              '1',
              '-vf',
              [`crop=${u[0]}:${h}:0:${y}`, `pad=${u[0]}:${h + t * 2}:0:0:white`, ...gambarKode(k, t, h + t / 2, t)].join(','),
              '-q:v',
              '3',
              o,
            ],
            { encoding: 'utf8' },
          );
        if (r.status) {
          E(`halaman tidak jadi: ${r.stderr.slice(0, 200)}`);
          break;
        }
        H.push({ berkas: path.relative(AKAR, o), garam: g, sandi: sandi(k, g) });
      }
    }
  }
  if (!salah.length) {
    const lama = baca(NL(slug)) || {};
    tulis(NL(slug), {
      '//': 'kode_halaman: lima angka di kaki tiap gambar di "halaman", berurutan. Isinya dari yang terlihat di gambar. Skor 0 sampai 10. Bukti: {"detik","terlihat"}',
      sidik: f.sidik,
      lembar: L.map((q) => ({ berkas: path.relative(AKAR, q), sidik: shaF(q) })),
      halaman: H,
      kode_halaman: H.map(() => ''),
      putaran: (lama.putaran || 0) + 1,
      cerita_dari_gambar: '',
      detail_wajib: (e.detail_wajib || []).map((q) => ({ apa: q.apa, terbaca: null, detik: null, terlihat: '' })),
      skor: Object.fromEntries(G.rubrik.map((r) => [r.id, { skor: null, bukti: [] }])),
      fatal: Object.fromEntries(G.fatal.map((r) => [r.id, { jawab: null, bukti: '' }])),
      terlemah: [],
      diperbaiki: lama.terlemah && lama.terlemah.length ? lama.terlemah.map((q) => ({ cacat: q.cacat || q, sekarang: '' })) : [],
    });
    console.log('\nHalaman yang dinilai:');
    for (const q of H) console.log('  ' + q.berkas);
  }
  console.log('\nYang dinilai:');
  for (const r of G.rubrik) console.log(`  ${r.id} (bobot ${r.bobot}): ${r.tanya}`);
  console.log('Cacat yang menggugurkan ("ya" kalau terlihat walau sekali):');
  for (const r of G.fatal) console.log(`  ${r.id}: ${r.tanya}`);
  selesai(`Isi ${path.relative(AKAR, NL(slug))}, lalu: nilai ${slug}`);
}
function periksaNilai(s, diam) {
  const N = baca(NL(s));
  if (!N) {
    E(`belum ada nilai untuk ${s}. Buat lembar gambar, lalu: lihat ${s} <gambar>`);
    return null;
  }
  const f = sumber(s);
  if (!f.sidik) E('episode.json "berkas" kosong');
  else if (f.sidik !== N.sidik) E('film sudah berubah sesudah gambar terakhir dinilai. Buat lembar baru, lalu lihat dan nilai lagi');
  for (const q of N.lembar || []) {
    const p = path.resolve(AKAR, q.berkas);
    if (!fs.existsSync(p)) {
      if (!diam) E(`lembar ${q.berkas} hilang`);
    } else if (shaF(p) !== q.sidik) E(`lembar ${q.berkas} berbeda dengan yang didaftarkan`);
  }
  const e = baca(EP(s)) || {},
    U = (e.ucapan || []).map((u) => u.teks).join(' ');
  if (kata(N.cerita_dari_gambar).length < 45)
    E(
      `cerita_dari_gambar baru ${kata(N.cerita_dari_gambar).length} kata. Tutup naskah dan subtitlenya, ceritakan film ini dari gambarnya saja, minimal 45 kata. Yang tidak terbaca, tulis tidak terbaca`,
    );
  const K = N.kode_halaman || [];
  if (!(N.halaman || []).length) E(`lembarnya belum dipecah jadi halaman. Ulangi: lihat ${s} <gambar>`);
  (N.halaman || []).forEach((q, i) => {
    const k = String(K[i] ?? '').replace(/\D/g, '');
    if (!k) E(`kode halaman ${i + 1} belum diisi. Buka ${q.berkas}, baca lima angka di kakinya`);
    else if (sandi(k, q.garam) !== q.sandi) E(`kode halaman ${i + 1} salah. Buka ${q.berkas} dan baca lagi`);
  });
  for (const q of e.detail_wajib || []) {
    const d = (N.detail_wajib || []).find((x) => x.apa === q.apa);
    if (!d || !['ya', 'tidak'].includes(d.terbaca)) E(`detail_wajib "${q.apa}": isi "terbaca" dengan "ya" atau "tidak"`);
    else if (d.terbaca === 'tidak') E(`detail_wajib "${q.apa}" tidak terbaca di gambar. Ceritanya batal tanpa itu, betulkan filmnya`);
    else if (typeof d.detik !== 'number' || kata(d.terlihat).length < 5)
      E(`detail_wajib "${q.apa}": tulis detiknya dan yang terlihat di sana, minimal 5 kata`);
  }
  const B = [];
  let tot = 0,
    bb = 0;
  for (const r of G.rubrik) {
    const q = (N.skor || {})[r.id] || {},
      v = q.skor;
    if (typeof v !== 'number' || v < 0 || v > 10) {
      E(`${r.id}: skor belum diisi`);
      continue;
    }
    const b = q.bukti || [],
      perlu = v >= 9 ? 2 : 1;
    if (b.filter((x) => typeof x.detik === 'number' && kata(x.terlihat).length >= 6).length < perlu)
      E(`${r.id}: skor ${v} butuh ${perlu} bukti {"detik": angka, "terlihat": minimal 6 kata}`);
    for (const x of b) {
      const d = B.find((y) => mirip(y.t, x.terlihat) > 0.8);
      if (d) E(`${r.id}: buktinya sama dengan bukti ${d.id}. Tulis yang terlihat di detik itu, tiap bukti berbeda`);
      B.push({ id: r.id, t: x.terlihat || '' });
    }
    tot += v * r.bobot;
    bb += r.bobot;
    if (v < (r.min || 6)) E(`${r.id}: skor ${v}, paling rendah ${r.min || 6}. Filmnya perlu dibetulkan`);
  }
  for (const r of G.fatal) {
    const q = (N.fatal || {})[r.id] || {};
    if (!['ya', 'tidak'].includes(q.jawab)) E(`${r.id}: jawab "ya" atau "tidak"`);
    else if (q.jawab === 'ya') E(`${r.id} terlihat: ${q.bukti || 'tanpa keterangan'}. Film belum boleh dirender`);
    else if (kata(q.bukti).length < 4) E(`${r.id}: jawaban "tidak" tetap berisi bukti: detik yang paling rawan dan kenapa lolos`);
  }
  if ((N.terlemah || []).length < 3) E('terlemah: tulis tiga cacat terburuk {"detik","cacat"}. Setiap film punya tiga');
  for (const q of N.diperbaiki || []) if (kata(q.sekarang).length < 3) E(`putaran lalu cacatnya "${q.cacat}". Tulis keadaannya sekarang`);
  const k = bb ? (tot / bb) * 10 : 0,
    S = seri();
  if (!salah.length && k < S.lantai.skor)
    E(`skor ${k.toFixed(0)}, lantai seri ${S.lantai.skor} (${S.lantai.dari}). Betulkan tiga cacat terburuk, lalu buat lembar baru`);
  return { k, N };
}
if (mode === 'nilai') {
  periksaNaskah(slug);
  const r = periksaNilai(slug);
  if (!salah.length) {
    r.N.total = +r.k.toFixed(1);
    r.N.terkalibrasi = seri().lantai.dari.startsWith('pembuat film');
    tulis(NL(slug), r.N);
  }
  selesai(
    r &&
      `NILAI LOLOS: ${r.k.toFixed(0)} dari 100 (${seri().lantai.dari.startsWith('pembuat film') ? 'terkalibrasi' : 'belum terkalibrasi'}). Render master terbuka`,
  );
}
if (mode === 'kunci') {
  periksaNaskah(slug);
  periksaMesin(slug);
  const r = periksaNilai(slug, true);
  if (!salah.length && r.N.total === undefined) E(`jalankan dulu: nilai ${slug}`);
  if (!salah.length)
    for (const [a, t] of [
      ['naskah', 'naskahnya'],
      ['gambar', 'lembar gambarnya'],
    ])
      if (!sahSetuju(slug, a)) E(`${t} yang sekarang belum tercatat disetujui: setuju ${slug} ${a} "jawabannya"`);
  catat.length = 0;
  if (salah.length) console.log('RENDER MASTER DIKUNCI.');
  if (!salah.length && !fs.existsSync(path.join(DIR(slug), 'ucapan.flac')))
    console.log(
      `Yang akan diminta waktu kirim: node mutu/dengar.mjs UCAPAN CAMPURAN --seri ${slug}. Lebih murah dijalankan sekarang daripada sesudah master`,
    );
  selesai('kunci terbuka');
}

if (mode === 'suara') {
  const e = periksaNaskah(slug);
  if (!salah.length) {
    const U = e.ucapan,
      d = sisa[0] && path.resolve(sisa[0]),
      h = U.reduce((a, u) => a + u.teks.length, 0),
      per = {};
    U.forEach((u) => {
      per[u.siapa] = (per[u.siapa] || 0) + u.teks.length;
    });
    console.log(
      `${U.length} rekaman, ${h} huruf. Layanan yang menagih per huruf akan memotong kira-kira ${h} kredit sekali jadi. Pakai suara murah dulu untuk mengatur waktu, suara final cuma sesudah naskah dan gambarnya lolos.`,
    );
    for (const [k, n] of Object.entries(per)) console.log(`  ${k} (${e.suara[k]}): ${n} huruf`);
    if (!d)
      U.forEach((u, i) =>
        console.log(
          `  ${String(i + 1).padStart(2, '0')}.wav  ${u.siapa}${u.cara ? ', ' + u.cara : ''}: ${Object.entries(e.lafal || {}).reduce((t, [a, b]) => t.replaceAll(a, `${a} (baca: ${b})`), u.teks)}`,
        ),
      );
    else {
      const F = ffm(),
        W = [];
      U.forEach((u, i) => {
        const f = ['wav', 'mp3', 'm4a', 'ogg', 'flac']
          .flatMap((x) => [`${i + 1}.${x}`, `${String(i + 1).padStart(2, '0')}.${x}`])
          .map((n) => path.join(d, n))
          .find(fs.existsSync);
        if (!f) {
          E(`rekaman ${i + 1} belum ada: ${u.siapa} "${u.teks}"`);
          return;
        }
        const b = spawnSync(F, ['-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1e9 }).stdout,
          x = new Float32Array(b.buffer, b.byteOffset, b.length >> 2);
        let a = 0,
          z = x.length,
          m = 0,
          c = 0;
        while (a < z && Math.abs(x[a]) < 0.012) a++;
        while (z > a && Math.abs(x[z - 1]) < 0.012) z--;
        for (const v of x) {
          const q = Math.abs(v);
          if (q > m) m = q;
          if (q > 0.995) c++;
        }
        const t = (z - a) / 16000,
          n = kata(u.teks).length;
        if (t < 0.15 || m < 0.02) {
          E(`rekaman ${i + 1} kosong atau terlalu pelan`);
          return;
        }
        const r = n / t;
        if (n > 3 && (r > 4.6 || r < 1.3))
          E(`rekaman ${i + 1}: ${r.toFixed(1)} kata per detik. Kalimatnya terpotong, ditambah, atau salah baca`);
        if (c > 40) E(`rekaman ${i + 1} pecah (terlalu keras)`);
        if (a / 16000 > 0.6) C(`rekaman ${i + 1} punya hening ${(a / 16000).toFixed(1)} detik di depan`);
        W.push({
          no: i + 1,
          siapa: u.siapa,
          teks: u.teks,
          berkas: path.relative(AKAR, f),
          sidik: shaF(f),
          mulai: +(a / 16000).toFixed(3),
          detik: +t.toFixed(3),
        });
      });
      const D = W.filter((w, i) => W.findIndex((q) => q.sidik === w.sidik) !== i);
      for (const w of D) E(`rekaman ${w.no} sama persis dengan rekaman lain`);
      const tot = W.reduce((a, w) => a + w.detik, 0);
      console.log(`${W.length} rekaman, ${tot.toFixed(1)} detik bicara`);
      if (tot > G.durasi[1] - 2)
        E(`total bicara ${tot.toFixed(1)} detik, tidak muat di film ${G.durasi[1]} detik. Naskahnya perlu dipangkas`);
      if (!salah.length) tulis(path.join(DIR(slug), 'suara.json'), W);
    }
  }
  selesai(
    sisa[0]
      ? 'SUARA LOLOS UKURAN. Yang belum diperiksa alat: kata, lafal, dan perasaannya'
      : 'Beri nama berkasnya persis seperti daftar di atas',
  );
}
if (mode === 'kirim') {
  const m = path.resolve(sisa[0] || '');
  if (!sisa[0] || !fs.existsSync(m)) {
    console.log('sebutkan master.mp4');
    process.exit(1);
  }
  const F = ffm(),
    jl = (a) => spawnSync(F, a, { encoding: 'utf8', maxBuffer: 1e9 }),
    info = (f) => {
      const s = jl(['-hide_banner', '-i', f]).stderr,
        d = /Duration: (\d+):(\d+):([\d.]+)/.exec(s),
        v = /Video:.*?(\d{3,5})x(\d{3,5})/.exec(s),
        r = /([\d.]+) fps/.exec(s);
      return { d: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, w: v ? +v[1] : 0, h: v ? +v[2] : 0, fps: r ? +r[1] : 0, a: /Audio:/.test(s) };
    },
    rusak = (f) => {
      const q = jl(['-v', 'error', '-xerror', '-i', f, '-f', 'null', '-']);
      return q.status || q.stderr.trim() ? q.stderr.trim().split('\n')[0] || 'gagal diputar' : '';
    };
  const i = info(m),
    e = baca(EP(slug)) || {},
    o = path.join(DIR(slug), 'kirim');
  fs.mkdirSync(o, { recursive: true });
  const r1 = rusak(m);
  if (r1) E(`master rusak: ${r1}`);
  if (i.d < G.durasi[0] - 1 || i.d > G.durasi[1] + 1) E(`durasi ${i.d.toFixed(1)} detik, harus ${G.durasi[0]} sampai ${G.durasi[1]}`);
  if (!i.a) E('master tidak bersuara');
  if (i.h < i.w && !G.bolehLandscape) E(`ukuran ${i.w}x${i.h}, harus portrait`);
  if (Math.min(i.w, i.h) < (G.lebarMaster || 1080)) E(`lebar ${Math.min(i.w, i.h)}, master minimal ${G.lebarMaster || 1080}`);
  const bk = jl([
      '-hide_banner',
      '-i',
      m,
      '-vf',
      'blackdetect=d=0.6:pix_th=0.06,freezedetect=n=0.0008:d=2.5',
      '-af',
      'ebur128=peak=true',
      '-f',
      'null',
      '-',
    ]).stderr,
    ht = [...bk.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].filter((q) => +q[2] < i.d - 0.3 && +q[1] > 0.05);
  if (ht.length) E(`gambar hitam di detik ${ht.map((q) => (+q[1]).toFixed(1)).join(', ')}`);
  const bekuD = [...bk.matchAll(/freeze_start: ([\d.]+)/g)];
  if (bekuD.length) E(`gambar beku di detik ${bekuD.map((q) => (+q[1]).toFixed(1)).join(', ')}`);
  if (!r1) {
    const v = periksaVideo(m),
      fl = path.join(DIR(slug), 'loncat.json'),
      lama = baca(fl, []),
      alasan = (L, t) => (L.find((x) => Math.abs(x.detik - t) < 0.06) || {}).disengaja || '',
      L = [...v.loncat.map((q) => [q.detik, barisLoncat(q)]), ...v.gerak.map((q) => [q.detik, barisGerak(q)])].map(([detik, terlihat]) => ({
        detik,
        terlihat,
        disengaja: alasan(lama, detik),
      })),
      sisaL = L.filter((q) => kata(q.disengaja).length < 4);
    for (const q of v.kilat) E(`${barisKilat(q)}. Perlambat, lembutkan, atau perkecil kilatnya`);
    if (L.length) tulis(fl, L);
    for (const q of sisaL) E(q.terlihat);
    if (sisaL.length) {
      const g = path.join(o, 'loncat.jpg'),
        ada = v.loncat.length && gambarLoncat(m, v.loncat, g);
      E(
        `${ada ? `buka ${path.relative(AKAR, g)} (kiri sebelum, tengah saat kejadian, kanan sesudah). ` : ''}Yang rusak dibetulkan; yang memang dimaksud cerita diberi alasan di "disengaja", ${path.relative(AKAR, fl)}`,
      );
    }
    // Ucapan di atas musik dan efek, diukur di master yang akan dikirim.
    const uc = path.join(DIR(slug), 'ucapan.flac'),
      fd = path.join(DIR(slug), 'dengar.json');
    if (i.a && !fs.existsSync(uc))
      E(
        `belum diukur apakah tiap kalimat terdengar di atas musik: node mutu/dengar.mjs ${G.ucapan?.[0] || 'ucapan.wav'} ${G.ucapan?.[1] || 'campuran.wav'} --seri ${slug}`,
      );
    else if (i.a) {
      try {
        const lamaU = baca(fd, []),
          U = cekUcapan(uc, m)
            .filter(ucapanTertutup)
            .map((q) => ({ detik: q.dari, terdengar: barisUcapan(q), disengaja: alasan(lamaU, q.dari) })),
          sisaU = U.filter((q) => kata(q.disengaja).length < 4);
        if (U.length) tulis(fd, U);
        for (const q of sisaU) E(q.terdengar);
        if (sisaU.length)
          E(
            `kecilkan musik atau efek di detik itu, campur ulang, lalu jalankan dengar.mjs --seri ${slug} lagi. Yang memang dimaksud cerita diberi alasan di "disengaja", ${path.relative(AKAR, fd)}`,
          );
      } catch (x) {
        E(x.message);
      }
    }
  }
  const Ig = [...bk.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(),
    Pk = [...bk.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].pop();
  if (i.a) {
    const l = Ig ? +Ig[1] : -99;
    if (l < -17.5 || l > -12.5) E(`keras suara ${l} LUFS, harus sekitar -14 sampai -16`);
    if (Pk && +Pk[1] > -0.5) E(`puncak suara ${Pk[1]} dBFS, harus di bawah -1`);
  }
  const rg = path.join(o, slug + '-ringan.mp4');
  if (!r1) {
    const br = Math.max(350, Math.min(1900, Math.floor((14 * 8192) / Math.max(i.d, 1) - 110)));
    jl([
      '-y',
      '-v',
      'error',
      '-i',
      m,
      '-vf',
      `scale='if(gt(iw,ih),960,540)':-2`,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-b:v',
      br + 'k',
      '-maxrate',
      Math.round(br * 1.5) + 'k',
      '-bufsize',
      br * 2 + 'k',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      '-movflags',
      '+faststart',
      rg,
    ]);
    const q = fs.existsSync(rg) ? info(rg) : { d: 0 },
      r2 = fs.existsSync(rg) ? rusak(rg) : 'tidak jadi';
    if (r2) E(`versi ringan rusak: ${r2}`);
    else if (Math.abs(q.d - i.d) > 0.2) E(`versi ringan ${q.d} detik, master ${i.d}`);
    else if (fs.statSync(rg).size > 16e6) E('versi ringan lebih dari 16 MB');
  }
  const t = (e.tayang || {}).sampul_detik;
  if (typeof t !== 'number') E('tayang.sampul_detik belum diisi');
  else if (!r1) jl(['-y', '-v', 'error', '-ss', String(t), '-i', m, '-frames:v', '1', '-q:v', '2', path.join(o, slug + '-sampul.jpg')]);
  tulis(path.join(o, 'laporan.json'), {
    master: path.relative(AKAR, m),
    sidik: shaF(m),
    detik: i.d,
    ukuran: `${i.w}x${i.h}`,
    fps: i.fps,
    mb: +(fs.statSync(m).size / 1e6).toFixed(1),
    lufs: Ig && +Ig[1],
    masalah: salah,
  });
  if (!salah.length) fs.writeFileSync(path.join(o, 'tayang.txt'), `${e.tayang.judul}\n\n${e.tayang.keterangan}\n\n${e.tayang.ajakan}\n`);
  selesai(
    `KIRIM LOLOS. Master ${i.d.toFixed(1)} detik, ${i.w}x${i.h}, dua berkas sudah diputar sampai habis. Isi folder: ${path.relative(AKAR, o)}`,
  );
}
if (mode === 'putusan') {
  if (!['lolos', 'tolak'].includes(sisa[0]) || kata(sisa[1]).length < 1) {
    console.log('contoh: putusan <slug> tolak "alasannya"');
    process.exit(1);
  }
  const lap = baca(path.join(DIR(slug), 'kirim', 'laporan.json'), null);
  if (sisa[0] === 'lolos' && (!lap || lap.masalah.length)) {
    E(`belum ada master yang KIRIM LOLOS, jadi belum ada yang bisa diputuskan`);
    selesai();
  }
  const S = seri(),
    q = S.episode[slug] || (S.episode[slug] = {}),
    N = baca(NL(slug)) || {};
  q.putusan = sisa[0];
  q.kata = sisa[1];
  q.skor = N.total;
  if (sisa[0] === 'lolos' && N.total && (!S.lantai.dari.startsWith('pembuat film') || N.total > S.lantai.skor))
    S.lantai = { skor: Math.floor(N.total), dari: `pembuat film meloloskan ${slug}` };
  if (sisa[0] === 'tolak' && N.total >= S.lantai.skor) {
    S.lantai = {
      skor: Math.min(95, Math.floor(N.total) + 3),
      dari: S.lantai.dari.startsWith('pembuat film')
        ? S.lantai.dari + `, naik karena ${slug} ditolak`
        : `awal, naik karena ${slug} ditolak di skor ${Math.floor(N.total)}`,
    };
  }
  tulis(SJ, S);
  selesai(`Dicatat. Lantai mutu sekarang ${S.lantai.skor}`);
}
if (mode === 'tutup') {
  const f = path.join(DIR(slug), 'postmortem.json'),
    P = baca(f);
  if (!P) {
    tulis(f, {
      hasil: '',
      berhasil: [],
      cacat: [],
      pernah_terjadi: null,
      pelajaran: '',
      dicegah_dengan: '',
      karakter_suara_terpakai: null,
    });
    E(
      `isi ${path.relative(AKAR, f)}: tiga yang berhasil, tiga cacat dengan detiknya, apakah cacat itu pernah terjadi, satu pelajaran yang bisa dipakai episode berikut, dan dicegah dengan apa`,
    );
    selesai();
  }
  const lap = baca(path.join(DIR(slug), 'kirim', 'laporan.json'), null),
    pt = (seri().episode[slug] || {}).putusan;
  if (!['jadi', 'gagal'].includes(P.hasil)) E('hasil: "jadi" atau "gagal". Film yang belum jadi ditulis gagal');
  if (P.hasil === 'jadi') {
    if (!lap || lap.masalah.length)
      E(`hasil "jadi" butuh KIRIM LOLOS: kirim ${slug} master.mp4. Kalau filmnya berhenti di tengah, tulis "gagal"`);
    if (!pt) E(`belum ada putusan: putusan ${slug} lolos atau tolak`);
  }
  if ((P.berhasil || []).length < 1 && P.hasil !== 'gagal') E('berhasil: minimal satu');
  if ((P.cacat || []).length < 3) E('cacat: tiga, dengan detiknya');
  if (typeof P.pernah_terjadi !== 'boolean') E('pernah_terjadi: true atau false');
  if (kata(P.pelajaran).length < 8) E('pelajaran: satu kalimat yang mengubah cara kerja, minimal 8 kata');
  if (kata(P.dicegah_dengan).length < 3) E('dicegah_dengan: perintah, ukuran, atau langkah yang akan menangkapnya');
  const S = seri();
  for (const [k, q] of Object.entries(S.episode))
    if (k !== slug && q.pelajaran && mirip(q.pelajaran, P.pelajaran) > 0.75)
      E(`pelajaran ini sama dengan episode ${k}, artinya belum jalan. Tulis kenapa pencegahannya bocor dan gantinya`);
  if (!salah.length) {
    const e = baca(EP(slug)) || {},
      N = baca(NL(slug)) || {};
    S.episode[slug] = {
      ...(S.episode[slug] || {}),
      status: 'tutup',
      hasil_akhir: P.hasil,
      skor: N.total,
      pelajaran: P.pelajaran,
      dicegah_dengan: P.dicegah_dengan,
    };
    for (const [k, v] of Object.entries(e.suara || {})) if (!S.suara[k] && (e.suara_tetap || []).includes(k)) S.suara[k] = v;
    tulis(SJ, S);
    // Film yang tidak jadi tidak pernah tayang, jadi tidak dihitung sebagai pola kanal.
    if (P.hasil === 'gagal' || pt === 'tolak') catatKanal(slug, G.nama, null);
  }
  selesai('Episode ditutup. Pelajarannya akan muncul waktu episode berikut dimulai');
}
if (mode === 'laporan') {
  const q = seri().episode[slug];
  if (!q) {
    console.log(`episode ${slug} tidak ada`);
    process.exit(1);
  }
  const e = periksaNaskah(slug),
    ns = !salah.length;
  salah.length = 0;
  const N = baca(NL(slug), null);
  periksaNilai(slug);
  const nl = !salah.length && N && N.total !== undefined;
  salah.length = 0;
  const L = baca(path.join(DIR(slug), 'kirim', 'laporan.json'), null),
    sb = baca(path.join(DIR(slug), 'sumber.json'), null),
    ada = fs.existsSync(path.join(DIR(slug), 'suara.json')),
    st = q.setuju || {},
    S = (a) => (st[a] ? (sahSetuju(slug, a) ? `YA: "${st[a].kata}"` : 'BELUM, isinya berubah sesudah disetujui') : 'BELUM'),
    ub = berubahMesin(),
    ms = L && !L.masalah.length && fs.existsSync(path.resolve(AKAR, L.master)) && shaF(path.resolve(AKAR, L.master)) === L.sidik,
    B = [
      ['Naskah lolos pemeriksa', ns ? 'YA' : 'BELUM'],
      [
        'Sumber cerita',
        !e
          ? 'BELUM'
          : e.cerita_nyata === false
            ? 'cerita karangan sendiri'
            : !sb
              ? 'BELUM diperiksa'
              : sb.map((x, i) => `${i + 1} ${x.bukti}`).join('; '),
      ],
      ['Naskah disetujui', S('naskah')],
      ['Lembar dibuka dan dinilai', nl ? `YA, ${N.total} dari 100, putaran ${N.putaran}` : 'BELUM'],
      ['Gambar disetujui', S('gambar')],
      ['Rekaman suara', ada ? 'ukurannya lolos' : 'diukur mesin gaya ini, bukan di sini'],
      ['Suara didengar manusia', S('suara')],
      [
        'Master diputar sampai habis',
        ms
          ? `YA, ${L.detik.toFixed(1)} detik, ${L.ukuran}`
          : L
            ? `BELUM, ${L.masalah.length ? L.masalah.length + ' masalah' : 'berkasnya berubah atau hilang'}`
            : 'BELUM',
      ],
      ['Master disetujui', S('master')],
      ['Mesin dan pemeriksa utuh', ub.length ? 'TIDAK: ' + ub.slice(0, 4).join(', ') : 'YA'],
    ];
  console.log(`LAPORAN ${slug}: ${q.judul || '(belum berjudul)'}\n`);
  for (const [a, b] of B) console.log(`${a.padEnd(30, '.')} ${b}`);
  const bl = B.filter((x) => /^(BELUM|TIDAK)/.test(x[1])).length;
  console.log(bl ? `\nFILM BELUM SELESAI. Masih ${bl} hal.` : '\nFILM SELESAI.');
  process.exit(0);
}
if (mode === 'status') {
  const S = seri();
  console.log(
    `${G.nama}: ${G.identitas}\nKanal: ${
      S.kanal
        ? Object.entries(S.kanal)
            .map((q) => q.join(' = '))
            .join(', ')
        : 'belum diisi (perintah kanal)'
    }\nLantai mutu ${S.lantai.skor} (${S.lantai.dari})\nSuara tetap: ${
      Object.entries(S.suara)
        .map((q) => q.join(' = '))
        .join(', ') || 'belum ada'
    }`,
  );
  for (const [k, q] of Object.entries(S.episode)) {
    let l = 'isi episode.json, lalu naskah';
    if (q.status === 'tutup') l = 'selesai';
    else if (fs.existsSync(path.join(DIR(k), 'kirim', 'laporan.json'))) l = 'postmortem, lalu tutup';
    else if ((baca(NL(k)) || {}).total) l = 'render master, lalu kirim';
    else if (fs.existsSync(NL(k))) l = 'isi nilai.json, lalu nilai';
    else if (q.judul) l = 'buat film, lembar gambar, lalu lihat';
    console.log(
      `- ${k}: ${q.judul || '(belum berjudul)'} | skor ${q.skor || '-'} | ${q.putusan || 'belum diputuskan'} | berikutnya: ${l}\n    ${lihatSetuju(k)}${q.hasil ? `\n    hasil tayang: ${q.hasil.map((h) => `${h.platform} hari ${h.umur}: ${h.tayangan}`).join(', ')}` : ''}`,
    );
  }
  const J = Object.values(S.episode).filter((q) => (q.hasil || []).some((h) => h.umur === 7)).length;
  if (J >= 10) console.log('Sudah 10 episode punya angka umur 7 hari. Polanya mulai bisa dibaca.');
  process.exit(0);
}
console.log(`"${mode}" tidak dikenal`);
process.exit(1);
