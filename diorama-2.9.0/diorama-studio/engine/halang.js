// HALANG: apakah sebuah kartu berdiri di antara kamera dan wajah. Dipakai mesin (engine/film.js menyingkirkan benda tempat yang menutup muka) dan pemeriksa (tools/bingkai.mjs).
import * as THREE from 'three';
const inv = new THREE.Matrix4(),
  A = new THREE.Vector3(),
  B = new THREE.Vector3(),
  D = new THREE.Vector3(),
  V = new THREE.Vector3();
/** Benda yang disingkirkan mesin pindah ke lapis ini: tidak dipotret, tidak membayangi, tidak dihitung pemeriksa. */
export const SINGKIR = 4;
export const milik = (o, akar) => {
  for (; o; o = o.parent) if (o === akar) return true;
  return false;
};
/** Apakah garis dari kamera ke titik memotong kartu ini di bagian yang tidak bolong. Kartu = bidang datar, jadi cukup satu perpotongan lalu baca alpha cetakannya. batas = seberapa dekat ke titiknya masih dihitung (0,9995 untuk hiasan yang menempel di kepala). */
export function menutup(m, dari, ke, batas = 0.985) {
  if (m.layers.mask === SINGKIR || m.geometry.type !== 'PlaneGeometry' || Math.abs(m.matrixWorld.determinant()) < 1e-12) return false;
  inv.copy(m.matrixWorld).invert();
  A.copy(dari).applyMatrix4(inv);
  B.copy(ke).applyMatrix4(inv);
  if (A.z * B.z > 0) return false;
  const k = A.z / (A.z - B.z);
  if (!(k > 0.02 && k < batas)) return false;
  D.lerpVectors(A, B, k);
  m.geometry.boundingBox ?? m.geometry.computeBoundingBox();
  const b = m.geometry.boundingBox,
    u = (D.x - b.min.x) / (b.max.x - b.min.x),
    v = (D.y - b.min.y) / (b.max.y - b.min.y);
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
  const g = m.material.uniforms?.uMap?.value?.image;
  if (!g?.data || g.width < 2) return true;
  return g.data[(Math.floor(v * g.height) * g.width + Math.floor(u * g.width)) * 4 + 3] > 127;
}
/** Titik wajah di dunia: mata dan mulut yang sedang tampak, ditambah dua pipi. */
export function titikWajah(q, m = q.j.muka ?? q.j.kepala) {
  const T = [];
  for (const n of ['mataA', 'mataB', 'mulut']) {
    const j = q.j[n];
    if (j?.visible) T.push(j.getWorldPosition(new THREE.Vector3()));
  }
  const o = m.children.find((c) => c.isMesh);
  if (o) {
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    for (const x of [0.28, 0.72])
      T.push(new THREE.Vector3(b.min.x + (b.max.x - b.min.x) * x, b.min.y + (b.max.y - b.min.y) * 0.3, 0).applyMatrix4(o.matrixWorld));
  }
  return T;
}
const BAWAAN = /^(rambutB|muka|kuping[AB]|cambang[AB]|fitur|poni|sanggul|tengkuk|leher|airmata[AB]|keringat[AB]|kumis|kepala)$/;
/** Hiasan yang ditambahkan penulis di kepala (bunga, mahkota, helm): kartunya saja. Rambut dan muka bawaan mesin tidak ikut. */
export function hiasanKepala(q) {
  const o = [],
    bawaan = new Set(
      Object.entries(q.j)
        .filter(([n]) => BAWAAN.test(n) || (n === 'topi' && !q.spek?.topiLapis))
        .map(([, g]) => g)
        .filter((g) => g !== q.j.kepala),
    );
  const telusur = (g) => {
    for (const c of g.children) {
      if (bawaan.has(c) || !c.visible) continue;
      if (c.isMesh) {
        if (g !== q.j.kepala || !/\.(muka|kepala)$/.test(c.userData.key ?? '')) o.push(c);
      } else telusur(c);
    }
  };
  if (q.j.kepala) telusur(q.j.kepala);
  return o;
}
/** Benda tempat yang menutup sedikitnya 40% titik wajah siapa pun sekarang. boleh(mesh) = calon. */
export function penutupWajah(daftar, cam, scene, boleh) {
  const mata = cam.getWorldPosition(new THREE.Vector3()),
    kena = new Set();
  let calon;
  for (const q of daftar) {
    if (!q.root.visible || q.j.tengkuk?.visible) continue;
    const T = titikWajah(q).filter((p) => {
      V.copy(p).project(cam);
      return V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05;
    });
    if (!T.length) continue;
    calon ??= (() => {
      const o = [];
      scene.traverseVisible((m) => {
        if (m.isMesh && boleh(m)) o.push(m);
      });
      return o;
    })();
    for (const m of calon) if (T.filter((p) => menutup(m, mata, p)).length / T.length >= 0.4) kena.add(m);
  }
  return kena;
}
