// node tools/status.mjs --scene X : sampai mana film ini, apa yang masih sah, dan SATU langkah berikutnya. Jalankan ini lebih dulu setiap kali sesi baru dimulai atau putus; jangan mengulang yang sudah sah.
// Setelah pembuat film benar-benar setuju: --setuju naskah|gambar|master [--catat "kata pembuat film"]. Keputusan lain: --putusan "...". Satu cacat yang memang dia mau: --izinkan 3:naga --catat "kata pembuat film" (paling banyak dua). Mengunggah: --unggah TUJUAN sebelum mengirim, ulangi dengan --id NOMOR sesudahnya, --batal-unggah TUJUAN kalau pasti tidak masuk (alat ini sendiri tidak mengunggah apa pun).
import { parseArgs } from 'node:util';
import { join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { AKAR, sha, sidikFilm } from './sidik.mjs';
import { bacaStatus, ubahStatus } from './catat.mjs';
import { bacaJson, bacaMedia } from './awasi.mjs';
import { semuaNaskah } from './semua.mjs';
import { periksa } from './naskah.mjs';
/** Yang disetujui saat naskah disetujui: kata, urutan, dan isi tiap shot. Warna, pose, dan kamera tidak ikut. */
export const sidikNaskah = (F) =>
  (F.ADEGAN ?? []).map(([a, tempat, gambar], i) => {
    const b = F.ADEGAN[i + 1]?.[0] ?? F.meta.duration;
    return sha(
      JSON.stringify([
        tempat,
        gambar,
        F.ALUR?.[i - 1] ?? null,
        (F.NASKAH ?? []).filter((q) => q[2] >= a && q[2] < b).map((q) => [q[1], q[3]]),
      ]),
    );
  });
/** Seluruh gambar film sebagai satu sidik. Suara ikut karena menggerakkan mulut. */
export const sidikGambar = (f, F) => {
  const p = Math.round(F.meta.duration * F.meta.fps),
    s = sidikFilm(f, F, [{ nama: 'semua', shot: 1, a: 0, b: p }], 'gambar');
  return s.kunci[0];
};
const beda = (lama, kini) =>
  kini
    .map((k, i) => (k === lama[i] ? 0 : i + 1))
    .filter(Boolean)
    .concat(lama.length > kini.length ? ['ada shot yang dibuang'] : []);
export async function keadaan(scene, { dasar = AKAR, out = join(AKAR, 'out') } = {}) {
  const f = join(dasar, 'scenes', `${scene}.js`),
    F = await import(pathToFileURL(f)),
    s = bacaStatus(scene),
    { gagal } = periksa(F),
    naskah = sidikNaskah(F),
    gambar = sidikGambar(f, F),
    o = { F, s, naskah, gambar, sah: [], langkah: null, catatan: [] },
    fmt = F.meta.format ?? 'portrait',
    cek = `node tools/cek.mjs --scene ${scene}`,
    lanjut = (tahap, teks) => {
      o.tahap = tahap;
      o.langkah = teks;
      return o;
    };
  if (gagal.length) return lanjut('naskah', `${gagal.length} hal di naskah belum lolos. Jalankan: ${cek}`);
  o.sah.push('bentuk naskah lolos');
  if (!s.setuju.naskah) return lanjut('naskah', 'Naskah belum tercatat disetujui (--setuju naskah).');
  const db = beda(s.setuju.naskah.sidik, naskah);
  if (db.length) return lanjut('naskah', `Naskah berubah sesudah disetujui, di shot ${db.join(', ')}. Bagian itu perlu dilihat ulang.`);
  o.sah.push('naskah disetujui dan tidak berubah');
  const { belumDigambar } = await import('../engine/film.js'),
    kardus = F.SHOT ? belumDigambar(F) : [];
  if (kardus.length)
    return lanjut(
      'gambar',
      `Gambar satu bagian ini saja, lalu lihat lembarnya: ${kardus[0]}${kardus.length > 1 ? ` (sesudahnya masih ${kardus.length - 1})` : ''}`,
    );
  o.sah.push('semua bagian sudah digambar');
  if (!s.setuju.gambar)
    return lanjut('gambar', `Periksa (${cek} --tahap gambar), lihat lembarnya. Gambar belum tercatat disetujui (--setuju gambar).`);
  const berubah = s.setuju.gambar.sidik !== gambar;
  if (berubah)
    o.catatan.push(
      'gambar, subtitle, atau suara berubah sesudah gambar disetujui. Shot yang berubah dilihat ulang; yang lain tidak perlu dinilai ulang',
    );
  else o.sah.push('gambar disetujui dan tidak berubah');
  if (!existsSync(f.replace(/\.js$/, '.suara.json'))) o.catatan.push('belum ada rekaman suara: gerak mulut masih perkiraan ejaan');
  const wav = join(out, `${scene}-mix.wav`),
    w = existsSync(wav) ? bacaMedia(wav) : null;
  if (!w?.ok || Math.abs((w.suara ?? 0) - F.meta.duration) > 0.25)
    return lanjut(
      'suara',
      `${w ? 'Campuran suaranya rusak atau panjangnya tidak cocok' : 'Belum ada campuran suara'}: ${F.MUSIC?.gaya === 'skor' && !F.MUSIC.bagian?.length ? 'isi dulu MUSIC.bagian dan bunyi tiap shot menurut references/audio.md, lalu ' : ''}node tools/audio.mjs --scene ${scene}${existsSync(join(out, `${scene}-vo.wav`)) ? ` --vo out/${scene}-vo.wav` : ''}`,
    );
  o.sah.push('campuran suara utuh');
  const cat = bacaJson(join(out, scene, 'potongan.json')),
    mp4 = join(out, scene, `${scene}.mp4`),
    cicil = `node tools/cicil.mjs --scene ${scene} --format ${fmt} --wav out/${scene}-mix.wav`;
  const jadi = existsSync(mp4) ? sha(readFileSync(mp4)) : null,
    m = cat?.master;
  if (!m?.lolos || m.isi !== jadi || m.film !== gambar || m.wav !== sha(readFileSync(wav)))
    return lanjut('render', `${m ? 'Master yang ada sudah tidak cocok dengan filmnya. ' : ''}Ulangi perintah ini sampai SELESAI: ${cicil}`);
  o.master = jadi;
  o.sah.push('master lengkap dan cocok dengan filmnya');
  if (s.setuju.master?.sidik !== jadi) return lanjut('master', `out/${scene}/${scene}.mp4 belum tercatat disetujui (--setuju master).`);
  o.sah.push('master disetujui');
  const semua = s.unggah.filter((u) => u.master === jadi),
    kirim = semua.filter((u) => u.id),
    gantung = semua.filter((u) => !u.id);
  if (gantung.length)
    return lanjut(
      'selesai',
      `Pengiriman ke ${gantung.map((u) => u.tujuan).join(', ')} belum pasti. Buka draf dan riwayat di layanannya dulu. Sudah masuk: --unggah ${gantung[0].tujuan} --id NOMOR. Pasti tidak masuk: --batal-unggah ${gantung[0].tujuan}. Hindari mengirim lagi sebelum itu.`,
    );
  if (kirim.length) o.sah.push(`sudah diunggah ke ${kirim.map((u) => `${u.tujuan} (${u.id})`).join(', ')}`);
  return lanjut(
    'selesai',
    kirim.length
      ? 'Selesai. Hindari mengunggah lagi ke tujuan yang sama.'
      : 'Siap diserahkan. Mengunggah dicatat terpisah (references/lanjut.md).',
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
      options: {
        scene: { type: 'string' },
        setuju: { type: 'string' },
        catat: { type: 'string', default: '' },
        putusan: { type: 'string' },
        unggah: { type: 'string' },
        id: { type: 'string' },
        'batal-unggah': { type: 'string' },
        izinkan: { type: 'string' },
      },
    }),
    f = join(AKAR, 'scenes', `${a.scene}.js`),
    stop = (k, x) => {
      (k ? console.error : console.log)(x);
      process.exit(k);
    };
  if (!/^[\w-]+$/.test(a.scene ?? '') || !existsSync(f)) stop(2, 'Pakai --scene NAMA yang ada di scenes/');
  if (a.setuju && !['naskah', 'gambar', 'master'].includes(a.setuju)) stop(2, '--setuju naskah, gambar, atau master');
  let K;
  try {
    K = await keadaan(a.scene);
  } catch (e) {
    stop(1, `Berkas filmnya belum bisa dibaca: ${e.message}`);
  }
  const waktu = new Date().toISOString(),
    { F } = K;
  if (a.setuju) {
    const KN = await semuaNaskah(a.scene);
    const URUT = ['naskah', 'gambar', 'suara', 'render', 'master', 'selesai'],
      siap = { naskah: () => !KN.gagal.length, gambar: () => K.sah.includes('semua bagian sudah digambar'), master: () => !!K.master }[
        a.setuju
      ]();
    if (!siap && a.setuju === 'naskah' && KN.gagal.length)
      stop(
        1,
        `Belum bisa disetujui, cek.mjs masih menemukan ${KN.gagal.length} hal:\n${KN.gagal
          .slice(0, 6)
          .map((x) => '  - ' + x)
          .join('\n')}`,
      );
    if (!siap) stop(1, `Belum bisa disetujui (tahap sekarang: ${URUT.includes(K.tahap) ? K.tahap : '?'}). ${K.langkah}`);
    const sidik = { naskah: K.naskah, gambar: K.gambar, master: K.master }[a.setuju];
    ubahStatus(a.scene, (s) => {
      s.setuju[a.setuju] = { waktu, sidik, catatan: a.catat };
      s.jurnal.push({ waktu, kejadian: `setuju-${a.setuju}` });
    });
    K = await keadaan(a.scene);
  }
  if (a.izinkan) {
    const [shot, siapa] = a.izinkan.split(':'),
      lama = (K.s.izin ?? []).filter((x) => x.shot !== +shot || x.siapa !== siapa);
    if (!(+shot >= 1 && +shot <= F.ADEGAN.length) || !/^\w+$/.test(siapa ?? '')) stop(2, '--izinkan NOMOR_SHOT:NAMA, contoh 3:naga');
    if (a.catat.trim().length < 8) stop(2, 'Tulis kata pembuat film yang mengizinkan: --catat "..."');
    if (lama.length >= 2)
      stop(1, `Sudah ada dua cacat yang diizinkan (${lama.map((x) => `${x.shot}:${x.siapa}`).join(', ')}). Yang ini dibetulkan.`);
    ubahStatus(a.scene, (s) => {
      s.izin = [...lama, { shot: +shot, siapa, catatan: a.catat, waktu }];
    });
    K = await keadaan(a.scene);
  }
  if (a.putusan) {
    ubahStatus(a.scene, (s) => s.keputusan.push({ waktu, isi: a.putusan }));
    K = await keadaan(a.scene);
  }
  const batal = a['batal-unggah'];
  if (batal) {
    if (!K.s.unggah.some((u) => u.tujuan === batal && !u.id)) stop(1, `Tidak ada pengiriman yang menggantung ke ${batal}`);
    ubahStatus(a.scene, (s) => {
      s.unggah = s.unggah.filter((u) => u.tujuan !== batal || u.id);
    });
    K = await keadaan(a.scene);
  }
  if (a.unggah) {
    if (K.tahap !== 'selesai') stop(1, `Belum boleh diunggah: ${K.langkah}`);
    const cocok = (u) => u.tujuan === a.unggah && u.master === K.master,
      ada = K.s.unggah.find(cocok);
    if (ada?.id) stop(1, `Berkas yang sama sudah tercatat di ${ada.tujuan} (${ada.id}). Hindari dikirim dua kali.`);
    if (ada && !a.id) stop(1, K.langkah);
    ubahStatus(a.scene, (s) => {
      const u = s.unggah.find(cocok);
      if (u) Object.assign(u, { id: a.id, terkirim: waktu });
      else s.unggah.push({ waktu, tujuan: a.unggah, master: K.master, ...(a.id ? { id: a.id } : {}) });
    });
    K = await keadaan(a.scene);
  }
  const J = K.s.jurnal,
    z = J.at(-1);
  console.log(`FILM     ${a.scene}, ${F.meta.duration} detik, ${F.meta.format ?? 'format belum ditulis'}\nTAHAP    ${K.tahap}`);
  for (const x of K.sah) console.log('sah      ' + x);
  for (const x of K.catatan) console.log('catatan  ' + x);
  for (const k of K.s.izin ?? []) console.log(`izin     shot ${k.shot} ${k.siapa}: ${k.catatan}`);
  for (const k of K.s.keputusan.slice(-5)) console.log(`putusan  ${k.isi}`);
  if (z)
    console.log(
      `terakhir ${z.kejadian}${z.gagal ? `, ${z.gagal} gagal` : ''}${z.sebab ? `: ${z.sebab}` : ''} (${new Date(z.waktu).toLocaleString('sv').slice(0, 16)})`,
    );
  console.log(`\nBERIKUTNYA  ${K.langkah}`);
  process.exit(0);
}
