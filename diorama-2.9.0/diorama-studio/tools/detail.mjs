// Detail yang menentukan cerita harus terbaca di ponsel: jumlah yang disebut naskah, benda taruhan, tanda yang dikenali, perubahan yang dijanjikan.
// SHOT[i].detail = [{ apa: 'yang harus terbaca', lihat: 'nama bagian set, benda, atau tokoh', jumlah: 8, besar: 0.08, pada: 1.2 }]. besar = sisi terbesarnya dibagi sisi yang sama di layar. pada = detik di dalam shot, bawaan tengah shot.
// SHOT[i].tanpaDetail = 'alasan' kalau angka di kutipnya cuma cara bicara.
import * as THREE from 'three';
const ANGKA = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
  sepuluh: 10,
};
const arr = (x) => (x == null ? [] : [x].flat()),
  kata = (s) =>
    String(s ?? '')
      .toLowerCase()
      .match(/[\p{L}\p{N}']+/gu) ?? [];
const TIDUR = /\b(sleep|sleeps|slept|asleep|sleeping|tidur|tertidur|terlelap|unconscious|fainted|pingsan)\b/i,
  MABUK = /\b(drunk|drunken|mabuk)\b/i;
/** Tahap naskah. Jumlah 2 sampai 12 yang disebut kutip wajib bisa dihitung di gambar, sekali saja di seluruh film. */
export function periksaDetail({ SHOT, meta }) {
  const gagal = [],
    saran = [];
  if (!SHOT) return { gagal, saran };
  const punya = SHOT.flatMap((s) => arr(s.detail)),
    sudah = new Set(punya.map((d) => d.jumlah).filter(Boolean)),
    dilihat = new Set();
  if (meta.duration >= 40 && !punya.length)
    gagal.push(
      "belum ada satu detail pun yang dijaga. Pilih 1 sampai 6 hal yang kalau tidak terbaca ceritanya batal, lalu tulis di shotnya: detail: [{ apa: '', lihat: 'nama bagian, benda, atau tokoh', besar: 0.08 }]",
    );
  SHOT.forEach((s, i) => {
    const Q = arr(s.kutip).join(' '),
      no = `shot ${i + 1}`;
    for (const w of kata(Q)) {
      const n = ANGKA[w];
      if (!n || sudah.has(n) || dilihat.has(n) || String(s.tanpaDetail ?? '').trim()) continue;
      dilihat.add(n);
      gagal.push(
        `${no}: naskah menyebut "${w}", tetapi tidak ada yang menjaga jumlahnya terlihat. Tulis detail: [{ apa: '${w} ...', lihat: 'nama bagian', jumlah: ${n} }], atau tanpaDetail: 'alasan' kalau cuma cara bicara`,
      );
    }
    for (const [j, d] of arr(s.detail).entries()) {
      if (!String(d?.apa ?? '').trim() || !d?.lihat) gagal.push(`${no}: detail ${j + 1} butuh apa dan lihat`);
      if (d?.besar !== undefined && !(d.besar >= 0.05 && d.besar <= 1))
        gagal.push(`${no}: detail "${d.apa}" besar ${d.besar}, harus 0.05 sampai 1`);
      if (d?.pada !== undefined && !(d.pada >= 0)) gagal.push(`${no}: detail "${d.apa}" pada harus detik di dalam shot`);
    }
    const e = typeof s.emosi === 'object' && s.emosi ? Object.values(s.emosi) : arr(s.emosi);
    if (TIDUR.test(Q) && !e.includes('tidur') && !e.includes('mabuk') && !s.tanpaDetail)
      gagal.push(
        `${no}: naskah menyebut tidur atau pingsan, tetapi tidak ada tokoh beremosi tidur. Mata terbuka membatalkan artinya: emosi: { nama: 'tidur' }`,
      );
    if (MABUK.test(Q) && !e.includes('mabuk') && !e.includes('tidur') && !s.tanpaDetail)
      gagal.push(`${no}: naskah menyebut mabuk. Pakai emosi: { nama: 'mabuk' }`);
  });
  if (punya.length > 8) saran.push(`${punya.length} detail dijaga. Kalau semua penting, tidak ada yang penting; sisakan enam`);
  return { gagal, saran };
}
/** Tahap gambar: besar di layar, utuh di dalam layar, dan jumlah salinannya. */
export function ukurDetail(film, { SHOT, ADEGAN, meta }) {
  const gagal = [],
    B = new THREE.Box3(),
    v = new THREE.Vector3();
  SHOT.forEach((s, i) => {
    const a = ADEGAN[i][0],
      b = ADEGAN[i + 1]?.[0] ?? meta.duration;
    for (const d of arr(s.detail)) {
      const t = a + Math.min(d.pada ?? (b - a) / 2, b - a - 0.05);
      film.atur(Math.min(Math.round(t * meta.fps), Math.round(meta.duration * meta.fps) - 1));
      const W = film.SET[s.tempat],
        q = film.orang[d.lihat] ?? film.monster?.[d.lihat],
        L = [];
      if (q) L.push(q.root);
      else if (film.benda?.[d.lihat]) L.push(film.benda[d.lihat]);
      else
        W?.scene?.traverse((m) => {
          const k = m.userData.key ?? '';
          if (k.startsWith('set.') && k.endsWith('.' + d.lihat)) L.push(m);
        });
      const no = `shot ${i + 1}`;
      if (!L.length) {
        gagal.push(`${no}: detail "${d.apa}" menunjuk "${d.lihat}" yang tidak ada di tempat ini`);
        continue;
      }
      film.cam.updateMatrixWorld();
      let utuh = 0,
        maks = 0;
      const perlu = d.besar ?? (d.jumlah > 1 ? 0.05 : 0.08);
      for (const o of L) {
        let ada = true;
        for (let p = o; p; p = p.parent) if (!p.visible) ada = false;
        if (!ada) continue;
        let r = o;
        while (r.parent) r = r.parent;
        r.updateMatrixWorld();
        B.setFromObject(o);
        if (B.isEmpty()) continue;
        let x0 = 9,
          x1 = -9,
          y0 = 9,
          y1 = -9,
          blk = false;
        for (const x of [B.min.x, B.max.x])
          for (const y of [B.min.y, B.max.y]) {
            v.set(x, y, (B.min.z + B.max.z) / 2).project(film.cam);
            if (v.z > 1) blk = true;
            x0 = Math.min(x0, v.x);
            x1 = Math.max(x1, v.x);
            y0 = Math.min(y0, v.y);
            y1 = Math.max(y1, v.y);
          }
        if (blk) continue;
        const w = Math.max(0, Math.min(1, x1) - Math.max(-1, x0)) / 2,
          h = Math.max(0, Math.min(1, y1) - Math.max(-1, y0)) / 2,
          bagian = (w * h * 4) / Math.max(1e-6, (x1 - x0) * (y1 - y0)),
          besar = Math.max(w, h);
        maks = Math.max(maks, bagian > 0.5 ? besar : 0);
        if (bagian > 0.5 && besar >= perlu) utuh++;
      }
      const butuh = d.jumlah ?? 1;
      if (utuh < butuh)
        gagal.push(
          butuh > 1
            ? `${no}: "${d.apa}": cuma ${utuh} dari ${butuh} "${d.lihat}" yang terbaca di detik ${t.toFixed(1)}. Rapatkan letaknya, besarkan, atau perlihatkan di shot lebih lebar`
            : `${no}: "${d.apa}" cuma ${(maks * 100).toFixed(1)}% layar di detik ${t.toFixed(1)}, minimal ${(perlu * 100).toFixed(0)}%. Dekatkan kamera (ukuran: 'detail') atau besarkan bendanya`,
        );
    }
  });
  return gagal;
}
