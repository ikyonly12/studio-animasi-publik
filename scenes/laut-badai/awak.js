// Perahu beserta kedua awaknya. Dipakai laut-badai (laut lepas) dan kampung-pulang (air tenang), jadi tokoh, perahu, dan geraknya pasti sama.
import * as THREE from 'three';
import { V } from '../../engine/core/util.js';
import { keeper } from '../../engine/characters/keeper.js';
import { pengantar } from '../../engine/characters/pengantar.js';
import { pasang } from '../../engine/characters/rig.js';
import { jukung, JUKUNG } from '../../engine/world/jukung.js';
import { berucap } from '../../engine/motion/ucap.js';
import { pendayung, penumpang } from '../../engine/motion/perahu.js';
export const gerakAwak = (uK, uC, o = {}) => { const tK = 0.62 * uK.hip[1], tC = 0.62 * uC.hip[1]; return { tK, tC, kakek: pendayung(uK, { tinggi: tK, ...o }), cucu: penumpang(uC, { tinggi: tC, palang: { y: JUKUNG.palang.y - JUKUNG.lantai, z: JUKUNG.palang.z - JUKUNG.cucu - 0.4 } }) }; };
const basahkan = (root, k) => root.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (!m.userData.kuyup && m.roughness !== undefined) { m.userData.kuyup = true; m.roughness *= 1 - 0.52 * k; if (!m.vertexColors) m.color.multiplyScalar(1 - 0.24 * k); } });
export function awak({ ucapan, pal, kind, shape, seed, basah = 0, dayung = {} }) {
  const root = new THREE.Group(), KK = keeper({ shape, kind, pal }), KC = pengantar({ kind, pal }), gK = pasang(KK), gC = pasang(KC), G = gerakAwak(KK.ukuran, KC.ukuran, dayung); gK.taruh({ x: 0, y: JUKUNG.lantai, z: JUKUNG.kakek, yaw: 0 }); gC.taruh({ x: 0, y: JUKUNG.lantai, z: JUKUNG.cucu, yaw: 0 });
  const P = jukung({ pal, seed, dudukKakek: { z: JUKUNG.kakek - G.kakek.D.tepi, tinggi: G.tK }, dudukCucu: { z: JUKUNG.cucu - G.cucu.D.tepi, tinggi: G.tC } }); root.add(P.root, gK, gC); if (basah) { basahkan(gK, basah); basahkan(gC, basah); basahkan(P.root, basah * 0.8); }
  const q = new THREE.Quaternion(), bawah = V(0, -1, 0), api = P.lentera.children[0].material, lp = V(0, 0, 0);
  // Titik dunia-perahu ke ruang rig, dan mata tiap tokoh di ruang perahu
  const keKakek = (v) => V(v.x, v.y - JUKUNG.lantai, v.z - JUKUNG.kakek), keCucu = (v) => V(v.x, v.y - JUKUNG.lantai, v.z - JUKUNG.cucu), mataKakek = V(0, 1.42, JUKUNG.kakek + 0.18), mataCucu = V(0, 0.93, JUKUNG.cucu + 0.14);
  return { root, perahu: P, KK, KC, G, keKakek, keCucu, mataKakek, mataCucu, lampu: lp, set(t, k, oK, oC, { nyala = 1 } = {}) {
    root.position.y = k.y; root.rotation.set(k.rx, k.ry, k.rz, 'YXZ'); P.gantung.rotation.set(-k.lrx, 0, -k.lrz); api.emissiveIntensity = 0.05 + 7.5 * nyala;
    const A = G.kakek.at(t, k, oK), C = G.cucu.at(t, k, oC); KK.set(berucap(A.P, ucapan, 'keeper', t).P); KC.set(berucap(C.P, ucapan, 'pengantar', t).P); if (A.dayung) { P.dayung.position.copy(A.dayung.atas).add(V(0, JUKUNG.lantai, JUKUNG.kakek + 0.4)); P.dayung.quaternion.setFromUnitVectors(bawah, A.dayung.sumbu).multiply(q.setFromAxisAngle(V(0, 1, 0), A.dayung.putar)); }
    root.updateMatrixWorld(true); P.lentera.getWorldPosition(lp); return { A, C }; } };
}
