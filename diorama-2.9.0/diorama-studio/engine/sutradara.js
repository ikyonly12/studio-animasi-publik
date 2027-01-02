// Sutradara: kosakata kartu shot dan pemeriksa murninya. Tanpa three.js, tanpa berkas, jadi bisa dipakai sebelum satu gambar pun ada.
// gagal = kartunya belum menjawab "kenapa shot ini ada" atau datanya bertentangan. tegur = pilihan yang boleh, asal disengaja. Cara mengisi: references/sutradara.md.
export const KENAPA = {
  kenalkan: 'memberi tahu tempat atau tokoh; untuk shot pertama di sebuah tempat',
  ungkap: 'memperlihatkan hal yang belum diketahui penonton',
  ikuti: 'kamera bergerak karena tokohnya bergerak',
  pandang: 'memperlihatkan yang sedang dilihat tokoh',
  reaksi: 'wajah tokoh menjawab kejadian sebelumnya',
  tekan: 'ruang menyempit atau ancaman mendekat',
  kecilkan: 'tokoh tampak kecil di hadapan tempat atau lawannya',
  detail: 'satu benda atau tangan yang menentukan cerita',
  lega: 'ketegangan dilepas sesudah puncak',
};
export const PERAN = {
  pelaku: 'yang bertindak',
  pemicu: 'penyebab kejadian',
  lawan: 'yang menghalangi',
  taruhan: 'yang bisa hilang',
  petunjuk: 'yang memberi tahu penonton',
  tempat: 'yang menjelaskan di mana mereka',
  tanam: 'diperlihatkan sekarang karena penting nanti',
  bayar: 'melunasi benda yang tadi ditanam',
};
export const PILIHAN = {
  kenapa: Object.keys(KENAPA),
  ukuran: ['lebar', 'sedang', 'dekat', 'detail'],
  sudut: ['mata', 'atas', 'bawah', 'tinggi'],
  lensa: ['lebar', 'normal', 'panjang'],
  gerak: ['diam', 'dolly', 'orbit', 'lacak', 'fokus', 'bahu'],
  jarak: ['jauh', 'dekat', 'menempel'],
};
export const SISI = ['kiri', 'tengah', 'kanan'];
const BIDANG = [
    ...Object.keys(PILIHAN),
    'karena',
    'berubah',
    'lihat',
    'serong',
    'sisi',
    'kuasa',
    'benda',
    'emosi',
    'warna',
    'hubungan',
    'reaksi',
    'tukar',
  ],
  WAJIB = ['kenapa', 'karena', 'berubah', 'lihat'];
/** Kata selera: menerangkan perasaan pembuatnya, bukan ceritanya. Boleh muncul asal di kalimat yang sama ada sebab yang konkret. */
export const SELERA =
  /(?<!\p{L})(?:keren|sinematik|sinematis|cinematic|epik|epic|estetik|estetis|aesthetic|cantik|indah|bagus|cakep|mantap|memukau|menakjubkan|dramatis|dramatic|menarik|variasi|variatif|ramai|hiasan|dekorasi|pemanis|wow|cool|nice|beautiful|pretty|stunning|amazing|awesome|gorgeous|interesting|variety|stylish|artistik|artistic|keindahan|modern|moody)(?!\p{L})/giu;
const KOSONG = new Set(
  'supaya biar agar terlihat tampak terasa kelihatan jadi menjadi lebih sangat paling makin semakin sekali banget saja yang dan atau di ke dari untuk dengan ini itu ada karena buat bikin membuat penonton shot gambar adegan kamera film video visual kesan nuansa suasana efek tampilan sudut the a an is are to of for and or in it this that make makes made look looks more very so because feel feels shots scene camera effect mood vibe viewer viewers'.split(
    ' ',
  ),
);
const teks = (s) => String(s ?? '').trim(),
  kataKata = (s) =>
    teks(s)
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [],
  rapi = (s) => kataKata(s).join(' ');
