// KAMERA: tulis niatnya (siapa, ukuran, sudut, serong, lensa, sisi), jarak dan sasarannya dihitung. Matematika murni tanpa GL dan tanpa state, jadi frame boleh dirender acak.
// View = { pos, at, fov, ap, sun }, bentuk yang sama dengan camera(t) di film lama; langsung bisa masuk aim() dan studio.render(). Panduan: references/kamera.md.
// Satuan diorama: tokoh dewasa tinggi 2,98, kaki di y 0, muka 1,23. x ke kanan, z ke kamera. fov selalu vertikal.
import { clamp, lerp, smooth, track, easeOut, easeIn } from './util.js';
const R = Math.PI / 180,
  min = (a, b) => a.map((v, i) => v - b[i]),
  tambah = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  pj = (a) => Math.hypot(...a),
  satu = (a) => {
    const l = pj(a) || 1;
    return a.map((v) => v / l);
  },
  silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Ukuran boneka dewasa pada tinggi 2,98: puncak rambut, dagu, tengah muka, tinggi muka, setengah lebar kepala. */
export const TUBUH = { tinggi: 2.98, dagu: 1.61, muka: 2.2, tinggiMuka: 1.23, setengah: 0.7 };
/** muka = tinggi muka dibagi tinggi layar [portrait, landscape]; atas = jarak puncak kepala dari tepi atas; benda = isi layar bila yang dilihat benda. */
export const UKURAN = {
  lebar: { muka: [0.17, 0.2], atas: [0.25, 0.2], benda: 0.12, kabur: 4 },
  sedang: { muka: [0.28, 0.34], atas: [0.18, 0.13], benda: 0.24, kabur: 6.5 },
  dekat: { muka: [0.41, 0.5], atas: [0.13, 0.08], benda: 0.4, kabur: 9 },
  detail: { muka: [0.52, 0.7], atas: [0.07, 0.02], benda: 0.55, kabur: 11 },
};
/** Derajat kamera terhadap muka. + = kamera di atas, menunduk. */
export const SUDUT = { mata: 3, tinggi: 18, atas: 30, bawah: -14 };
/** kabur = pengali kabur latar. Lensa panjang merapatkan latar dan lebih kabur; lensa lebar melegakan ruang dan lebih tajam. */
export const LENSA = { lebar: { fov: 50, kabur: 0.65 }, normal: { fov: 36, kabur: 1 }, panjang: { fov: 24, kabur: 1.3 } };
/** Batas serong boneka kartu, derajat. polos = boneka tetap menghadap +z; putar = boneka ikut diputar dengan putarHadap. */
export const SERONG = { polos: 20, putar: 30, hadap: 30 };
const pilih = (T, k, apa) => {
  if (!Object.hasOwn(T, k)) throw new Error(`${apa} "${k}" tidak ada. Pilihan: ${Object.keys(T).join(', ')}`);
  return T[k];
};

/** Titik dunia ke layar: [x 0 kiri..1 kanan, y 0 atas..1 bawah, jarak ke depan kamera]. */
export function layar(v, p, aspek = 9 / 16) {
  const f = satu(min(v.at, v.pos)),
    r = satu(silang(f, [0, 1, 0])),
    u = silang(r, f),
    d = min(p, v.pos),
    z = dot(d, f),
    t = Math.tan((v.fov * R) / 2) * z;
  return [0.5 + dot(d, r) / (2 * t * aspek), 0.5 - dot(d, u) / (2 * t), z];
}
/** Serong, tinggi (derajat), jarak, dan tinggi gambar di titik sasaran. */
export function ukur(v) {
  const d = min(v.pos, v.at),
    j = pj(d);
  return { serong: Math.atan2(d[0], d[2]) / R, tinggi: Math.asin(d[1] / j) / R, jarak: j, gambar: 2 * Math.tan((v.fov * R) / 2) * j };
}

