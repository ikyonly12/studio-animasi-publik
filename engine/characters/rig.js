import * as THREE from 'three';
import { kain } from './kain.js';
import { mulut } from './mulut.js';
import { dariMouth } from '../audio/mulut.mjs';
import { V, taper, Form, rbox, ik, lerp } from '../core/util.js';
import { surface } from '../materials.js';
// Rig bersama semua tokoh: badan, kepala, mata, alis, mulut, lengan + lima jari, kaki IK, kain pinggang.
// Bentuk (S) berisi proporsi. Busana, hiasan kepala, dan alas kaki datang dari berkas tokoh lewat fungsi `pakai`.
// Pusat tokoh berada di (0, 0, Z0) ruang rig; gerak dari engine/motion memakai pusat itu (lihat pasang()).
export const Z0 = -0.4;
export const mesh = (g, m, parent, p) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.copy(p); parent?.add(o); return o; };
export const ell = (x, y, z, a = 28, b = 20) => new THREE.SphereGeometry(1, a, b).scale(x, y, z);
export const link = (m, a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, L, 1); };
export function stitches(parent, pts, mat, gap = 0.024) { const c = new THREE.CatmullRomCurve3(pts), n = Math.floor(c.getLength() / gap), g = new THREE.CapsuleGeometry(0.0026, 0.012, 3, 8); for (let i = 0; i < n; i++) { const s = mesh(g, mat, parent, c.getPointAt((i + 0.5) / n)); s.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangentAt((i + 0.5) / n)); } }
function hand(M, side, k) {
  const g = new THREE.Group(), fs = [];
  mesh(rbox(0.07 * k, 0.078 * k, 0.03 * k, 0.014 * k, 4), M.skin, g, V(0, 0.045 * k, 0));
  const joint = new THREE.SphereGeometry(1, 16, 12);
  const finger = (x, y, z, L, r, rz, ry = 0) => { const root = new THREE.Group(); root.position.set(x * k, y * k, z * k); root.rotation.set(0, ry, rz); g.add(root); let p = root; const seg = [];
    [0.42, 0.32, 0.26].forEach((q, i) => { const j = new THREE.Group(); if (i) j.position.y = seg[i - 1].L; p.add(j); const l = L * q * k, rr = r * k * (1 - i * 0.09); mesh(new THREE.CapsuleGeometry(rr, l * 0.92, 5, 14), M.skin, j, V(0, l / 2, 0)); const b = mesh(joint, M.joint, j); b.scale.setScalar(rr * 1.07); seg.push(Object.assign(j, { L: l })); p = j; });
    fs.push({ root, seg, rz }); };
  [-0.027, -0.009, 0.009, 0.027].forEach((x, i) => finger(x * side * -1 * -1, 0.083 - Math.abs(i - 1.4) * 0.002, 0, [0.062, 0.076, 0.08, 0.07][i], 0.0092, -x * side * 5));
  finger(0.034 * side, 0.03, 0.006, 0.062, 0.0108, -0.85 * side, 0.5 * side);
  mesh(ell(0.026 * k, 0.022 * k, 0.02 * k), M.joint, g);
  return { g, pose(c, th = 0.3, sp = 1) { fs.forEach((f, i) => { const q = i === 4 ? th : Array.isArray(c) ? c[i] : c; f.seg[0].rotation.x = q * 0.75; f.seg[1].rotation.x = q * 1.05; f.seg[2].rotation.x = q * 0.7; f.root.rotation.z = i === 4 ? f.rz : f.rz * sp; }); },
    orient(w, dir, palmN) { const Y = dir.clone().normalize(), Z = palmN.clone().addScaledVector(Y, -palmN.dot(Y)).normalize(), X = Y.clone().cross(Z); g.position.copy(w); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); } };
}
// Proporsi kaki, pinggang, dan tangan bawaan (kakek). Tokoh lain menimpa seperlunya di S.
const DASAR = { tangan: 1.12, pinggang: 0.72, pinggulY: 0.665, mulutK: 1, kainR: 0.082, duduk: 0.1,
  kaki: { hip: [0.082, 0.66], L: [0.286, 0.293], ankle: 0.098, tumit: -0.032, ujung: 0.105, belakang: -0.0625, depan: 0.1525, lebar: 0.046 },
  panggul: { prof: [[-1, 1], [-0.4, 0.95], [0.3, 0.81], [1, 0.74]], hx: 0.186, hy: 0.125, hz: 0.162, n: 2.7 }, dasar: [0.15, 0.1, 0.115, -0.07], tungkai: { paha: [0.068, 0.07], lutut: 0.0715, betis: [0.0715, 0.074], tulang: [0.031, 0.027], mata: 0.031 } };
