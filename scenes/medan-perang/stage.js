import * as THREE from 'three';
import { V } from '../../engine/core/util.js';
import { pengukur } from '../../engine/camera/bingkai.js';
import { Accum } from '../../engine/render/accum.js';
import { RANA, FPS } from '../../engine/core/waktu.js';
import { pasang } from '../../engine/characters/rig.js';
import { drummer } from '../../engine/characters/drummer.js';
import { jenderal } from '../../engine/characters/jenderal.js';
import { medan, pasukan, serpihan, stik, sabel } from '../../engine/world/medan.js';
import { seragam, pasangSemua } from '../../engine/fx/atmosfer.js';
import { langit } from '../../engine/fx/langit.js';
import { berucap } from '../../engine/motion/ucap.js';
import { hidup } from '../../engine/motion/pegas.js';
import { SHOT, TOKOH, JUMLAH } from './shot.js';
const col = (c) => new THREE.Color(c), Y = V(0, 1, 0);
export function createStage(canvas, style, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const { pal, light: L, kind, seed } = style, cek = style.shot === 'tokoh', s = cek ? TOKOH(style.pose) : SHOT[style.shot], scene = new THREE.Scene(), info = {}, U = seragam(); U.uKb.value.set(cek ? 0 : L.kabutD, L.kabutH, 0, cek ? 0 : L.fogD); U.uKbW.value.set(L.kabut); U.uKbN.value.set(L.fog);
  const S = langit(L, U, { malam: true }), es = new THREE.Scene(); S.material.uniforms.env.value = 1; es.add(S); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0.02).texture; S.material.uniforms.env.value = 0; scene.add(S); pm.dispose(); scene.environmentIntensity = L.env; S.material.uniforms.st.value = L.bintang; S.material.uniforms.aw.value = L.awan;
  const awal = s.at(0), KD = awal.drummer ? drummer({ kind, pal }) : null, KJ = awal.jenderal ? jenderal({ kind, pal }) : null, gD = KD && pasang(KD), gJ = KJ && pasang(KJ); for (const x of [gD, gJ]) if (x) scene.add(x);
  const md = cek ? null : medan({ seed }), ps = awal.pasukan ? pasukan(JUMLAH, { halus: s.ukuran === 'dekat' ? 1.6 : 1 }) : null, sp = awal.ledak ? serpihan(awal.ledak) : null, st = awal.stik ? [stik(), stik()] : [], sb = awal.jenderal?.sabel ? sabel() : null; for (const x of [md?.root, ps?.root, sp?.o, ...st, sb]) if (x) scene.add(x);
  if (cek) { const l = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6b6f80', roughness: 0.9 })); l.receiveShadow = true; scene.add(l); }
  const c0 = awal.cah, key = new THREE.SpotLight(c0.warna, c0.I, 0, c0.sudut, 0.45, c0.redup), dekat = s.ukuran && s.ukuran !== 'luas'; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.018; key.shadow.camera.near = c0.dekat; key.shadow.camera.far = c0.jauh; scene.add(key, key.target);
  const jd = dekat || cek ? 3.2 : 9, dome = new THREE.DirectionalLight('#fff', L.domeI); dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); dome.shadow.bias = -0.0008; dome.shadow.normalBias = jd > 5 ? 0.04 : 0.014; Object.assign(dome.shadow.camera, { left: -jd, right: jd, top: jd, bottom: -jd, near: -12, far: 30 }); scene.add(dome, dome.target);
  const rim = new THREE.DirectionalLight(L.rim, L.rimI), hemi = new THREE.HemisphereLight('#000', L.bounce, L.bounceI); rim.position.set(...L.rimDir); U.uTepi.value.set(...L.rimDir).normalize(); scene.add(rim, hemi);
  const lights = { key, dome, keyRadius: c0.R, low: col(L.domeLow), high: col(L.domeHigh), warm: col(L.domeWarm), sunDir: V(...L.glowDir).normalize() }; pasangSemua(scene, U);
  const cam = new THREE.PerspectiveCamera(40, w / h, 0.08, 260), acc = new Accum(r, w, h), sudut = ((style.sudut ?? 0) * Math.PI) / 180;
  const tokoh = (g, K, f, nama, t) => { const { P, ucap } = berucap(f.P, style.ucapan, nama, t, { k: nama === 'jenderal' ? 2.1 : 1.35, kepala: nama === 'jenderal' && style.shot === 'teriak' ? 0 : 1 }); g.taruh(f.akar); g.rotation.y += sudut; K.set(P); return ucap; };
  const pose = (t) => { U.uT.value = U.uTs.value = t; const q = s.at(t), c = s.kam(t), N = q.cah; info.mulut = {};
    if (KD) info.mulut.drummer = tokoh(gD, KD, q.drummer, 'drummer', t); if (KJ) info.mulut.jenderal = tokoh(gJ, KJ, q.jenderal.tokoh, 'jenderal', t);
    st.forEach((o, i) => { const x = q.stik[i]; o.visible = !!x; if (x) { o.position.copy(x.pos); o.quaternion.setFromUnitVectors(Y, x.arah); } }); if (sb) { sb.position.copy(q.jenderal.sabel.pos); sb.quaternion.setFromUnitVectors(Y, q.jenderal.sabel.arah); }
    md?.set(t, q.hit ?? 0); ps?.set(q.pasukan); sp?.set(t);
    key.position.copy(N.pos); key.target.position.copy(N.sasar); key.intensity = N.I; key.color.set(N.warna);
    const g = 0.004; cam.position.set(c.pos[0] + g * hidup(t, 23, 1.6), c.pos[1] + g * hidup(t, 24, 1.8), c.pos[2]); cam.fov = c.fov; cam.lookAt(...c.lihat); cam.updateProjectionMatrix(); dome.target.position.set(...(jd > 5 ? [0, 0, -5] : c.fokus)); cam.updateMatrixWorld(); scene.updateMatrixWorld(true); info.kontakIK = { drummer: KD?.check, jenderal: KJ?.check }; return c; }; pose(0);
  const rigUkur = {}; for (const [n, K] of [['drummer', KD], ['jenderal', KJ]]) if (K && (!s.aset || s.aset.includes(n))) rigUkur[n] = K; const ukurF = pengukur(scene, cam, rigUkur);
  return { info, async prepare() { const T = performance.now(); r.setRenderTarget(acc.rt); await r.compileAsync(scene, cam); info.compile = Math.round(performance.now() - T); }, render(t, { samples = 32, ukur } = {}) {
    const T0 = performance.now(), c = pose(t); info.muka = ukurF(); if (ukur) return info.muka;
    acc.render(scene, cam, lights, { samples, aperture: c.apertur, focus: V(...c.fokus), seed: seed + Math.round(t * FPS), grade: style.grade, onSample: (i) => { U.uSampel.value = i; }, gerak: { t, rana: style.rana ?? RANA, langkah: Math.min(12, samples), pose: (q) => V(...pose(q).fokus) } });
    r.getContext().finish(); info.ms = Math.round(performance.now() - T0); info.stat = acc.stat; info.gl = r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937);
  }, dispose() { r.dispose(); r.forceContextLoss(); } };
}
