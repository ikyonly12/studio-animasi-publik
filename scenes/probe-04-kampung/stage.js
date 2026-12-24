import * as THREE from 'three';
import { V } from '../../engine/core/util.js';
import { pengukur } from '../../engine/camera/bingkai.js';
import { kepalaLuwes, lenganJalan } from '../../engine/motion/luwes.js';
import { hidup } from '../../engine/motion/pegas.js';
import { Accum } from '../../engine/render/accum.js';
import { keeper } from '../../engine/characters/keeper.js';
import { kampung, LAMPU } from '../../engine/world/kampung.js';
import { WATER } from '../../engine/world/dermaga.js';
import { seragam, pasangSemua } from '../../engine/fx/atmosfer.js';
import { langit } from '../../engine/fx/langit.js';
import { air } from '../../engine/fx/air.js';
import { hujan } from '../../engine/fx/hujan.js';
import { berucap } from '../../engine/motion/ucap.js';
import { RANA } from '../../engine/core/waktu.js';
import { SHOT, TEMPAT, J, jalur } from './shot.js';
const sm = THREE.MathUtils.smoothstep, col = (c) => new THREE.Color(c);
export function createStage(canvas, style, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const { pal, light: L, kind, shape, seed } = style, night = !!L.lantern, sh = SHOT[style.shot ?? 'mata'], E = { kabut: true, pantulan: true, hujan: false, basah: false, ...style.efek }, tp = TEMPAT[sh.tempat], jalan = sh.aksi === 'jalan', scene = new THREE.Scene(), sd = V(...L.sun).normalize();
  // Atmosfer: satu set seragam untuk seluruh adegan
  const U = seragam(); U.uKb.value.set(E.kabut ? L.kabutD * (E.hujan ? 1.35 : 1) : 0, L.kabutH, WATER, L.fogD * (E.hujan ? 1.3 : 1)); U.uKbW.value.set(L.kabut); U.uKbN.value.set(L.fog); U.uBasah.value = E.basah ? 1 : 0; U.uHujan.value = E.hujan ? 1 : 0; const nl = L.lampu ?? 0;
  const S = langit(L, U, { malam: night }), es = new THREE.Scene(); S.material.uniforms.env.value = 1; es.add(S); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = L.env; S.material.uniforms.env.value = 0; scene.add(S); pm.dispose();
  const D = kampung({ pal, seed, night: night || nl > 0.3, U }); D.glow.value = night ? 1 : nl > 0.3 ? 0.55 : 0.12; scene.add(D.root); D.lentera.children[0].material.emissiveIntensity = night ? 7 : nl > 0.3 ? 4 : 0.7;
  D.atap.forEach(([x, z, a, b, p, y], i) => { U.uAtap.value[i].set(x, z, a, b); U.uAtapR.value[i].set(Math.sin(p), Math.cos(p), y, 0); });
  D.kotak.forEach(([x, z, a, b, p, y0, y1], i) => { U.uKotak.value[i].set(x, z, a, b); U.uKotakR.value[i].set(Math.sin(p), Math.cos(p), y0, y1); });
  const kl = [LAMPU.dermaga, LAMPU.jembatan, LAMPU.warung, LAMPU.rumah, LAMPU.pelataran, [1, 7.35, -21]]; kl.forEach((p, i) => U.uLp.value[i].set(...p, nl * (i === 5 ? 1.6 : 0.32)));
  const K = keeper({ shape, kind, pal }), badan = new THREE.Group(); K.root.position.z = 0.4; badan.add(K.root); scene.add(badan); badan.position.set(...tp.kaki); badan.rotation.y = tp.hadap + (sh.putar ?? 0);
  const W = air({ y: WATER, L, U, pantulan: E.pantulan, warna: L.air }); scene.add(W.mesh); const Hj = E.hujan ? hujan({ U, L, seed }) : null; if (Hj) scene.add(Hj);
  // Cahaya: kunci = lentera terdekat (malam) atau matahari; kubah = langit; tepi = bulan/langit seberang; dua titik hangat tanpa bayangan
  const s0 = sh.kam(0), peta = !!sh.peta, lp = LAMPU[sh.lampu], titikKunci = V(tp.kaki[0], 1.1, tp.kaki[2]), key = night ? new THREE.SpotLight(L.key, L.keyI, 0, 1.3, 0.6, 1.1) : new THREE.DirectionalLight(L.key, L.keyI); key.castShadow = true; key.shadow.mapSize.set(night ? 1024 : 2048, night ? 1024 : 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = night ? 0.006 : 0.012; scene.add(key, key.target);
  const jk = peta ? 9 : 6; if (night) { key.position.set(lp[0], lp[1] - 0.02, lp[2]); key.target.position.copy(titikKunci).y = 0.75; key.shadow.camera.near = 0.1; key.shadow.camera.far = 9; } else { key.target.position.set(tp.kaki[0], 0.6, tp.kaki[2] - 1); key.position.copy(sd).multiplyScalar(16).add(key.target.position); Object.assign(key.shadow.camera, { left: -jk, right: jk, top: jk, bottom: -jk, near: 1, far: 34 }); }
  const dome = new THREE.DirectionalLight('#fff', L.domeI), jd = peta ? 7 : 2.6; dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); dome.shadow.bias = -0.0008; dome.shadow.normalBias = peta ? 0.025 : 0.012; Object.assign(dome.shadow.camera, { left: -jd, right: jd, top: jd, bottom: -jd, near: 0.3, far: 16 }); dome.target.position.set(tp.kaki[0], peta ? 0.5 : 1.0, tp.kaki[2] + (peta ? -1 : 0)); scene.add(dome, dome.target);
  const rim = new THREE.DirectionalLight(L.rim, L.rimI); rim.position.set(...L.rimDir); U.uTepi.value.set(...L.rimDir).normalize(); scene.add(rim, new THREE.HemisphereLight('#000', L.bounce, L.bounceI));
  if (nl > 0) { const lain = (sh.tempat === 'rumah' ? ['rumah', 'dermaga'] : ['warung', 'rumah', 'dermaga', 'jembatan']).filter((n) => !night || n !== sh.lampu).slice(0, peta ? 3 : 2); for (const n of lain) { const p = new THREE.PointLight('#ff9a3c', (night ? 3.6 : 2.2) * nl, 7, 1.6); p.position.set(LAMPU[n][0], LAMPU[n][1] - 0.12, LAMPU[n][2] + 0.12); scene.add(p); } }
  const lights = { key, dome, keyRadius: L.keyR, low: col(L.domeLow), high: col(L.domeHigh), warm: col(L.domeWarm), sunDir: sd };
  pasangSemua(scene, U, (o) => E.basah && /^(dermaga|jembatan|pelataran|rumah|warung|atap|dekat)/.test(o.name));
  const cam = new THREE.PerspectiveCamera(s0.fov, w / h, 0.1, 220), acc = new Accum(r, w, h), info = {}, P = {};
  const kamera = (t) => { const s = sh.kam(t); cam.position.set(...s.pos); cam.fov = s.fov; cam.lookAt(...s.lihat); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return s; }; kamera(0);
  const pose = (t) => {
    U.uT.value = U.uTs.value = t; const angin = 0.25 + 0.2 * Math.sin(t * 0.9) + 0.1 * Math.sin(t * 2.3 + 1) + (E.hujan ? 0.2 : 0); D.set(t, angin); if (nl) U.uLp.value[6].set(...D.lampuPerahu.toArray(), nl * 0.4);
    // Tokoh: berdiri santai, atau berjalan memakai siklus langkah bersama
    const br = Math.sin(t * 2.5 - 0.6); Object.assign(P, { yaw: 0.12 + 0.05 * Math.sin(t * 0.8) + 0.02 * hidup(t, 1, 1.4), pitch: 0.03 + 0.016 * hidup(t, 4, 1.2), roll: 0.03 + 0.014 * hidup(t, 8, 0.9), lean: 0, gazeX: 0.1, gazeY: 0.02, wide: 0.92, browL: 0.15, browR: 0.3, mouth: 0.1, wind: angin, breath: br, badan: [0, 0, 0], blink: Math.max(0, 1 - Math.abs((t % 2.7) - 1.3) / 0.085), sway: V(0.012 + 0.004 * Math.sin(t * 1.3), -0.006 + 0.002 * br, 0), feet: undefined, pinggul: 0, puntir: 0 });
    P.hands = [-1, 1].map((q) => ({ wrist: V(q * 0.3 + 0.01, 0.74 + 0.003 * br, -0.33), dir: V(q * 0.12, -1, 0.1), palm: V(-q, 0, 0.15), curl: [0.4, 0.38, 0.36, 0.34], thumb: 0.3, spread: 0.6 }));
    if (jalan) { const q = J.at(t), p = jalur(t); badan.position.set(...p); badan.rotation.y = tp.hadap; const beres = 1 - q.m, tiba = sm(t, 2.2, 2.75); P.feet = q.feet.map((F) => ({ ...F, z: F.s - q.s - 0.4 })); P.sway = V(q.geser, q.turun + 0.002 * br * beres, 0.012 * q.m); P.pinggul = q.pinggul; P.puntir = -q.pinggul * 0.8; Object.assign(P, kepalaLuwes((s) => { const j = J.at(s), i = sm(s, 2.2, 2.75); return [0.42 * i + 0.03 * j.ayun, 0.05 + j.angguk - 0.05 * j.m - 0.08 * i, -j.geser * 1.6 - 0.04 * i]; }, t, { benih: 3 })); P.badan = [0.075 * q.m + 0.6 * q.angguk, 0, -q.geser * 2.4]; P.gazeX = 0.42 * sm(t, 2.05, 2.15); P.gazeY = -0.05 + 0.12 * tiba; P.wide = 0.95 + 0.1 * tiba; P.browL = P.browR = 0.5 * tiba; P.wind = 0.3 * q.m + angin * 0.6;
      P.hands = lenganJalan(J, t, J.ayunan, q).map((h) => ({ ...h, wrist: V(...h.wrist), dir: V(...h.dir), palm: V(...h.palm) })); dome.target.position.set(p[0], 1, p[2]); if (night) key.target.position.set(p[0], 0.75, p[2]); }
    P.mulut = undefined; K.set(berucap(P, style.ucapan, 'keeper', t).P); const s = kamera(t); if (Hj) Hj.material.uniforms.uC.value.set(cam.position.x + (s.lihat[0] - s.pos[0]) * 0.5, 0, cam.position.z + (s.lihat[2] - s.pos[2]) * 0.5); scene.updateMatrixWorld(true); info.kontakIK = K.check; info.shot = style.shot; return s; };
  const ukurF = pengukur(scene, cam, { keeper: K });
  return { info, async prepare() { const T = performance.now(); r.setRenderTarget(acc.rt); await r.compileAsync(scene, cam); info.compile = Math.round(performance.now() - T); }, render(t, { samples = 32, ukur } = {}) {
    const s = pose(t); info.muka = ukurF(); if (ukur) return info.muka;
    const T0 = performance.now(); dome.position.copy(dome.target.position).add(V(1.5, 5, 2)); dome.color.copy(lights.low).lerp(lights.high, 0.6); W.pantul(r, scene, cam, w, h, Hj ? [Hj] : []); info.pantulan = W.stat;
    // Tokoh, kamera, dan hujan maju bersama di dalam bukaan rana
    acc.render(scene, cam, lights, { samples, aperture: s.apertur, focus: V(...s.fokus), seed: seed + Math.round(t * 24), grade: style.grade, onSample: (i) => { U.uSampel.value = i; }, gerak: { t, rana: style.rana ?? RANA, langkah: Math.min(8, samples), pose: (q) => V(...pose(q).fokus) } });
    r.getContext().finish(); info.ms = Math.round(performance.now() - T0); info.stat = acc.stat; info.gl = r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937);
  }, dispose() { W.dispose(); r.dispose(); r.forceContextLoss(); } };
}