// pada: { kaki, tinggi? } | { kepala, tinggi? } | [x, y, z] (= kepala) | { titik, tinggi } untuk benda | daftar beberapa subjek
function subjek(p) {
  if (Array.isArray(p)) p = { kepala: p };
  if (p?.titik) {
    const h = p.tinggi ?? 0.8;
    return {
      benda: true,
      puncak: tambah(p.titik, [0, h / 2, 0]),
      dagu: tambah(p.titik, [0, -h / 2, 0]),
      muka: p.titik,
      tm: h,
      w: (p.lebar ?? h) / 2,
    };
  }
  if (!p?.kaki && !p?.kepala)
    throw new Error('bidik: isi pada dengan { kaki: [x, y, z] }, { kepala: [x, y, z] }, { titik, tinggi } untuk benda, atau daftar subjek');
  const T = p.tinggi ?? TUBUH.tinggi,
    s = T / TUBUH.tinggi,
    k = p.kaki ?? tambah(p.kepala, [0, -TUBUH.muka * s, 0]);
  return {
    puncak: tambah(k, [0, T + (p.topi ?? 0), 0]),
    dagu: tambah(k, [0, TUBUH.dagu * s, 0]),
    muka: tambah(k, [0, TUBUH.muka * s, 0]),
    tm: TUBUH.tinggiMuka * s,
    w: TUBUH.setengah * s,
  };
}
// Ruang di atas kepala mengikuti besar muka yang sebenarnya, jadi bingkai yang mundur supaya dua wajah muat tidak menyisakan kaki kosong di bawah.
const ruangAtas = (m, k) => {
  const T = Object.values(UKURAN).map((u) => [u.muka[k], u.atas[k]]);
  return m <= T[0][0]
    ? T[0][1] + 0.5 * (T[0][0] - m)
    : track(
        m,
        T.map(([a, b]) => [a, [b]]),
      )[0];
};
/**
 * Niat ke view. pada = siapa (atau daftar, lalu semua wajah dimuat); ukuran, sudut (nama atau derajat), serong derajat (+ = kamera ke kanan), lensa (nama atau fov), sisi 'kiri'|'tengah'|'kanan' atau pecahan 0..1 letak muka di layar,
 * hadap = arah pandang subjek dalam derajat (+ kanan) supaya ada ruang di depannya, aspek = lebar/tinggi layar. Kartu shot boleh dituang langsung: bidik({ ...KARTU[i], pada }).
 * putar: true kalau boneka diputar dengan putarHadap (serong boleh lebih jauh). jaga = titik wajah lain yang harus tetap terbaca. paksa: true melewati batas serong. Yang diubah diam-diam dicatat di view.catatan.
 */
