// node tools/ragam.mjs --scene X [--format portrait|landscape] : apakah kameranya itu-itu saja? Dihitung dari camera(t) dan KARTU, tanpa GL dan tanpa render, selesai dalam sekejap.
// "muka" = tinggi muka boneka dewasa di titik sasaran kamera dibagi tinggi layar. Kalau tokohnya jauh di depan atau di belakang titik sasaran, angkanya meleset; yang dinilai adalah pilihan kameranya.
import { parseArgs } from 'node:util';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tulisAman, bacaJson } from './awasi.mjs';
import { ukur, UKURAN, LENSA, SERONG, TUBUH, garis } from '../engine/kamera.js';
const URUT = ['jauh', 'lebar', 'sedang', 'dekat', 'detail'],
  rata = (L) => L.reduce((a, b) => a + b, 0) / (L.length || 1),
  tengah = (L) => [...L].sort((a, b) => a - b)[L.length >> 1],
  porsi = (L, f) => L.filter(f).length / (L.length || 1),
  persen = (x) => `${Math.round(x * 100)}%`;
/** Nama ukuran dari tinggi muka di layar; batasnya di tengah-tengah UKURAN. */
export const kelas = (m, tegak = true) => {
  const k = tegak ? 0 : 1,
    T = Object.entries(UKURAN).map(([n, u]) => [n, u.muka[k]]);
  if (m < T[0][1] * 0.6) return 'jauh';
  for (let i = 0; i < T.length - 1; i++) if (m < (T[i][1] + T[i + 1][1]) / 2) return T[i][0];
  return 'detail';
};
export const lensaDari = (fov) =>
  fov > (LENSA.lebar.fov + LENSA.normal.fov) / 2 ? 'lebar' : fov < (LENSA.panjang.fov + LENSA.normal.fov) / 2 ? 'panjang' : 'normal';
