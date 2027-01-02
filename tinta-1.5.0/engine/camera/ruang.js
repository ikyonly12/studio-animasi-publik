// Mengukur isi ruang dari kamera, tanpa menggambar: seberapa berlapis tempatnya dan seberapa banyak tepi benda di layar.
// Panggung kosong = lantai, langit, dan satu dinding. Angkanya dipakai tools/_mata.mjs.
import * as THREE from 'three';
import { daftarBenda, jarakSinar } from './bingkai.js';
const a = new THREE.Vector3(),
  d = new THREE.Vector3(),
  q = new THREE.Vector3();
const KOLOM = 18,
  BARIS = 32;
export function ukurRuang(scene, cam, subjek, kecuali = []) {
  const tokoh = new Set();
  for (const k of kecuali) k?.traverse((o) => tokoh.add(o));
  const B = daftarBenda(scene).filter(
    (o) => !tokoh.has(o) && ['kota', 'kamar', 'depan', ''].includes(o.name) && o.geometry?.attributes?.position,
  );
  cam.getWorldPosition(a);
  const J = [],
    pusat = subjek ? a.distanceTo(subjek) : 4;
  let langit = 0,
    lantai = 0;
  for (let j = 0; j < BARIS; j++)
    for (let i = 0; i < KOLOM; i++) {
      d.set(((i + 0.5) / KOLOM) * 2 - 1, 1 - ((j + 0.5) / BARIS) * 2, 0.5)
        .unproject(cam)
        .sub(a)
        .normalize();
      let t = Infinity;
      for (const o of B) {
        const x = jarakSinar(o, a, d, 0.1, Math.min(t, 190));
        if (x < t) t = x;
      }
      if (t > 120) {
        langit++;
        J.push(0);
        continue;
      }
      q.copy(a).addScaledVector(d, t);
      if (q.y < 0.04 && d.y < 0) {
        lantai++;
        J.push(-t);
      } else J.push(t);
    }
  const n = J.length,
    ember = { depan: 0, tengah: 0, belakang: 0, jauh: 0 };
  for (const t of J) if (t > 0) ember[t < pusat * 0.8 ? 'depan' : t < pusat * 1.35 ? 'tengah' : t < pusat * 2.4 ? 'belakang' : 'jauh']++;
  // Bidang datar lurus dalam 1/jarak; patahannya berarti benda lain. Lantai, langit, dan dinding polos tidak menambah nilai.
  let tepi = 0;
  const w = (i, j) => (J[j * KOLOM + i] ? 1 / Math.abs(J[j * KOLOM + i]) : 0),
    patah = (x, y, z) => Math.abs(x + z - 2 * y) > 0.12 * Math.max(x, y, z, 1e-4);
  for (let j = 1; j < BARIS - 1; j++)
    for (let i = 1; i < KOLOM - 1; i++) if (patah(w(i - 1, j), w(i, j), w(i + 1, j)) || patah(w(i, j - 1), w(i, j), w(i, j + 1))) tepi++;
  const b = (x) => +(x / n).toFixed(3);
  return {
    lapis: Object.values(ember).filter((x) => x / n >= 0.025).length,
    depan: b(ember.depan),
    tengah: b(ember.tengah),
    belakang: b(ember.belakang),
    jauh: b(ember.jauh),
    langit: b(langit),
    lantai: b(lantai),
    tepi: +(tepi / ((KOLOM - 2) * (BARIS - 2))).toFixed(3),
  };
}