export function bidik({
  pada,
  ukuran = 'sedang',
  sudut = 'mata',
  serong = 0,
  lensa = 'normal',
  sisi,
  lihat,
  hadap = 0,
  aspek = 9 / 16,
  putar = false,
  paksa = false,
  jaga = [],
  jarakMaks,
  lantai = 0.35,
  isi,
  atas,
  ap,
  sun,
} = {}) {
  const daftar = (Array.isArray(pada) && typeof pada[0] !== 'number' ? pada : [pada]).map(subjek),
    S = daftar[0],
    U = pilih(UKURAN, ukuran, 'ukuran'),
    tegak = aspek < 1 ? 0 : 1,
    catatan = [];
  const L = typeof lensa === 'number' ? { fov: lensa, kabur: clamp(36 / lensa, 0.6, 1.4) } : pilih(LENSA, lensa, 'lensa'),
    batas = putar ? SERONG.putar : SERONG.polos,
    el0 = (typeof sudut === 'number' ? sudut : pilih(SUDUT, sudut, 'sudut')) * R;
  jarakMaks ??= el0 < 0 ? 8 : 13; // kamera rendah yang mundur jauh keluar dari tepi lantai
  if (sisi && typeof sisi === 'object') sisi = sisi[lihat];
  if (typeof sisi === 'string') sisi = pilih({ kiri: 0.36, tengah: 0.5, kanan: 0.64 }, sisi, 'sisi');
  if (!paksa && Math.abs(serong) > batas) {
    catatan.push(
      `serong ${serong} dibatasi ${batas}: boneka kartu mulai gepeng${putar ? '' : '; putar boneka dengan putarHadap lalu isi putar: true'}`,
    );
    serong = Math.sign(serong) * batas;
  }
  let isiLayar = isi ?? (S.benda ? U.benda : U.muka[tegak]),
    gambar = S.tm / isiLayar,
    v;
  const az = serong * R;
  for (let coba = 0; coba < 60; coba++, gambar *= 1.03) {
    let fov = L.fov,
      d = gambar / (2 * Math.tan((fov * R) / 2));
    if (d > jarakMaks) {
      d = jarakMaks;
      fov = (2 * Math.atan(gambar / (2 * d))) / R;
    }
    const jangkar = daftar.reduce((a, q) => tambah(a, q.muka, 1 / daftar.length), [0, 0, 0]);
    let el = el0;
    if (jangkar[1] + d * Math.sin(el) < lantai) el = Math.asin(clamp((lantai - jangkar[1]) / d, -1, 1));
    const pos = tambah(jangkar, [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], d);
    v = { pos, at: jangkar.slice(), fov };
    const w = S.w / (gambar * aspek),
      X = daftar.length > 1 ? 0.5 : clamp(sisi ?? 0.5 - 0.09 * clamp(hadap / 45, -1, 1), Math.min(0.5, w + 0.04), Math.max(0.5, 0.96 - w)),
      Y = atas ?? (S.benda ? 0.45 - isiLayar / 2 : ruangAtas(S.tm / gambar, tegak));
    for (let i = 0; i < 14; i++) {
      const A = daftar.map((q) => layar(v, q.puncak, aspek)),
        x = (Math.min(...A.map((a) => a[0])) + Math.max(...A.map((a) => a[0]))) / 2,
        y = Math.min(...A.map((a) => a[1])),
        f = satu(min(v.at, pos)),
        r = satu(silang(f, [0, 1, 0])),
        u = silang(r, f);
      v.at = tambah(tambah(v.at, r, (x - X) * gambar * aspek), u, (Y - y) * gambar);
      const g = min(v.at, pos);
      v.at = tambah(pos, satu(g), d);
    }
    if (
      daftar.length === 1 ||
      daftar.every((q) => {
        const [x, y] = layar(v, q.muka, aspek),
          b = layar(v, q.dagu, aspek)[1],
          m = q.w / (2 * Math.tan((v.fov * R) / 2) * layar(v, q.muka, aspek)[2] * aspek);
        return x - m > 0.03 && x + m < 0.97 && b < (tegak ? 0.8 : 0.7) && y > 0;
      })
    ) {
      if (coba) catatan.push(`mundur ${Math.round((1.03 ** coba - 1) * 100)}% supaya semua wajah muat`);
      break;
    }
  }
  if (Math.abs(v.fov - L.fov) > 0.5) catatan.push(`lensa ${L.fov} jadi ${v.fov.toFixed(0)} derajat karena jarak dibatasi ${jarakMaks}`);
  const d = layar(v, S.muka, aspek)[2];
  v.ap = ap ?? clamp((U.kabur * L.kabur * (d + 4)) / 4, 6, 34);
  v.sun = sun ?? clamp(4.6 + 0.68 * gambar, 6.5, 12);
  jaga = [...jaga, ...daftar.slice(1).map((q) => q.muka)];
  if (jaga.length) v.ap = jagaTajam(v, S.muka, jaga).ap;
  v.catatan = catatan;
  return v;
}

/** Kabur di titik p saat fokus di f, dibagi tinggi muka di layar. 0,02 mata masih jelas, 0,03 mulai lunak, 0,045 wajah hilang (dilihat di still kerangka). */
export function kabur(v, fokus, p, tinggiMuka = TUBUH.tinggiMuka) {
  const z = layar(v, p)[2],
    zf = layar(v, fokus)[2],
    px = Math.min(13, Math.max(0, (v.ap * Math.abs(z - zf)) / z - 0.8));
  return px / ((720 * tinggiMuka) / (2 * Math.tan((v.fov * R) / 2) * z));
}
/** Kecilkan bukaan supaya semua titik `utama` tetap terbaca walau fokus sedang di tempat lain. Pakai tiap kali fokus pindah dari tokoh utama. maks lebih besar = lebih kabur. */
export function jagaTajam(v, fokus, utama, maks = 0.02) {
  const D = typeof utama[0] === 'number' ? [utama] : utama,
    zf = layar(v, fokus)[2];
  let ap = v.ap;
  for (const p of D) {
    const z = layar(v, p)[2],
      r = Math.abs(z - zf) / z,
      px = (maks * 720 * TUBUH.tinggiMuka) / (2 * Math.tan((v.fov * R) / 2) * z);
    if (r > 1e-6) ap = Math.min(ap, (px + 0.8) / r);
  }
  return { ...v, ap };
}