const isi = (s) => kataKata(teks(s).replace(SELERA, ' ')).filter((w) => !KOSONG.has(w));
/** null kalau alasannya berisi; kalau tidak, kalimat yang menerangkan kurangnya. */
export function nilaiAlasan(s) {
  if (!teks(s)) return 'kosong';
  const n = new Set(isi(s)).size,
    h = teks(s).match(SELERA);
  if (n >= 2) return null;
  return h
    ? `cuma berisi selera ("${h[0]}"). Sebut siapa melakukan apa, atau apa yang baru diketahui penonton`
    : `"${teks(s)}" terlalu pendek untuk jadi sebab. Tulis subjek dan kejadiannya`;
}
const daftar = (x) => (x === undefined || x === null ? [] : [x].flat()),
  kunci = (o) => Object.keys(o ?? {}),
  objek = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const akhirShot = ({ meta, ADEGAN }, i) => ADEGAN[i + 1]?.[0] ?? meta.duration,
  shotDi = (F, t) => {
    let i = F.ADEGAN.length - 1;
    while (i > 0 && t < F.ADEGAN[i][0]) i--;
    return i;
  };
const peranDi = (K, b) => daftar(K?.benda?.[b]);

/** Periksa KARTU terhadap ADEGAN dan CERITA. Mengembalikan { gagal, tegur } berisi kalimat. */
export function periksaKartu(F) {
  const gagal = [],
    tegur = [],
    { KARTU, ADEGAN = [], CERITA = {} } = F;
  if (!Array.isArray(KARTU)) return { gagal: ['KARTU harus daftar: satu kartu untuk tiap baris ADEGAN'], tegur };
  const n = KARTU.length;
  if (n !== ADEGAN.length) gagal.push(`KARTU berisi ${n} kartu, padahal ADEGAN ${ADEGAN.length} shot: satu kartu untuk tiap shot`);
  const pernah = new Map(),
    K = KARTU.map((k) => (objek(k) ? k : {}));
  K.forEach((k, i) => {
    const di = `kartu ${i + 1}`;
    for (const b of WAJIB)
      if (!daftar(k[b]).length || daftar(k[b]).some((x) => !teks(x)))
        gagal.push(
          `${di}: ${b} kosong. ${{ kenapa: `Pilih: ${PILIHAN.kenapa.join(', ')}`, karena: 'Tulis kejadian yang menyebabkan shot ini', berubah: 'Tulis apa yang beda di akhir shot', lihat: 'Tulis kunci tokoh atau benda yang harus dilihat penonton' }[b]}`,
        );
    for (const [b, P] of Object.entries(PILIHAN))
      if (k[b] !== undefined && k[b] !== '' && !P.includes(k[b])) gagal.push(`${di}: ${b} "${k[b]}" tidak dikenal. Pilih: ${P.join(', ')}`);
    for (const b of kunci(k))
      if (!BIDANG.includes(b))
        tegur.push(`${di}: bidang "${b}" tidak dikenal, jadi tidak dibaca siapa pun. Yang ada: ${BIDANG.join(', ')}`);
    for (const b of ['karena', 'berubah']) {
      if (!teks(k[b])) continue;
      const m = nilaiAlasan(k[b]);
      if (m) {
        gagal.push(`${di}: ${b} ${m}`);
        continue;
      }
      const r = rapi(k[b]),
        s = [...new Set(isi(k[b]))].sort().join(' ');
      const lama = pernah.get(r) ?? pernah.get('~' + s);
      if (pernah.has(r)) gagal.push(`${di}: ${b} sama persis dengan ${lama}. Tiap shot butuh alasannya sendiri`);
      else if (lama) tegur.push(`${di}: ${b} memakai kata yang sama dengan ${lama}. Pastikan memang kejadian lain`);
      else {
        pernah.set(r, `${di} ${b}`);
        pernah.set('~' + s, `${di} ${b}`);
      }
    }
    for (const b of ['sisi', 'benda'])
      if (k[b] !== undefined && !objek(k[b]))
        gagal.push(`${di}: ${b} harus objek, contoh ${b === 'sisi' ? "{ runa: 'kiri' }" : "{ lentera: 'taruhan' }"}`);
    if (objek(k.sisi))
      for (const [s, v] of Object.entries(k.sisi))
        if (!SISI.includes(v)) gagal.push(`${di}: sisi ${s} "${v}" tidak dikenal. Pilih: ${SISI.join(', ')}`);
    if (objek(k.benda))
      for (const b of kunci(k.benda)) {
        const P = peranDi(k, b),
          salah = P.filter((p) => !(p in PERAN));
        if (!P.length || salah.length)
          gagal.push(`${di}: peran ${b} "${salah.join(', ')}" tidak dikenal. Pilih: ${kunci(PERAN).join(', ')}`);
      }
    if (k.serong !== undefined && !(Number.isFinite(k.serong) && Math.abs(k.serong) <= 90))
      gagal.push(`${di}: serong ${k.serong} harus angka -90 sampai 90 derajat`);
    // alasan yang bisa dibuktikan dari kartunya sendiri
    if (!i && ['reaksi', 'lega', 'pandang'].includes(k.kenapa))
      gagal.push(`${di}: "${k.kenapa}" butuh kejadian sebelumnya, padahal ini shot pertama`);
    if (k.kenapa === 'ikuti' && k.gerak === 'diam')
      gagal.push(`${di}: "ikuti" berarti kameranya bergerak bersama tokoh, padahal gerak "diam"`);
    if (k.kenapa === 'detail' && k.ukuran === 'lebar') gagal.push(`${di}: "detail" tidak terbaca di ukuran lebar. Pakai dekat atau detail`);
    if (k.kenapa === 'kecilkan' && ['dekat', 'detail'].includes(k.ukuran))
      tegur.push(`${di}: "kecilkan" dengan ukuran ${k.ukuran}: tokohnya justru tampak besar`);
    if (k.kenapa === 'reaksi' && k.ukuran === 'lebar') tegur.push(`${di}: reaksi di ukuran lebar: wajahnya sulit terbaca di ponsel`);
    if (k.kenapa === 'kenalkan' && ADEGAN[i] && ADEGAN.slice(0, i).some((a) => a[1] === ADEGAN[i][1]))
      tegur.push(`${di}: "kenalkan" padahal "${ADEGAN[i][1]}" sudah pernah terlihat. Apa yang baru di sana?`);
    if (k.reaksi !== undefined) {
      const [t, siapa, apa] = daftar(k.reaksi);
      if (!Number.isFinite(t) || !teks(siapa) || !teks(apa)) gagal.push(`${di}: reaksi harus [detik, siapa, apa yang dilakukannya]`);
      else if (ADEGAN[i] && !(t >= ADEGAN[i][0] && t < akhirShot(F, i)))
        gagal.push(`${di}: reaksi di detik ${t} berada di luar shot (${ADEGAN[i][0]} sampai ${akhirShot(F, i)})`);
    }
  });
  // kejadian besar harus dijawab wajah
  K.forEach((k, i) => {
    if (['ungkap', 'tekan'].includes(k.kenapa) && !k.reaksi && K[i + 1]?.kenapa !== 'reaksi' && !K[i + 1]?.reaksi)
      gagal.push(
        `kartu ${i + 1}: "${k.kenapa}" tidak dijawab siapa pun. Jadikan shot ${i + 2} "reaksi", atau tulis reaksi: [detik, siapa, apa] di kartu ini`,
      );
  });
  // benda: yang ditanam dibayar, taruhan kembali
  const benda = [...new Set(K.flatMap((k) => (objek(k.benda) ? kunci(k.benda) : [])))];
  let adaTaruhan = false;
  for (const b of benda) {
    const di = (p) => K.flatMap((k, i) => (peranDi(k, b).includes(p) ? [i + 1] : [])),
      T = di('tanam'),
      B = di('bayar'),
      R = di('taruhan'),
      semua = K.flatMap((k, i) => (peranDi(k, b).length ? [i + 1] : []));
    if (T.length && !B.some((x) => x > T[0]))
      tegur.push(`${b} ditanam di shot ${T[0]} tetapi tidak pernah dibayar. Beri peran "bayar" di shot sesudahnya, atau jangan ditanam`);
    if (B.length && !T.some((x) => x < B[0]) && !R.some((x) => x < B[0]))
      tegur.push(`${b} dibayar di shot ${B[0]} tetapi belum pernah ditanam atau dipertaruhkan`);
    if (R.length) {
      adaTaruhan = true;
      if (n > 1 && !semua.some((x) => x > R[0]))
        gagal.push(`${b} dipertaruhkan di shot ${R[0]} lalu tidak pernah muncul lagi. Penonton harus melihat nasibnya`);
      else if (n >= 4 && semua.at(-1) <= n / 2)
        tegur.push(`${b} (taruhan) terakhir terlihat di shot ${semua.at(-1)} dari ${n}: perlihatkan nasibnya menjelang akhir`);
    }
  }
  if (n && !adaTaruhan) tegur.push('belum ada benda berperan "taruhan". Benda apa yang mewakili hal yang bisa hilang?');
  // kontras ukuran
  const U = K.map((k) => PILIHAN.ukuran.indexOf(k.ukuran)),
    ada = U.filter((u) => u >= 0);
  if (ada.length >= 4 && Math.max(...ada) - Math.min(...ada) < 2)
    gagal.push(
      `ukuran cuma ${[...new Set(ada)]
        .sort()
        .map((u) => PILIHAN.ukuran[u])
        .join(' dan ')} sepanjang film: butuh beda minimal dua tingkat, misalnya lebar dan dekat`,
    );
  for (let i = 0, r = 1; i < n; i++) {
    r = i && U[i] >= 0 && U[i] === U[i - 1] ? r + 1 : 1;
    if (r === 3) tegur.push(`shot ${i - 1} sampai ${i + 1} semuanya "${K[i].ukuran}": terasa datar walau isinya bagus`);
  }
  const rel = periksaRelasi(F);
  return { gagal: [...gagal, ...rel.gagal], tegur: [...tegur, ...rel.tegur] };
}

