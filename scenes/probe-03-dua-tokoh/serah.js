// Naskah gerak serah-terima kotak, 6 detik. Murni data dan fungsi dari t: dipakai stage.js untuk gambar dan tools/uji_serah.mjs untuk ukuran.
import { V } from '../../engine/core/util.js';
import { jalur, jalan, berdiri, tanganSisi, tanganKotak, campurTangan, ikutBadan } from '../../engine/motion/gerak.js';
import { halus, lembut, jepit, campur, keDunia, keRig } from '../../engine/motion/tapak.js';
import { tatap, kedip, titik, LIRIK, LIRIK_Y } from '../../engine/motion/tatap.js';
import { mukaJadwal } from '../../engine/characters/ekspresi.js';
export const KOTAK = { w: 0.23, h: 0.115, d: 0.17 }, LAMA = 6;
// Peristiwa. Pemilik kotak berpindah tepat sekali, di tengah fase kedua pasang tangan memegang.
export const W = { sampai: 2.2, sodor: [2.62, 3.2], raih: [2.62, 3.22], pindah: 3.55, lepas: 3.86, tarik: [4.02, 4.7], getar: [4.86, 5.2] };
export const pemilik = (t) => (t < W.pindah ? 'pengantar' : 'penjaga');
export const memegang = (t) => ({ pengantar: t <= W.lepas, penjaga: t >= W.raih[1] });
export function serah(uA, uK) {
  const sudut = 0.48, yA = Math.PI / 2 - sudut, yK = -Math.PI / 2 + sudut, henti = 1.75, rem = 0.45, coba = jalan(uA, { jalur: jalur({ yaw: Math.PI / 2, belok: [[0.35, 0.5, -sudut]] }), henti, rem }), ak = coba.akhir, tujuan = { x: -0.4, z: -0.4 };
  const A = jalan(uA, { jalur: jalur({ x: tujuan.x - ak.x, z: tujuan.z - ak.z, yaw: Math.PI / 2, belok: [[0.35, 0.5, -sudut]] }), henti, rem, bawa: 1 }), K = berdiri(uK, { x: 0.415, z: -0.446, yaw: yK, buka: 0.2 });
  const temu = { p: V(-0.064, 0.785, -0.216), yaw: 1.35 }, SERONG = 0.42;
  const kotakGetar = (t) => { const k = halus((t - W.getar[0]) / 0.05) * (1 - halus((t - W.getar[1] + 0.12) / 0.12)); return { y: 0.007 * k * Math.abs(Math.sin((t - W.getar[0]) * 31)), roll: 0.05 * k * Math.sin((t - W.getar[0]) * 44) }; };
  return { A, K, temu, at(t) {
    const nA = Math.sin(t * 2.7), nK = Math.sin(t * 2.2 + 1), a = A.at(t), sodor = lembut((t - W.sodor[0]) / (W.sodor[1] - W.sodor[0])), lepasA = halus((t - W.lepas) / 0.5), mundur = lembut((t - W.lepas - 0.16) / 0.55), g = kotakGetar(t), kagetA = halus((t - W.getar[0] - 0.12) / 0.16), kagetK = halus((t - W.getar[0] - 0.06) / 0.14), pulih = halus((t - 5.45) / 0.45);
    // Pengantar: condong saat menyodorkan, tegak lagi setelah beban lepas
    const PA = { ...a.P, wind: 0.3 * a.m, breath: nA }; PA.badan = [a.P.badan[0] + 0.17 * sodor * (1 - mundur) - 0.05 * halus((t - W.sampai) / 0.3) * (1 - sodor) - 0.09 * kagetA * (1 - 0.6 * pulih) + 0.11 * mundur, a.P.badan[1], a.P.badan[2]]; PA.sway = a.P.sway.clone().add(V(0, -0.002 + 0.001 * nA - 0.004 * sodor * (1 - mundur), 0)); PA.puntir = a.P.puntir + 0.14 * sodor * (1 - mundur); PA.bahu = 0.012 * kagetA * (1 - pulih);
    // Penjaga: menunduk menjemput kotak, lalu tegak sambil mendekapnya
    const raih = lembut((t - W.raih[0] + 0.08) / 0.5), tarik = lembut((t - W.tarik[0]) / (W.tarik[1] - W.tarik[0])), beban = halus((t - W.lepas) / 0.12) * (1 - halus((t - W.lepas - 0.12) / 0.4)), k = K.at(t, { geser: 0.006 * Math.sin(t * 1.3), maju: 0.02 * raih * (1 - tarik), turun: -0.06 * raih * (1 - tarik) - 0.008 * beban }), PK = { ...k.P, wind: 0.12 + 0.1 * Math.sin(t * 1.1), breath: nK, puntir: -0.2 * raih * (1 - tarik), badan: [0.26 * raih * (1 - tarik) + 0.03 - 0.2 * kagetK * (1 - 0.6 * pulih), 0, 0], bahu: 0.018 * kagetK * (1 - pulih) };
    // Kotak: dibawa anak -> titik temu (diam di dunia) -> didekap kakek
    const dA = keDunia(a.akar, ikutBadan(uA, a.P, V(0, uA.dekap[0], -0.4 + uA.dekap[1]))), dK = keDunia(k.akar, ikutBadan(uK, PK, V(0, uK.dekap[0], -0.4 + uK.dekap[1]))), lengkung = Math.sin(Math.PI * sodor);
    const p = dA.lerp(temu.p, sodor).add(V(0, 0.012 * lengkung, 0)), yawAnak = campur(a.akar.yaw, temu.yaw, sodor), yawKakek = k.akar.yaw + Math.PI - SERONG; p.y -= 0.007 * beban; if (tarik > 0) p.lerp(dK, tarik).add(V(0, 0.02 * Math.sin(Math.PI * tarik), 0)); p.y += g.y;
    const kotak = { p, yaw: campur(yawAnak, yawKakek, tarik), roll: g.roll };
    // Tangan mengikuti kotak lewat IK; kotak dinyatakan di ruang rig masing-masing
    // Kotak terletak agak serong di telapak kakek; selisih sudutnya tetap, jadi kotak tidak berputar di atas tangan
    const lokal = (akar, tambah) => ({ p: keRig(akar, p), yaw: kotak.yaw + tambah - akar.yaw, ...KOTAK }), LA = lokal(a.akar, 0), LK = lokal(k.akar, -Math.PI + SERONG);
    const sisiA = tanganSisi(uA, { turun: PA.sway.y, tekuk: 0.8 }), pegangA = tanganKotak(uA, LA, 'samping'), bukaA = tanganKotak(uA, LA, 'samping', { lepas: 0.03 * halus((t - W.lepas) / 0.16) });
    PA.hands = t <= W.lepas ? pegangA : campurTangan(bukaA, sisiA, lembut((t - W.lepas - 0.08) / 0.55), { maju: -0.02 }); if (kagetA > 0) PA.hands = campurTangan(PA.hands, [-1, 1].map((q) => ({ wrist: V(q * 0.17, 0.66, -0.4 + 0.17), dir: V(q * 0.15, 0.9, 0.45), palm: V(-q * 0.2, -0.3, 1), curl: [0.35, 0.3, 0.3, 0.38], thumb: 0.2, spread: 1.4 })), kagetA * (1 - 0.85 * pulih));
    const sisiK = tanganSisi(uK, { turun: PK.sway.y, tekuk: 0.9 }), siapK = tanganKotak(uK, LK, 'bawah', { lepas: 0.022 * (1 - halus((t - W.raih[1] + 0.16) / 0.16)) }); PK.hands = t < W.raih[0] ? sisiK : t < W.raih[1] ? campurTangan(sisiK, siapK, lembut((t - W.raih[0] - 0.08) / (W.raih[1] - W.raih[0] - 0.12)), { naik: -0.012 }) : siapK;
    if (g.roll) for (const h of PK.hands) { const d = h.wrist.clone().sub(LK.p); h.wrist.y -= d.x * g.roll; h.palm = V(g.roll, 1, 0); }
    // Mata: titik muka lawan bicara, kotak, dan arah jalan
    const mA = keDunia(a.akar, ikutBadan(uA, PA, V(0, 1.07, -0.25))), mK = keDunia(k.akar, ikutBadan(uK, PK, V(0, 1.6, -0.25))), kt = () => p, fA = () => mA, fK = () => mK, depan = () => V(a.akar.x + Math.sin(a.akar.yaw), 0.7, a.akar.z + Math.cos(a.akar.yaw));
    const TA = tatap(a.akar, V(0, 1.07, -0.25), [[0, depan], [1.35, fK], [2.72, kt], [3.3, fK], [3.98, kt], [4.42, fK], [4.94, kt], [5.4, fK]], t, { porsi: 0.68, porsiYaw: 0.25 }), TK = tatap(k.akar, V(0, 1.6, -0.25), [[0, titik(-0.6, 1.25, 2.2)], [0.62, fA], [2.66, kt], [3.42, fA], [3.95, kt], [5.1, fA]], t, { porsi: 0.55 + 0.27 * tarik, porsiYaw: 0.32 });
    const mk = (T, ek, kd, roll) => ({ yaw: T.yaw, pitch: T.pitch, roll, lean: 0, gazeX: T.gazeX, gazeY: T.gazeY, blink: jepit(kedip(t, kd)), buka: ek.buka, sipit: ek.sipit, alis: ek.alis, mulut: ek.mulut, wide: 1, browL: 0, browR: 0, mouth: 0 });
    Object.assign(PA, mk(TA, mukaJadwal([[0, 'netral'], [1.7, 'senang', 0.3], [2.7, 'netral', 0.25], [4.3, 'senang', 0.25], [4.98, 'kaget', 0.14], [5.55, 'takut', 0.3]], t), [0.8, 2.3, 3.95], 0.05 * halus((t - 2.0) / 0.4) * (1 - sodor) - 0.05 * kagetA)); PA.pitch += a.angguk;
    Object.assign(PK, mk(TK, mukaJadwal([[0, 'netral'], [0.72, 'curiga', 0.25], [1.75, 'senang', 0.35], [3.0, 'netral', 0.3], [4.1, 'curiga', 0.3], [4.92, 'kaget', 0.13]], t), [0.66, 2.05, 3.44, 4.55], -0.05 * halus((t - 0.8) / 0.4) + 0.08 * tarik * (1 - kagetK)));
    { const q = kagetK * (1 - 0.45 * pulih); PK.yaw += 0.22 * q; PK.gazeX = Math.max(-LIRIK, PK.gazeX - 0.22 * q); PK.pitch -= 0.14 * q; PK.gazeY = Math.max(-LIRIK_Y, PK.gazeY - 0.12 * q); } // muka terbuka ke kamera saat terkejut, mata tetap ke anak
    return { t, anak: { akar: a.akar, kaki: a.kaki, P: PA }, kakek: { akar: k.akar, kaki: k.kaki, P: PK }, kotak, pemilik: pemilik(t), pegang: memegang(t) }; } };
}
