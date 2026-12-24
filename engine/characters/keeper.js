import * as THREE from 'three';
import { V, taper, rbox } from '../core/util.js';
import { rig, mesh, ell, stitches, ukuran } from './rig.js';
// Kakek penjaga. Rig bersama ada di rig.js; berkas ini hanya proporsi, busana, jenggot, ikat kepala, dan bakiak.
export const SHAPES = {
  golek: { head: { prof: [[-1, 0], [-0.985, 0.2], [-0.9, 0.36], [-0.65, 0.56], [-0.3, 0.76], [0.1, 0.9], [0.45, 0.95], [0.75, 0.82], [0.93, 0.5], [1, 0]], hx: 0.19, hy: 0.3, hz: 0.2, n: 2.35 }, headY: 1.585,
    torso: { prof: [[-1, 0], [-0.97, 0.68], [-0.5, 0.74], [0.2, 0.9], [0.5, 1], [0.7, 0.95], [0.84, 0.76], [0.93, 0.5], [0.98, 0.34], [1, 0]], hx: 0.2, hy: 0.31, hz: 0.14, n: 2.5 }, torsoY: 0.93, sh: [0.195, 1.13], arm: [0.25, 0.24, 0.043], eye: { x: 0.076, y: 0.03, r: 0.053 }, nose: [0.021, 0.074, 0.05], noseY: -0.065, mouthY: -0.165, ear: [0.022, 0.075, 0.042], brim: [0.42, 0.22], neck: 0.062 },
  labu: { head: { prof: [[-1, 0], [-0.96, 0.5], [-0.75, 0.88], [-0.4, 1], [0.05, 0.92], [0.45, 0.72], [0.8, 0.5], [0.95, 0.28], [1, 0]], hx: 0.27, hy: 0.265, hz: 0.235, n: 2.1 }, headY: 1.56,
    torso: { prof: [[-1, 0], [-0.97, 0.95], [-0.5, 1.05], [0.05, 0.96], [0.55, 0.74], [0.85, 0.5], [0.97, 0.25], [1, 0]], hx: 0.29, hy: 0.31, hz: 0.2, n: 2.1 }, torsoY: 0.93, sh: [0.2, 1.08], arm: [0.25, 0.24, 0.056], eye: { x: 0.064, y: 0.035, r: 0.043 }, nose: [0.058, 0.052, 0.056], noseY: -0.035, mouthY: -0.137, ear: [0.028, 0.06, 0.05], brim: [0.52, 0.18], neck: 0.075, tangan: 1.22 },
};
export const KAKEK = ukuran(SHAPES.golek);
const bahan = (s, pal) => ({ shirt: s(pal.shirt, { pattern: 'lurik', a: pal.stripeA, b: pal.stripeB }), sleeve: s(pal.shirt, { pattern: 'lurikLengan', a: pal.stripeA, b: pal.stripeB }), cloth: s(pal.cloth, { pattern: 'ikat', a: pal.clothA, b: pal.clothB, side: THREE.DoubleSide }), clothP: s(pal.cloth, { side: THREE.DoubleSide }), trim: s(pal.stripeA, { wear: 0.2 }), vest: s(pal.vest ?? pal.shirt, { wear: 0.35, side: THREE.DoubleSide }), vtrim: s(pal.vestTrim ?? pal.stripeA, { wear: 0.2 }), thread: s(pal.thread), pants: s(pal.pants ?? '#2b2f3f', { wear: 0.2, side: THREE.DoubleSide }), clog: s(pal.clog ?? '#8a5a34', { axis: 'z', wear: 0.5 }) });
function telapak({ foot, sd, M, y0 }) { // bakiak dua gigi
  mesh(rbox(0.092, 0.022, 0.215, 0.009, 4), M.clog, foot, V(0, y0 + 0.037, 0.045)); for (const z of [-0.022, 0.095]) mesh(rbox(0.086, 0.028, 0.03, 0.006), M.clog, foot, V(0, y0 + 0.014, z));
  mesh(ell(0.034, 0.032, 0.075, 28, 20), M.skin, foot, V(0, y0 + 0.072, 0.04)); mesh(ell(0.031, 0.03, 0.034), M.skin, foot, V(0, y0 + 0.074, -0.018));
  [[-0.028, 0.0125], [-0.0095, 0.0095], [0.006, 0.0088], [0.0195, 0.0082], [0.031, 0.0074]].forEach(([x, r], i) => mesh(ell(r, r * 0.92, r * 1.55, 16, 12), M.skin, foot, V(x * sd, y0 + 0.058, 0.121 - i * 0.0062)));
  mesh(taper(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return V(Math.cos(a) * 0.044, y0 + 0.046 + Math.sin(a) * 0.058, 0.073); }), () => 0.0075, 30, 8), M.vest, foot);
}
const hias = (shape) => ({ S, M, s, T, H, body, hd, neck, np, felt, pal }) => {
  const yN = shape === 'golek' ? 0.86 : 0.8, coll = Array.from({ length: 25 }, (_, i) => T.at(-2.7 + (i / 24) * 5.4, yN - 0.05 * Math.cos(-2.7 + (i / 24) * 5.4), 0.008)); const golek = shape === 'golek' && pal.vest; if (!golek) mesh(taper(coll, () => 0.0105, 60), M.trim, body);
  if (golek) { neck.scale.z = 0.74; // kerah koko: pita tegak yang terbuka di depan
    const top = 0.945, ks = [], N = 40; for (let j = 0; j <= 6; j++) for (let i = 0; i <= N; i++) { const a = 0.2 + (i / N) * (6.2832 - 0.4), p = T.at(a, top, 0.006 + 0.004 * j / 6); p.y += (j / 6) * (0.05 - 0.006 * Math.cos(a)); ks.push(p); }
    const kg = new THREE.BufferGeometry().setFromPoints(ks), ix = []; for (let j = 0; j < 6; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } kg.setIndex(ix); kg.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(ks.length * 2).fill(0), 2)); kg.computeVertexNormals(); const km = s(pal.stripeA, { wear: 0.15, side: THREE.DoubleSide }); mesh(kg, km, body); mesh(taper(ks.slice(-N - 1), () => 0.0055, 60, 8), M.trim, body);
    const A0 = 0.5; const vo = (y) => 0.014 + 0.02 * Math.max(0, (0.1 - y) / 0.82) ** 1.5; mesh(T.geo({ y0: -0.72, y1: 0.8, off: (a, t) => vo(-0.72 + 1.52 * t), a0: A0 + 0.04, a1: 6.2832 - A0 - 0.04, seg: 80 }), M.vest, body);
    for (const q of [-1, 1]) mesh(taper([-0.72, -0.5, -0.25, 0, 0.4, 0.66, 0.8].map((y) => T.at(q * (A0 + 0.04), y, vo(y) + 0.002)), () => 0.0075, 40, 8), M.vtrim, body); mesh(taper(Array.from({ length: 30 }, (_, i) => T.at(A0 + 0.04 + (i / 29) * (6.2832 - 2 * A0 - 0.08), 0.8, 0.016)), () => 0.0065, 60, 8), M.vtrim, body); mesh(taper(Array.from({ length: 40 }, (_, i) => T.at(A0 + 0.04 + (i / 39) * (6.2832 - 2 * A0 - 0.08), -0.72, vo(-0.72) + 0.001)), () => 0.0065, 80, 8), M.vtrim, body); }
  const plk = [0.72, 0.4, 0, -0.4, -0.8].map((y) => T.at(0, y, 0.004)); mesh(taper(plk, () => 0.01, 30), M.trim, body); [0.5, 0.16, -0.18].forEach((y) => { const b = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 18), M.dark, body, T.at(0, y, 0.016)); b.rotation.x = Math.PI / 2; });
  // Peluit penjaga pada tali: penanda peran
  const cord = [-0.9, -0.62, -0.34, -0.14].map((a, i) => T.at(a, [0.78, 0.55, 0.3, 0.12][i], golek ? 0.026 : 0.008)); mesh(taper(cord, () => 0.0035, 30, 6), M.dark, body); mesh(taper([0.95, 0.6, 0.25, -0.06].map((a, i) => T.at(a, [0.78, 0.55, 0.3, 0.12][i], golek ? 0.028 : 0.01)), () => 0.0035, 30, 6), M.dark, body);
  const wh = mesh(new THREE.CapsuleGeometry(0.014, 0.05, 6, 16), M.brass, body, T.at(-0.1, 0.06, golek ? 0.034 : 0.02)); wh.rotation.z = 0.25;
  if (felt) stitches(body, coll.map((p) => p.clone().multiplyScalar(1.02).add(V(0, -0.025, 0.006))), M.thread);
  if (shape === 'golek') mesh(ell(0.03, 0.025, 0.036), M.skin, hd, np.p.clone().add(V(0, -0.046, 0.022)));
  // Jenggot kecil lancip dan cambang abu: tanda usia, siluet dagu
  const dagu = new THREE.Group(), cy = -S.head.hy * 0.8, ch = H.face(0, cy).p; for (const [dx, l, w] of [[-0.02, 0.075, 0.017], [0.02, 0.078, 0.017], [0, 0.115, 0.021]]) mesh(taper([V(dx * 1.1, cy + 0.035, ch.z - 0.012), V(dx, cy, ch.z + 0.002), V(dx * 0.7, cy - l * 0.55, ch.z + 0.004), V(dx * 0.3 + 0.006, cy - l, ch.z + 0.022)], (t) => w * Math.sin(Math.PI * (0.3 + 0.7 * t)) + 0.0008, 24), M.hair, dagu); hd.add(dagu);
  for (const sd of [-1, 1]) mesh(taper([0.3, 0.14, -0.04, -0.2].map((y) => H.at(sd * 1.3, y, -0.004)), (t) => 0.0125 * Math.sin(Math.PI * (0.3 + 0.7 * t)) + 0.001, 20), M.hair, hd);
  // Ikat kepala
  const [ba, bb] = S.brim, brim = (a) => ba + bb * Math.cos(a), O = (a, t) => 0.013 + 0.012 * Math.sin(Math.PI * Math.min(1, t * 1.4)); mesh(H.geo({ y0: brim, y1: 1, off: O, seg: 96, rows: 40 }), M.cloth, hd);
  const ring = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return H.at(a, brim(a), 0.015); }); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 120, 0.0125, 10, true), M.trim, hd);
  if (felt) stitches(hd, ring.map((p) => p.clone().multiplyScalar(1.025).add(V(0, 0.024, 0))).slice(0, 38), M.thread);
  const kp = H.at(0.32, brim(0.32) + 0.1, 0.03), knot = new THREE.Group(); knot.position.copy(kp); hd.add(knot); mesh(new THREE.SphereGeometry(0.024, 20, 14), M.trim, knot).scale.set(1, 0.85, 0.8);
  const leaf = (pts, w) => taper(pts, (t) => w * Math.sin(Math.PI * (0.12 + 0.88 * t)) + 0.001, 26, 10);
  const l1 = mesh(leaf([V(0, 0, 0), V(-0.02, 0.05, 0.012), V(-0.035, 0.11, 0.01), V(-0.02, 0.165, -0.01)], 0.022), M.clothP, knot), l2 = mesh(leaf([V(0, 0, 0), V(0.035, 0.035, 0.014), V(0.075, 0.075, 0.01), V(0.125, 0.085, -0.012)], 0.019), M.clothP, knot); l1.scale.z = l2.scale.z = 0.75;
  const tail = new THREE.Group(); tail.position.copy(H.at(2.5, 0.3, 0.012)); hd.add(tail); mesh(leaf([V(0, 0, 0), V(0.06, 0.02, -0.01), V(0.13, -0.01, 0), V(0.21, 0.035, 0.01)], 0.02), M.clothP, tail); mesh(leaf([V(0, -0.01, 0), V(0.05, -0.04, 0), V(0.11, -0.05, 0.02), V(0.165, -0.09, 0.01)], 0.018), M.clothP, tail);
  return { dagu, set(P, ml) { dagu.position.y = -0.55 * Math.max(0, ml.dn - 0.0275); dagu.position.z = -0.12 * Math.max(0, ml.dn - 0.0275); tail.rotation.set(0, 0, 0.12 + P.wind * 0.28); knot.rotation.z = -P.wind * 0.12; } };
};
export const keeper = ({ shape = 'golek', kind, pal }) => rig({ S: SHAPES[shape], kind, pal, pakai: { bahan, telapak, hias: hias(shape) } });