/** Jarak, kuasa, dan hubungan per shot. Yang tidak ditulis diteruskan dari shot sebelumnya. */
export const relasi = (KARTU) => {
  let r = {};
  return KARTU.map((k) => (r = { jarak: k?.jarak ?? r.jarak, kuasa: k?.kuasa ?? r.kuasa, hubungan: k?.hubungan ?? r.hubungan }));
};
/** Blocking harus ikut bergerak saat hubungan berubah: di tiap balikan, dan tiap kali kartu.hubungan berganti. */
export function periksaRelasi(F) {
  const gagal = [],
    tegur = [],
    { KARTU = [], ADEGAN = [], CERITA } = F,
    R = relasi(KARTU),
    sama = (a, b) => a.jarak === b.jarak && a.kuasa === b.kuasa,
    isiR = R.filter((r) => r.jarak || r.kuasa),
    J = PILIHAN.jarak;
  if (!isiR.length) {
    if (CERITA?.lawan?.length && KARTU.length)
      tegur.push('jarak dan kuasa belum diisi di kartu mana pun: siapa yang dominan, dan sedekat apa mereka?');
    return { gagal, tegur };
  }
  R.forEach((r, i) => {
    const l = R[i - 1];
    if (!l) return;
    if (l.hubungan && r.hubungan !== l.hubungan && sama(l, r))
      gagal.push(
        `kartu ${i + 1}: hubungan berubah dari "${l.hubungan}" ke "${r.hubungan}", tetapi jarak dan kuasa tetap. Perlihatkan lewat posisi: mendekat, menjauh, atau bertukar tinggi`,
      );
    if (KARTU[i]?.kenapa === 'tekan' && J.indexOf(r.jarak) >= 0 && J.indexOf(l.jarak) > J.indexOf(r.jarak))
      tegur.push(`kartu ${i + 1}: "tekan" tetapi jaraknya malah melebar dari ${l.jarak} ke ${r.jarak}`);
  });
  if (R.length >= 4 && R.every((r) => sama(r, R[0])))
    gagal.push(
      `jarak (${R[0].jarak ?? '-'}) dan kuasa (${R[0].kuasa ?? '-'}) tidak pernah berubah sepanjang film. Hubungan yang berubah harus terlihat dari letak tokohnya`,
    );
  else if (ADEGAN.length === KARTU.length)
    for (const [t, apa] of CERITA?.balikan ?? []) {
      const i = shotDi(F, t),
        l = R[i - 1],
        r = R[i],
        s = R[i + 1];
      if (!((l && !sama(l, r)) || (s && !sama(r, s))))
        tegur.push(
          `balikan detik ${t} (${apa}) di shot ${i + 1}: jarak dan kuasa sama sebelum dan sesudahnya. Balikan sebaiknya terlihat dari posisi`,
        );
    }
  return { gagal, tegur };
}

