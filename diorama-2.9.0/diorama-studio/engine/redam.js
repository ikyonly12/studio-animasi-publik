// Peredam sendi. Lengan yang berpindah tugas (dayung ke ceret, peluk ke gelas) kadang melewati titik dekat bahu, dan IK lalu melompat dalam satu frame.
// Seluruh film dihitung sekali tanpa menggambar, lalu hanya bagian yang melompat yang dihaluskan. Bagian tenang tidak disentuh, jadi tangan tetap menempel di bendanya.
const PI2 = Math.PI * 2;
/** baris[n][k] = sudut sendi k di frame n. Mengembalikan salinan yang perubahan antarframenya di bawah batas (radian). */
export function redam(baris, { batas = 0.42, lebar = 5, putaran = 400 } = {}) {
  const N = baris.length,
    K = baris[0].length,
    o = baris.map((b) => b.slice());
  for (let k = 0; k < K; k++) {
    for (let n = 1; n < N; n++) {
      const d = o[n][k] - o[n - 1][k];
      o[n][k] -= Math.round(d / PI2) * PI2;
    } // tanpa lompatan 360 derajat
    for (let p = 0; p < putaran; p++) {
      const kena = new Set();
      for (let n = 1; n < N; n++)
        if (Math.abs(o[n][k] - o[n - 1][k]) > batas) for (let q = -lebar; q < lebar; q++) if (n + q > 0 && n + q < N - 1) kena.add(n + q);
      if (!kena.size) break;
      const lama = new Map([...kena].flatMap((n) => [n - 1, n, n + 1]).map((n) => [n, o[n][k]]));
      for (const n of kena) o[n][k] = (lama.get(n - 1) + 2 * lama.get(n) + lama.get(n + 1)) / 4;
    }
  }
  return o;
}
export const LENGAN = ['lenA', 'lenA2', 'lenAT', 'lenB', 'lenB2', 'lenBT'];
/**
 * Perpindahan lengan. b = baris satu lengan: [bahu, siku, pergelangan, pendek lengan atas, pendek lengan bawah] tiap frame.
 * Kalau bahu atau siku melompat (arah siku berganti, atau tangan melewati bahunya), seluruh perpindahannya diayun di sudut sendi, dari pose tenang ke pose tenang.
 * Siku berganti arah lewat lengan lurus, seperti manusia. Siku TIDAK PERNAH dibungkus 360 derajat: itu membuat lengan bawah berputar ke belakang.
 */
export function ayunLengan(b, { batas = 0.42, tenang = 0.035, jauh = 12 } = {}) {
  const N = b.length,
    o = b.map((r) => r.slice()),
    J = [0, 1, 2, 3, 4],
    kap = (v, m) => Math.max(-m, Math.min(m, v));
  for (const k of [0, 2]) for (let n = 1; n < N; n++) o[n][k] -= Math.round((o[n][k] - o[n - 1][k]) / PI2) * PI2;
  const d = o.map((r, n) => (n ? J.map((k) => Math.abs(r[k] - o[n - 1][k])) : [0, 0, 0, 0, 0])),
    laju = d.map((q) => Math.max(q[0], q[1])),
    kena = d.map((q) => q[0] > batas || q[1] > batas || q[3] > 0.2 || q[4] > 0.2),
    W = [];
  for (let n = 1; n < N; n++) {
    if (!kena[n]) continue;
    let p = n - 1,
      q = n;
    while (p > 0 && n - 1 - p < jauh && laju[p] > tenang) p--;
    while (q < N - 1 && q - n < jauh && laju[q + 1] > tenang) q++;
    for (;;) {
      const perlu = Math.ceil((1.5 * Math.max(Math.abs(o[q][0] - o[p][0]), Math.abs(o[q][1] - o[p][1]))) / (batas * 0.8));
      if (q - p >= Math.max(4, perlu) || (p <= 0 && q >= N - 1)) break;
      if (p > 0) p--;
      if (q < N - 1) q++;
    }
    const a = W[W.length - 1];
    if (a && p <= a[1]) {
      a[0] = Math.min(a[0], p);
      a[1] = Math.max(a[1], q);
    } else W.push([p, q]);
  }
  const asal = o.map((r) => r.slice());
  for (const [p, q] of W) {
    const L = q - p;
    for (const k of J) {
      const A = asal[p][k],
        B = asal[q][k],
        m = Math.min(0.2, (1.5 * Math.abs(B - A)) / L + 0.02),
        v0 = p > 0 ? kap(A - asal[p - 1][k], m) : 0,
        v1 = q < N - 1 ? kap(asal[q + 1][k] - B, m) : 0;
      for (let n = p + 1; n < q; n++) {
        const x = (n - p) / L,
          x2 = x * x,
          x3 = x2 * x,
          y = (2 * x3 - 3 * x2 + 1) * A + (x3 - 2 * x2 + x) * L * v0 + (3 * x2 - 2 * x3) * B + (x3 - x2) * L * v1;
        o[n][k] = k > 2 ? Math.max(0.3, Math.min(1, y)) : y;
      }
    }
  }
  return o;
}
/** opt.potong = nomor frame tempat film di-cut; peredaman tidak pernah menyeberang cut. */
/** Rekam lengan semua boneka untuk frame 0..N-1 memakai atur(n), lalu kembalikan fungsi yang memasang hasil halusnya. */
export function peredam(boneka, atur, N, opt) {
  const S = ['A', 'B'],
    sendi = (n) => ['len' + n, 'len' + n + '2', 'len' + n + 'T'],
    rekam = boneka.map(() => S.map(() => []));
  for (let n = 0; n < N; n++) {
    atur(n);
    boneka.forEach((b, i) =>
      S.forEach((s, g) => {
        const l = b.lenganKini?.()?.[s];
        rekam[i][g].push([...sendi(s).map((q) => b.j[q].rotation.z), l?.f ?? 1, l?.f2 ?? 1]);
      }),
    );
  }
  const batas = [0, ...(opt?.potong ?? []), N],
    h = rekam.map((r) => r.map((x) => batas.slice(1).flatMap((b, i) => (b > batas[i] ? ayunLengan(x.slice(batas[i], b), opt) : []))));
  return (n) => {
    const m = Math.max(0, Math.min(N - 1, Math.round(n)));
    boneka.forEach((b, i) => {
      S.forEach((s, g) => {
        const r = h[i][g][m],
          l = b.lenganKini?.()?.[s];
        sendi(s).forEach((q, k) => {
          b.j[q].rotation.z = r[k];
        });
        if (l) {
          l.f = r[3];
          l.f2 = r[4];
        }
      });
      b.segar?.();
    });
  };
}