// Lintasan dicampur dalam ruang putaran (sasaran, serong, tinggi, besar gambar, lensa), jadi kamera melengkung mengitari subjek dan ukuran tokoh tidak bengkak saat lensa berubah.
const jadi = (q, t) => {
  const x = typeof q === 'function' ? q(t) : q;
  return x.pos ? x : bidik(x);
};
const bongkar = (v) => {
  const u = ukur(v);
  return [...v.at, u.serong, u.tinggi, Math.log(u.gambar), Math.log(Math.tan((v.fov * R) / 2)), v.ap ?? 16, v.sun ?? 8, v.roll ?? 0];
};
const susun = ([x, y, z, a, e, g, l, ap, sun, roll]) => {
  const d = Math.exp(g - l) / 2;
  a *= R;
  e *= R;
  return {
    pos: [x + d * Math.sin(a) * Math.cos(e), y + d * Math.sin(e), z + d * Math.cos(a) * Math.cos(e)],
    at: [x, y, z],
    fov: (2 * Math.atan(Math.exp(l))) / R,
    ap,
    sun,
    ...(roll ? { roll } : {}),
  };
};
/** kunci = [[detik, view | isi bidik | (t) => salah satunya], ...] jadi fungsi t => view, mulus melewati kunci (track). Kunci dengan nilai sama berurutan = kamera diam. */
export function lintasan(kunci) {
  if (!kunci?.length) throw new Error('lintasan: butuh paling sedikit satu kunci [detik, view]');
  kunci.forEach(([t], i) => {
    if (i && t <= kunci[i - 1][0]) throw new Error(`lintasan: detik ${t} harus sesudah ${kunci[i - 1][0]}`);
  });
  const tetap = kunci.map(([, q]) => (typeof q === 'function' ? null : bongkar(jadi(q))));
  return (t) => {
    const K = kunci.map(([s, q], i) => [s, tetap[i] ?? bongkar(jadi(q, t))]);
    for (let i = 1; i < K.length; i++) {
      const d = K[i][1][3] - K[i - 1][1][3];
      if (Math.abs(d) > 180) {
        K[i][1] = K[i][1].slice();
        K[i][1][3] -= 360 * Math.round(d / 360);
      }
    }
    return susun(track(t, K));
  };
}
const KURVA = { halus: smooth, masuk: easeIn, keluar: easeOut, rata: (x) => clamp(x) },
  maju = (t, [a, b], kurva) => pilih(KURVA, kurva, 'kurva')(clamp((t - a) / (b - a || 1e-6)));
