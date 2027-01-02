// Menjalankan dan memeriksa pekerjaan yang bisa putus. Proses yang dibunuh sistem berakhir TANPA kode galat (status null), jadi "tidak ada kode" bukan berarti berhasil.
import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync, renameSync, readFileSync, existsSync, statSync, rmSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
/** Hentikan proses beserta anaknya. Di Windows membunuh induk saja meninggalkan pekerja render. */
export function hentikan(p) {
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' });
  else {
    try {
      process.kill(-p.pid, 'SIGKILL');
    } catch {
      p.kill('SIGKILL');
    }
  }
}
/** Tunggu proses. macet = menit tanpa satu pun kabar; pekerjaan yang lambat tetapi maju tidak dihentikan. Kembali { ok, sebab }. */
export const jalan = (cmd, arg, { macet = 6, kabar } = {}) =>
  new Promise((selesai) => {
    let akhir = Date.now(),
      sebab = null,
      ekor = '';
    const p = spawn(cmd, arg, { stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' }),
      dengar = (x) => {
        akhir = Date.now();
        ekor = (ekor + x).slice(-1500);
        kabar?.(String(x));
      };
    p.stdout.on('data', dengar);
    p.stderr.on('data', dengar);
    const jam = setInterval(
      () => {
        if (Date.now() - akhir > macet * 60000) {
          sebab = `macet: ${macet} menit tanpa kemajuan`;
          hentikan(p);
        }
      },
      Math.min(5000, macet * 20000),
    );
    const usai = (s) => {
      clearInterval(jam);
      selesai({ ok: !s, sebab: s, ekor });
    };
    p.on('error', (e) => usai(`tidak bisa dimulai (${e.code ?? e.message})`));
    p.on('close', (kode, sinyal) =>
      usai(sebab ?? (sinyal ? `dihentikan sistem (${sinyal}), sering karena RAM habis` : kode === 0 ? null : `kode galat ${kode}`)),
    );
  });
/** Baca isi video sungguhan: jumlah frame, lama, ada suara atau tidak. */
export function bacaMedia(f) {
  if (!existsSync(f) || !statSync(f).size) return { ok: false, sebab: 'berkas tidak ada atau kosong' };
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-count_packets', '-show_entries', 'stream=codec_type,nb_read_packets,duration:format=duration', '-of', 'json', f],
    { encoding: 'utf8' },
  );
  if (r.status !== 0) return { ok: false, sebab: r.error ? 'ffprobe tidak ada' : 'berkas rusak' };
  const J = JSON.parse(r.stdout),
    v = J.streams?.find((s) => s.codec_type === 'video'),
    s = J.streams?.find((q) => q.codec_type === 'audio');
  return {
    ok: true,
    frame: v ? +v.nb_read_packets : 0,
    lama: +(J.format?.duration ?? 0),
    suara: s ? +(s.duration ?? J.format?.duration ?? 0) : null,
  };
}
/** Tulis lewat berkas sementara lalu ganti nama: kalau putus di tengah, catatan lama tetap utuh. */
export function tulisAman(f, isi) {
  mkdirSync(dirname(f), { recursive: true });
  const s = `${f}.${process.pid}.tmp`;
  writeFileSync(s, isi);
  for (let i = 0; ; i++)
    try {
      renameSync(s, f);
      return;
    } catch (e) {
      if (i > 9) {
        rmSync(s, { force: true });
        throw e;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30);
    }
}
export function bacaJson(f, lain = null) {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return lain;
  }
}
const hidup = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
};
/** Satu pekerjaan render per film. Kembali fungsi pelepas, atau nomor proses yang masih memegangnya. */
export function kunci(f) {
  for (let i = 0; i < 2; i++)
    try {
      mkdirSync(dirname(f), { recursive: true });
      writeFileSync(f, String(process.pid), { flag: 'wx' });
      const lepas = () => rmSync(f, { force: true });
      process.on('exit', lepas);
      return lepas;
    } catch {
      const pid = +readFileSync(f, 'utf8');
      if (pid && hidup(pid)) return pid;
      rmSync(f, { force: true });
    }
  return 0;
}