/** Benda yang keadaannya "hilang": tidak boleh dipakai lagi sampai RIWAYAT menulis dia kembali. */
const HILANG = /(?<!\p{L})(hilang|lenyap|musnah|habis|tidak ada|tak ada|gone|lost)(?!\p{L})/iu;
const baris = (R, b) => (Array.isArray(R?.[b]) ? R[b].filter(Array.isArray) : []);
/** Keadaan benda di shot ke-s (mulai dari 1): { teks, sejak, sebab } atau null kalau belum ditulis. */
export const keadaan = (RIWAYAT, benda, s) => {
  let k = null;
  for (const [no, x, sebab] of baris(RIWAYAT, benda)) if (no <= s) k = { teks: x, sejak: no, sebab };
  return k;
};
/** RIWAYAT = { benda: [[shot, keadaan, sebab?], ...] }. Sebab boleh dikosongkan kalau kartu, ALUR, atau ADEGAN di shot itu sudah menyebut bendanya. */
export function periksaRiwayat(F) {
  const gagal = [],
    tegur = [],
    { RIWAYAT, KARTU = [], ADEGAN = [], ALUR = [] } = F,
    n = ADEGAN.length || KARTU.length;
  if (RIWAYAT === undefined) {
    if (KARTU.length) tegur.push('RIWAYAT belum ada: tulis keadaan benda dan kostum penting per shot, supaya tidak meloncat');
    return { gagal, tegur };
  }
  if (!objek(RIWAYAT)) return { gagal: ["RIWAYAT harus objek, contoh { lentera: [[1, 'di tangan, menyala']] }"], tegur };
  for (const [b, L] of Object.entries(RIWAYAT)) {
    if (!Array.isArray(L) || !L.length || !L.every((x) => Array.isArray(x))) {
      gagal.push(`RIWAYAT ${b}: harus daftar [[shot, keadaan, sebab?], ...]`);
      continue;
    }
    const sebut = (s) => new RegExp(`(?<!\\p{L})${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:nya)?(?!\\p{L})`, 'iu').test(s ?? '');
    L.forEach(([s, x, sebab], i) => {
      const di = `RIWAYAT ${b} shot ${s}`,
        l = L[i - 1];
      if (!Number.isInteger(s) || s < 1 || s > n) return gagal.push(`${di}: nomor shot harus 1 sampai ${n}`);
      if (!teks(x)) return gagal.push(`${di}: keadaannya kosong`);
      if (l && !(s > l[0])) return gagal.push(`${di}: harus sesudah shot ${l[0]}`);
      if (!l) {
        if (s > 1 && !teks(sebab))
          tegur.push(`${di}: keadaan sebelum shot ini tidak ditulis. Tambahkan baris shot 1, atau sebab kemunculannya`);
        return;
      }
      if (rapi(x) === rapi(l[1])) return tegur.push(`${di}: sama dengan shot ${l[0]}, baris ini bisa dihapus`);
      const saksi = [
        KARTU[s - 1]?.karena,
        KARTU[s - 1]?.berubah,
        KARTU[s - 2]?.berubah,
        daftar(KARTU[s - 1]?.reaksi)[2],
        ADEGAN[s - 1]?.[2],
        ALUR[s - 2]?.[2],
      ];
      if (!teks(sebab) && !saksi.some(sebut))
        gagal.push(
          `${di}: berubah dari "${l[1]}" ke "${x}" tanpa sebab. ${HILANG.test(l[1]) ? 'Benda yang hilang tidak boleh muncul begitu saja. ' : ''}Tulis sebabnya di kolom ketiga`,
        );
    });
  }
  KARTU.forEach((k, i) => {
    for (const b of objek(k?.benda) ? kunci(k.benda) : []) {
      if (!RIWAYAT[b]) {
        if (peranDi(k, b).some((p) => ['taruhan', 'tanam', 'bayar'].includes(p)) && !KARTU.slice(0, i).some((q) => q?.benda?.[b]))
          tegur.push(`${b} penting di shot ${i + 1} tetapi tidak ada di RIWAYAT`);
        continue;
      }
      const s = keadaan(RIWAYAT, b, i + 1);
      if (!baris(RIWAYAT, b).length) continue;
      if (!s) gagal.push(`${b} dipakai di shot ${i + 1}, padahal RIWAYAT baru mulai di shot ${RIWAYAT[b][0]?.[0]}`);
      else if (HILANG.test(s.teks))
        gagal.push(
          `${b} dipakai di shot ${i + 1}, padahal sejak shot ${s.sejak} keadaannya "${s.teks}". Tulis kapan dan bagaimana dia kembali`,
        );
    }
  });
  return { gagal, tegur };
}
/** Semuanya sekaligus. Film tanpa KARTU dan RIWAYAT mengembalikan ada: false dan tidak menilai apa pun. */
export function periksaSutradara(F) {
  if (F.KARTU === undefined && F.RIWAYAT === undefined) return { ada: false, gagal: [], tegur: [] };
  const a = F.KARTU === undefined ? { gagal: [], tegur: [] } : periksaKartu(F),
    b = periksaRiwayat({ ...F, KARTU: Array.isArray(F.KARTU) ? F.KARTU : [] });
  return { ada: true, gagal: [...a.gagal, ...b.gagal], tegur: [...a.tegur, ...b.tegur] };
}

