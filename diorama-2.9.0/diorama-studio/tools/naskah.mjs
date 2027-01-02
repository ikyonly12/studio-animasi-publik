// node tools/naskah.mjs --scene X: periksa naskah sebelum menggambar. Aturan dan alasannya di references/cerita.md.
// Ini memeriksa bentuk, bukan mutu cerita. Karena itu di akhir selalu dicetak BACA KERAS: narasi saja, untuk dinilai telinga dan akal.
import { parseArgs } from 'node:util';
import { join, resolve, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { periksaSutradara, tabelRiwayat } from '../engine/sutradara.js';
/** Kata per detik dihitung ke seluruh film, jeda ikut dihitung. Satu kalimat boleh sampai 2,6. */
export const KATA_PENUH = 2.46;
const KUNCI = ['masalah', 'taruhan', 'andai', 'tanya', 'harga', 'balasan'];
/** Penyimpangan yang disengaja dan disetujui pembuat film: meta.sengaja = { taruhan: 'alasannya', ulang: 'alasannya' }. Selalu dicetak lagi, supaya tidak jadi jalan pintas diam-diam. */
export const SENGAJA = { taruhan: 'taruhannya baru dibuka belakangan', ulang: 'sebab yang sama sengaja diulang' };
const kataBersih = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
/** Taruhan boleh berupa kalimat biasa, asal ditunjuk kalimatnya. Alat memeriksa kutipan dan waktunya; apakah itu benar taruhan, orang yang menilai. */
export function periksaTaruhan({ NASKAH, CERITA, batas }) {
  const b = CERITA?.buktiTaruhan;
  if (b) {
    const q = NASKAH.find((x) => (!b.baris || x[0] === b.baris) && b.kutipan && x[3].includes(b.kutipan));
    if (kataBersih(b.kutipan).split(' ').length < 3) return 'CERITA.buktiTaruhan.kutipan: salin minimal tiga kata persis dari kalimatnya';
    if (!q) return `CERITA.buktiTaruhan: kutipan "${b.kutipan}" tidak ada di ${b.baris ? `kalimat ${b.baris}` : 'naskah'}`;
    if (q[2] > batas) return `CERITA.buktiTaruhan: kalimat ${q[0]} baru diucapkan di detik ${q[2]}, paling lambat ${batas.toFixed(1)}`;
    if (kataBersih(b.risiko).split(' ').length < 3 || kataBersih(b.risiko) === kataBersih(b.kutipan))
      return 'CERITA.buktiTaruhan.risiko: tulis apa yang benar-benar hilang kalau gagal, bukan mengulang kutipannya';
    return null;
  }
  return NASKAH.some(([, , t, x]) => t <= batas && /what if|if he|if she|if they|bagaimana kalau|kalau/i.test(x))
    ? null
    : `belum ada what if atau taruhan sebelum detik ${batas.toFixed(1)}. Kalau sudah diucapkan sebagai kalimat biasa, tunjuk: buktiTaruhan: { kutipan: 'kata persis dari kalimatnya', risiko: 'yang hilang kalau gagal' }`;
}
export function periksa({ meta, NASKAH = [], CERITA, ADEGAN, PEMBUKA, SHOTS, BEATS, ALUR, PINDAH, KARTU, RIWAYAT }) {
  const gagal = [],
    saran = [],
    D = meta.duration,
    kata = (s) => s.trim().split(/\s+/).length;
  if (!CERITA) gagal.push(`CERITA belum ada. Tulis dulu: ${KUNCI.join(', ')}`);
  else
    for (const k of KUNCI)
      if (!CERITA[k]?.trim()) gagal.push(`CERITA.${k} kosong`);
      else if (kata(CERITA[k]) > 20) saran.push(`CERITA.${k} lebih dari 20 kata: sederhanakan`);
  const minimal = D >= 40 ? 3 : 2;
  if (CERITA && (CERITA.balikan ?? []).length < minimal) gagal.push(`CERITA.balikan minimal ${minimal}: [detik, apa yang berbalik]`);
  const dk = meta.durasiKhusus,
    jml = NASKAH.reduce((n, q) => n + kata(q[3]), 0);
  if (dk !== undefined && !(dk && typeof dk === 'object' && dk.maks > 0 && kata(String(dk.kata ?? '')) >= 3))
    gagal.push(
      "meta.durasiKhusus harus { maks: detik, kata: 'kata pembuat film persis yang meminta durasi lain' }. Alasan lain tidak berlaku",
    );
  if (!dk && (D < 60 || D > 70))
    gagal.push(
      `durasi ${f1(D)} detik: harus 60 sampai 70. ${D > 70 ? `Naskahnya ${jml} kata; film 70 detik muat paling banyak ${Math.floor(70 * KATA_PENUH)}. Buang kalimat yang mengulang gambar, jangan percepat suaranya` : 'Tambah kejadian, jangan memperlambat shot'}`,
    );
  else if (dk?.maks && D > dk.maks) gagal.push(`durasi ${f1(D)} detik melewati ${dk.maks} yang diminta pembuat film`);
  if (jml > D * KATA_PENUH)
    gagal.push(`${jml} kata dalam ${f1(D)} detik: paling banyak ${Math.floor(D * KATA_PENUH)}. Penonton butuh jeda untuk melihat`);
  for (const [t] of CERITA?.balikan ?? []) if (!(t > 0 && t < D)) gagal.push(`balikan di detik ${t} di luar film`);
  // pembuka seri: dunia terbuka dari lipatan kertas, dan masalahnya sudah terlihat saat dunia tegak. meta.pembuka = 'langsung' hanya kalau pembuat film memintanya
  if (meta.pembuka !== 'langsung') {
    if (!PEMBUKA) gagal.push('PEMBUKA belum ada. Tulis { mulai: 0, tegak: detik dunia selesai berdiri, masalah: apa yang sudah terlihat }');
    else {
      if (PEMBUKA.mulai !== 0) gagal.push('PEMBUKA.mulai harus 0: lipatan sudah bergerak di frame pertama');
      if (!(PEMBUKA.tegak >= 1.2 && PEMBUKA.tegak <= 3))
        gagal.push(`PEMBUKA.tegak ${PEMBUKA.tegak}: dunia harus berdiri antara detik 1.2 dan 3`);
      if (!PEMBUKA.masalah?.trim()) gagal.push('PEMBUKA.masalah kosong: lipatan tanpa ancaman cuma pemandangan');
    }
  }
  // tempo dihitung per SHOT (gambar di ADEGAN), bukan per potongan: shot baru di tempat yang sama = kamera atau tokoh bergerak, bukan cut. film 60 detik di satu tempat terasa lama walau dunianya hidup. meta.tempo = 'pelan' hanya kalau pembuat film memintanya
  if (meta.tempo !== 'pelan') {
    if (!ADEGAN?.length) gagal.push('ADEGAN belum ada. Tulis [mulai, tempat, gambar] untuk tiap shot');
    else {
      const p = ADEGAN.map(([t], i) => (ADEGAN[i + 1]?.[0] ?? D) - t),
        tempat = new Set(ADEGAN.map((a) => a[1])),
        rata = D / ADEGAN.length,
        min = D >= 40 ? 3 : 2;
      if (rata > 5)
        gagal.push(
          `rata-rata ${rata.toFixed(1)} detik per shot, terlalu pelan: paling lama 5. Tambah kejadian di dalam take, jangan tambah potongan`,
        );
      if (tempat.size < min)
        gagal.push(
          `cuma ${tempat.size} tempat: minimal ${min}. Hindari menambah tempat kosong: kalau ceritanya memang satu tempat, tempo pelan ditulis meta.tempo = 'pelan'`,
        );
      ADEGAN.forEach(([t], i) => {
        if (p[i] <= 0) gagal.push(`shot di detik ${t} tidak berurutan`);
        if (p[i] > 7)
          gagal.push(
            `shot di detik ${t} sepanjang ${p[i].toFixed(1)} detik tanpa kejadian baru: paling lama 7. Pecah jadi dua shot di take yang sama`,
          );
      });
      for (let i = 0; i < ADEGAN.length;) {
        let j = i;
        while (j < ADEGAN.length && ADEGAN[j][1] === ADEGAN[i][1]) j++;
        const lama = (ADEGAN[j]?.[0] ?? D) - ADEGAN[i][0];
        if (lama > 20)
          gagal.push(`${lama.toFixed(1)} detik terus-menerus di "${ADEGAN[i][1]}" mulai detik ${ADEGAN[i][0]}: selipkan tempat lain`);
        i = j;
      }
    }
  }
  const pindah = periksaPindah({ meta, ADEGAN, SHOTS, PINDAH });
  gagal.push(...pindah.gagal);
  saran.push(...pindah.saran);
  const alur = periksaAlur({ meta, NASKAH, CERITA, ADEGAN, SHOTS, BEATS, ALUR, PINDAH });
  gagal.push(...alur.gagal);
  saran.push(...alur.saran);
  if (NASKAH.length) {
    const [, , t0, awal] = NASKAH[0];
    if (t0 > 1) gagal.push(`kalimat pertama baru mulai di detik ${t0}: paling lambat detik 1`);
    if (awal.trim().endsWith('?')) gagal.push('kalimat pertama berupa pertanyaan: dahulukan masalah yang konkret');
    if (kata(awal) > 12) saran.push(`kalimat pertama ${kata(awal)} kata: usahakan paling banyak 12`);
    if (/^(once upon|this is|meet|in a|welcome|pada suatu|perkenalkan|ini adalah)\b/i.test(awal))
      gagal.push('kalimat pertama masih perkenalan, bukan masalah');
    const tr = periksaTaruhan({ NASKAH, CERITA, batas: Math.max(5, Math.min(10, D * 0.2)) });
    if (tr && !(meta.sengaja?.taruhan && !CERITA?.buktiTaruhan)) gagal.push(tr);
    NASKAH.forEach(([id, , t, x], i) => {
      const jatah = (NASKAH[i + 1]?.[2] ?? D) - t;
      if (kata(x) / jatah > 2.6) gagal.push(`${id}: ${kata(x)} kata dalam ${jatah.toFixed(1)} detik, terlalu padat`);
    });
    NASKAH.forEach(([id, , , x]) => {
      if (x.length > 84)
        gagal.push(`${id}: subtitlenya ${x.length} huruf, jadi lebih dari dua baris. Paling banyak 84; pecah jadi dua kalimat`);
    });
    if (/\b(moral|lesson|remember,|pesan|ingatlah)\b/i.test(NASKAH.at(-1)[3])) gagal.push('kalimat terakhir menerangkan pesan moral');
  }
  for (const [k, x] of Object.entries(meta.sengaja ?? {}))
    if (!SENGAJA[k]) gagal.push(`meta.sengaja.${k} tidak dikenal, pilihannya: ${Object.keys(SENGAJA).join(', ')}`);
    else if (kataBersih(x).split(' ').length < 4) gagal.push(`meta.sengaja.${k}: tulis alasannya, minimal empat kata`);
    else saran.push(`DISENGAJA: ${SENGAJA[k]} (${x})`);
  // kartu shot dan riwayat benda: hanya film yang mengekspornya. Tegurannya masuk saran, karena boleh disengaja
  const kartu = periksaSutradara({ meta, CERITA, ADEGAN, ALUR, KARTU, RIWAYAT });
  gagal.push(...kartu.gagal);
  saran.push(...kartu.tegur);
  return { gagal, saran };
}
// Sambungan cerita. Ditambah setelah satu film 66 detik lolos semua aturan lama tapi terasa patah-patah: tiap shot punya tempat dan kalimat sendiri, tidak ada yang menyebabkan yang berikutnya.
// Angka batasnya dibaca dari satu film yang dinilai bagus. Bukan hukum.
export const SAMBUNG = ['tapi', 'makanya', 'sementara', 'lalu'];
const baris = ({ ADEGAN, BEATS, SHOTS }) => ADEGAN ?? (BEATS ?? SHOTS ?? []).map(([n, a]) => [a, null, n]),
  f1 = (x) => (+x).toFixed(1);
export function periksaAlur({ meta, NASKAH = [], CERITA = {}, ADEGAN, SHOTS, BEATS, ALUR, PINDAH }) {
  const gagal = [],
    saran = [],
    D = meta.duration,
    R = baris({ ADEGAN, BEATS, SHOTS }),
    n = R.length,
    awal = (k) => Math.max(10, D * k),
    habis = (i) => R[i + 1]?.[0] ?? D,
    C = CERITA ?? {};
  // 1. rantai sebab-akibat: ALUR[i] menjelaskan shot i + 2
  if (!ALUR)
    gagal.push(
      'ALUR belum ada. Untuk tiap shot mulai dari shot 2 tulis [sambungan, dari shot berapa (boleh [2, 5]), sebabnya], sambungan: ' +
        SAMBUNG.join(', '),
    );
  else {
    if (ALUR.length !== n - 1)
      gagal.push(`ALUR berisi ${ALUR.length} sambungan, seharusnya ${n - 1}: satu untuk tiap shot kecuali yang pertama`);
    const dipakai = new Set();
    ALUR.forEach(([s, dari, sebab] = [], i) => {
      const k = i + 2;
      if (!SAMBUNG.includes(s)) gagal.push(`ALUR shot ${k}: sambungan "${s}" tidak dikenal`);
      const asal = [dari].flat();
      if (!asal.length || !asal.every((d) => Number.isInteger(d) && d >= 1 && d < k))
        gagal.push(`ALUR shot ${k}: harus menunjuk shot sebelumnya, bukan ${dari}`);
      if (!sebab?.trim()) gagal.push(`ALUR shot ${k}: sebabnya kosong`);
      if (s !== 'lalu') asal.forEach((d) => dipakai.add(d));
    });
    const kembar = new Map();
    ALUR.forEach(([, , x], i) => {
      const k = kataBersih(x);
      if (k) (kembar.get(k) ?? kembar.set(k, []).get(k)).push(i + 2);
    });
    if (!meta.sengaja?.ulang)
      for (const [k, L] of kembar)
        if (L.length > 1) gagal.push(`ALUR shot ${L.join(', ')}: sebabnya sama persis ("${k}"). Tulis sebab yang khusus untuk tiap shot`);
    const lalu = ALUR.map(([s], i) => (s === 'lalu' ? i + 2 : 0)).filter(Boolean);
    if (lalu.length > 2)
      gagal.push(`${lalu.length} sambungan "lalu" (shot ${lalu.join(', ')}): paling banyak 2. "Lalu" cuma urutan, bukan cerita`);
    for (let k = 1; k < n; k++)
      if (!dipakai.has(k))
        gagal.push(`shot ${k} (detik ${R[k - 1][0]}) tidak menyebabkan apa pun setelahnya: buang, atau buat akibatnya terlihat`);
  }
  // 2. penonton tahu siapa dan mau apa, dari telinga saja
  const ada = C.tokoh && NASKAH.find((q) => new RegExp(`\\b${C.tokoh.replace(/[^\p{L}\p{N} ]/gu, '.')}\\b`, 'iu').test(q[3]));
  if (!C.tokoh?.trim()) gagal.push('CERITA.tokoh kosong: tulis sebutan tokoh utama persis seperti yang diucapkan');
  else if (!ada) gagal.push(`"${C.tokoh}" tidak pernah disebut di naskah`);
  else if (ada[2] > awal(0.2)) gagal.push(`tokoh utama "${C.tokoh}" baru disebut di detik ${ada[2]}: paling lambat detik ${f1(awal(0.2))}`);
  const mau = NASKAH.find((q) => q[0] === C.tujuan);
  if (!mau) gagal.push('CERITA.tujuan harus berisi id kalimat yang menyatakan apa yang dikejar tokoh utama');
  else if (mau[2] > awal(0.25))
    gagal.push(`tujuan tokoh baru diucapkan di detik ${mau[2]} (${mau[0]}): paling lambat detik ${f1(awal(0.25))}`);
  // 3. ancaman tidak menguap, puncak terlihat di dalam shot
  const [siapa, muncul] = C.lawan ?? [];
  if (!siapa || !muncul?.length) gagal.push('CERITA.lawan kosong: tulis [siapa, [nomor shot tempat dia atau kekuatannya terlihat]]');
  else {
    const z = habis(Math.max(...muncul) - 1);
    if (z < D * 0.6)
      gagal.push(`${siapa} terakhir terlihat di detik ${f1(z)}, padahal filmnya ${D} detik: ancaman harus masih terasa menjelang puncak`);
  }
  const [tp, ubah] = C.puncak ?? [],
    S = SHOTS ?? takeDari({ meta, ADEGAN, PINDAH }) ?? R.map(([a], i) => ['', a, habis(i)]);
  if (!(tp > 0 && tp < D) || !ubah?.trim()) gagal.push('CERITA.puncak kosong: tulis [detik, perubahan yang terlihat mata]');
  else if (S.length) {
    const [, a, b] = S.find(([, x, y]) => tp >= x && tp < y) ?? S.at(-1);
    if (tp - a < 0.8 || b - tp < 0.8)
      gagal.push(
        `puncak di detik ${tp} menempel di sambungan: perubahannya terjadi di sela gambar. Tampilkan sebelum, saat, dan sesudahnya dalam satu take`,
      );
    if (D - tp > D * 0.22)
      (D >= 40 && D - tp > D * 0.3 ? gagal : saran).push(
        `${f1(D - tp)} detik setelah puncak: penutupnya kendur, paling lama ${f1(D * 0.22)}. Geser puncaknya ke belakang atau pangkas penutupnya`,
      );
  }
  // 4. narator menuntun menyeberangi cut
  const N = NASKAH.filter((q) => q[1] === 'narator');
  if (NASKAH.length >= 6 && !meta.tanpaNarator) {
    const k = N.length / NASKAH.length;
    if (k < 0.6) gagal.push(`narator cuma ${N.length} dari ${NASKAH.length} kalimat: minimal 60%, supaya ada satu suara yang menuntun`);
    N.forEach((q, i) => {
      const j = (N[i + 1]?.[2] ?? q[2]) - q[2];
      if (j > 10) gagal.push(`narator diam ${f1(j)} detik setelah ${q[0]} (detik ${q[2]}): paling lama 10`);
    });
    if (ADEGAN) {
      const buta = ADEGAN.flatMap(([a, tempat], i) => {
        if (!i || ADEGAN[i - 1][1] === tempat) return [];
        const q = NASKAH.find((x) => x[2] >= a - 1.5 && x[2] < habis(i) && (x[2] >= a || x[1] === 'narator'));
        return q && q[1] !== 'narator' ? [`${tempat} (detik ${a})`] : [];
      });
      if (buta.length > 1)
        gagal.push(
          `${buta.length} tempat baru dibuka dialog, bukan narator: ${buta.join(', ')}. Paling banyak 1, karena penonton belum tahu kenapa ada di sana`,
        );
    }
  }
  // 5. tempat dan irama
  if (ADEGAN && meta.tempo !== 'pelan' && n >= 8) {
    const kali = {};
    ADEGAN.forEach(([, t]) => {
      kali[t] = (kali[t] ?? 0) + 1;
    });
    const sekali = Object.keys(kali).filter((t) => kali[t] === 1);
    if (sekali.length > 3)
      gagal.push(
        `${sekali.length} tempat cuma disinggahi satu shot: ${sekali.join(', ')}. Paling banyak 3; gabungkan, buang, atau kembali ke sana`,
      );
    const p = R.map(([a], i) => habis(i) - a),
      beda = Math.max(...p) / Math.min(...p);
    if (beda < 1.5) gagal.push(`shot terpanjang cuma ${beda.toFixed(2)} x yang terpendek: irama rata seperti slide, minimal 1,5 x`);
    let r = 1,
      m = 1;
    p.forEach((x, i) => {
      r = i && Math.abs(x - p[i - 1]) < 0.11 ? r + 1 : 1;
      m = Math.max(m, r);
    });
    if (m > 3) gagal.push(`${m} shot berturut-turut sama panjang: paling banyak 3`);
  }
  return { gagal, saran };
}
/** Take = shot berturut-turut di tempat yang sama, dibelah hanya oleh PINDAH. Dipakai kalau SHOTS belum ada (naskah yang belum digambar). */
const takeDari = ({ meta, ADEGAN, PINDAH = [] }) => {
  if (!ADEGAN?.length) return null;
  const A = ADEGAN.filter(([t, tempat], i) => !i || ADEGAN[i - 1][1] !== tempat || PINDAH.some((p) => Math.abs(p[0] - t) < 1e-3));
  return A.map(([a, tempat], i) => [tempat, a, A[i + 1]?.[0] ?? meta.duration]);
};
// Sambungan gambar. Permintaan pembuat film setelah melihat film yang terlalu sering dipotong: ganti tempat = dissolve pendek yang dijembatani, tempat sama = long take, potongan keras cuma untuk kejutan.
/** Pindah yang memakai waktu. 'lebur' bawaan; kain, sobek, bentuk memakai bahan diorama (engine/pindah.js). */
const LEMBUT = ['lebur', 'kain', 'sobek', 'bentuk'];
export function periksaPindah({ meta, ADEGAN, SHOTS, PINDAH }) {
  const gagal = [],
    saran = [],
    D = meta.duration,
    sama = (x, y) => Math.abs(x - y) < 1e-3;
  if (!ADEGAN && !SHOTS) return { gagal, saran };
  const ganti = (ADEGAN ?? []).filter(([, t], i) => i && ADEGAN[i - 1][1] !== t).map((a) => a[0]),
    P = PINDAH ?? [],
    batas = (SHOTS ?? []).slice(1).map((s) => s[1]);
  const kurang = ganti.filter((t) => !P.some((p) => sama(p[0], t)));
  if (kurang.length)
    gagal.push(
      `${kurang.length} ganti tempat belum ditulis di PINDAH: detik ${kurang.join(', ')}. Tulis [detik, 'lebur', apa yang disamakan]`,
    );
  const liar = batas.filter((t) => !ganti.some((g) => sama(g, t)) && !P.some((p) => sama(p[0], t)));
  if (liar.length)
    gagal.push(`${liar.length} potongan di tempat yang sama: detik ${liar.join(', ')}. Jadikan long take, kameranya yang bergerak`);
  for (const [t, jenis, jembatan, lama = jenis === 'lebur' ? 0.5 : 0.7] of P) {
    const g = ganti.some((x) => sama(x, t));
    if (![...LEMBUT, 'potong'].includes(jenis)) {
      gagal.push(`PINDAH detik ${t}: "${jenis}" tidak dikenal, pakai ${LEMBUT.join(', ')}, atau potong`);
      continue;
    }
    if (ADEGAN && !ADEGAN.some((a) => sama(a[0], t))) gagal.push(`PINDAH detik ${t} tidak ada di ADEGAN`);
    if (!jembatan?.trim())
      gagal.push(
        `PINDAH detik ${t}: ${jenis !== 'potong' ? 'tulis bentuk, letak, atau gerak apa yang disamakan di kedua gambar' : 'tulis kejutan apa yang membenarkan potongan keras'}`,
      );
    if (jenis !== 'potong' && !g)
      gagal.push(`${jenis} di detik ${t} padahal tempatnya sama: tokohnya akan terlihat dobel. Pakai gerak kamera`);
    if (jenis !== 'lebur' && jenis !== 'potong' && (lama < 0.5 || lama > 0.8))
      gagal.push(`${jenis} di detik ${t} selama ${lama} detik: pakai 0,5 sampai 0,8`);
    if (jenis === 'lebur' && (lama < 0.3 || lama > 0.8))
      gagal.push(
        `${jenis} di detik ${t} selama ${lama} detik: pakai 0,3 sampai 0,8. Lebih lama terasa lambat, lebih pendek terbaca sebagai potongan`,
      );
  }
  const keras = P.filter((p) => p[1] === 'potong');
  if (keras.length > 3) gagal.push(`${keras.length} potongan keras (detik ${keras.map((p) => p[0]).join(', ')}): paling banyak 3 per film`);
  if (D >= 40 && ganti.length > D / 6)
    gagal.push(
      `${ganti.length} kali ganti tempat dalam ${D} detik: paling banyak ${Math.floor(D / 6)}. Dissolve tidak menolong film yang terus berpindah; gabungkan kejadian di tempat yang sama`,
    );
  const T = takeDari({ meta, ADEGAN, PINDAH }) ?? [];
  T.forEach(([n, a, b]) => {
    if (b - a < 2) gagal.push(`take "${n}" di detik ${a} cuma ${f1(b - a)} detik: minimal 2, supaya dua sambungan tidak bertumpuk`);
  });
  return { gagal, saran };
}
/** Yang tidak bisa dinilai alat: narasi saja, lalu rantai "karena". Dibaca keras oleh orang atau model yang belum melihat gambarnya. */
export const bacaKeras = (F) => {
  const R = baris(F),
    kal = F.NASKAH ?? [],
    w = kal.reduce((s, q) => s + q[3].trim().split(/\s+/).length, 0);
  return [
    '',
    'BACA KERAS (narator saja, tanpa gambar)',
    '  ' +
      kal
        .filter((q) => q[1] === 'narator')
        .map((q) => q[3])
        .join(' '),
    '',
    'RANTAI',
    `  1. ${R[0]?.[2] ?? ''}`,
    ...(F.ALUR ?? []).map(([s, d, x], i) => `  ${i + 2}. ${s.toUpperCase()} (dari ${[d].flat().join(' dan ')}): ${x}`),
    '',
    ...(F.PINDAH?.length
      ? [
          'PINDAH TEMPAT',
          ...F.PINDAH.map(([t, j, x, lama]) => `  ${t}  ${j}${j === 'lebur' || lama ? ' ' + (lama ?? 0.5) + ' dtk' : ''}: ${x}`),
          '',
        ]
      : []),
    `UKURAN  ${R.length} shot, ${takeDari(F)?.length ?? F.SHOTS?.length ?? 1} take, ${new Set(R.map((r) => r[1])).size} tempat, ${kal.length} kalimat (${kal.filter((q) => q[1] === 'narator').length} narator), ${w} kata, ${(w / F.meta.duration).toFixed(2)} kata per detik`,
    '',
    'Jawab dari BACA KERAS saja: siapa tokohnya, dia mau apa, siapa yang menghalangi, kenapa dia pindah ke tiap tempat, apa yang akhirnya mengubah semuanya. Satu saja tidak terjawab, naskahnya belum selesai.',
  ].join('\n');
};
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' }, berkas: { type: 'string' } } }),
    f = a.berkas ? resolve(a.berkas) : join(dirname(fileURLToPath(import.meta.url)), '..', 'scenes', `${a.scene}.js`);
  if ((!a.berkas && !/^[\w-]+$/.test(a.scene ?? '')) || !existsSync(f)) {
    console.error('Pakai --scene NAMA yang ada di scenes/');
    process.exit(2);
  }
  const F = await import(pathToFileURL(f)),
    { gagal, saran } = periksa(F);
  for (const g of gagal) console.log('GAGAL  ' + g);
  for (const s of saran) console.log('saran  ' + s);
  if (!F.KARTU)
    console.log('info   film ini belum punya KARTU, jadi alasan tiap shot dan riwayat benda tidak diperiksa (references/sutradara.md)');
  console.log(
    gagal.length
      ? `${gagal.length} hal perlu diperbaiki sebelum menggambar`
      : 'Bentuk naskah lolos. Lolos bukan berarti ceritanya bagus: kerjakan BACA KERAS di bawah, lalu baca gambarnya saja tanpa suara.',
  );
  if (F.RIWAYAT) console.log('\n' + tabelRiwayat(F));
  if (F.NASKAH?.length) console.log(bacaKeras(F));
  process.exit(gagal.length ? 1 : 0);
}