export const lengkap = (S) => ({ ...DASAR, ...S });
// Ukuran yang dibutuhkan engine/motion, supaya gerak tidak menebak proporsi tokoh
export const ukuran = (S0) => { const S = lengkap(S0); return { ...S.kaki, bahu: S.sh, lengan: S.arm, tangan: S.tangan, dudukY: S.duduk, pinggang: S.pinggang, sisi: S.sisi, dudukCondong: S.dudukCondong ?? 0.03, siku: S.siku ?? [0.9, -0.5, -0.6], ulur: S.ulur ?? 0.975, dekap: S.dekap ?? [0.93, 0.33], sikuDepan: S.sikuDepan ?? [0.75, -1, -0.4], sikuSisi: S.sikuSisi, lututDuduk: S.lututDuduk ?? 0.2, pahaSamping: S.pahaSamping ?? 0, pahaR: S.tungkai.paha[1], pahaLuar: S.celanaPendek ? S.celanaPendek.r[0] : S.tungkai.paha[1], skala: (S.kaki.L[0] + S.kaki.L[1]) / 0.579, lenganK: (S.arm[0] + S.arm[1]) / 0.49 }; };

export function rig({ S: S0, kind, pal, pakai }) {
  const S = lengkap(S0), root = new THREE.Group(), felt = kind === 'felt', wood = kind === 'kayu', s = (c, o = {}) => surface(kind, c, { bare: pal.bare, ...o });
  const M = { skin: s(pal.skin, { wear: 0.25 }), joint: s(wood ? pal.skinDark : pal.skin, { wear: 0 }), dark: s(pal.skinDark, { wear: 0 }), hair: s(pal.hair, { wear: 0 }), white: surface('polos', '#f3ead8', { rough: 0.22 }), iris: surface('polos', pal.iris, { rough: 0.2 }), pupil: surface('polos', '#120c0a', { rough: 0.12 }), hi: new THREE.MeshBasicMaterial({ color: '#fff8e8' }), mouth: surface('polos', '#4a1512', { rough: 0.5 }), tongue: surface('polos', '#c2564a', { rough: 0.5 }), brass: surface('polos', '#c08a35', { metal: 0.85, rough: 0.35 }), ...pakai.bahan(s, pal) };
  // Badan
  const T = new Form(S.torso), body = new THREE.Group(); body.position.set(0, S.torsoY, Z0); root.add(body); mesh(T.geo({ seg: 96 }), M.shirt, body);
  const neck = mesh(new THREE.CylinderGeometry(S.neck * 0.9, S.neck, 0.16, 28), M.joint, root, V(0, S.torsoY + S.torso.hy + 0.02, Z0)); neck.userData.y = neck.position.y;
  // Kepala
  const H = new Form(S.head), head = new THREE.Group(), pivotY = S.headY - S.head.hy * 0.85; head.position.set(0, pivotY, -0.38); root.add(head); const hd = new THREE.Group(); hd.position.y = S.headY - pivotY; head.add(hd);
  mesh(H.geo({ seg: 96, rows: 80 }), M.skin, hd);
  const [nx, ny, nz] = S.nose, np = H.face(0, S.noseY); const nose = mesh(ell(nx, ny, nz), M.skin, hd, np.p); nose.rotation.x = -0.12;
  for (const sd of [-1, 1]) { const e = mesh(ell(...S.ear), M.skin, hd, H.at(sd * 1.62, -0.05, -0.002)); e.rotation.set(0, sd * -0.35, sd * -0.16); const c = mesh(ell(S.ear[0] * 0.7, S.ear[1] * 0.55, S.ear[2] * 0.5), M.dark, hd, H.at(sd * 1.5, -0.06, S.ear[0] * 0.55)); c.rotation.copy(e.rotation); }
  // Mata: bola mata + dua kelopak yang berputar, jadi kedipan tidak menembus pupil
  const eyes = [], r = S.eye.r;
  for (const sd of [-1, 1]) { const f = H.face(sd * S.eye.x, S.eye.y), g = new THREE.Group(); g.position.copy(f.p).addScaledVector(f.n, -r * 0.5); const yaw = Math.atan2(f.n.x, f.n.z) * 0.6; g.rotation.y = yaw; g.scale.set(1.14, 1, 1); hd.add(g);
    mesh(new THREE.SphereGeometry(r, 36, 24), M.white, g); const ball = new THREE.Group(); g.add(ball);
    const cap = (rad, th, m) => { const c = mesh(new THREE.SphereGeometry(rad, 32, 10, 0, 6.2832, 0, th), m, ball); c.rotation.x = Math.PI / 2; c.castShadow = false; return c; };
    cap(r * 1.012, 0.62, M.pupil); cap(r * 1.022, 0.55, M.iris); cap(r * 1.034, 0.32, M.pupil); const hl = new THREE.Group(); ball.add(hl); const hc = mesh(new THREE.SphereGeometry(r * 1.045, 16, 6, 0, 6.2832, 0, 0.13), M.hi, hl); hc.rotation.x = Math.PI / 2; hc.castShadow = false; hl.rotation.set(-0.3, -0.28, 0);
    const lid = (d) => { const L = new THREE.Group(); g.add(L); const m = mesh(new THREE.SphereGeometry(r * 1.1, 36, 14, 0, 6.2832, 0, Math.PI / 2), M.skin, L); if (d < 0) m.rotation.z = Math.PI; const e = mesh(new THREE.TorusGeometry(r * 1.09, d > 0 ? 0.0044 : 0.0026, 8, 40, Math.PI), d > 0 ? M.hair : M.dark, L); e.rotation.x = Math.PI / 2;
      // Bulu mata menempel di tepi kelopak atas, jadi ikut berkedip
      if (d > 0 && S.bulu) for (const [q, l] of S.bulu) { const a = sd > 0 ? q : Math.PI - q, R = r * 1.09, z = V(Math.cos(a), 0, Math.sin(a)); mesh(taper([z.clone().multiplyScalar(R * 0.98), z.clone().multiplyScalar(R + l * 0.55).add(V(0, l * 0.1, 0)), z.clone().multiplyScalar(R + l).add(V(0, l * 0.42, 0))], (t) => 0.0042 * (1 - t) + 0.0009, 10, 8), M.hair, L); }
      return L; };
    eyes.push({ ball, up: lid(1), lo: lid(-1), yaw, sd }); }
  const brows = [-1, 1].map((sd) => { const g = new THREE.Group(), c = H.face(sd * S.eye.x, S.eye.y + r * 1.42).p; g.position.copy(c); hd.add(g); const w = r * 1.12, P = [-1, -0.35, 0.35, 1].map((u, i) => H.face(sd * S.eye.x + u * w, S.eye.y + r * 1.42 + [-0.004, 0.012, 0.014, -0.006][i] * (r / 0.05), 0.006).p.sub(c)); mesh(taper(P, (t) => 0.0035 + 0.0085 * (S.alisTebal ?? 1) * Math.sin(Math.PI * Math.min(1, (sd > 0 ? 1 - t : t) * 0.9 + 0.1)), 24), M.hair, g); return { g, y: c.y, z: c.z }; });
  const mlt = mulut(H, S.mouthY, { ...M, dark: M.bibir ?? M.dark }, hd);
  // Lengan
  const [aL, bL, ar] = S.arm, pendek = !!S.lenganPendek, arms = [-1, 1].map((sd) => { const mk = (r0, r1, m) => mesh(new THREE.CylinderGeometry(r1, r0, 1, 28, 6), m, root), sph = (rr, m) => mesh(new THREE.SphereGeometry(rr, 24, 18), m, root); const h = hand(M, sd < 0 ? 1 : -1, S.tangan); root.add(h.g);
    const A = { sd, S: V(sd * S.sh[0], S.sh[1], Z0), up: mk(ar * 1.12, ar, pendek ? M.skin : M.sleeve), fo: mk(ar * 1.0, ar * (pendek ? 0.72 : 0.92), pendek ? M.skin : M.sleeve), wr: mk(ar * 0.62, ar * 0.56, M.skin), sj: sph(ar * (pendek ? 1.42 : 1.18), M.sleeve), ej: sph(ar * (pendek ? 1.06 : 1.02), wood ? M.joint : M.sleeve), h };
    if (pendek) { A.ln = mk(ar * 1.4, ar * 1.62, M.sleeve); A.cu = mesh(new THREE.TorusGeometry(ar * 1.58, 0.005, 10, 30), M.trim, root); } else A.cu = mesh(new THREE.TorusGeometry(ar * 0.9, 0.0075, 10, 30), M.trim, root); return A; });
  // Kaki: IK pinggul-lutut-mata kaki. Dipasang di root supaya telapak tetap tertanam saat badan bergerak
  const LEG = S.kaki, K = S.tungkai, celana = S.celanaPendek, hip = new THREE.Group(); root.add(hip); const HF = new Form(S.panggul);
  const kg = HF.geo({ off: (a, t) => 0.006 * Math.sin(a * 7) * (1 - t), seg: 96, rows: 24 }), kc = new THREE.CatmullRomCurve3(Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * 6.28318; return HF.at(a, -1, 0.006 * Math.sin(a * 7)); }), true), kt = new THREE.TubeGeometry(kc, 140, S.kelim ?? 0.006, 8, true);
  const kk = kain(kg, 96, 24, kt, Array.from({ length: kt.attributes.position.count }, (_, v) => kc.getPointAt((Math.floor(v / 9) / 140) % 1))); mesh(kg, M.cloth, hip); mesh(kt, M.vtrim, hip); { const [x, y, z, d] = S.dasar; mesh(ell(x, y, z), M.pants, hip, V(0, d, 0)); }
  const legs = [-1, 1].map((sd) => { const cyl = (r0, r1, m) => mesh(new THREE.CylinderGeometry(r1, r0, 1, 30, 6, true), m, root), foot = new THREE.Group(); root.add(foot); pakai.telapak({ foot, sd, M, y0: -LEG.ankle }); // titik nol di mata kaki, alas tepat LEG.ankle di bawahnya
    const G = { sd, foot, th: cyl(K.paha[0], K.paha[1], celana ? M.skin : M.pants), kn: mesh(new THREE.SphereGeometry(K.lutut, 28, 18), celana ? M.stoking ?? M.joint : M.pants, root), ca: cyl(K.betis[0], K.betis[1], celana ? M.stoking ?? M.skin : M.pants), an: mesh(new THREE.SphereGeometry(K.mata, 22, 16), M.stoking ?? M.joint, root), hem: mesh(new THREE.TorusGeometry(celana ? celana.r[1] : 0.074, 0.006, 8, 36), celana ? M.pantsTrim : M.vtrim, root) };
    if (celana) G.cel = cyl(celana.r[0], celana.r[1], M.pants); else G.sh = cyl(K.tulang[0], K.tulang[1], M.skin); return G; });
  const hias = pakai.hias({ S, M, s, T, H, body, head, hd, root, hip, neck, np, felt, pal }) ?? {}, dagu = hias.dagu, pipi = M.pipi ? hd.children.filter((o) => o.material === M.pipi).map((o) => ({ o, y: o.position.y, s: o.scale.clone() })) : []; if (S.leherZ) neck.scale.z = S.leherZ;
  const check = {}, sendi = { bahu: [V(), V()], siku: [V(), V()], pinggul: [V(), V()], lutut: [V(), V()], mata: [V(), V()] };
  return { root, H, T, body, head, hd, hip, legs, arms, check, sendi, kain: kk.out, ukuran: ukuran(S0), raba: { tubuh: [body.children.filter((o) => o.isMesh).sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count).slice(0, 2), dagu?.children ?? [], hd.children[0]].flat(), tangan: arms.map((A) => A.h.g) },
    // P.lutut: lebar bukaan lutut; P.kain = { lipat: 0..1, alas: tinggi dudukan di ruang rig }: kain ikut paha saat duduk/jongkok
    set(P) {
      // Badan kayu condong utuh dari pinggang; bahu, leher, dan kepala ikut. Kain menutup sambungannya
      const sw = P.sway ?? V(0, 0, 0), br = P.breath ?? 0, bd = P.badan ?? [0, 0, 0], qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(bd[0], bd[1], bd[2], 'YXZ')), pv = V(sw.x, S.pinggang + sw.y, Z0 + sw.z), ikut = (v) => v.sub(pv).applyQuaternion(qb).add(pv), bahu = P.bahu ?? 0; hip.position.set(sw.x, S.pinggulY + sw.y, Z0 + sw.z); const pg = P.pinggul ?? 0, tw = P.puntir ?? 0; hip.rotation.y = P.yaw * 0.12 + pg; body.position.set(sw.x, S.torsoY + sw.y, Z0 + sw.z); body.scale.set(1 + br * 0.012, 1 + br * 0.006, 1 + br * 0.03); neck.position.set(sw.x, neck.userData.y + sw.y + br * 0.003, Z0 + sw.z); head.position.set(sw.x * 1.25, pivotY + sw.y + br * 0.004, -0.38 + sw.z); for (const o of [body, neck, head]) ikut(o.position); neck.quaternion.copy(qb);
      const paha = []; legs.forEach((G, i) => { const F = P.feet?.[i] ?? { x: G.sd * (LEG.berdiri ?? 0.105), y: 0, z: -0.385, yaw: G.sd * 0.2, pitch: 0 }, h = V(G.sd * LEG.hip[0] * Math.cos(pg) + sw.x, LEG.hip[1] + sw.y, Z0 + sw.z - G.sd * LEG.hip[0] * Math.sin(pg)), an = V(F.x, F.y + LEG.ankle, F.z), k = ik(h, an, LEG.L[0], LEG.L[1], V(G.sd * (P.lutut ?? 0.25), 0, 1)); check[i ? 'kakiKiri' : 'kakiKanan'] = { reach: k.reach, alas: +(k.wrist.y - LEG.ankle).toFixed(4) };
        paha[i] = [h, k.elbow].map((q) => q.clone().sub(hip.position).applyAxisAngle(V(0, 1, 0), -hip.rotation.y)); const d = k.wrist.clone().sub(k.elbow); link(G.th, h, k.elbow); G.kn.position.copy(k.elbow); G.an.position.copy(k.wrist); G.foot.position.copy(k.wrist); G.foot.rotation.set(F.pitch, F.yaw, 0, 'YXZ'); sendi.pinggul[i].copy(h); sendi.lutut[i].copy(k.elbow); sendi.mata[i].copy(k.wrist);
        if (celana) { const e = k.elbow.clone().sub(h), cu = h.clone().addScaledVector(e, celana.potong); link(G.cel, h, cu); link(G.ca, k.elbow, k.wrist); G.hem.position.copy(cu); G.hem.quaternion.setFromUnitVectors(V(0, 0, 1), e.normalize()); }
        else { const cu = k.elbow.clone().addScaledVector(d, 0.58); link(G.ca, k.elbow, cu); link(G.sh, k.elbow.clone().addScaledVector(d, 0.4), k.wrist); G.hem.position.copy(cu); G.hem.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize()); } });
      kk.set(paha, S.kainR, P.kain && { lipat: P.kain.lipat, alas: P.kain.alas === undefined ? undefined : P.kain.alas - hip.position.y });
      head.rotation.set(P.pitch, P.yaw, P.roll, 'YXZ'); body.rotation.set(P.lean * 0.4, P.yaw * (P.badan ? 0 : 0.25) + tw, P.badan ? 0 : -P.roll * 0.5); head.quaternion.premultiply(qb); body.quaternion.premultiply(qb);
      eyes.forEach((e) => { e.ball.rotation.set(-P.gazeY, P.gazeX - e.yaw * 0.8, 0, 'YXZ'); const o = 1 - P.blink; const bk = P.buka ? P.buka[e.sd < 0 ? 0 : 1] : P.wide, sp = P.sipit ?? 0; e.up.rotation.x = lerp(0.14, -0.78 * bk, o) - P.gazeY * 0.25 * o; e.lo.rotation.x = lerp(-0.12, 0.62 - 0.42 * sp, o); });
      brows[0].g.position.y = brows[0].y + P.browL * 0.016; brows[1].g.position.y = brows[1].y + P.browR * 0.016; brows[0].g.rotation.z = P.browL * 0.12; brows[1].g.rotation.z = -P.browR * 0.16; if (P.alis) brows.forEach((b, i) => { const [n, r] = P.alis[i]; b.g.position.y = b.y + n * 0.016; b.g.position.z = b.z + 0.004 * Math.abs(r) / 0.3 - 0.0016 * Math.max(0, n); b.g.rotation.z = (i ? -1 : 1) * r; });
      let ml = P.mulut ?? dariMouth(P.mouth); if (S.mulutK !== 1) { ml = { ...ml }; for (const n of ['w', 'up', 'dn', 'c', 'gerigi']) if (ml[n] !== undefined) ml[n] *= S.mulutK; } mlt.set(ml); const pp = Math.min(1, Math.max(0, (ml.c ?? 0) / 0.018)) + 0.8 * (P.pipi ?? 0); for (const q of pipi) { q.o.position.y = q.y + 0.006 * pp; q.o.scale.copy(q.s).multiplyScalar(1 + 0.1 * pp); } hias.set?.(P, ml);
      arms.forEach((A, i) => { const w = P.hands[i], AS = V(A.S.x * Math.cos(tw), A.S.y, A.S.z - A.S.x * Math.sin(tw)).add(sw); ikut(AS).y += bahu; const k = ik(AS, w.wrist, aL, bL, w.siku ?? V(A.sd * 0.75, -1, -0.15)); check[i ? 'kiri' : 'kanan'] = { reach: k.reach, jarak: +k.wrist.distanceTo(w.wrist).toFixed(4) }; const fd = k.wrist.clone().sub(k.elbow).normalize(), cu = k.elbow.clone().addScaledVector(fd, bL * 0.76); link(A.up, AS, k.elbow); link(A.fo, k.elbow, cu); link(A.wr, cu.clone().addScaledVector(fd, -0.03), k.wrist); A.sj.position.copy(AS); A.ej.position.copy(k.elbow); sendi.bahu[i].copy(AS); sendi.siku[i].copy(k.elbow);
        if (pendek) { const e = k.elbow.clone().sub(AS), c = AS.clone().addScaledVector(e, 0.56); link(A.ln, AS, c); A.cu.position.copy(c); A.cu.quaternion.setFromUnitVectors(V(0, 0, 1), e.normalize()); } else { A.cu.position.copy(cu); A.cu.quaternion.setFromUnitVectors(V(0, 0, 1), fd); } A.h.orient(k.wrist, w.dir, w.palm); A.h.pose(w.curl, w.thumb, w.spread); });
    } };
}
// Taruh rig di dalam grup yang porosnya tepat di pusat tokoh; grup itulah yang digerakkan engine/motion
export function pasang(K) { const g = new THREE.Group(); K.root.position.z = -Z0; g.add(K.root); g.taruh = (a) => { g.position.set(a.x, a.y ?? 0, a.z); g.rotation.y = a.yaw; }; return g; }