const campur = (a, b, k) => {
  const A = bongkar(a),
    B = bongkar(b);
  B[3] -= 360 * Math.round((B[3] - A[3]) / 360);
  return susun(A.map((v, i) => lerp(v, B[i], k)));
};
/** Dari a ke b selama [mulai, selesai]. b boleh angka: 1.4 = subjek jadi 40% lebih besar (kamera maju, lensa tetap), 0.8 = mundur. */
export function dolly(a, b, rentang, kurva = 'halus') {
  const A = jadi(a),
    B = typeof b === 'number' ? { ...A, pos: tambah(A.at, min(A.pos, A.at), 1 / b) } : jadi(b);
  return (t) => campur(A, B, maju(t, rentang, kurva));
}
/** Mengitari titik sasaran sebanyak `derajat` (+ = kamera bergerak ke kanan) selama rentang. */
export function orbit(a, derajat, rentang, kurva = 'halus') {
  const A = bongkar(jadi(a));
  return (t) => {
    const q = A.slice();
    q[3] += derajat * maju(t, rentang, kurva);
    return susun(q);
  };
}
/** Mengikuti posisi(t) -> [x, y, z] kaki tokoh. isi = isi bidik tanpa pada. jendela = detik kamera tertinggal; ikut = [x, y, z] pengali (0 = sumbu itu tidak diikuti, patokannya posisi di detik `mulai`). */
export function lacak(posisi, isi = {}, { jendela = 0.5, ikut = [1, 0, 1], mulai = 0, n = 12 } = {}) {
  const p0 = posisi(mulai);
  return (t) => {
    const m = [0, 0, 0];
    let W = 0;
    for (let i = 0; i <= n; i++) {
      const w = Math.sin((Math.PI * (i + 0.5)) / (n + 1)),
        p = posisi(t - (jendela * i) / n);
      W += w;
      for (let c = 0; c < 3; c++) m[c] += w * p[c];
    }
    return bidik({ ...isi, pada: { tinggi: isi.tinggi, topi: isi.topi, kaki: m.map((v, c) => p0[c] + (v / W - p0[c]) * ikut[c]) } });
  };
}
/** Lewat bahu `depan` melihat `lihat` (dua isi pada). sisi = sisi layar orang yang dilihat. Boneka depan harus lebih dekat ke kamera dan memakai tampak belakang (balik: true). */
export function bahu({
  depan,
  lihat,
  sisi = 'kanan',
  ukuran = 'sedang',
  sudut = 'mata',
  lensa = 'normal',
  aspek = 9 / 16,
  mundur = 2.2,
  tepi = 0.13,
  ...o
}) {
  const a = subjek(depan),
    b = subjek(lihat),
    s = sisi === 'kanan' ? 1 : -1,
    pisah = a.muka[2] - b.muka[2];
  if (pisah < 0.5) throw new Error('bahu: boneka depan harus lebih dekat ke kamera (z lebih besar, minimal 0,5) daripada yang dilihat');
  let v,
    serong = 0;
  const jauh = Math.hypot(a.muka[0] - b.muka[0], pisah) + mundur,
    fovU = typeof lensa === 'number' ? lensa : pilih(LENSA, lensa, 'lensa').fov,
    g = b.tm / pilih(UKURAN, ukuran, 'ukuran').muka[aspek < 1 ? 0 : 1],
    fov = Math.min(fovU, (2 * Math.atan(g / (2 * jauh))) / R);
  const buat = (q) => bidik({ pada: lihat, sisi, ukuran, sudut, aspek, lensa: fov, serong: q, jarakMaks: 30, paksa: true, ...o }),
    separuh = (q, x) => x.w / (2 * Math.tan((q.fov * R) / 2) * layar(q, x.muka, aspek)[2] * aspek);
  let target = 0.5,
    lo = -SERONG.putar,
    hi = SERONG.putar;
  for (let i = 0; i < 26; i++) {
    serong = (lo + hi) / 2;
    v = buat(serong);
    {
      const x = layar(v, b.muka, aspek)[0],
        rapat = separuh(v, b) * 0.85 + separuh(v, a);
      target = s > 0 ? Math.min(tepi, x - rapat) : Math.max(1 - tepi, x + rapat);
    }
    if (layar(v, a.muka, aspek)[0] > target) lo = serong;
    else hi = serong;
  }
  const x = layar(v, a.muka, aspek)[0];
  if (Math.abs(x - target) > 0.04)
    v.catatan.push(`bahu: boneka depan jatuh di x ${x.toFixed(2)}, bukan ${target.toFixed(2)}; geser kakinya`);
  if (s > 0 ? x + separuh(v, a) < 0.03 : x - separuh(v, a) > 0.97)
    v.catatan.push('bahu: boneka depan keluar layar, pakai ukuran yang lebih lebar');
  if (Math.abs(serong) > SERONG.polos) v.catatan.push(`serong ${serong.toFixed(0)}: pakai putarHadap untuk kedua boneka`);
  return v;
}
/** Titik fokus di detik t. kunci = [[detik, [x, y, z]], ...]. Dua kunci berjarak 0,3 sampai 0,6 detik = satu perpindahan. */
export const pindahFokus = (t, kunci) => track(t, kunci);
/** Getar benturan: [[detik, kuat 0..1], ...]. Paling besar 3 cm setara boneka dan 0,45 derajat, habis dalam 0,35 detik. Pasang paling akhir; roll ikut dibaca aim(). */
export function getar(v, t, benturan) {
  let x = 0,
    y = 0,
    a = 0;
  for (const [t0, kuat = 1] of benturan) {
    const u = t - t0;
    if (u <= 0 || u >= 0.35) continue;
    const e = clamp(kuat) * Math.exp(-9 * u) * Math.min(1, u / 0.02) * (1 - smooth(u / 0.35));
    y -= 0.045 * e * Math.cos(2 * Math.PI * 8 * u);
    x += 0.022 * e * Math.sin(2 * Math.PI * 11 * u);
    a += 0.45 * e * Math.sin(2 * Math.PI * 6.5 * u);
  }
  if (!x && !y && !a) return v;
  return { ...v, pos: tambah(v.pos, [x, y, 0]), at: tambah(v.at, [x, y, 0]), roll: (v.roll ?? 0) + clamp(a, -0.45, 0.45) * R };
}

