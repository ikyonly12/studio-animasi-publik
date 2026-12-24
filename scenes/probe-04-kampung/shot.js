// Shot uji probe-04. Dipakai stage.js (render) dan tools/uji_kamera.mjs (angka), jadi yang diuji sama dengan yang dirender.
import { shot, balikBahu, diam, dolly, orbit, lacak, pindahFokus, urut } from '../../engine/camera/kamera.js';
import { DENAH, diJembatan, titik } from '../../engine/world/kampung.js';
import { langkah } from '../../engine/motion/langkah.js';
export const TINGGI = 1.95, J = langkah();
// Tempat tokoh: [x, z, hadap]. Di jembatan tokoh pulang dari warung ke dermaga, menghadap kamera
const balik = diJembatan(0).arah + Math.PI, MULAI = 2.75;
export const jalur = (t) => { const p = diJembatan(MULAI - J.at(t).s).p; return [p.x, 0, p.z]; };
const wr = titik.warung(0.55, 0, 0.78), rm = titik.rumah(1.0, 0, 3.85);
export const TEMPAT = { dermaga: { kaki: [0, 0, -0.4], hadap: 0 }, jembatan: { kaki: jalur(0), hadap: balik }, warung: { kaki: [wr.x, -0.006, wr.z], hadap: DENAH.warung.putar - 0.35 }, rumah: { kaki: [rm.x, 0, rm.z], hadap: DENAH.rumah.putar + 0.2 } };
export const subjek = (n) => ({ ...TEMPAT[n], tinggi: TINGGI, lebar: 0.62 });
const S = (n, o) => shot(subjek(n), o), dm = subjek('dermaga'), jb = subjek('jembatan'), benda = (kaki, tinggi) => ({ kaki, tinggi });
const lawan = { kaki: titik.warung(0.1, 0, -0.45).toArray(), tinggi: 1.8, hadap: DENAH.warung.putar };
const lacakLebar = lacak(dolly(S('jembatan', { ukuran: 'lebar', az: 27, el: 14, isi: 0.42, kepala: 0.35, x: 0.57 }), S('jembatan', { ukuran: 'sedang', az: 21, el: 4, isi: 0.5, x: 0.52 }), { mulai: 0.15, lama: 3.1 }), jalur, { jendela: 0.5 });
// setiap entri: tempat tokoh, aksi, gerak kamera, tujuan. lampu = lentera yang menjadi kunci
export const SHOT = {
  tinggi: { tempat: 'jembatan', lampu: 'jembatan', tujuan: 'peta: dermaga, jembatan, warung, menara dalam satu bingkai', kam: diam({ pos: [-3.7, 7.1, 7.1], lihat: [3.3, 0.15, -1.75], fov: 42, fokus: [2.5, 0.9, -1.2], apertur: 0.004, ukuran: 'peta' }), peta: true },
  mata: { tempat: 'dermaga', lampu: 'dermaga', tujuan: 'kakek di rumahnya, lentera sebagai kunci', kam: diam(S('dermaga', { ukuran: 'lebar', az: 14, el: 3, isi: 0.52, kepala: 0.25, x: 0.46 })) },
  dekat: { tempat: 'dermaga', lampu: 'dermaga', tujuan: 'muka dan serat kayu', kam: diam(S('dermaga', { ukuran: 'dekat', az: 22, el: 2, x: 0.46 })) },
  sedang: { tempat: 'jembatan', lampu: 'jembatan', tujuan: 'tokoh di jembatan, jaring di sebelah', kam: diam(S('jembatan', { ukuran: 'sedang', az: 22, el: 4 })) },
  bawah: { tempat: 'dermaga', lampu: 'dermaga', tujuan: 'tokoh tampak berwibawa', kam: diam(S('dermaga', { ukuran: 'sedang', az: 26, el: -16, isi: 0.55, kepala: 0.2 })) },
  atas: { tempat: 'jembatan', lampu: 'jembatan', tujuan: 'tokoh kecil di atas air', kam: diam(S('jembatan', { ukuran: 'lebar', az: 18, el: 44, isi: 0.36, kepala: 0.36 })) },
  warung: { tempat: 'warung', lampu: 'warung', tujuan: 'lokasi cerita kedua', kam: diam(S('warung', { ukuran: 'lebar', az: 8, el: 5, isi: 0.44, kepala: 0.33, x: 0.5, fov: 40 })) },
  rumah: { tempat: 'rumah', lampu: 'pelataran', tujuan: 'tangga tiga anak, tempayan, siluet jendela', kam: diam(S('rumah', { ukuran: 'lebar', az: 12, el: 5, isi: 0.42, kepala: 0.36, x: 0.55, fov: 40 })) },
  bahu: { tempat: 'warung', lampu: 'warung', putar: Math.PI, tujuan: 'melihat meja warung dari balik bahu', kam: diam(balikBahu({ ...subjek('warung') }, lawan, { sisi: -1, x: 0.34, mundur: 1.9, geser: 0.66, naik: 0.16 })), subjek: lawan },
  detail: { tempat: 'dermaga', lampu: 'dermaga', tujuan: 'peti ikan dan tali tambat', kam: diam(shot({ ...benda([0.95, 0, -0.7], 0.62), hadap: 0 }, { ukuran: 'detail', az: -22, el: 26 })), subjek: { ...benda([0.95, 0, -0.7], 0.6), lebar: 0.6 } },
  hidup: { tempat: 'dermaga', lampu: 'dermaga', tujuan: 'pendayung lewat, menara jaga, kampung seberang', kam: diam({ pos: [1.75, 1.35, -1.9], lihat: [2.75, 1.5, -9], fov: 38, fokus: [3, 0.5, -9.2], apertur: 0.004, ukuran: 'peta' }), peta: true },
  jemuran: { tempat: 'dermaga', lampu: 'dermaga', tujuan: 'jemuran, perahu tambat, rumah kakek', kam: diam({ pos: [-1.62, 1.6, 0.75], lihat: [-1.98, 1.72, -3.4], fov: 46, fokus: [-2.3, 1.4, -2.5], apertur: 0.005, ukuran: 'peta' }), peta: true },
  gerak: { tempat: 'jembatan', aksi: 'jalan', lampu: 'jembatan', tujuan: 'melacak kakek pulang; warung tertinggal, menara tetap terlihat', lama: 3.4, kam: lacakLebar, ikut: true },
  fokus: { tempat: 'dermaga', lampu: 'dermaga', lama: 2, tujuan: 'pindah fokus dari kakek ke menara', kam: pindahFokus(S('dermaga', { ukuran: 'sedang', az: 10, el: 3, x: 0.36, apertur: 0.02 }), [0, 1.62, -0.25], [1.0, 7, -21], { mulai: 0.5, lama: 0.9 }) },
  orbit: { tempat: 'dermaga', lampu: 'dermaga', lama: 3, tujuan: 'orbit kecil', kam: orbit(S('dermaga', { ukuran: 'sedang', az: 18, el: 4 }), { derajat: 14, lama: 3 }) },
  potong: { tempat: 'dermaga', lampu: 'dermaga', lama: 3, tujuan: 'lebar, dekat, dari bawah: tiga potongan di satu sisi garis aksi', kam: urut([[0, diam(S('dermaga', { ukuran: 'lebar', az: 12, el: 4 }))], [1, diam(S('dermaga', { ukuran: 'dekat', az: 46, el: 2 }))], [2, diam(S('dermaga', { ukuran: 'sedang', az: 10, el: -14 }))]]), garis: [[0, 0, -0.4], [0, 0, 3]] },
};
