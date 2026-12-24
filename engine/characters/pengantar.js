import * as THREE from 'three';
import { V, taper, rbox, Form } from '../core/util.js';
import { rig, mesh, ell, ukuran } from './rig.js';
// Anak pengantar perahu, sekitar 10 tahun. SEMENTARA: pengguna belum memutuskan siapa tokoh kedua.
// Siluet: kepala lebar membulat + caping tersampir ke belakang, badan buncit, bahu kecil, celana pendek, tas anyam di punggung.
export const BENTUK = {
  head: { prof: [[-1, 0], [-0.97, 0.36], [-0.86, 0.66], [-0.6, 0.91], [-0.25, 1], [0.15, 0.96], [0.5, 0.84], [0.8, 0.6], [0.95, 0.32], [1, 0]], hx: 0.202, hy: 0.198, hz: 0.182, n: 2.3 }, headY: 1.085,
  torso: { prof: [[-1, 0], [-0.985, 0.9], [-0.9, 0.99], [-0.66, 1.07], [-0.32, 1.1], [0.08, 0.98], [0.45, 0.78], [0.72, 0.66], [0.88, 0.47], [0.97, 0.3], [1, 0]], hx: 0.155, hy: 0.21, hz: 0.142, n: 2.25 }, torsoY: 0.675, sh: [0.122, 0.8], arm: [0.186, 0.18, 0.033], lenganPendek: true,
  eye: { x: 0.074, y: -0.012, r: 0.044 }, alisTebal: 1, nose: [0.021, 0.018, 0.024], noseY: -0.062, mouthY: -0.112, mulutK: 0.86, ear: [0.02, 0.046, 0.034], neck: 0.052,
  tangan: 0.92, sisi: [0.2, 0.488, 0.03], dudukCondong: 0.32, siku: [2, -0.3, 0], sikuDepan: [1.5, -0.9, 0.1], sikuSisi: [1.8, -1, -0.5], ulur: 0.96, dekap: [0.635, 0.272], lututDuduk: 0.8, pahaSamping: 0.04, pinggang: 0.49, pinggulY: 0.44, kainR: 0.066, duduk: 0.074, kelim: 0.005,
  kaki: { hip: [0.064, 0.43], L: [0.188, 0.194], ankle: 0.056, tumit: -0.043, ujung: 0.108, belakang: -0.048, depan: 0.113, lebar: 0.037, berdiri: 0.078 },
  panggul: { prof: [[-1, 1.05], [-0.4, 1.02], [0.3, 0.99], [1, 0.9]], hx: 0.152, hy: 0.066, hz: 0.139, n: 2.4 }, dasar: [0.125, 0.075, 0.1, -0.045], tungkai: { paha: [0.05, 0.043], lutut: 0.043, betis: [0.041, 0.029], mata: 0.028 }, celanaPendek: { potong: 0.86, r: [0.06, 0.066] },
};
export const ANAK = ukuran(BENTUK);
// Warna diturunkan dari palet gaya; yang belum ada di style.json diberi nilai di sini dan boleh ditimpa lewat pal.pengantar
export const palAnak = (pal) => ({ ...pal, skin: '#ab7148', skinDark: '#6e4026', hair: '#2b1e1a', iris: '#5d3818', kaus: pal.boat?.[1] ?? '#2f7f86', setrip: pal.stripeA, celana: '#7a5a35', caping: '#d3ad66', capingTua: '#8f6a35', anyam: '#c2934e', anyamTua: '#7d5328', tali: pal.vest ?? '#4b2234', sandal: '#3b2b2b', ...pal.pengantar });
const bahan = (s, p) => ({ shirt: s(p.kaus, { wear: 0.3 }), sleeve: s(p.kaus, { wear: 0.3 }), cloth: s(p.kaus, { wear: 0.3, side: THREE.DoubleSide }), trim: s(p.setrip, { wear: 0.2 }), vtrim: s(p.setrip, { wear: 0.2 }), pants: s(p.celana, { wear: 0.35, side: THREE.DoubleSide }), pantsTrim: s(p.capingTua, { wear: 0.2 }), clog: s(p.sandal, { axis: 'z', wear: 0.3 }), caping: s(p.caping, { wear: 0.15, side: THREE.DoubleSide }), capingTua: s(p.capingTua, { wear: 0 }), anyam: s(p.anyam, { wear: 0.1 }), anyamTua: s(p.anyamTua, { wear: 0.1 }), tali: s(p.tali, { wear: 0.2 }), pipi: s('#a84c30', { wear: 0.5 }) });
function telapak({ foot, sd, M, y0 }) { // sandal jepit, sol rata
  const sol = mesh(rbox(0.074, 0.016, 0.161, 0.005, 4), M.clog, foot, V(0, y0 + 0.008, 0.0325)); sol.userData.sol = true;
  mesh(ell(0.03, 0.024, 0.056, 28, 20), M.skin, foot, V(0, y0 + 0.034, 0.03)); mesh(ell(0.027, 0.027, 0.03), M.skin, foot, V(0, y0 + 0.038, -0.014));
  [[-0.022, 0.0115], [-0.0065, 0.0086], [0.0065, 0.008], [0.0178, 0.0075], [0.0272, 0.0068]].forEach(([x, r], i) => mesh(ell(r, r * 0.92, r * 1.5, 16, 12), M.skin, foot, V(x * sd, y0 + 0.0255, 0.091 - i * 0.0055)));
  const j = V(-0.0145 * sd, y0 + 0.02, 0.079); for (const q of [-1, 1]) mesh(taper([j, V(-0.008 * sd + q * 0.01, y0 + 0.052, 0.062), V(q * 0.026, y0 + 0.052, 0.034), V(q * 0.034, y0 + 0.016, 0.008)], () => 0.0048, 24, 8), M.tali, foot);
}
function tasAnyam(M) { // anyaman nyata: ubin silang di permukaan kantong lonjong
  const g = new THREE.Group(), F = new Form({ prof: [[-1, 0.72], [-0.92, 0.92], [-0.4, 1.04], [0.4, 1], [1, 0.9]], hx: 0.088, hy: 0.075, hz: 0.04, n: 3.2 }); mesh(F.geo({ seg: 48, rows: 16 }), M.anyamTua, g); const dasar = mesh(rbox(0.122, 0.01, 0.052, 0.004), M.anyamTua, g, V(0, -0.073, 0)); dasar.scale.set(1, 1, 1);
  const nA = 26, nY = 9, o = new THREE.Object3D(), mk = (m) => { const im = new THREE.InstancedMesh(rbox(1, 1, 1, 0.3, 2), m, Math.ceil(nA * nY / 2)); im.castShadow = im.receiveShadow = true; g.add(im); return { im, n: 0 }; }, A = mk(M.anyam), B = mk(M.anyamTua);
  for (let j = 0; j < nY; j++) for (let i = 0; i < nA; i++) { const a = (i / nA) * 6.28318, y = -0.86 + (j / (nY - 1)) * 1.7, p = F.at(a, y, 0.0015), q = F.at(a + 0.02, y, 0.0015), r = F.at(a - 0.02, y, 0.0015), t = q.sub(r).normalize(), nr = V(t.z, 0, -t.x).negate(), l = p.distanceTo(F.at(a + 6.28318 / nA, y, 0.0015)), ln = (i + j) % 2; o.position.copy(p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, V(0, 1, 0), t.clone().cross(V(0, 1, 0)))); o.scale.set(l * (ln ? 1.12 : 0.8), 0.0159 * (ln ? 0.8 : 1.12), ln ? 0.007 : 0.0055); o.updateMatrix(); const K = ln ? A : B; K.im.setMatrixAt(K.n++, o.matrix); }
  for (const K of [A, B]) K.im.count = K.n;
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 28 }, (_, i) => F.at((i / 28) * 6.28318, 1, 0.002)), true), 80, 0.0062, 8, true), M.anyam, g);
  const tutup = mesh(rbox(0.158, 0.01, 0.072, 0.004), M.anyam, g, V(0, 0.082, 0)); tutup.rotation.x = 0.04; mesh(new THREE.SphereGeometry(0.009, 16, 12), M.brass, g, V(0, 0.06, -0.047)); return g;
}
function hias({ S, M, T, H, body, hd, neck }) {
  // Kaus: kerah bulat dan dua setrip di perut
  const lingkar = (y, off, n = 48) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28318; return T.at(a, typeof y === 'function' ? y(a) : y, off); });
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lingkar((a) => 0.86 - 0.05 * Math.cos(a), 0.003), true), 90, 0.0072, 10, true), M.trim, body);
  for (const [a, b] of [[-0.16, 0.0], [0.12, 0.17]]) mesh(T.geo({ y0: a, y1: b, off: (x, t) => 0.0028 * Math.min(1, 8 * Math.min(t, 1 - t)) - 0.0004, seg: 96, rows: 8 }), M.trim, body);
  // Tas selempang: tali dari bahu kanan tokoh (kiri layar) ke pinggul kiri belakang
  const off = 0.0085, depan = [[-1.35, 0.84], [-0.95, 0.66], [-0.45, 0.36], [0.1, 0.03], [0.65, -0.24], [1.2, -0.42], [1.75, -0.44], [2.15, -0.36]], blk = [[-1.35, 0.84], [-1.95, 0.72], [-2.45, 0.46], [-2.95, 0.15], [-3.35, -0.04]];
  const pita = (D) => { const P = D.map(([a, y]) => T.at(a, y, off)), g = taper(P, () => 0.0115, 60, 8); const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'), p = g.attributes.position, q = V(), n = V(); for (let i = 0; i <= 60; i++) { c.getPointAt(i / 60, q); n.set(q.x / 0.0225, 0, q.z / 0.019).normalize(); for (let j = 0; j <= 8; j++) { const k = i * 9 + j, v = V().fromBufferAttribute(p, k).sub(q); v.addScaledVector(n, -v.dot(n) * 0.68); p.setXYZ(k, q.x + v.x, q.y + v.y, q.z + v.z); } } g.computeVertexNormals(); return mesh(g, M.tali, body); };
  pita(depan); pita(blk);
  const tas = new THREE.Group(), at = T.at(2.62, -0.2, 0.043); tas.position.copy(at).add(V(0, 0.075, 0)); tas.rotation.y = 2.62 - Math.PI; body.add(tas); const isi = tasAnyam(M); isi.position.y = -0.085; tas.add(isi);
  // Rambut pendek dengan poni tak rata
  const poni = (a) => { const d = Math.abs(((a + Math.PI) % 6.28318) - Math.PI), u = Math.min(1, Math.max(0, (d - 1.0) / 0.5)); return (0.46 + 0.05 * Math.sin(a * 9 + 1) + 0.035 * Math.sin(a * 17)) * (1 - u) + (d > 1.9 ? -0.42 : 0.02 - 0.44 * Math.min(1, Math.max(0, (d - 1.5) / 0.4))) * u; };
  mesh(H.geo({ y0: poni, y1: 1, off: (a, t) => 0.004 + 0.008 * Math.min(1, t * 6), seg: 144, rows: 36 }), M.hair, hd);
  // Pipi dicat: bulatan tipis mengikuti muka
  for (const sd of [-1, 1]) { const f = H.face(sd * 0.112, -0.074, -0.0032), p = mesh(ell(0.024, 0.019, 0.0052), M.pipi, hd, f.p); p.quaternion.setFromUnitVectors(V(0, 0, 1), f.n); p.castShadow = false; }
  // Caping: kerucut cekung dari bambu, tersampir miring ke belakang supaya muka tetap kena cahaya
  const cap = new THREE.Group(); cap.position.set(0, 0.112, -0.03); cap.rotation.x = -0.3; hd.add(cap); const R = 0.272, Hc = 0.176, prof = (u) => V(R * u, Hc * (1 - u) ** 1.12 + 0.006 * Math.sin(Math.PI * u), 0);
  mesh(new THREE.LatheGeometry(Array.from({ length: 26 }, (_, i) => { const p = prof(1 - i / 25); return new THREE.Vector2(Math.max(p.x, 0.0004), p.y); }), 72), M.caping, cap);
  for (const [u, r] of [[1, 0.0075], [0.82, 0.003], [0.64, 0.003], [0.46, 0.003], [0.28, 0.003]]) { const p = prof(u), t = mesh(new THREE.TorusGeometry(p.x, r, 8, 72), M.capingTua, cap, V(0, p.y + (u < 1 ? 0.001 : 0), 0)); t.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.28318; mesh(taper([1, 0.75, 0.5, 0.25, 0.06].map((u) => { const p = prof(u); return V(Math.sin(a) * p.x, p.y + 0.001, Math.cos(a) * p.x); }), () => 0.0022, 16, 6), M.capingTua, cap); }
  mesh(new THREE.SphereGeometry(0.014, 18, 12), M.capingTua, cap, V(0, Hc, 0)); mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.03, 40, 1, true), M.capingTua, cap, V(0, 0.026, 0));
  // Tali dagu
  for (const sd of [-1, 1]) mesh(taper([V(sd * 0.196, 0.125, -0.005), H.at(sd * 1.28, 0.05, 0.004), H.at(sd * 1.15, -0.5, 0.004), H.at(sd * 0.75, -0.9, 0.004), H.at(0, -0.985, 0.006)], () => 0.0034, 40, 6), M.tali, hd);
  return { tas, caping: cap, set(P) { tas.rotation.x = -(P.badan?.[0] ?? 0) * 0.35 + (P.tas ?? 0); tas.rotation.z = P.tasSamping ?? 0; cap.rotation.z = -(P.wind ?? 0) * 0.025; } };
}
export const pengantar = ({ kind, pal }) => { const K = rig({ S: BENTUK, kind, pal: palAnak(pal), pakai: { bahan, telapak, hias } }); K.root.name = 'pengantar'; return K; };
