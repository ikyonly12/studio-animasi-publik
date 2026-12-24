import * as THREE from 'three';
import { rng, rbox } from '../core/util.js';
import { surface } from '../materials.js';
const add = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
export function meja({ kind, pal, seed }) {
  const g = new THREE.Group(), R = rng(seed + 11), s = (c, o = {}) => surface(kind, c, { bare: pal.bare, fixed: true, ...o }), post = s(pal.post, { wear: 0.5 });
  // Meja
  const tb = s(pal.table, { axis: 'x', wear: 0.6 }); for (let i = 0; i < 4; i++) add(rbox(1.02, 0.04, 0.135, 0.01), tb, g, 0, 0.83 - R() * 0.003, -0.16 + i * 0.139); add(rbox(0.94, 0.07, 0.03), tb, g, 0, 0.77, 0.25); for (const x of [-0.44, 0.44]) for (const z of [-0.14, 0.23]) add(rbox(0.055, 0.8, 0.055), post, g, x, 0.4, z);
  // Benda kerja: tumpukan kertas ditindih batu, botol tinta
  const pap = surface(kind === 'felt' ? 'felt' : 'polos', '#f1e4c6', { rough: 0.9, env: 0.2 }); for (let i = 0; i < 6; i++) { const p = add(rbox(0.15, 0.006, 0.2, 0.002), pap, g, 0.33, 0.854 + i * 0.0065, 0.1); p.rotation.y = (R() - 0.5) * 0.35; } const st = add(new THREE.SphereGeometry(0.045, 24, 16), s('#7b857f'), g, 0.33, 0.912, 0.1); st.scale.set(1.1, 0.6, 0.85);
  const ink = add(new THREE.CylinderGeometry(0.026, 0.034, 0.055, 20), surface('polos', '#16344a', { rough: 0.15 }), g, 0.082, 0.878, 0.19); add(new THREE.CylinderGeometry(0.014, 0.016, 0.022, 16), post, g, 0.082, 0.915, 0.19);
  return g;
}