/** Yaw radian untuk root.rotation.y supaya kartu boneka di `posisi` menghadap kamera. maks derajat. */
export function putarHadap(v, posisi, maks = SERONG.hadap) {
  return clamp(Math.atan2(v.pos[0] - posisi[0], v.pos[2] - posisi[2]), -maks * R, maks * R);
}
/** Miring ke belakang (radian, untuk root.rotation.x) supaya kartu tidak gepeng saat kamera menunduk lebih dari 12 derajat. Kaki tetap di tempat. Pakai root.rotation.order = 'YXZ' kalau bersama putarHadap. */
export function rebahHadap(v, posisi, maks = 16) {
  const e = Math.atan2(v.pos[1] - posisi[1] - TUBUH.muka, Math.hypot(v.pos[0] - posisi[0], v.pos[2] - posisi[2])) / R;
  return -clamp((e - 12) * 0.9, 0, maks) * R;
}
/** Sisi layar satu titik: 'kiri' | 'tengah' | 'kanan'. */
export const sisiLayar = (v, p, aspek = 9 / 16) => {
  const x = layar(v, p, aspek)[0];
  return x < 0.42 ? 'kiri' : x > 0.58 ? 'kanan' : 'tengah';
};
/** Kamera di sisi mana dari garis a ke b: 1, -1, atau 0 bila hampir tepat di garis. */
export function sisiGaris(v, a, b, tol = 4) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    mx = v.pos[0] - (a[0] + b[0]) / 2,
    mz = v.pos[2] - (a[2] + b[2]) / 2,
    s = (dx * mz - dz * mx) / (Math.hypot(dx, dz) * Math.hypot(mx, mz) || 1);
  return Math.abs(s) < Math.sin(tol * R) ? 0 : Math.sign(s);
}
/** Garis 180 derajat dari KARTU: pasangan tokoh yang bertukar sisi layar antara dua shot berurutan. ADEGAN membuat pergantian tempat tidak dihitung. Tukar yang memang cerita: isi `tukar: 'sebab'` di kartunya. */
export function garis(KARTU, ADEGAN) {
  const N = { kiri: 0, tengah: 1, kanan: 2 },
    hasil = [];
  for (let i = 1; i < KARTU.length; i++) {
    const a = KARTU[i - 1]?.sisi,
      b = KARTU[i]?.sisi;
    if (!a || !b || KARTU[i].tukar || (ADEGAN && ADEGAN[i - 1][1] !== ADEGAN[i][1])) continue;
    const S = Object.keys(a).filter((k) => k in b);
    S.forEach((p, m) =>
      S.slice(m + 1).forEach((q) => {
        const u = N[a[p]] - N[a[q]],
          w = N[b[p]] - N[b[q]];
        if (u * w < 0)
          hasil.push({
            shot: i + 1,
            siapa: [p, q],
            teks: `shot ${i + 1}: ${p} dan ${q} bertukar sisi layar (kamera melewati garis 180 derajat). Pindahkan kamera ke sisi semula, atau isi tukar: 'sebab' di kartunya`,
          });
      }),
    );
  }
  return hasil;
}