/** { shot: [...], semua: {...}, tegur: [kalimat] }. mod = isi berkas adegan: camera, ADEGAN atau SHOTS, meta, KARTU opsional. */
export function ragam(mod, { tegak = true, langkah = 0.1 } = {}) {
  const { camera, ADEGAN, SHOTS, meta, KARTU } = mod;
  if (typeof camera !== 'function') throw new Error('Film ini tidak mengekspor camera(t)');
  const tall = /\btall\b/.test(String(camera).split('=>')[0]),
    cam = (t) => (tall ? camera(t, tegak) : camera(t));
  const G = ADEGAN ? ADEGAN.map(([a, tempat], i) => [`${i + 1}-${tempat}`, a, ADEGAN[i + 1]?.[0] ?? meta.duration]) : SHOTS,
    tegur = [],
    semua = [],
    catatan = [];
  const shot = G.map(([nama, a, b], i) => {
    const L = [];
    for (let t = a + 0.02; t < b - 0.01; t += langkah) {
      const v = cam(t),
        u = ukur(v);
      L.push({
        t,
        m: TUBUH.tinggiMuka / u.gambar,
        serong: u.serong,
        tinggi: u.tinggi,
        fov: v.fov ?? 28,
        gambar: u.gambar,
        pos: v.pos,
        at: v.at,
      });
    }
    semua.push(...L);
    let jalan = 0,
      ayun = 0,
      diam = 0;
    for (let k = 1; k < L.length; k++) {
      const p = L[k - 1],
        q = L[k],
        d = Math.hypot(...q.pos.map((x, c) => x - p.pos[c]), ...q.at.map((x, c) => x - p.at[c])) / q.gambar / (q.t - p.t);
      jalan += d * (q.t - p.t);
      ayun += Math.abs(q.serong - p.serong);
      if (d < 0.01) diam++;
    }
    const m = L.map((x) => x.m),
      s = L.map((x) => x.serong),
      k = KARTU?.[i],
      muka = tengah(m),
      o = {
        nama,
        a,
        b,
        muka,
        mukaAwal: m[0],
        mukaAkhir: m.at(-1),
        ukuran: kelas(muka, tegak),
        serong: tengah(s),
        ayun,
        tinggi: tengah(L.map((x) => x.tinggi)),
        fov: tengah(L.map((x) => x.fov)),
        diam: diam / Math.max(1, L.length - 1),
        jalan,
      };
    o.lensa = lensaDari(o.fov);
    // ukuran detail tidak dibandingkan: bisa berarti benda kecil
    if (k && !mod.SHOT?.[i]?.aksi) {
      const masuk = new Set([kelas(m[0], tegak), kelas(m.at(-1), tegak), o.ukuran]);
      if (k.ukuran && k.ukuran !== 'detail' && !masuk.has(k.ukuran))
        tegur.push(`${nama}: kartu bilang ukuran ${k.ukuran}, kameranya ${[...masuk].join(' ke ')}`);
      if (typeof k.serong === 'number' && Math.min(...s.map((x) => Math.abs(x - k.serong))) > 8)
        tegur.push(
          `${nama}: kartu bilang serong ${k.serong}, kameranya ${Math.round(Math.min(...s))} sampai ${Math.round(Math.max(...s))}`,
        );
      if (k.lensa && Object.hasOwn(LENSA, k.lensa) && !L.some((x) => lensaDari(x.fov) === k.lensa))
        tegur.push(`${nama}: kartu bilang lensa ${k.lensa}, fov-nya ${Math.round(o.fov)}`);
      if (k.gerak === 'diam' && o.jalan > 0.12)
        tegur.push(`${nama}: kartu bilang kamera diam, padahal bergeser ${persen(o.jalan)} tinggi gambar`);
      if (['dolly', 'orbit', 'lacak'].includes(k.gerak) && o.jalan < 0.06 && Math.abs(Math.log(o.mukaAkhir / o.mukaAwal)) < 0.06)
        tegur.push(`${nama}: kartu bilang ${k.gerak}, kameranya hampir diam`);
      else if (k.gerak === 'orbit' && ayun < 6)
        tegur.push(`${nama}: kartu bilang orbit, kameranya cuma berputar ${ayun.toFixed(0)} derajat`);
    }
    return o;
  });
  const S = semua.map((x) => x.serong),
    T = semua.map((x) => x.tinggi),
    K = semua.map((x) => kelas(x.m, tegak)),
    fov = semua.map((x) => x.fov),
    sebar = Object.fromEntries(URUT.map((n) => [n, porsi(K, (x) => x === n)])),
    ayat = (L) => Math.max(...L) - Math.min(...L),
    simpang = (L) => {
      const r = rata(L);
      return Math.sqrt(rata(L.map((x) => (x - r) ** 2)));
    };
  const total = {
    ukuran: sebar,
    serongMedian: tengah(S.map(Math.abs)),
    serongMaks: Math.max(...S.map(Math.abs)),
    serongSimpang: simpang(S),
    lurus: porsi(S, (x) => Math.abs(x) < 5),
    tinggiRentang: ayat(T),
    fovRentang: ayat(fov),
    muka35: porsi(semua, (x) => x.m > 0.35),
  };
  const pendek = G.length < 4,
    besar = Object.entries(sebar).sort((a, b) => b[1] - a[1])[0];
  if (!pendek && besar[1] > (mod.SHOT?.some((s) => s.aksi?.length) ? 0.75 : 0.68))
    tegur.push(`${persen(besar[1])} durasi berukuran ${besar[0]}: ganti beberapa shot jadi ukuran lain`);
  if (total.lurus > 0.6)
    tegur.push(
      `${persen(total.lurus)} durasi kamera menghadap lurus (serong di bawah 5 derajat): beri serong 10 sampai ${SERONG.polos} di shot berelasi dan ancaman`,
    );
  if (total.serongMaks > SERONG.putar + 5)
    tegur.push(
      `serong sampai ${Math.round(total.serongMaks)} derajat: boneka kartu gepeng di atas ${SERONG.polos} (${SERONG.putar} dengan putarHadap)`,
    );
  if (total.tinggiRentang < 12)
    tegur.push(`tinggi kamera hanya berubah ${total.tinggiRentang.toFixed(0)} derajat: tidak ada yang tampak berkuasa atau terancam`);
  if (total.fovRentang < 4) tegur.push(`satu lensa saja (fov ${Math.round(fov[0])}): pakai lebar untuk terancam, panjang untuk intim`);
  if (total.muka35 < 0.1)
    tegur.push(`muka di atas 35% layar hanya ${persen(total.muka35)} durasi: beri penonton wajah di saat tokoh memutuskan`);
  if (sebar.dekat + sebar.detail > 0.55) tegur.push(`${persen(sebar.dekat + sebar.detail)} durasi dekat: yang dekat terus kehilangan arti`);
  for (let i = 2; i < shot.length; i++) {
    const [p, q, r] = [shot[i - 2], shot[i - 1], shot[i]];
    if (
      p.ukuran === q.ukuran &&
      q.ukuran === r.ukuran &&
      Math.max(p.serong, q.serong, r.serong) - Math.min(p.serong, q.serong, r.serong) < 6 &&
      Math.max(p.tinggi, q.tinggi, r.tinggi) - Math.min(p.tinggi, q.tinggi, r.tinggi) < 6
    )
      tegur.push(`${p.nama}, ${q.nama}, ${r.nama}: tiga shot berturut-turut ${r.ukuran} dari arah yang sama`);
  }
  // Urutan yang berputar: blok 2 sampai 4 shot yang sama terulang tiga kali (lebar-sedang-dekat, lebar-sedang-dekat, ...). Tiap shot beda dari tetangganya, jadi pemeriksa di atas tidak melihatnya.
  const serupa = (p, q) =>
    p.ukuran === q.ukuran && p.lensa === q.lensa && Math.abs(p.serong - q.serong) < 6 && Math.abs(p.tinggi - q.tinggi) < 6;
  pola: for (const L of [2, 3, 4])
    for (let i = 0; i + 3 * L <= shot.length; i++) {
      const blok = shot.slice(i, i + L);
      if (blok.every((x) => serupa(x, blok[0]))) continue;
      let n = L;
      while (i + n < shot.length && serupa(shot[i + n], shot[i + n - L])) n++;
      if (n >= 3 * L) {
        const z = shot[i + n - 1];
        tegur.push(
          `${blok[0].nama} sampai ${z.nama} (detik ${blok[0].a.toFixed(1)} sampai ${z.b.toFixed(1)}): urutan ${blok.map((x) => x.ukuran).join('-')} terulang ${Math.floor(n / L)} kali. Kalau bukan ritual yang disengaja, pindahkan saksinya atau saat rahasianya terbuka, bukan lensanya`,
        );
        break pola;
      }
    }
  if (camera.catatan) for (const x of camera.catatan()) (/Dipakai dolly|tangannya berjarak/.test(x) ? tegur : catatan).push(x);
  const gerakTerus = shot.filter((x) => x.diam < 0.05).length;
  if (!pendek && gerakTerus === shot.length)
    tegur.push('kamera tidak pernah berhenti di shot mana pun: diam sebentar supaya gerak berikutnya berarti');
  if (KARTU) tegur.push(...garis(KARTU, ADEGAN).map((x) => x.teks));
  return { shot, semua: total, tegur, catatan };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({ options: { scene: { type: 'string' }, format: { type: 'string', default: 'portrait' } } });
  if (!a.scene) {
    console.error('Pakai --scene NAMA');
    process.exit(2);
  }
  const mod = await import(pathToFileURL(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'scenes', a.scene + '.js'))),
    r = ragam(mod, { tegak: a.format !== 'landscape' }),
    z = (x, n) => String(x).padStart(n);
  console.log(`${'shot'.padEnd(14)}  detik        muka awal>akhir  ukuran  serong  ayun  tinggi  fov  lensa    diam`);
  for (const s of r.shot)
    console.log(
      `${s.nama.padEnd(14)} ${z(s.a.toFixed(1), 5)}-${s.b.toFixed(1).padEnd(5)} ${z(persen(s.mukaAwal), 6)} > ${persen(s.mukaAkhir).padEnd(5)}   ${s.ukuran.padEnd(7)}${z(s.serong.toFixed(0), 6)}${z(s.ayun.toFixed(0), 6)}${z(s.tinggi.toFixed(0), 8)}${z(s.fov.toFixed(0), 5)}  ${s.lensa.padEnd(8)}${z(persen(s.diam), 5)}`,
    );
  const S = r.semua;
  console.log(
    `\nukuran: ${Object.entries(S.ukuran)
      .filter(([, x]) => x)
      .map(([n, x]) => `${n} ${persen(x)}`)
      .join(
        ', ',
      )}\nserong: median ${S.serongMedian.toFixed(1)}, paling jauh ${S.serongMaks.toFixed(1)}; tinggi kamera berubah ${S.tinggiRentang.toFixed(0)} derajat; fov berubah ${S.fovRentang.toFixed(0)}; muka di atas 35% layar ${persen(S.muka35)} durasi\n`,
  );
  // Lintas film: lima shot pembuka dan shot puncak dibandingkan dengan film lain di folder ini. Hanya ringkasannya yang disimpan.
  const berkas = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'out', 'pola-kamera.json'),
    lama = bacaJson(berkas, {}),
    ciri = (L) => L.map((s) => `${s.ukuran}${s.serong < -5 ? '-kiri' : s.serong > 5 ? '-kanan' : ''}`).join(' '),
    P = mod.CERITA?.puncak?.[0],
    pola = { buka: ciri(r.shot.slice(0, 5)), puncak: P === undefined ? null : ciri(r.shot.filter((s) => P >= s.a - 2 && P < s.b + 2)) };
  if (r.shot.length >= 5) {
    for (const [n, q] of Object.entries(lama))
      if (n !== a.scene)
        for (const b of ['buka', 'puncak'])
          if (pola[b] && q[b] === pola[b])
            r.tegur.push(`urutan kamera ${b === 'buka' ? 'lima shot pembuka' : 'di sekitar puncak'} sama dengan film ${n}: ${pola[b]}`);
    tulisAman(berkas, JSON.stringify({ ...lama, [a.scene]: pola }, null, 1));
  }
  for (const x of r.catatan) console.log('catatan', x);
  for (const x of r.tegur) console.log('TEGUR ', x);
  console.log(r.tegur.length ? `${r.tegur.length} teguran. Perbaiki yang tidak sengaja.` : 'Kameranya beragam.');
}