const potong = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n));
/** Tabel riwayat untuk dibaca orang: baris = shot, kolom = benda, titik dua = sama seperti di atasnya, * = berubah di shot ini. */
export function tabelRiwayat({ RIWAYAT, ADEGAN = [], KARTU = [] }, lebar = 46) {
  const B = kunci(RIWAYAT).filter((b) => baris(RIWAYAT, b).length),
    n = ADEGAN.length || KARTU.length;
  if (!B.length || !n) return '';
  const kol = B.map((b) => Math.min(lebar, Math.max(b.length, ...baris(RIWAYAT, b).map((x) => String(x[1]).length + 2))));
  const T = [
    ['shot', ...B],
    ...Array.from({ length: n }, (_, i) => [
      `${i + 1}`,
      ...B.map((b) => {
        const k = keadaan(RIWAYAT, b, i + 1);
        return !k ? '-' : k.sejak === i + 1 ? (i ? '* ' : '') + k.teks : ':';
      }),
    ]),
  ];
  return [
    'RIWAYAT BENDA (* berubah, : tetap, - belum ada)',
    ...T.map(
      (r) =>
        '  ' +
        r
          .map((x, i) => potong(x, i ? kol[i - 1] : 4))
          .join(' | ')
          .trimEnd(),
    ),
  ].join('\n');
}
/** Satu kartu jadi beberapa kalimat pendek, dipakai papan gerak dan laporan. */
export const ringkas = (k = {}) =>
  [
    [k.kenapa, daftar(k.lihat).length && `lihat ${daftar(k.lihat).join(' dan ')}`].filter(Boolean).join(', '),
    [k.ukuran, k.sudut && `sudut ${k.sudut}`, k.serong && `serong ${k.serong}`, k.lensa && `lensa ${k.lensa}`, k.gerak]
      .filter(Boolean)
      .join(', '),
    k.karena && `Karena: ${k.karena}`,
    k.berubah && `Berubah: ${k.berubah}`,
    Array.isArray(k.reaksi) && `Reaksi ${k.reaksi[0]}: ${k.reaksi[1]} ${k.reaksi[2]}`,
    (k.jarak || k.kuasa) && `Relasi: ${[k.jarak, k.kuasa && `${k.kuasa} berkuasa`].filter(Boolean).join(', ')}`,
    objek(k.benda) &&
      `Benda: ${kunci(k.benda)
        .map((b) => `${b} (${peranDi(k, b).join('+')})`)
        .join(', ')}`,
  ].filter(Boolean);
