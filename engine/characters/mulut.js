import * as THREE from 'three';
// Mulut parametrik yang menempel di permukaan wajah. w: setengah lebar, up/dn: bukaan atas/bawah, c: ujung bibir naik (+) atau turun (-), miring, gigi, lidah, gerigi: bibir bergetar.
export function mulut(H, y0, mat, parent) {
  const N = 56, K = 8, C = 30, q = new THREE.Vector3(), tg = new THREE.Vector3(), bn = new THREE.Vector3();
  const buat = (n, idx, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(idx); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o; };
  const kisi = (rows, m) => { const ix = [], w = C + 1; for (let j = 0; j < rows; j++) for (let i = 0; i < C; i++) { const a = j * w + i; ix.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); } return Object.assign(buat(w * (rows + 1), ix, m), { rows }); };
  const dalam = kisi(6, mat.mouth), gigi = kisi(2, mat.white), lidah = kisi(3, mat.tongue), ix = []; for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = ((i + 1) % N) * K + k, a2 = i * K + ((k + 1) % K), b2 = ((i + 1) % N) * K + ((k + 1) % K); ix.push(a, b, a2, b, b2, a2); } const bibir = buat(N * K, ix, mat.dark);
  const isi = (o, f) => { const p = o.geometry.attributes.position; let v = 0; for (let j = 0; j <= o.rows; j++) for (let i = 0; i <= C; i++) { const [x, y, off] = f(-1 + (2 * i) / C, j / o.rows), a = H.face(x, y0 + y, off).p; p.setXYZ(v++, a.x, a.y, a.z); } p.needsUpdate = true; o.geometry.computeVertexNormals(); };
  return { set({ w = 0.028, up = 0.0086, dn = 0.0086, c = 0, miring = 0, gigi: G = 0, lidah: L = 0.5, gerigi = 0, tebal = 0.0058 }) {
    up = Math.max(0.0025, up); dn = Math.max(0.0025, dn);
    const poros = (u) => c * (u * u - 0.4) + miring * w * u + gerigi * Math.sin(u * 9.5) * (1 - u * u), lk = (u) => Math.sqrt(Math.max(0, 1 - u * u)), at = (u) => poros(u) + up * lk(u), bw = (u) => poros(u) - dn * lk(u), T = up + dn;
    isi(dalam, (u, v) => [w * u, bw(u) + (at(u) - bw(u)) * v, 0.0016]);
    gigi.visible = G > 0.02; if (gigi.visible) isi(gigi, (u, v) => { const s = u * 0.93, h = Math.min(G * T * 0.42, 0.9 * (at(s) - bw(s))); return [w * s, at(s) - h * (1 - v), 0.0032]; });
    lidah.visible = L * T > 0.012; if (lidah.visible) isi(lidah, (u, v) => { const s = u * 0.72, h = Math.min(L * T * 0.5 * Math.sqrt(Math.max(0, 1 - u * u)), 0.8 * (at(s) - bw(s))); return [w * s, bw(s) + h * v, 0.0024]; });
    const P = [], n = []; for (let i = 0; i < N; i++) { const a = (i / N) * 6.283185, u = Math.cos(a), s = Math.sin(a), f = H.face(w * u, y0 + poros(u) + (s > 0 ? up : dn) * s, 0.003); P.push(f.p.clone()); n.push(f.n.clone()); }
    const B = bibir.geometry.attributes.position; for (let i = 0; i < N; i++) { tg.subVectors(P[(i + 1) % N], P[(i + N - 1) % N]).normalize(); bn.crossVectors(tg, n[i]).normalize(); for (let k = 0; k < K; k++) { const b = (k / K) * 6.283185; q.copy(P[i]).addScaledVector(n[i], Math.sin(b) * tebal * 0.8).addScaledVector(bn, Math.cos(b) * tebal); B.setXYZ(i * K + k, q.x, q.y, q.z); } } B.needsUpdate = true; bibir.geometry.computeVertexNormals(); } };
}
