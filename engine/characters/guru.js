import * as THREE from 'three';
import { V, taper, rbox } from '../core/util.js';
import { rig, mesh, ell, ukuran } from './rig.js';
import { SHAPES } from './keeper.js';
// Guru penjaga menara: ternyata mainan putar. Badan golek yang sudah teruji; busana baru: mantel hijau tua, kumis putih, kaca satu lensa, dan lubang kunci kuningan di punggung.
const G = SHAPES.golek;
export const BENTUK = { ...G, head: { ...G.head, prof: [[-1, 0], [-0.985, 0.26], [-0.9, 0.45], [-0.65, 0.66], [-0.3, 0.84], [0.1, 0.95], [0.45, 0.96], [0.75, 0.8], [0.93, 0.47], [1, 0]], hy: 0.275, hz: 0.195 }, headY: 1.56, nose: [0.027, 0.05, 0.046], noseY: -0.05, mouthY: -0.168, alisTebal: 1.7 };
export const GURU = ukuran(BENTUK);
// Lubang kunci di ruang rig saat berdiri tegak: titik tempat ujung kunci masuk; gagangnya menunjuk ke -z
const YL = 0.32; export const LUBANG = V(0, BENTUK.torsoY + YL * BENTUK.torso.hy, -0.4 - 0.162);
export const palGuru = (pal) => ({ ...pal, skin: '#9c6b46', skinDark: '#5f3a22', hair: '#ece6d6', iris: '#5b7f8c', mantel: '#23504a', mantelTua: '#173733', kerah: '#efe0bd', rompi: '#8a3b24', celana: '#3a2f33', bot: '#33211a', ...pal.guru });
const bahan = (s, p) => ({ shirt: s(p.mantel, { wear: 0.3 }), sleeve: s(p.mantel, { wear: 0.3 }), cloth: s(p.mantel, { wear: 0.35, side: THREE.DoubleSide }), trim: s(p.kerah, { wear: 0.15, side: THREE.DoubleSide }), vtrim: s(p.mantelTua, { wear: 0.2 }), pants: s(p.celana, { wear: 0.2, side: THREE.DoubleSide }), rompi: s(p.rompi, { wear: 0.25 }), bot: s(p.bot, { wear: 0.4 }), sol: s('#22150f', { axis: 'z', wear: 0.2 }), hitam: surfaceHitam() });
const surfaceHitam = () => new THREE.MeshStandardMaterial({ color: '#0d0907', roughness: 0.9 });
export function telapak({ foot, sd, M, y0 }) {
  const sol = mesh(new THREE.CylinderGeometry(1, 1, 0.026, 40).scale(0.051, 1, 0.113), M.sol, foot, V(0, y0 + 0.013, 0.047)); sol.userData.sol = true;
  mesh(ell(0.047, 0.045, 0.07), M.bot, foot, V(0, y0 + 0.05, 0.088)); mesh(ell(0.044, 0.056, 0.066), M.bot, foot, V(0, y0 + 0.064, 0.0)); mesh(new THREE.CylinderGeometry(0.05, 0.043, 0.09, 28), M.bot, foot, V(0, y0 + 0.118, -0.006)); mesh(new THREE.SphereGeometry(0.009, 12, 8), M.brass, foot, V(sd * 0.044, y0 + 0.09, 0.03));
}
function hias({ S, M, T, H, body, hd, neck, np }) {
  neck.scale.z = 0.76;
  // Rompi terlihat di belahan mantel; mantel dibingkai kelepak dan dua baris kancing
  mesh(T.geo({ y0: -0.8, y1: 0.78, off: 0.0035, a0: -0.36, a1: 0.36, seg: 24, rows: 24 }), M.rompi, body); [0.42, 0.14, -0.14, -0.42].forEach((y) => { const b = mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.01, 18), M.brass, body, T.at(0, y, 0.009)); b.rotation.x = Math.PI / 2; });
  for (const q of [-1, 1]) { mesh(taper([-0.95, -0.6, -0.2, 0.2, 0.55, 0.8].map((y) => T.at(q * (0.37 + 0.12 * Math.max(0, y)), y, 0.007)), (t) => 0.011 + 0.012 * Math.sin(Math.PI * Math.max(0, t - 0.35) / 0.65), 50, 10), M.vtrim, body); }
  const ker = Array.from({ length: 30 }, (_, i) => { const a = 0.32 + (i / 29) * (6.2832 - 0.64); return T.at(a, 0.93, 0.012).add(V(0, 0.012, 0)); }); mesh(taper(ker, () => 0.019, 70, 10), M.trim, body);
  for (const q of [-1, 1]) { const f = mesh(ell(0.036, 0.018, 0.012), M.rompi, body, T.at(q * 0.3, 0.86, 0.03)); f.rotation.z = q * 0.25; } mesh(ell(0.013, 0.014, 0.012), M.brass, body, T.at(0, 0.86, 0.034));
  // Pelat lubang kunci di punggung: rahasia tokoh ini
  const pl = new THREE.Group(); pl.position.copy(T.at(Math.PI, YL, 0.004)); pl.rotation.y = Math.PI; body.add(pl); const c = mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.016, 40), M.brass, pl); c.rotation.x = Math.PI / 2; const t = mesh(new THREE.TorusGeometry(0.03, 0.008, 12, 32), M.brass, pl, V(0, 0, 0.011)); mesh(new THREE.CircleGeometry(0.026, 24), M.hitam, pl, V(0, 0, 0.0095)); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; mesh(new THREE.SphereGeometry(0.006, 10, 8), M.dark, pl, V(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.009)); }
  mesh(ell(0.032, 0.028, 0.034), M.skin, hd, np.p.clone().add(V(0, -0.03, 0.02)));
  // Rambut samping dan belakang, kepala atas botak
  for (const sd of [-1, 1]) for (const [a, y, l, r] of [[1.42, 0.2, 0.075, 0.03], [1.75, 0.12, 0.09, 0.036], [2.15, 0.06, 0.09, 0.038], [2.6, 0.02, 0.085, 0.036], [1.6, -0.08, 0.075, 0.028], [2.05, -0.14, 0.08, 0.032], [2.75, -0.18, 0.07, 0.032]]) { const p = H.at(sd * a, y, 0.004), n = V(p.x, 0, p.z).normalize(); mesh(taper([p.clone().addScaledVector(n, -0.012), p.clone().addScaledVector(n, 0.018).add(V(0, 0.012, 0)), p.clone().addScaledVector(n, 0.038).add(V(0, -0.012, -0.008)), p.clone().addScaledVector(n, l * 0.75).add(V(0, 0.006 * Math.sin(a * 9), -0.02))], (t) => r * Math.sin(Math.PI * (0.28 + 0.72 * t)) + 0.001, 20, 12), M.hair, hd); }
  // Kumis melengkung ke atas; mulut tetap terlihat di bawahnya
  const kumis = new THREE.Group(); hd.add(kumis); for (const sd of [-1, 1]) { const at = (x, y, o) => H.face(sd * x, y, o).p; mesh(taper([at(0.004, -0.116, 0.017), at(0.036, -0.124, 0.019), at(0.075, -0.132, 0.014), at(0.106, -0.112, 0.013), at(0.116, -0.082, 0.018)], (t) => 0.0165 * Math.sin(Math.PI * (0.32 + 0.68 * t)) + 0.0018, 34, 12), M.hair, kumis); }
  // Kaca satu lensa dan rantainya
  const f = H.face(S.eye.x, S.eye.y), k = new THREE.Group(), n = f.n; k.position.copy(f.p).addScaledVector(n, 0.036); k.quaternion.setFromUnitVectors(V(0, 0, 1), n); hd.add(k); const cin = mesh(new THREE.TorusGeometry(S.eye.r * 1.32, 0.0062, 12, 44), M.brass, k); cin.castShadow = false;
  mesh(taper([f.p.clone().add(V(0.066, -0.02, 0.018)), H.at(1.05, -0.22, 0.016), H.at(1.2, -0.5, 0.02), H.at(1.3, -0.78, 0.04)], () => 0.0024, 30, 6), M.brass, hd);
  return { set(P, ml) { kumis.position.y = 0.0028 * (P.kumis ?? 0) - 0.18 * Math.max(0, (ml?.up ?? 0) - 0.02); kumis.position.y += 0.1 * Math.max(0, ml?.c ?? 0); } };
}
export const guru = ({ kind, pal }) => { const K = rig({ S: BENTUK, kind, pal: palGuru(pal), pakai: { bahan, telapak, hias } }); K.root.name = 'guru'; return K; };
