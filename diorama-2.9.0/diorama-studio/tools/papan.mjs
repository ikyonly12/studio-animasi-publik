// node tools/papan.mjs --scene X [--format portrait|landscape] [--shot 3,4] [--kartu BERKAS] [--out out/papan] : papan gerak. Awal, tengah, akhir tiap shot berukuran kecil, dengan nomor dan isi kartunya.
// Untuk menilai urutan cerita, ukuran, dan sisi layar sebelum merender. Gambarnya diam dan kecil: jangan dipakai menilai mutu gerak. --kartu membaca KARTU dari berkas lain, untuk mencoba kartu sebelum ditempel ke adegan.
import './x.mjs';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ringkas } from '../engine/sutradara.js';
/** Detik yang difoto tiap shot: [awal, tengah, akhir], digeser keluar dari jendela lebur supaya tidak menampilkan dua tempat bertumpuk. */
export function detikPapan({ meta, ADEGAN, PINDAH = [] }) {
  const e = 1 / meta.fps,
    sela = (t) => {
      const p = PINDAH.find((q) => Math.abs(q[0] - t) < 1e-3);
      return p && p[1] !== 'potong' ? (p[3] ?? (p[1] === 'lebur' ? 0.5 : 0.7)) / 2 : 0;
    };
  return ADEGAN.map(([a], i) => {
    const b = ADEGAN[i + 1]?.[0] ?? meta.duration,
      x = a + (i ? sela(a) : 0) + e,
      y = b - (i + 1 < ADEGAN.length ? sela(b) : 0.3) - 2 * e,
      z = Math.max(x, y);
    return [x, (x + z) / 2, z].map((t) => Math.round(t * meta.fps) / meta.fps);
  });
}
/** Pecah kalimat jadi baris yang muat. ukur(teks) => lebar. */
export function bungkus(teks, lebar, ukur) {
  const o = [];
  let l = '';
  for (const w of String(teks).split(/\s+/)) {
    if (l && ukur(`${l} ${w}`) > lebar) {
      o.push(l);
      l = w;
    } else l = l ? `${l} ${w}` : w;
  }
  if (l) o.push(l);
  return o;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values: a } = parseArgs({
      options: {
        scene: { type: 'string' },
        format: { type: 'string', default: 'portrait' },
        shot: { type: 'string' },
        kartu: { type: 'string' },
        out: { type: 'string', default: 'out/papan' },
      },
    }),
    root = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
    berkas = join(root, 'scenes', `${a.scene}.js`);
  if (!/^[\w-]+$/.test(a.scene ?? '') || !existsSync(berkas)) {
    console.error('Pakai --scene NAMA yang ada di scenes/');
    process.exit(2);
  }
  if (!['portrait', 'landscape'].includes(a.format)) {
    console.error('--format harus landscape atau portrait');
    process.exit(2);
  }
  const mod = await import(pathToFileURL(berkas)),
    KARTU = a.kartu ? (await import(pathToFileURL(resolve(a.kartu)))).KARTU : mod.KARTU,
    { ADEGAN, meta } = mod;
  if (!ADEGAN?.length) {
    console.error('Film ini tidak punya ADEGAN, jadi tidak ada shot untuk ditampilkan');
    process.exit(2);
  }
  const minta = a.shot?.split(',').map(Number),
    pilih = ADEGAN.map((_, i) => i).filter((i) => !minta || minta.includes(i + 1));
  if (!pilih.length || minta?.some((x) => !(x >= 1 && x <= ADEGAN.length))) {
    console.error(`--shot harus nomor 1 sampai ${ADEGAN.length}`);
    process.exit(2);
  }
  const T = detikPapan(mod),
    tegak = a.format === 'portrait',
    [w, h] = tegak ? [180, 320] : [320, 180],
    out = resolve(a.out),
    sem = join(out, `.papan-${process.pid}`);
  mkdirSync(sem, { recursive: true });
  // Satu proses render untuk semua gambar: hemat RAM, dan boneka cukup dibuat sekali
  const no = (t) => String(Math.round(t * meta.fps)).padStart(4, '0'),
    at = [...new Set(pilih.flatMap((i) => T[i]))],
    r = spawnSync(
      process.execPath,
      [
        join(root, 'tools', 'render.mjs'),
        '--scene',
        a.scene,
        '--mode',
        'still',
        '--size',
        `${w}x${h}`,
        '--at',
        at.map((t) => t.toFixed(4)).join(','),
        '--out',
        sem,
        '--name',
        'p',
      ],
      { stdio: ['ignore', 'ignore', 'inherit'] },
    );
  if (r.status !== 0) {
    rmSync(sem, { recursive: true, force: true });
    console.error('Render still gagal, papan tidak dibuat');
    process.exit(1);
  }
  const { createCanvas, loadImage, GlobalFonts } = await import('@napi-rs/canvas');
  GlobalFonts.registerFromPath(join(root, 'assets', 'Inter-Bold.otf'), 'Diorama Inter');
  const huruf = (px) => `700 ${px}px "Diorama Inter", sans-serif`;
  const sisi = 12,
    celah = 4,
    teksL = tegak ? 330 : 3 * w + 2 * celah,
    L = tegak ? 3 * w + 2 * celah + sisi + teksL : teksL,
    tinggi = tegak ? h : h + 200,
    kolom = 2,
    muat = tegak ? 8 : 6,
    hal = Math.ceil(pilih.length / muat),
    hasil = [];
  for (let p = 0; p < hal; p++) {
    const isi = pilih.slice(p * muat, (p + 1) * muat),
      baris = Math.ceil(isi.length / kolom),
      kol = Math.min(kolom, isi.length),
      W = kol * (L + sisi * 2) + sisi,
      H = 44 + baris * (tinggi + 34 + sisi),
      c = createCanvas(W, H),
      g = c.getContext('2d');
    g.fillStyle = '#1d1a20';
    g.fillRect(0, 0, W, H);
    g.textBaseline = 'top';
    g.fillStyle = '#f3dfb4';
    g.font = huruf(18);
    g.fillText(`${a.scene}  papan ${p + 1}/${hal}  ${meta.duration} dtk`, sisi, 14);
    for (const [q, i] of isi.entries()) {
      const x = sisi + (q % kolom) * (L + sisi * 2),
        y = 44 + Math.floor(q / kolom) * (tinggi + 34 + sisi),
        k = KARTU?.[i],
        [t0, tempat, gambar] = ADEGAN[i],
        t1 = ADEGAN[i + 1]?.[0] ?? meta.duration,
        pindah = mod.PINDAH?.find((z) => Math.abs(z[0] - t0) < 1e-3);
      g.fillStyle = '#ffb457';
      g.font = huruf(20);
      g.fillText(`${i + 1}`, x, y + 4);
      const nw = g.measureText(`${i + 1}`).width;
      g.fillStyle = '#e9e2ea';
      g.font = huruf(14);
      g.fillText(
        `${tempat ?? ''}  ${t0} sampai ${t1} (${(t1 - t0).toFixed(1)} dtk)${pindah ? '  masuk: ' + pindah[1] : i ? '  take yang sama' : ''}`,
        x + nw + 10,
        y + 8,
      );
      for (const [m, t] of T[i].entries()) {
        const img = await loadImage(join(sem, `p-f${no(t)}.png`)),
          ix = x + m * (w + celah);
        g.drawImage(img, ix, y + 30, w, h);
        g.fillStyle = 'rgba(20,16,24,.75)';
        g.fillRect(ix, y + 30, 42, 17);
        g.fillStyle = '#fff';
        g.font = huruf(11);
        g.fillText(t.toFixed(1), ix + 5, y + 32);
      }
      const tx = tegak ? x + 3 * w + 2 * celah + sisi : x,
        batas = y + 30 + tinggi;
      let ty = tegak ? y + 30 : y + 36 + h;
      const tulis = (s, warna) => {
        g.font = huruf(13);
        g.fillStyle = warna;
        for (const l of bungkus(s, teksL, (z) => g.measureText(z).width)) {
          if (ty + 16 > batas) return;
          g.fillText(l, tx, ty);
          ty += 17;
        }
        ty += 5;
      };
      tulis(gambar ?? '', '#ffffff');
      if (k) ringkas(k).forEach((s, z) => tulis(s, z < 2 ? '#ffcf70' : '#c9c1d0'));
      else tulis('belum ada kartu', '#ff8f7a');
    }
    const f = join(out, `${a.scene}-papan${hal > 1 ? '-' + (p + 1) : ''}.png`);
    writeFileSync(f, c.toBuffer('image/png'));
    hasil.push(f);
  }
  rmSync(sem, { recursive: true, force: true });
  for (const f of hasil) console.log(f);
  console.log(`${pilih.length} shot, ${at.length} gambar. Buka gambarnya: ceritakan ulang filmnya tanpa membaca teksnya.`);
  process.exit(0);
}
