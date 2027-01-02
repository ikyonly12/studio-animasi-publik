// Pemeriksa yang meniru mata penonton, bukan kelengkapan formulir. Semua angka berasal dari pengukuran kamera per dua frame.
// Dipakai pratinjau (per shot) dan siap (seluruh film). Arti tiap angka: docs/MUTU.md.
export const BATAS = {
  bicaraTampak: 0.5,
  mukaBicara: 0.1,
  badanBicara: 0.35,
  porsiPunggung: 0.25,
  hilang: 0.3,
  lapis: 3,
  tepi: 0.26,
  bedaTubuh: 3,
  irama: 3,
  detik: [60, 70],
};
const rata = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0),
  tengah = (L) => [...L].sort((a, b) => a - b)[L.length >> 1] ?? 0;
// U = [{ t, muka: { rig: ukuran } }], t detik sejak awal shot. ucap = [{ rig, dari, sampai }] detik sejak awal shot
export function ringkasMata(U, ucap = []) {
  const o = { orang: {}, ruang: null, ucap: [] },
    R = [];
  for (const { muka } of U)
    for (const [r, m] of Object.entries(muka)) {
      if (m.ruang) R.push(m.ruang);
      (o.orang[r] ??= []).push(m);
    }
  for (const [r, L] of Object.entries(o.orang)) {
    const ada = L.filter((m) => m.badan > 0.02 && m.layar > 0);
    o.orang[r] = {
      ada: +(ada.length / L.length).toFixed(3),
      punggung: +(ada.filter((m) => m.hadap < 0).length / L.length).toFixed(3),
      hilang: +(L.filter((m) => m.layar < 0.25).length / L.length).toFixed(3),
      muka: +Math.max(0, ...ada.filter((m) => m.hadap > 0.2).map((m) => m.tinggi)).toFixed(3),
      badan: +tengah(ada.map((m) => m.badan)).toFixed(3),
      tubuh: L[0].tubuh ?? null,
    };
  }
  for (const u of ucap) {
    const L = U.filter((x) => x.t >= u.dari && x.t <= u.sampai)
      .map((x) => x.muka[u.rig])
      .filter(Boolean);
    o.ucap.push({
      id: u.id,
      rig: u.rig,
      detik: +(u.sampai - u.dari).toFixed(2),
      tampak: L.length ? +(L.filter((m) => m.hadap > 0.15 && m.tampak >= 0.4).length / L.length).toFixed(3) : 0,
      muka: +rata(L.map((m) => m.tinggi)).toFixed(3),
      badan: +rata(L.map((m) => m.badan ?? 0)).toFixed(3),
    });
  }
  if (R.length) o.ruang = Object.fromEntries(Object.keys(R[0]).map((k) => [k, +tengah(R.map((x) => x[k])).toFixed(3)]));
  return o;
}
export const ucapanShot = (T, S, cast = []) => {
  const rig = new Map(cast.map((c) => [c.id, c.rig]));
  return (T.lines ?? [])
    .filter((l) => !l.diLuar && !l.voiceOver && rig.get(l.speaker))
    .map((l) => ({
      id: l.id,
      rig: rig.get(l.speaker),
      dari: Math.max(0, (l.in - S.in) / T.fps),
      sampai: Math.min((S.out - S.in) / T.fps, (l.out - S.in) / T.fps),
    }))
    .filter((u) => u.sampai - u.dari > 0.15);
};
export function periksaShot(S, m) {
  const G = [];
  for (const u of m.ucap) {
    const pct = (x) => Math.round(x * 100) + '%';
    if (u.detik < 0.3) continue;
    if (u.tampak < BATAS.bicaraTampak)
      G.push(
        `${u.rig} mengucapkan ${u.id} tetapi mukanya hanya terlihat ${pct(u.tampak)} waktu ucapan (minimal ${pct(BATAS.bicaraTampak)}). Pindahkan kamera ke depan mukanya, atau pindahkan kalimatnya ke shot yang memperlihatkan muka`,
      );
    else if (u.muka < BATAS.mukaBicara && u.badan < BATAS.badanBicara)
      G.push(
        `${u.rig} terlalu kecil saat mengucapkan ${u.id}: kepala ${pct(u.muka)}, badan ${pct(u.badan)} tinggi layar (minimal kepala 10% atau badan 35%). Dekatkan kamera`,
      );
  }
  const on = S.motivasi?.camera?.on,
    p = m.orang[on];
  if (p && p.hilang > BATAS.hilang && !S.motivasi.camera.cover)
    G.push(
      `${on} adalah pusat kamera tetapi mukanya di luar layar ${Math.round(p.hilang * 100)}% waktu. Pakai kamera ikuti(), atau ganti camera.on`,
    );
  return G;
}
// Beda badan dua tokoh, tanpa menghitung warna
export function bedaTubuh(a, b) {
  const J = (k, r) => Math.abs(a[k] - b[k]) / Math.max(a[k], b[k]) >= r;
  return [
    J('tinggi', 0.12) && 'tinggi',
    J('gemuk', 0.15) && 'gemuk',
    (J('kepala', 0.12) || J('porsi', 0.15)) && 'kepala',
    a.rambut !== b.rambut && 'rambut',
    a.pakaian !== b.pakaian && 'pakaian',
    a.umur !== b.umur && 'umur',
  ].filter(Boolean);
}
export function periksaFilm(T, M, q) {
  const G = [],
    W = [],
    hero = M?.hero ?? 'kuas-arsy',
    data = T.shots.map((S) => ({ S, m: q[S.id]?.mata })),
    kurang = data.filter((x) => !x.m).map((x) => x.S.id);
  if (kurang.length) return { G: [`ukuran mata belum ada untuk ${kurang.join(', ')}; jalankan pratinjau --semua 1`], W };
  const izin = (o, k) =>
    String(o?.[k] ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length >= 6;
  // 1. Kembar
  const C = {};
  for (const { m } of data) for (const [r, p] of Object.entries(m.orang)) if (p.tubuh && p.ada > 0) C[r] = p.tubuh;
  const N = Object.keys(C);
  N.forEach((a, i) =>
    N.slice(i + 1).forEach((b) => {
      const d = bedaTubuh(C[a], C[b]);
      if (d.length < BATAS.bedaTubuh && !izin(M?.kembar, `${a}+${b}`))
        G.push(
          `${a} dan ${b} kembar: hanya beda ${d.join(', ') || 'warna'}. Butuh ${BATAS.bedaTubuh} dari tinggi, gemuk, kepala, rambut, pakaian, umur. Ubah sosok, bukan catnya`,
        );
    }),
  );
  // 2. Ruang kosong, dinilai dari shot terbaik tiap tempat
  const tempat = Map.groupBy(data, (x) => x.S.set);
  for (const [set, L] of tempat) {
    const R = L.map((x) => x.m.ruang).filter(Boolean),
      lama = L.reduce((n, x) => n + x.S.out - x.S.in, 0) / T.fps;
    if (lama < 2) continue;
    const lapis = Math.max(0, ...R.map((x) => x.lapis)),
      tepi = Math.max(0, ...R.map((x) => x.tepi)),
      warga = new Set(
        L.flatMap((x) =>
          Object.entries(x.m.orang)
            .filter(([r, p]) => r !== hero && p.ada > 0.3)
            .map(([r]) => r),
        ),
      );
    if (!R.length) {
      G.push(`tempat "${set}" tidak terukur; bangun lewat S.set dan tampilkan minimal satu tokoh`);
      continue;
    }
    if (lapis < BATAS.lapis)
      G.push(
        `tempat "${set}" datar: hanya ${lapis} lapis kedalaman berisi benda. Isi dekat kamera, di sekitar tokoh, di belakangnya, dan jauh`,
      );
    if (tepi < BATAS.tepi)
      G.push(
        `tempat "${set}" kosong: tepi benda ${Math.round(tepi * 100)}% layar di shot terbaiknya (minimal ${Math.round(BATAS.tepi * 100)}%; satu meja dan satu jendela baru 20%). Tambah benda khas tempat itu, bukan tekstur`,
      );
    if (!warga.size && !izin(M?.sepi, set))
      G.push(
        `tempat "${set}" tidak berpenghuni. Tambah orang yang sedang mengerjakan sesuatu, atau tulis misi.sepi["${set}"] kenapa tempat ini harus sepi`,
      );
  }
  const polos = data.filter(({ S, m }) => m.ruang && m.ruang.lapis < 2 && m.ruang.tepi < 0.06 && !izin(M?.polos, S.id)).map((x) => x.S.id);
  if (polos.length)
    G.push(
      `latar polos di ${polos.join(', ')}: di belakang tokoh cuma satu bidang. Putar kamera ke sisi ruang yang berisi, atau isi sisi itu`,
    );
  // 3. Punggung sepanjang film
  const total = T.totalFrames,
    punggung = data.reduce((n, { S, m }) => n + (m.orang[hero]?.punggung ?? 0) * (S.out - S.in), 0) / total;
  if (punggung > BATAS.porsiPunggung)
    G.push(`${hero} membelakangi kamera ${Math.round(punggung * 100)}% film (maksimal ${BATAS.porsiPunggung * 100}%)`);
  // 4. Irama: empat shot berurutan sama panjang terasa seperti metronom
  let sama = 1;
  T.shots.forEach((S, i) => {
    const d = S.out - S.in,
      e = i ? T.shots[i - 1].out - T.shots[i - 1].in : -99;
    sama = Math.abs(d - e) <= 0.25 * T.fps ? sama + 1 : 1;
    if (sama === BATAS.irama + 1)
      G.push(`irama rata: ${sama} shot berurutan sampai ${S.id} sama panjang. Perpendek saat aksi, perpanjang saat keputusan`);
  });
  // 5. Durasi, pembuka, puncak
  const detik = total / T.fps;
  if (detik >= 40 && (detik < BATAS.detik[0] || detik > BATAS.detik[1]))
    G.push(`durasi ${detik.toFixed(1)} detik; harus ${BATAS.detik.join(' sampai ')}`);
  if (data[0]) {
    const p = data[0].m.orang[hero];
    if (!p || p.muka < 0.1) G.push(`pembuka ${data[0].S.id} tidak memperlihatkan muka ${hero} dengan jelas (kepala minimal 10% layar)`);
  }
  if (detik >= 40) {
    const P = T.shots.find((s) => s.id === M?.puncak);
    if (!P) G.push('misi.puncak harus berisi id shot keputusan paling menentukan');
    else {
      const m = q[P.id].mata,
        h = m.orang[hero];
      if (!h || h.badan < 0.35)
        G.push(
          `puncak ${P.id}: ${hero} hanya ${Math.round((h?.badan ?? 0) * 100)}% tinggi layar. Keputusan puncak harus terbaca di ponsel`,
        );
      if (P.out - P.in < T.fps * 1.5) G.push(`puncak ${P.id} hanya ${((P.out - P.in) / T.fps).toFixed(1)} detik; beri waktu untuk dibaca`);
    }
    for (const r of M?.route ?? []) {
      const s = T.shots.find((x) => x.id === r.shot);
      if (s && !(s.kontak?.length || Object.keys(s.titik ?? {}).length)) W.push(`${s.id}: hambatan tanpa titik kontak terdaftar`);
      if (
        String(r.bekas ?? '')
          .trim()
          .split(/\s+/)
          .filter(Boolean).length < 3
      )
        G.push(`${r.shot}: isi bekas, yaitu apa yang berubah di tempat itu karena aksi ini dan tetap terlihat sesudahnya`);
    }
  }
  return { G: [...new Set(G)], W };
}
