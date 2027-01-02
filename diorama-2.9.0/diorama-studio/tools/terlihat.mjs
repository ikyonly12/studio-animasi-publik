// Berapa bagian satu tokoh, benda, atau bagian dunia yang masuk layar pada satu detik. Dipakai tools/praproduksi.mjs untuk memastikan sebab dan akibat benar-benar terlihat.
import * as THREE from 'three';
export function terlihat(film, { SHOT, ADEGAN, meta }) {
  const B = new THREE.Box3(),
    v = new THREE.Vector3();
  return (nama, t, i) => {
    if (nama === 'langit' || nama === 'kabut' || nama === 'air') return 1;
    film.atur(Math.min(Math.round(t * meta.fps), Math.round(meta.duration * meta.fps) - 1));
    const W = film.SET[SHOT[i].tempat],
      b = film.orang[nama] ?? film.monster[nama],
      L = b
        ? [
            b.root.visible && b.root.parent === W.scene ? (b.j?.kepala ?? b.root) : null,
            b.root.visible && b.root.parent === W.scene ? b.root : null,
          ]
        : film.benda[nama]
          ? [film.benda[nama].visible ? film.benda[nama] : null]
          : [];
    if (!b && !film.benda[nama])
      W.scene.traverse((m) => {
        if (m.userData.key?.startsWith('set.') && m.userData.key.endsWith('.' + nama)) L.push(m);
      });
    film.cam.updateMatrixWorld();
    let baik = 0;
    for (const o of L) {
      if (!o) continue;
      let ada = true;
      for (let q = o; q; q = q.parent) if (!q.visible) ada = false;
      if (!ada) continue;
      o.updateWorldMatrix(true, true);
      B.setFromObject(o);
      if (B.isEmpty()) continue;
      let x0 = 9,
        x1 = -9,
        y0 = 9,
        y1 = -9,
        blk = false;
      for (const x of [B.min.x, B.max.x])
        for (const y of [B.min.y, B.max.y]) {
          v.set(x, y, (B.min.z + B.max.z) / 2).project(film.cam);
          if (v.z > 1) blk = true;
          x0 = Math.min(x0, v.x);
          x1 = Math.max(x1, v.x);
          y0 = Math.min(y0, v.y);
          y1 = Math.max(y1, v.y);
        }
      if (blk) continue;
      const A = (x1 - x0) * (y1 - y0),
        I = Math.max(0, Math.min(1, x1) - Math.max(-1, x0)) * Math.max(0, Math.min(1, y1) - Math.max(-1, y0));
      baik = Math.max(baik, I / Math.max(1e-6, Math.min(A, 4)));
    }
    return baik;
  };
}
