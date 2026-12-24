import * as THREE from 'three';
// Kain pinggang yang terdorong keluar oleh paha. Dihitung ulang dari bentuk dasar tiap frame (tanpa state), dorongan radial supaya motif tidak bergeser.
export function kain(geo, seg, rows, trim, pusat) {
  const P = geo.attributes.position, N = geo.attributes.normal, base = P.array.slice(), w = seg + 1, tb = trim.attributes.position.array.slice(), e = new Float32Array(w * (rows + 1)), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3();
  // jarak kuadrat q ke ruas AB; titik terdekat tertinggal di b
  const jarak2 = (A, B) => { a.subVectors(B, A); const k = Math.min(1, Math.max(0, b.subVectors(q, A).dot(a) / a.lengthSq())); b.addScaledVector(a, -k); const d = b.lengthSq(); b.subVectors(q, b); return d; };
  const G = Array.from({ length: 25 }, (_, i) => Math.exp(-(((i - 12) / 5.5) ** 2))), gs = G.reduce((x, y) => x + y);
  const out = { maks: 0 };
  // Lipatan saat duduk/jongkok: kain depan-bawah berputar bersama paha di sendi pinggul, didorong keluar dari paha, lalu ditahan bidang dudukan.
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const lipatan = (paha, R, { lipat = 0, alas }) => { const jy = (paha[0][0].y + paha[1][0].y) / 2, sudut = paha.map(([A, B]) => Math.atan2(B.z - A.z, A.y - B.y)), A = P.array;
    for (let v = 0; v < e.length; v++) { const k = v * 3, x = base[k], y = base[k + 1], z = base[k + 2], s = sm(-0.6 * R, 0.6 * R, x), w = sm(-0.02, 0.07, z) * sm(0.045, -0.05, y - jy), f = Math.max(0, (sudut[0] * (1 - s) + sudut[1] * s)) * w, dz = Math.min(z, R * 1.12) * w + z * (1 - w), dy = y - jy, c = Math.cos(f), S = Math.sin(f);
      q.set(x, jy + dy * c + dz * S, -dy * S + dz * c); for (let n = 0; n < 2; n++) for (const [p0, p1] of paha) { const d = Math.sqrt(jarak2(p0, p1)); if (d < R && d > 1e-5) q.sub(b).multiplyScalar(R / d).add(b); }
      if (alas !== undefined && q.y < alas) { const t = alas - q.y, r = Math.hypot(q.x, q.z) || 1e-6; q.y = alas; if (z < 0.03) { q.x += (q.x / r) * t * 0.45; q.z += (q.z / r) * t * 0.45; } }
      A[k] += (q.x - A[k]) * lipat; A[k + 1] = y + (q.y - y) * lipat; A[k + 2] += (q.z - A[k + 2]) * lipat; } };
  return { out, set(paha, R, L) { // paha: [[pinggul, lutut], ...] di ruang lokal kain
    const R2 = R * R, mx = new Float32Array(seg); out.maks = 0;
    for (let j = 0; j <= rows; j++) { const o = j * w, raw = new Float32Array(seg);
      for (let i = 0; i < seg; i++) { const k = (o + i) * 3, x = base[k], y = base[k + 1], z = base[k + 2], r = Math.hypot(x, z) || 1e-6; let d = 0; while (d < 0.16) { q.set(x * (1 + d / r), y, z * (1 + d / r)); if (paha.every(([A, B]) => jarak2(A, B) >= R2)) break; d += 0.002; } raw[i] = d; }
      for (let i = 0; i < seg; i++) { let m = 0; for (let s = -4; s <= 4; s++) m = Math.max(m, raw[(i + s + seg) % seg]); mx[i] = m; }
      for (let i = 0; i < seg; i++) { let m = 0; for (let s = 0; s < 25; s++) m += G[s] * mx[(i + s - 12 + seg) % seg]; e[o + i] = Math.max(raw[i], m / gs); out.maks = Math.max(out.maks, e[o + i]); } e[o + seg] = e[o]; }
    for (let v = 0; v < e.length; v++) { const k = v * 3, x = base[k], z = base[k + 2], r = Math.hypot(x, z) || 1e-6, f = 1 + e[v] / r; P.array[k] = x * f; P.array[k + 1] = base[k + 1]; P.array[k + 2] = z * f; } if (L?.lipat > 0) lipatan(paha, R, L); P.needsUpdate = true; geo.computeVertexNormals();
    for (let j = 0; j <= rows; j++) { const A = j * w, B = A + seg; q.set(N.getX(A) + N.getX(B), N.getY(A) + N.getY(B), N.getZ(A) + N.getZ(B)).normalize(); N.setXYZ(A, q.x, q.y, q.z); N.setXYZ(B, q.x, q.y, q.z); }
    // keliman: tiap titik tabung digeser sebesar kain di sudut pusatnya, jadi penampangnya tidak gepeng
    const T = trim.attributes.position.array; for (let v = 0; v < pusat.length; v++) { const c = pusat[v], r = Math.hypot(c.x, c.z), u = ((Math.atan2(c.x, c.z) / 6.283185 + 1) % 1) * seg, i = Math.floor(u) % seg, d = e[i] + (e[(i + 1) % seg] - e[i]) * (u - Math.floor(u)); if (L?.lipat > 0) { const f = u - Math.floor(u), n = i + 1; for (let m = 0; m < 3; m++) T[v * 3 + m] = tb[v * 3 + m] + (P.array[i * 3 + m] - base[i * 3 + m]) * (1 - f) + (P.array[n * 3 + m] - base[n * 3 + m]) * f; }
      else { T[v * 3] = tb[v * 3] + (c.x / r) * d; T[v * 3 + 1] = tb[v * 3 + 1]; T[v * 3 + 2] = tb[v * 3 + 2] + (c.z / r) * d; } } trim.attributes.position.needsUpdate = true; } };
}
