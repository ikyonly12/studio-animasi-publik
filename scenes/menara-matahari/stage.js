import * as THREE from 'three';
import { V } from '../../engine/core/util.js';
import { pengukur } from '../../engine/camera/bingkai.js';
import { Accum } from '../../engine/render/accum.js';
import { RANA, FPS } from '../../engine/core/waktu.js';
import { pasang } from '../../engine/characters/rig.js';
import { murid } from '../../engine/characters/murid.js';
import { guru } from '../../engine/characters/guru.js';
import { matahari, kunci, kota, menara, loteng, JENDELA } from '../../engine/world/menara.js';
import { lentera } from '../../engine/world/dermaga.js';
import { seragam, pasangSemua } from '../../engine/fx/atmosfer.js';
import { langit } from '../../engine/fx/langit.js';
import { hidup } from '../../engine/motion/pegas.js';
import { berucap } from '../../engine/motion/ucap.js';
import { SHOT, TOKOH } from './shot.js';
const col = (c) => new THREE.Color(c), Z = V(0, 0, 1);
// Isi panggung per tempat: hanya yang bisa terlihat yang dibuat, jadi shot dalam ruangan tidak membayar kota.
const ISI = { luar: ['kota', 'menara', 'surya', 'atap'], galeri: ['menara', 'atap'], kota: ['kota'], roda: ['menara', 'jejak'], fajar: ['kota', 'menara', 'surya'], pagi: ['menara'], loteng: ['loteng'] };
export function createStage(canvas, style, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const { pal, light: L, kind, seed } = style, s = style.shot === 'tokoh' ? TOKOH(style.pose) : SHOT[style.shot], isi = style.shot === 'tokoh' ? [] : ISI[s.set], ada = (n) => isi.includes(n), scene = new THREE.Scene(), info = {}, U = seragam(); U.uKb.value.set(ada('kota') ? L.kabutD : 0, L.kabutH, -9, L.fogD); U.uKbW.value.set(L.kabut); U.uKbN.value.set(L.fog);
  const S = langit(L, U, { malam: true }), es = new THREE.Scene(); S.material.uniforms.env.value = 1; es.add(S); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0.02).texture; S.material.uniforms.env.value = 0; scene.add(S); pm.dispose();
  // Tokoh dan dunia
  const awal = s.at(0), KM = awal.murid ? murid({ kind, pal }) : null, KG = awal.guru ? guru({ kind, pal }) : null, gM = KM && pasang(KM), gG = KG && pasang(KG); for (const x of [gM, gG]) if (x) scene.add(x);
  const kt = ada('kota') ? kota({ seed }) : null, mn = ada('menara') ? menara({ seed }) : null, lt = ada('loteng') ? loteng({ seed }) : null, mt = ada('surya') ? matahari() : null, kc = awal.kunci ? kunci() : null; for (const x of [kt, mn, lt, mt]) if (x) scene.add(x.root); if (kc) scene.add(kc); if (mn) { mn.luar.visible = ada('atap'); mn.jejak.visible = ada('jejak'); }
  const la = awal.lentera ? new THREE.Group() : null; if (la) { const l = lentera(true), tali = l.children.at(-1); tali.scale.y = 0.13; tali.position.y = 0.11; l.children[0].castShadow = false; la.add(l); scene.add(la); }
  // Matahari macet yang terlihat dari jendela loteng: cakram pendar jauh di luar
  const mj = awal.suryaJendela ? new THREE.Mesh(new THREE.CircleGeometry(3.1, 48), new THREE.MeshBasicMaterial({ color: '#ff9a3c' })) : null; if (mj) { mj.position.set(-22, JENDELA.y - 2.6, 0.9); mj.rotation.y = Math.PI / 2; scene.add(mj); }
  const lantai = isi.length ? null : new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6b6f80', roughness: 0.9 })); if (lantai) { lantai.receiveShadow = true; scene.add(lantai); }
  const c0 = awal.cah, key = new THREE.SpotLight(c0.warna, c0.I, 0, c0.sudut, 0.45, c0.redup); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -0.0005; key.shadow.normalBias = c0.dekat > 1 ? 0.02 : 0.006; key.shadow.camera.near = c0.dekat; key.shadow.camera.far = c0.jauh; scene.add(key, key.target);
  const dome = new THREE.DirectionalLight('#fff', L.domeI), jd = s.set === 'luar' || s.set === 'kota' || s.set === 'fajar' ? 15 : 3.6; dome.castShadow = true; dome.shadow.mapSize.set(1024, 1024); dome.shadow.bias = -0.0008; dome.shadow.normalBias = jd > 5 ? 0.05 : 0.014; Object.assign(dome.shadow.camera, { left: -jd, right: jd, top: jd, bottom: -jd, near: -12, far: 30 }); scene.add(dome, dome.target);
  const rim = new THREE.DirectionalLight(L.rim, L.rimI), hemi = new THREE.HemisphereLight('#000', L.bounce, L.bounceI); rim.position.set(...L.rimDir); U.uTepi.value.set(...L.rimDir).normalize(); scene.add(rim, hemi);
  const tangga = new THREE.PointLight('#ffa04a', 0, 6, 1.5); tangga.position.set(2.0, 2.4, 0.5); scene.add(tangga); // lampu bantu: tangga loteng, atau pendar lentera ke segala arah
  const lights = { key, dome, keyRadius: c0.R, low: col(L.domeLow), high: col(L.domeHigh), warm: col(L.domeWarm), sunDir: V(0, 0.2, -1).normalize() }; pasangSemua(scene, U);
  const cam = new THREE.PerspectiveCamera(40, w / h, 0.1, 260), acc = new Accum(r, w, h), F = L.fajar, A = Object.fromEntries(['zenith', 'horizon', 'glow', 'fog', 'kabut', 'domeLow', 'domeHigh', 'domeWarm', 'rim', 'bounce'].map((n) => [n, [col(L[n]), col(F[n])]])), campur = (n, k, o) => o.copy(A[n][0]).lerp(A[n][1], k), M = S.material.uniforms, sudut = ((style.sudut ?? 0) * Math.PI) / 180; if (style.shot === 'tokoh') scene.traverse((o) => { if (o === gM || o === gG) o.rotation.order = 'YXZ'; });
  const taruhTokoh = (g, K, f, t) => { g.taruh(f.akar); if (sudut) g.rotation.y += sudut; K.set(berucap(f.P, style.ucapan, K === KM ? 'murid' : 'guru', t).P); };
  const pose = (t) => { U.uT.value = U.uTs.value = t; const q = s.at(t), c = s.kam(t), k = q.fajar ?? 0, N = q.cah;
    for (const [n, o] of [['zenith', M.z.value], ['horizon', M.h.value], ['glow', M.s.value], ['fog', U.uKbN.value], ['kabut', U.uKbW.value], ['domeLow', lights.low], ['domeHigh', lights.high], ['domeWarm', lights.warm], ['rim', rim.color], ['bounce', hemi.groundColor]]) campur(n, k, o); M.st.value = L.bintang * (1 - Math.min(1, k * 1.6)); M.aw.value = L.awan + (F.awan - L.awan) * k; const mix = (n) => L[n] + (F[n] - L[n]) * k; dome.intensity = mix('domeI'); rim.intensity = mix('rimI'); hemi.intensity = mix('bounceI'); scene.environmentIntensity = L.env * (1 + 1.1 * k);
    if (KM && q.murid) taruhTokoh(gM, KM, q.murid, t); if (KG && q.guru) taruhTokoh(gG, KG, q.guru, t); if (kc && q.kunci) { kc.position.copy(q.kunci.pos); kc.quaternion.setFromUnitVectors(Z, q.kunci.arah).multiply(new THREE.Quaternion().setFromAxisAngle(Z, q.kunci.putar)); if (sudut) kc.visible = false; }
    if (la) { la.position.copy(q.lentera.pos).add(V(0, 0.13, 0)); la.rotation.set(q.lentera.ayun[0], 0, q.lentera.ayun[1]); la.children[0].position.y = -0.13; }
    mt?.set(q.surya); mn?.set({ roda: q.roda ?? 0 }); if (kt) { kt.set(t); kt.beku.value = q.beku ?? 0; kt.lampu.forEach((l, i) => (l.value = q.padam ? q.padam(i) : 1)); } lt?.set(t, q.sinar && { sinar: q.sinar.k, arah: q.sinar.arah }); if (mj) mj.material.color.set('#ff8a30').multiplyScalar(1.6 * q.suryaJendela);
    key.position.copy(N.pos); key.target.position.copy(N.sasar); key.intensity = N.I; key.color.set(N.warna); if (q.lentera) { tangga.position.copy(la.position); tangga.position.y -= 0.1; tangga.intensity = (q.bantuK ?? 0.42) * N.I; } else { tangga.intensity = q.bantu?.I ?? 0; if (q.bantu) tangga.position.copy(q.bantu.pos); }
    const g = c.pos[2] > 10 ? 0.015 : 0.005; cam.position.set(c.pos[0] + g * hidup(t, 23, 1.6), c.pos[1] + g * hidup(t, 24, 1.8), c.pos[2]); cam.fov = c.fov; cam.lookAt(c.lihat[0], c.lihat[1] + g * hidup(t, 21, 1.4), c.lihat[2]); cam.updateProjectionMatrix(); dome.target.position.set(...(jd > 5 ? [0, -3, -8] : [c.fokus[0], 0.8, c.fokus[2]])); cam.updateMatrixWorld(); scene.updateMatrixWorld(true); info.kontakIK = { murid: KM?.check, guru: KG?.check }; return c; }; pose(0);
  const rigUkur = {}; for (const [n, K] of [['murid', KM], ['guru', KG]]) if (K && (!s.aset || s.aset.includes(n))) rigUkur[n] = K; const ukurF = pengukur(scene, cam, rigUkur);
  return { info, async prepare() { const T = performance.now(); r.setRenderTarget(acc.rt); await r.compileAsync(scene, cam); info.compile = Math.round(performance.now() - T); }, render(t, { samples = 32, ukur } = {}) {
    const T0 = performance.now(), c = pose(t); info.muka = ukurF(); if (ukur) return info.muka;
    acc.render(scene, cam, lights, { samples, aperture: c.apertur, focus: V(...c.fokus), seed: seed + Math.round(t * FPS), grade: style.grade, onSample: (i) => { U.uSampel.value = i; }, gerak: { t, rana: style.rana ?? RANA, langkah: Math.min(8, samples), pose: (q) => V(...pose(q).fokus) } });
    r.getContext().finish(); info.ms = Math.round(performance.now() - T0); info.stat = acc.stat; info.gl = r.getContext().getParameter(r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937);
  }, dispose() { r.dispose(); r.forceContextLoss(); } };
}
