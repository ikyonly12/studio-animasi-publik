import * as THREE from 'three';
import { V, rng, taper, rbox, lerp } from '../core/util.js';
import { surface } from '../materials.js';
const add = (g, m, p, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; p.add(o); return o; };
export const WATER = -0.55;
// Potongan yang dipakai bersama dermaga() dan kampung(). K = { s, R, pal, wood, post, dark, win, sh, shM }. Urutan panggilan R tidak boleh diubah.
// Dek 2,6 x 2,6 m: papan, tiang, balok, pagar belakang
export function dek({ R, wood, post, dark }, g) {
  for (let i = 0; i < 13; i++) add(rbox(0.185, 0.05, 2.6, 0.012), wood, g, -1.2 + i * 0.2, -0.025 - R() * 0.006, 0.2);
  for (const [x, z] of [[-0.6, -1.0], [0.68, -1.0]]) { add(new THREE.CylinderGeometry(0.045, 0.052, 2.9, 20, 8), post, g, x, 1, z); const br = add(rbox(0.045, 0.36, 0.045), post, g, x + Math.sign(-x) * 0.12, 2.08, z); br.rotation.z = Math.sign(x) * 0.8; }
  add(rbox(2.6, 0.1, 0.08), dark, g, 0, 2.27, -1.0); for (const y of [0.62, 0.84]) add(rbox(2.6, 0.05, 0.05), dark, g, 0, y, -1.0); for (let i = 0; i < 15; i++) if (![4, 11].includes(i)) add(rbox(0.028, 0.6, 0.028, 0.006), post, g, -1.1 + i * 0.155, 0.32, -1.0);
  for (const x of [-1.27, 1.27]) add(new THREE.CylinderGeometry(0.034, 0.038, 0.98, 16), post, g, x, 0.45, -1.0);
}
export function rumbai({ s, R, pal }, g) {
  { const n = 260, m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.012, 0.3, 5), s(pal.thatch, { wear: 0 }), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { o.position.set(-1.3 + (i / n) * 2.6, 2.36 - R() * 0.05, -0.92 + R() * 0.1); o.rotation.set(Math.PI + (R() - 0.5) * 0.35, 0, (R() - 0.5) * 0.4); o.scale.set(1, 0.6 + R() * 0.7, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } g.add(m); }
}
export function lentera(night) {
  const la = new THREE.Group(); const br = surface('polos', '#a87433', { metal: 0.8, rough: 0.4 }); const gl = add(new THREE.SphereGeometry(0.058, 28, 20), new THREE.MeshStandardMaterial({ color: '#ffdf9a', emissive: '#ffb14a', emissiveIntensity: night ? 7 : 0.9, roughness: 0.3 }), la, 0, 0, 0, false); gl.scale.y = 1.15; for (const y of [-0.07, 0.07]) add(new THREE.CylinderGeometry(y > 0 ? 0.03 : 0.05, y > 0 ? 0.055 : 0.044, 0.02, 24), br, la, 0, y, 0, false); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; add(taper([V(Math.cos(a) * 0.045, -0.065, Math.sin(a) * 0.045), V(Math.cos(a) * 0.066, 0, Math.sin(a) * 0.066), V(Math.cos(a) * 0.042, 0.065, Math.sin(a) * 0.042)], () => 0.0028, 12, 6), br, la, 0, 0, 0, false); } add(new THREE.CylinderGeometry(0.003, 0.003, 0.6, 6), br, la, 0, 0.38, 0, false);
  return la;
}
export function rumah({ s, R, pal, dark, post, win, sh, shM }, w, h, col) {
  const H = new THREE.Group(); const wall = s(col, { wear: 0.7, freq: 0.5 }), d = w * 0.8, y0 = 0.35;
    const np = Math.round(w / 0.16); for (let i = 0; i < np; i++) add(rbox(w / np - 0.008, h, 0.05, 0.008, 2), wall, H, -w / 2 + (i + 0.5) * (w / np), y0 + h / 2, d / 2); add(new THREE.BoxGeometry(w - 0.02, h, d - 0.02), wall, H, 0, y0 + h / 2, 0); add(rbox(w + 0.5, 0.07, d + 0.7), dark, H, 0, y0 - 0.03, 0.1);
    for (const sx of [-1, -0.33, 0.33, 1]) for (const sz of [-0.5, 0.7]) add(new THREE.CylinderGeometry(0.035, 0.04, 1.7, 10), post, H, sx * (w / 2 + 0.12), -0.5, sz * d);
    const tr = s(pal.trim, { wear: 0.4 }); add(rbox(0.36, 0.72, 0.05), tr, H, w * 0.2, y0 + 0.38, d / 2 + 0.03); add(rbox(0.28, 0.64, 0.05), win, H, w * 0.2, y0 + 0.35, d / 2 + 0.045); add(rbox(0.42, 0.42, 0.05), tr, H, -w * 0.2, y0 + 0.55, d / 2 + 0.03); add(rbox(0.32, 0.32, 0.05), win, H, -w * 0.2, y0 + 0.55, d / 2 + 0.045); add(rbox(0.32, 0.025, 0.03), tr, H, -w * 0.2, y0 + 0.55, d / 2 + 0.075); add(rbox(0.025, 0.32, 0.03), tr, H, -w * 0.2, y0 + 0.55, d / 2 + 0.075);
    const rows = 9, cols = Math.ceil((w + 0.5) / 0.165), im = new THREE.InstancedMesh(sh, shM, rows * cols * 2), o = new THREE.Object3D(), c = new THREE.Color(); let n = 0; const rh = w * 0.5, rd = d / 2 + 0.3;
    for (const sd of [-1, 1]) for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const u = (i + 0.5) / rows, xx = lerp(-1, 1, (j + 0.5 + (i % 2) * 0.35 - 0.17) / cols), cv = Math.pow(1 - u, 1.35); o.position.set(xx * (w / 2 + 0.24), y0 + h - 0.12 + rh * cv + 0.24 * xx * xx * (1 - u * 0.6), sd * rd * u); o.rotation.set(sd * -(Math.PI / 2 - Math.atan2(rh * 1.2 * Math.pow(1 - u + 0.05, 0.35), rd)) * 1, 0, (R() - 0.5) * 0.08, 'XYZ'); o.scale.set(1, 1.15, 1); o.updateMatrix(); im.setMatrixAt(n, o.matrix); c.set(pal.roof).offsetHSL((R() - 0.5) * 0.03, 0, (R() - 0.5) * 0.1); im.setColorAt(n++, c); }
    im.castShadow = im.receiveShadow = true; H.add(im); return H;
}
export function perahu({ s, wood }, c) {
  const b = new THREE.Group(); const G = new THREE.SphereGeometry(1, 36, 14, 0, 6.2832, Math.PI / 2, Math.PI / 2), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i); p.setXYZ(i, X * 0.95, p.getY(i) * 0.2 + 0.2 * Math.pow(Math.abs(X), 2.6), p.getZ(i) * 0.24 * (1 - 0.35 * X * X)); } G.computeVertexNormals(); add(G, s(c, { side: THREE.DoubleSide, axis: 'x' }), b); for (const q of [-0.35, 0.05, 0.45]) add(rbox(0.07, 0.02, 0.42), wood, b, q, -0.01, 0); return b;
}
// Pelepah latar: dulu 18 pasang helai lurus berjarak sama. Jaraknya setara lebar lingkaran kabur, sehingga salinan sampel lensa menumpuk
// menjadi garis (E10). Sekarang helai menyatu di dekat tulang daun dan hanya ujungnya terpisah, dengan panjang dan jarak tak seragam.
function helai(P, I, a, L, dr, f) {
  const N = 9, ca = Math.cos(a), sa = Math.sin(a), h = (i) => { const x = Math.sin(i * 12.9898 + f * 78.233 + a * 37.7) * 43758.5453; return x - Math.floor(x); }, tulang = (u) => V(ca * L * u, 0.42 * u - dr * u * u, sa * L * u);
  for (const sd of [-1, 1]) { const us = Array.from({ length: N + 1 }, (_, i) => i === 0 ? 0.03 : i === N ? 1 : (i + (h(i + sd * 20) - 0.5) * 0.55) / N);
    const luar = (u, k) => { const l = 0.42 * Math.sin(Math.PI * (0.1 + 0.84 * u)) * k; return tulang(u).add(V(-sa * sd * l + ca * l * 0.5 + 0.08 * k, -l * 0.42, ca * sd * l + sa * l * 0.5)); };
    for (let i = 0; i < N; i++) { const u0 = us[i], u1 = us[i + 1], n = P.length / 3, web = 0.5 + 0.14 * h(i + 50 + sd * 9); for (const q of [tulang(u0), tulang(u1), luar(u0, web), luar(u1, web), luar(u0 + (u1 - u0) * 0.75, 0.86 + 0.3 * h(i + 90 + sd * 5))]) P.push(q.x, q.y, q.z); I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4); } }
}
export function palem({ s, R, pal, post }, h) {
  const b = new THREE.Group(); add(taper([V(0, 0, 0), V(0.1, h * 0.4, 0), V(0.05, h * 0.75, 0), V(0.22, h, 0)], (t) => 0.1 - 0.045 * t, 20, 10), post, b); const P = [], I = []; for (let f = 0; f < 11; f++) { const a = (f / 11) * 6.283 + R() * 0.4, L = 1.25 + R() * 0.4, dr = 0.6 + R() * 0.7; helai(P, I, a, L, dr, f); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((P.length / 3) * 2).fill(0), 2)); G.setIndex(I); G.computeVertexNormals(); add(G, s(pal.leaf, { side: THREE.DoubleSide, wear: 0 }), b, 0.22, h, 0); return b;
}
// Kampung panggung di atas air: menggantikan gang + genting merah milik benchmark
export function dermaga({ kind, pal, seed, night, panjang }) {
  const g = new THREE.Group(), R = rng(seed), s = (c, o = {}) => surface(kind, c, { bare: pal.bare, fixed: true, ...o });
  const wood = s(pal.plank, { axis: 'z', wear: 0.3 }), woodX = s(pal.plank, { axis: 'x', wear: 0.3 }), post = s(pal.post, { wear: 0.5 }), dark = s(pal.post, { axis: 'x', wear: 0.2 });
  dek({ R, wood, post, dark }, g);
  // Rumbai atap ijuk, tidak memblok cahaya utama
  rumbai({ s, R, pal }, g);
  // Dermaga panjang untuk adegan berjalan: modul 2,6 m yang sama digeser ke dua sisi, urutan acak dunia tidak berubah
  if (panjang) { const m = [...g.children]; for (const dx of [-2.6, 2.6]) for (const o of m) { const c = o.clone(); c.position.x += dx; g.add(c); } }
  // Lentera
  const la = lentera(night); la.position.set(-0.41, 1.93, 0.12); g.add(la);
  // Rumah panggung
  const town = new THREE.Group(); g.add(town); const sh = new THREE.BoxGeometry(0.17, 0.2, 0.024), shM = s('#ffffff', { wear: 0.12 }), win = new THREE.MeshStandardMaterial({ color: '#33261f', emissive: '#ffa53c', emissiveIntensity: night ? 2.4 : 0.35 });
  const K = { s, R, pal, wood, post, dark, win, sh, shM }, taruh = (o, x, y, z, ry, k = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(k); town.add(o); }, house = (x, z, w, h, col, ry, k) => taruh(rumah(K, w, h, col), x, 0, z, ry, k);
  const C = pal.houses; house(-2.75, -10.5, 1.7, 0.95, C[0], 0.38); house(2.65, -10, 1.6, 1.0, C[1], -0.38); house(-2.75, -17.5, 1.9, 1.0, C[2], 0.2); house(3.1, -18.5, 1.9, 1.1, C[3], -0.2); house(-1.7, -27, 2, 1.1, C[1], 0.1); house(1.9, -29, 2, 1.0, C[0], -0.1); house(7.2, -9.5, 1.7, 1.0, C[2], -0.75); house(10.2, -11.2, 1.7, 1.1, C[0], -0.7); house(11.5, -17.5, 1.9, 1.0, C[3], -0.6);
  // Perahu
  const boat = (x, z, ry, c) => taruh(perahu(K, c), x, WATER + 0.06, z, ry);
  boat(-1.15, -4.4, 0.5, pal.boat[0]); boat(1.35, -5.4, -0.35, pal.boat[1]); boat(4.6, -5.6, 0.7, pal.boat[0]);
  // Palem
  const palm = (x, z, h, k) => taruh(palem(K, h), x, WATER, z, 0, k);
  palm(8.9, -11.6, 3.6, 0.9); palm(12.8, -15, 4.2, 1); palm(-1.75, -14, 3.5, 0.9); palm(2.9, -14.5, 3.7, 0.9); palm(1.25, -23, 4.0, 1.05); palm(-3.4, -21, 4.2, 1.05);
  for (const [x, z, sx, sy] of [[-13, -50, 14, 4.6], [9, -54, 17, 5.6], [30, -50, 20, 4.6], [48, -34, 18, 5.2]]) { const m = add(new THREE.SphereGeometry(1, 48, 24), s(pal.hill, { freq: 0.05, wear: 0 }), g, x, WATER - 0.5, z, false); m.scale.set(sx, sy, 6); }
  const mir = town.clone(); mir.scale.y = -1; mir.position.y = 2 * WATER; mir.traverse((o) => { o.castShadow = o.receiveShadow = false; }); g.add(mir);
  const wt = { value: 0 }, wm = new THREE.MeshStandardMaterial({ color: pal.water, roughness: 0.3, transparent: true, opacity: 0.66, envMapIntensity: night ? 0.8 : 1.3 }); wm.onBeforeCompile = (S) => { S.uniforms.uT = wt; S.vertexShader = S.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); S.fragmentShader = S.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vW; uniform float uT; float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);} float wv(vec2 p){return nn(p*vec2(1.6,4.5)+uT*.5)+.5*nn(p*vec2(3.5,11.)-uT*.7);}`).replace('#include <normal_fragment_maps>', `vec2 wp=vW.xz; float e=.03; float w0=wv(wp); vec3 wn=normalize(vec3(-(wv(wp+vec2(e,0.))-w0)/e*.035,1.,-(wv(wp+vec2(0.,e))-w0)/e*.035)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`).replace('#include <opaque_fragment>', `#include <opaque_fragment>\n gl_FragColor.rgb+=vec3(1.,.93,.75)*smoothstep(.98,1.3,w0)*${night ? '.03' : '.16'}*smoothstep(-30.,-4.,vW.z);`); };
  const W = add(new THREE.PlaneGeometry(160, 90), wm, g, 0, WATER, -44, false); W.rotation.x = -Math.PI / 2; add(new THREE.PlaneGeometry(200, 120), new THREE.MeshBasicMaterial({ color: pal.deep }), g, 0, WATER - 9, -40, false).rotation.x = -Math.PI / 2;
  // Daun depan, sengaja di luar fokus
  const lf = s(pal.leaf, { side: THREE.DoubleSide, wear: 0 }); const fg = new THREE.Group(); fg.position.set(panjang ? -1.5 : -0.52, 0.5, 1.2); g.add(fg); for (let i = 0; i < 8; i++) { const a = -0.5 + i * 0.32, L = 0.34 + R() * 0.16; const m = add(taper([V(0, 0, 0), V(Math.cos(a) * L * 0.35, L * 0.75, 0), V(Math.cos(a) * L * 0.8, L * 1.05, 0.04), V(Math.cos(a) * L * 1.2, L * 0.95, 0.08)], (t) => 0.05 * Math.sin(Math.PI * (0.05 + 0.95 * t)) + 0.001, 20, 8), lf, fg); m.scale.z = 0.4; }
  return { root: g, lantern: la, set(t, wind) { wt.value = t; la.rotation.z = 0.05 * Math.sin(t * 2.1) + wind * 0.08; fg.rotation.z = -0.05 * wind + 0.02 * Math.sin(t * 3); } };
}
