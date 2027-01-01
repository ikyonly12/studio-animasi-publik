// Benang lentur dan layangan: fungsi murni dari waktu, tanpa isi cerita.
// pasangBenang(S, { dari, ke, sag, warna }) -> { layangan, gulungan, set(t, titikDari, titikLayangan, putar) }
// dari/ke hanya posisi awal; set() memindahkan benang mengikuti dua titik dunia.
import * as THREE from 'three';
import { V } from '../core/util.js';

export function buatLayangan(S, { warna = '#e23b2e', warna2 = '#f6cf86', robek = 0 } = {}) {
  const g = S.benda((k) => {
    const bentuk = new THREE.BufferGeometry();
    const v = new Float32Array([0, 0.34, 0, -0.26, 0, 0, 0, -0.42, 0, 0, 0.34, 0, 0, -0.42, 0, 0.26, 0, 0]);
    bentuk.setAttribute('position', new THREE.BufferAttribute(v, 3));
    bentuk.computeVertexNormals();
    k.tambah(bentuk, { a: warna, b: warna }, { tebal: 3, jenis: 'kain' });
    k.tambah(new THREE.BoxGeometry(0.5, 0.025, 0.02), { a: '#7a4a2b', b: '#7a4a2b' }, { p: [0, 0, 0.012], tebal: 2 });
    k.tambah(new THREE.BoxGeometry(0.025, 0.74, 0.02), { a: '#7a4a2b', b: '#7a4a2b' }, { p: [0, -0.04, 0.012], tebal: 2 });
    if (robek) k.tambah(new THREE.BoxGeometry(0.09, 0.16, 0.01), { a: '#fff6de', b: '#fff6de' }, { p: [0.13, 0.12, 0.02], r: [0, 0, 0.5], tebal: 1.6, jenis: 'kain' });
    for (let i = 0; i < 4; i++)
      k.tambah(new THREE.BoxGeometry(0.11, 0.035, 0.01), { a: i % 2 ? warna2 : warna, b: i % 2 ? warna2 : warna },
        { p: [(i % 2 ? 1 : -1) * 0.06, -0.52 - i * 0.13, 0], r: [0, 0, (i % 2 ? 1 : -1) * 0.45], tebal: 1.8, jenis: 'kain' });
  }, { jari: 0.34 });
  return g;
}

export function buatBenang(S, { warna = '#3a2a4a' } = {}) {
  const g = S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), { a: warna, b: warna }, { p: [0, 0.5, 0], tebal: 1.4 });
  }, { jari: 0.05, penting: false });
  const atas = V(0, 1, 0);
  return {
    grup: g,
    // Regangkan silinder satuan dari titik a ke titik b dunia.
    regang(a, b) {
      const d = b.clone().sub(a), len = Math.max(d.length(), 0.01);
      g.position.copy(a);
      g.scale.set(1, len, 1);
      g.quaternion.setFromUnitVectors(atas, d.normalize());
    },
  };
}

export function buatGulungan(S, { warna = '#f0b23e' } = {}) {
  return S.benda((k) => {
    k.tambah(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 14), { a: warna, b: warna }, { r: [0, 0, Math.PI / 2], tebal: 2.4, jenis: 'kayu' });
    for (const s of [-1, 1])
      k.tambah(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 14), { a: '#7a4a2b', b: '#7a4a2b' }, { p: [s * 0.09, 0, 0], r: [0, 0, Math.PI / 2], tebal: 2.2, jenis: 'kayu' });
  }, { jari: 0.11 });
}
