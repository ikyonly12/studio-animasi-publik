import * as THREE from 'three';
import { V, taper, rbox } from '../core/util.js';
import { rig, mesh, ell, ukuran } from './rig.js';
import { BENTUK as ANAK } from './pengantar.js';
// Murid penjaga menara matahari. Proporsi anak yang sudah teruji; busananya baru: topi rajut, kacamata bengkel di dahi, syal merah, celemek kulit, sepatu bot.
export const BENTUK = { ...ANAK, lenganPendek: false, arm: [0.186, 0.18, 0.036], alisTebal: 1.25, nose: [0.024, 0.022, 0.03],
  // Kepala lebih persegi daripada anak lain: rahang lebar, pelipis lurus
  head: { ...ANAK.head, n: 2.6, hx: 0.194, prof: [[-1, 0], [-0.97, 0.48], [-0.86, 0.78], [-0.6, 0.95], [-0.25, 1], [0.15, 0.97], [0.5, 0.88], [0.8, 0.64], [0.95, 0.34], [1, 0]] } };
export const MURID = ukuran(BENTUK);
export const palMurid = (pal) => ({ ...pal, skin: '#d9a873', skinDark: '#96603a', hair: '#3a2219', iris: '#4a6a3a', baju: '#e0a63c', syal: '#c8372a', syalTua: '#8f231c', topi: '#c8372a', topiPita: '#f0dcae', celemek: '#7a4a2a', celana: '#2d4a5c', stoking: '#efe0bd', bot: '#4a2c1e', ...pal.murid });
const bahan = (s, p) => ({ shirt: s(p.baju, { wear: 0.25 }), sleeve: s(p.baju, { wear: 0.25 }), cloth: s(p.baju, { wear: 0.25, side: THREE.DoubleSide }), trim: s(p.topiPita, { wear: 0.2 }), vtrim: s(p.celemek, { wear: 0.2 }), pants: s(p.celana, { wear: 0.35, side: THREE.DoubleSide }), pantsTrim: s(p.celana, { wear: 0.1 }), stoking: s(p.stoking, { wear: 0.15 }), bot: s(p.bot, { wear: 0.4 }), sol: s('#2b1b14', { axis: 'z', wear: 0.2 }), syal: s(p.syal, { wear: 0.15 }), syalTua: s(p.syalTua, { wear: 0.1 }), topi: s(p.topi, { wear: 0.15 }), celemek: s(p.celemek, { wear: 0.35, side: THREE.DoubleSide }), pipi: s('#d0653f', { wear: 0.4 }), kaca: new THREE.MeshStandardMaterial({ color: '#233848', roughness: 0.08, metalness: 0.3, envMapIntensity: 1.6 }) });
export function telapak({ foot, sd, M, y0 }) { // bot membulat, sol rata
  const sol = mesh(new THREE.CylinderGeometry(1, 1, 0.018, 40).scale(0.043, 1, 0.082), M.sol, foot, V(0, y0 + 0.009, 0.034)); sol.userData.sol = true;
  mesh(ell(0.04, 0.036, 0.05), M.bot, foot, V(0, y0 + 0.036, 0.066)); mesh(ell(0.037, 0.042, 0.052), M.bot, foot, V(0, y0 + 0.044, 0.004));
  mesh(new THREE.CylinderGeometry(0.041, 0.036, 0.075, 26), M.bot, foot, V(0, y0 + 0.082, -0.004)); const l = mesh(new THREE.TorusGeometry(0.041, 0.0085, 10, 30), M.trim, foot, V(0, y0 + 0.118, -0.004)); l.rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.008, 12, 8), M.brass, foot, V(sd * 0.037, y0 + 0.066, 0.02));
}
function hias({ S, M, T, H, body, hd, neck }) {
  // Kerah dan kancing
  for (const y of [0.42, 0.12]) { const b = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 18), M.brass, body, T.at(0, y, 0.004)); b.rotation.x = Math.PI / 2; }
  // Celemek kulit: bidang depan yang mengikuti badan, bertepi, dengan satu saku
  mesh(T.geo({ y0: -0.86, y1: 0.1, off: 0.0085, a0: -1.05, a1: 1.05, seg: 48, rows: 20 }), M.celemek, body);
  const tepi = [[-1.05, 0.1], [-1.05, -0.4], [-1.05, -0.86], [-0.5, -0.86], [0, -0.86], [0.5, -0.86], [1.05, -0.86], [1.05, -0.4], [1.05, 0.1]].map(([a, y]) => T.at(a, y, 0.0095)); mesh(taper(tepi, () => 0.0045, 70, 8), M.trim, body);
  mesh(taper(Array.from({ length: 13 }, (_, i) => T.at(-1.05 + (i / 12) * 2.1, 0.1, 0.0095)), () => 0.0045, 40, 8), M.trim, body); mesh(taper(Array.from({ length: 24 }, (_, i) => T.at(1.05 + (i / 23) * (6.2832 - 2.1), 0.02, 0.004)), () => 0.0055, 60, 8), M.celemek, body);
  // Syal: dua lilitan tebal dan ekor yang jatuh di punggung samping
  const lilit = (y, r, R, m, miring) => { const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 6.28318; return V(Math.sin(a) * R, y + miring * Math.cos(a) + 0.004 * Math.sin(a * 3), Math.cos(a) * R * 0.93 - 0.004); }), true), 90, r, 12, true), m, body); return t; };
  const ys = S.torso.hy * 0.93; lilit(ys - 0.012, 0.026, 0.083, M.syal, -0.012); lilit(ys + 0.02, 0.023, 0.073, M.syal, 0.004);
  const ekor = new THREE.Group(); ekor.position.set(-0.055, ys - 0.01, 0.085); body.add(ekor); const E = [V(0, 0, 0), V(-0.012, -0.05, 0.034), V(-0.016, -0.11, 0.05), V(-0.012, -0.175, 0.06)]; const g = mesh(taper(E, (t) => 0.021 + 0.004 * t, 26, 14), M.syal, ekor); g.scale.z = 0.62; for (const u of [0.62, 0.78, 0.92]) { const p = new THREE.CatmullRomCurve3(E).getPointAt(u), r = mesh(new THREE.TorusGeometry(0.0235, 0.0034, 8, 24), M.trim, ekor, V(p.x, p.y, p.z * 0.62)); r.rotation.x = Math.PI / 2; r.scale.set(1, 0.68, 1); }
  // Rambut pendek yang keluar dari bawah topi
  const poni = (a) => { const d = Math.abs(((a + Math.PI) % 6.28318) - Math.PI), u = Math.min(1, Math.max(0, (d - 1.0) / 0.5)); return (0.42 + 0.05 * Math.sin(a * 9 + 1) + 0.03 * Math.sin(a * 17)) * (1 - u) + (d > 1.9 ? -0.42 : 0.02 - 0.44 * Math.min(1, Math.max(0, (d - 1.5) / 0.4))) * u; };
  mesh(H.geo({ y0: poni, y1: 1, off: (a, t) => 0.004 + 0.008 * Math.min(1, t * 6), seg: 144, rows: 36 }), M.hair, hd);
  for (const sd of [-1, 1]) { const f = H.face(sd * 0.112, -0.074, -0.0032), p = mesh(ell(0.026, 0.02, 0.0052), M.pipi, hd, f.p); p.quaternion.setFromUnitVectors(V(0, 0, 1), f.n); p.castShadow = false; }
  // Topi rajut: rusuk tegak, lipatan krem, pompon yang ikut berayun
  const br = (a) => 0.56 - 0.2 * (1 - Math.cos(a)) / 2, topi = mesh(H.geo({ y0: br, y1: 1, off: (a, t) => 0.02 + 0.0035 * Math.sin(a * 26) + 0.02 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 0.02 * t, seg: 208, rows: 34 }), M.topi, hd); topi.name = 'topi';
  for (const [dy, r] of [[0.0, 0.016], [0.1, 0.015]]) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.28318; return H.at(a, br(a) + dy, 0.022); }), true), 160, r, 10, true), M.trim, hd);
  const pom = new THREE.Group(); pom.position.set(0, S.head.hy * 1.0 - 0.006, 0); hd.add(pom); mesh(new THREE.IcosahedronGeometry(0.044, 3), M.trim, pom, V(0, 0.03, 0));
  // Kacamata bengkel di dahi
  const gg = new THREE.Group(); hd.add(gg); for (const sd of [-1, 1]) { const f = H.face(sd * 0.052, S.head.hy * 0.66, 0.036), c = new THREE.Group(); c.position.copy(f.p); c.quaternion.setFromUnitVectors(V(0, 0, 1), f.n); gg.add(c); mesh(new THREE.TorusGeometry(0.034, 0.0085, 12, 36), M.brass, c); const k = mesh(ell(0.031, 0.031, 0.01), M.kaca, c); k.castShadow = false; }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = 0.42 + (i / 39) * (6.28318 - 0.84); return H.at(a, 0.62 - 0.16 * (1 - Math.cos(a)) / 2, 0.041); })), 120, 0.0075, 8, false), M.celemek, hd);
  return { pom, set(P) { const w = P.wind ?? 0; ekor.rotation.set(0.05 + (P.syal ?? 0) - (P.badan?.[0] ?? 0) * 0.8, 0, -w * 0.25); pom.rotation.set((P.pom ?? 0), 0, -w * 0.12); } };
}
export const murid = ({ kind, pal }) => { const K = rig({ S: BENTUK, kind, pal: palMurid(pal), pakai: { bahan, telapak, hias } }); K.root.name = 'murid'; return K; };
