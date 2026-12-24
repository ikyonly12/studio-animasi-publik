import * as THREE from 'three';
import { V } from '../../engine/core/util.js';
import { pengukur } from '../../engine/camera/bingkai.js';
import { Accum } from '../../engine/render/accum.js';
import { RANA, FPS } from '../../engine/core/waktu.js';
import { pasang } from '../../engine/characters/rig.js';
import { keeper } from '../../engine/characters/keeper.js';
import { pengantar } from '../../engine/characters/pengantar.js';
import { kampung, LAMPU } from '../../engine/world/kampung.js';
import { WATER, lentera } from '../../engine/world/dermaga.js';
import { seragam, pasangSemua } from '../../engine/fx/atmosfer.js';
import { langit } from '../../engine/fx/langit.js';
import { air } from '../../engine/fx/air.js';
import { hidup } from '../../engine/motion/pegas.js';
import { berucap } from '../../engine/motion/ucap.js';
import { awak } from '../laut-badai/awak.js';
import { SHOT, TAMBAT, pulang } from './shot.js';
const col = (c) => new THREE.Color(c);
// Air tenang: perahu hanya mengangguk pelan. Bentuk datanya sama dengan lambungIkut supaya gerak awaknya memakai kode yang sama.
const tenang = (t) => { const rx = 0.014 * hidup(t, 1, 1.5), rz = 0.022 * hidup(t, 4, 1.3); return { y: WATER + 0.07 + 0.012 * hidup(t, 7, 1.7), rx, rz, ry: Math.PI + 0.02 * hidup(t, 9, 0.6), ay: 0, ayL: 0.25 * hidup(t, 2, 2), rxL: rx, rzL: rz, lrx: 2 * rx, lrz: 2 * rz, terjang: 0 }; };
export function createStage(canvas, style, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const { pal, light: L, kind, shape, seed } = style, s = SHOT[style.shot], scene = new THREE.Scene(), info = {}, U = seragam(), nl = L.lampu; U.uKb.value.set(L.kabutD * 0.8, L.kabutH, WATER, L.fogD); U.uKbW.value.set(L.kabut); U.uKbN.value.set(L.fog);
  const S = langit(L, U, { malam: true }), es = new THREE.Scene(); S.material.uniforms.env.value = 1; es.add(S); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = L.env; S.material.uniforms.env.value = 0; scene.add(S); pm.dispose();
  const D = kampung({ pal, seed, night: true, U }); D.glow.value = 1; scene.add(D.root); [LAMPU.dermaga, LAMPU.jembatan, LAMPU.warung, LAMPU.rumah, LAMPU.pelataran, [1, 7.35, -21]].forEach((p, i) => U.uLp.value[i].set(...p, nl * (i === 5 ? 1.6 : 0.3)));
  const A = awak({ ucapan: style.ucapan, pal, kind, shape, seed, basah: 0.35, dayung: { tenaga: s.tenaga ?? 0.3, periode: 2.4 } }); scene.add(A.root); let KK = null, KC = null, gK, gC, N = null, la = null;
  if (s.jalan) { A.KK.root.parent.visible = A.KC.root.parent.visible = A.perahu.gantung.visible = false; A.perahu.dayung.position.set(0.2, 0.17, 1.2); A.perahu.dayung.rotation.set(Math.PI / 2, 0, 0); KK = keeper({ shape, kind, pal }); KC = pengantar({ kind, pal }); gK = pasang(KK); gC = pasang(KC); scene.add(gK, gC); N = pulang(KK.ukuran, KC.ukuran); la = new THREE.Group(); const l = lentera(true); { const tali = l.children.at(-1); tali.scale.y = 0.2; tali.position.y = 0.13; } l.position.y = -0.2; l.children[0].castShadow = false; la.add(l); scene.add(la); la.userData.l = l; }
  const W = air({ y: WATER, L, U, pantulan: true, warna: L.air }); scene.add(W.mesh);
  const key = new THREE.SpotLight(L.key, L.keyI, 0, 1.35, 0.6, 1.1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.006; key.shadow.camera.near = 0.08; key.shadow.camera.far = 8; scene.add(key, key.target);
  const dome = new THREE.DirectionalLight('#fff', L.domeI), jd = 3.4; dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); dome.shadow.bias = -0.0008; dome.shadow.normalBias = 0.014; Object.assign(dome.shadow.camera, { left: -jd, right: jd, top: jd, bottom: -jd, near: 0.3, far: 16 }); scene.add(dome, dome.target);
  const rim = new THREE.DirectionalLight(L.rim, L.rimI); rim.position.set(...L.rimDir); U.uTepi.value.set(...L.rimDir).normalize(); scene.add(rim, new THREE.HemisphereLight('#000', L.bounce, L.bounceI)); for (const n of ['dermaga', 'warung', 'rumah']) { const q = new THREE.PointLight('#ff9a3c', 3.0 * nl, 7, 1.6); q.position.set(LAMPU[n][0], LAMPU[n][1] - 0.12, LAMPU[n][2] + 0.12); scene.add(q); }
  const lights = { key, dome, keyRadius: L.keyR, low: col(L.domeLow), high: col(L.domeHigh), warm: col(L.domeWarm), sunDir: V(...L.sun).normalize() }; pasangSemua(scene, U); const cam = new THREE.PerspectiveCamera(40, w / h, 0.1, 220), acc = new Accum(r, w, h), Tk = V(0, 0, 0), arahK = (d, ke) => d.map(([x, f]) => [x, (q) => ke(f(q))]);
  const oK = s.kakek && { ...s.kakek, lihat: arahK(s.kakek.lihat, A.keKakek), angin: 0.2 }, oC = s.cucu && { ...s.cucu, lihat: arahK(s.cucu.lihat, A.keCucu), angin: 0.2 };
  const pose = (t) => { U.uT.value = U.uTs.value = t; D.set(t, 0.25 + 0.12 * hidup(t, 6, 1.3)); U.uLp.value[6].set(...D.lampuPerahu.toArray(), nl * 0.4); const k = tenang(t), c = s.kam(t);
    if (N) { A.root.position.set(TAMBAT.x, k.y, TAMBAT.z); A.root.rotation.set(k.rx, k.ry, k.rz, 'YXZ'); const q = N.at(t); gK.taruh(q.kakek.akar); gC.taruh(q.cucu.akar); KK.set(berucap(q.kakek.P, style.ucapan, 'keeper', t).P); KC.set(berucap(q.cucu.P, style.ucapan, 'pengantar', t).P); la.position.copy(q.lampu); la.rotation.set(q.ayunLampu[1], 0, q.ayunLampu[0]); la.updateMatrixWorld(true); la.userData.l.getWorldPosition(key.position); key.target.position.set(q.cucu.akar.x + 0.35, 0.95, 0.4); info.kontakIK = { kakek: KK.check, cucu: KC.check }; }
    else { const p = s.perahu(t); A.root.position.x = p.x; A.root.position.z = p.z; A.set(t, k, oK, oC, {}); key.position.copy(A.lampu); key.target.position.copy(Tk.set(0, 0.95, -0.35).applyMatrix4(A.root.matrixWorld)); info.kontakIK = { kakek: A.KK.check, cucu: A.KC.check }; }
    U.uLp.value[5].set(key.position.x, key.position.y, key.position.z, 0.22); dome.target.position.set(c.fokus[0], 0.8, c.fokus[2]); const g = 0.006; cam.position.set(c.pos[0] + g * hidup(t, 23, 1.6), c.pos[1] + g * hidup(t, 24, 1.8), c.pos[2]); cam.fov = c.fov; cam.lookAt(c.lihat[0], c.lihat[1] + g * hidup(t, 21, 1.4), c.lihat[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); scene.updateMatrixWorld(true); return c; }; pose(0);
  const ukurF = pengukur(scene, cam, { keeper: KK ?? A.KK, pengantar: KC ?? A.KC }, () => ({ bola: [{ p: key.position, r: 0.12 }] }));
  return { info, async prepare() { const T = performance.now(); r.setRenderTarget(acc.rt); await r.compileAsync(scene, cam); info.compile = Math.round(performance.now() - T); }, render(t, { samples = 32, ukur } = {}) {
    const T0 = performance.now(), c = pose(t); info.muka = ukurF(); if (ukur) return info.muka; dome.position.copy(dome.target.position).add(V(1.5, 5, 2)); dome.color.copy(lights.low).lerp(lights.high, 0.6); W.pantul(r, scene, cam, w, h);
    acc.render(scene, cam, lights, { samples, aperture: c.apertur, focus: V(...c.fokus), seed: seed + Math.round(t * FPS), grade: style.grade, onSample: (i) => { U.uSampel.value = i; }, gerak: { t, rana: style.rana ?? RANA, langkah: Math.min(8, samples), pose: (q) => V(...pose(q).fokus) } });
    r.getContext().finish(); info.ms = Math.round(performance.now() - T0); info.stat = acc.stat; info.gl = r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937);
  }, dispose() { W.dispose(); r.dispose(); r.forceContextLoss(); } };
}
