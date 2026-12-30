#!/usr/bin/env python3
"""Bedah referensi dan periksa hasil. Butuh numpy, Pillow, ffmpeg, ffprobe.
  python3 tools/media.py bedah VIDEO --out DIR          ukur video, lembar kontak, frame berurutan di tiap cut
  python3 tools/media.py urut VIDEO --mulai F --langkah N --jumlah 24 --out FILE.jpg
  python3 tools/media.py qc FILM.mp4 --out DIR          periksa seluruh frame hasil render terhadap manifest .json
  python3 tools/media.py banding REF.png HASIL.png [...] --out FILE.jpg   sandingkan + tabel angka
"""
import argparse, json, os, subprocess as sp, sys
import numpy as np
from PIL import Image, ImageDraw
def run(*a, **k): return sp.run(a, check=True, capture_output=True, **k).stdout
def probe(v):
    j = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', v)); V = next(s for s in j['streams'] if s['codec_type'] == 'video'); A = next((s for s in j['streams'] if s['codec_type'] == 'audio'), None)
    n, d = map(int, V['avg_frame_rate'].split('/')); return dict(lebar=V['width'], tinggi=V['height'], fps=n / d, fps_nominal=V['r_frame_rate'], frame=int(V.get('nb_frames', 0)), detik=float(V.get('duration', j['format']['duration'])), codec=V['codec_name'], audio=A and dict(codec=A['codec_name'], hz=int(A['sample_rate']), kanal=A['channels'], detik=float(A.get('duration', 0))))
def frames(v, w, h):
    p = sp.Popen(['ffmpeg', '-v', 'error', '-i', v, '-vf', f'scale={w}:{h}:flags=area', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=sp.PIPE, bufsize=10**8)
    while True:
        b = p.stdout.read(w * h * 3)
        if len(b) < w * h * 3: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.wait()
def pick(v, idx, width):
    idx = sorted(set(int(i) for i in idx)); ex = '+'.join(f'eq(n\\,{i})' for i in idx); m = probe(v); h = round(width * m['tinggi'] / m['lebar'] / 2) * 2
    b = run('ffmpeg', '-v', 'error', '-i', v, '-vf', f"select='{ex}',scale={width}:{h}", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'); n = len(b) // (width * h * 3); return [(i, Image.frombytes('RGB', (width, h), b[k * width * h * 3:(k + 1) * width * h * 3])) for k, i in enumerate(idx[:n])]
def sheet(items, cols, out, fps=30):
    w, h = items[0][1].size; r = -(-len(items) // cols); S = Image.new('RGB', (cols * w, r * h), 'black'); D = ImageDraw.Draw(S)
    for k, (i, im) in enumerate(items):
        x, y = k % cols * w, k // cols * h; S.paste(im, (x, y)); t = i if isinstance(i, str) else f'f{i} {i / fps:.2f}s'; D.rectangle((x, y, x + 7 * len(t) + 6, y + 14), fill='black'); D.text((x + 3, y + 1), t, fill='yellow')
    S.save(out, quality=90)
def look(im):
    x = im.astype(np.float32) / 255; Y = x @ [.299, .587, .114]; mx, mn = x.max(2), x.min(2); H, W = Y.shape; e = np.abs(np.diff(Y, axis=0))[:, :-1] + np.abs(np.diff(Y, axis=1))[:-1]
    rows = [float(e[i * len(e) // 8:(i + 1) * len(e) // 8].mean() * 100) for i in range(8)]; q = lambda a: float(np.percentile(Y, a)); c = Y[H // 3:2 * H // 3, W // 3:2 * W // 3].mean(); k = np.mean([Y[:H // 6, :W // 6].mean(), Y[:H // 6, -W // 6:].mean(), Y[-H // 6:, :W // 6].mean(), Y[-H // 6:, -W // 6:].mean()])
    return dict(terang=float(Y.mean()), jenuh=float(((mx - mn) / np.maximum(mx, 1e-3)).mean()), hangat_rb=float(x[..., 0].mean() / max(x[..., 2].mean(), 1e-3)), hitam_p1=q(1), putih_p99=q(99), klip_persen=float((Y > .98).mean() * 100), sudut_per_tengah=float(k / max(c, 1e-3)), tajam_per_baris=[round(a, 2) for a in rows])
def motion(v):
    p = None; d = []; L = []
    for f in frames(v, 192, 108):
        g = f[:88].astype(np.float32); L.append(g.mean())
        if p is not None: d.append(np.abs(g - p).mean())
        p = g
    return np.array(d), np.array(L)
def cuts(d):
    o = []
    for i in range(len(d)):
        nb = np.r_[d[max(0, i - 6):i], d[i + 1:i + 7]]
        if len(nb) and d[i] > 14 and d[i] > 2.6 * np.median(nb) and d[i] == d[max(0, i - 3):i + 4].max(): o.append(i + 1)
    return o
def cadence(d, cs, fps):
    """Pola tahan-pose: puncak autokorelasi selisih antarframe di dalam satu shot. Hanya petunjuk."""
    e = [0, *cs, len(d)]; o = []
    for a, b in zip(e, e[1:]):
        w = d[a + 2:b - 2]
        if len(w) < 30: continue
        x = w - np.convolve(np.pad(w, 7, 'edge'), np.ones(15) / 15, 'valid'); ac = np.array([(x[k:] * x[:len(x) - k]).sum() for k in range(9)]) / ((x * x).sum() + 1e-9); k = int(ac[2:].argmax()) + 2; o.append(dict(frame=[a, b], detik=[round(a / fps, 2), round(b / fps, 2)], jeda=k if ac[k] > .35 else 1, kuat=round(float(ac[k]), 2)))
    return o
def audio(v):
    sr = 16000; a = np.frombuffer(run('ffmpeg', '-v', 'error', '-i', v, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'), np.float32); n, h = 1024, 320; w = np.hanning(n); k = (len(a) - n) // h; M = np.abs(np.fft.rfft(np.stack([a[i * h:i * h + n] * w for i in range(k)]), axis=1)); t = np.arange(k) * h / sr
    fl = np.maximum(0, np.diff(np.log1p(100 * M), axis=0)).mean(1); fl = (fl - fl.mean()) / (fl.std() + 1e-9); on = [round(float(t[i + 1]), 2) for i in range(2, len(fl) - 2) if fl[i] > 2.2 and fl[i] == fl[i - 2:i + 3].max()]; f = np.fft.rfftfreq(n, 1 / sr); b = lambda lo, hi: 20 * np.log10(np.sqrt((M[:, (f >= lo) & (f < hi)] ** 2).mean(1)) + 1e-7)
    e = sp.run(['ffmpeg', '-hide_banner', '-i', v, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; g = lambda s: float(e.rsplit(s, 1)[1].split()[0]); s = lambda x: [round(float(x[(t >= i) & (t < i + 1)].mean()), 1) for i in range(int(t[-1]))]
    return dict(lufs=g('I:'), lra=g('LRA:'), puncak_dbtp=g('Peak:'), serangan_detik=on, pita_ucap_db=s(b(300, 3400)), pita_rendah_db=s(b(40, 200)), catatan='Angka dari campuran akhir. Tidak menyatakan isi ucapan, kualitas akting, atau jenis alat musik.')
def bedah(a):
    os.makedirs(a.out, exist_ok=True); m = probe(a.video); d, L = motion(a.video); cs = cuts(d); fps = m['fps']; n = len(d) + 1; m['frame'] = m['frame'] or n; st = max(1, round(fps * max(1, m['detik'] / 60))); grid = pick(a.video, range(0, n, st), 320)
    for k in range(0, len(grid), 30): sheet(grid[k:k + 30], 6, f'{a.out}/kontak-{k // 30 + 1}.jpg', fps)
    if cs: sheet(pick(a.video, [i for c in cs for i in range(max(0, c - 3), min(n, c + 3))], 256), 6, f'{a.out}/di-sekitar-cut.jpg', fps)
    E = [0, *cs, n]; shots = [dict(id=f's{i + 1:02d}', masuk=round(x / fps, 2), keluar=round(y / fps, 2), frame=[x, y], gerak_median=round(float(np.median(d[x:y - 1])), 2) if y - x > 2 else 0, aksi='', tujuan='', ukuran_subjek='', kamera='', lapisan='', cahaya='', ekspresi='', bunyi='', masalah='') for i, (x, y) in enumerate(zip(E, E[1:]))]
    ls = [look(np.asarray(im)) for _, im in grid]; col = {k: round(float(np.mean([q[k] for q in ls])), 3) for k in ls[0] if k != 'tajam_per_baris'}; col['tajam_per_baris'] = np.mean([q['tajam_per_baris'] for q in ls], 0).round(2).tolist()
    r = dict(media=m, cut_kandidat=[round(c / fps, 2) for c in cs], shot=shots, ritme_tahan_pose=cadence(d, cs, fps), warna=col, audio=audio(a.video) if m['audio'] else None); json.dump(r, open(f'{a.out}/ukuran.json', 'w'), indent=1, ensure_ascii=False); print(f"{a.out}: {len(shots)} shot kandidat, cut {r['cut_kandidat']}\nLangkah berikut: lihat kontak-*.jpg, koreksi cut, lalu isi kolom kosong di ukuran.json dengan yang benar-benar terlihat.")
def qc(a):
    os.makedirs(a.out, exist_ok=True); m = probe(a.video); man = a.video.rsplit('.', 1)[0] + '.json'; M = json.load(open(man)) if os.path.exists(man) else {}; d, L = motion(a.video); fps = m['fps']; n = len(d) + 1; F = []; dec = [round((x[1] - M.get('from', 0) / fps) * fps) for x in M.get('shots', [])][1:]
    if M.get('frames') and n != M['frames']: F.append(('P0', f"jumlah frame {n}, manifest {M['frames']}"))
    for c in cuts(d):
        if dec and min(abs(c - x) for x in dec) > 1: F.append(('P0', f'lompatan gambar di luar cut: f{c} ({c / fps:.2f}s)'))
    blk = np.where(L < 4)[0]; blk = blk[(blk > 3) & (blk < n - fps * .6)]
    if len(blk): F.append(('P0', f'frame hitam di tengah: f{blk[0]}..f{blk[-1]}'))
    s = 0
    for i, z in enumerate(np.r_[d < .02, False]):
        if z: s += 1
        else:
            if s >= fps * .5: F.append(('P1', f'gambar beku {s / fps:.1f}s mulai {(i - s) / fps:.2f}s'))
            s = 0
    fl = np.abs(np.diff(L, 2)); bad = [int(i) + 1 for i in np.where(fl > 9)[0] if not dec or min(abs(i + 1 - x) for x in dec) > 2]
    if bad: F.append(('P1', f'kedip terang mendadak di frame {bad[:8]}'))
    if m['audio']:
        A = audio(a.video)
        if not -18 <= A['lufs'] <= -13: F.append(('P1', f"loudness {A['lufs']} LUFS"))
        if A['puncak_dbtp'] > -1: F.append(('P1', f"puncak {A['puncak_dbtp']} dBTP"))
        if abs(m['audio']['detik'] - m['detik']) > .12: F.append(('P0', 'durasi audio dan gambar beda lebih dari 0,12 detik'))
    else: A = None; F.append(('info', 'tanpa audio'))
    bt = sorted({round(x[1] * fps) for x in M.get('beats', [])} | {0, *dec}); E = [*bt, n]; idx = [i for x, y in zip(E, E[1:]) for i in (x + 2, (x + y) // 2, y - 3)]; it = pick(a.video, idx, 426); sheet(it, 3, f'{a.out}/storyboard-hasil.jpg', fps); sheet([(i, q.resize((180, round(180 * q.height / q.width)))) for i, q in it], 6, f'{a.out}/lebar-180.jpg', fps)
    if dec: sheet(pick(a.video, [i for c in dec for i in range(max(0, c - 3), min(n, c + 3))], 300), 6, f'{a.out}/di-sekitar-cut.jpg', fps)
    json.dump(dict(media=m, temuan=F, audio=A), open(f'{a.out}/qc.json', 'w'), indent=1, ensure_ascii=False)
    for x in F or [('ok', 'tidak ada temuan teknis')]: print(*x)
    print('Lolos di sini hanya berarti teknis. Lihat storyboard-hasil.jpg dan di-sekitar-cut.jpg untuk penilaian gambar.'); sys.exit(any(x[0] == 'P0' for x in F))
def banding(a):
    ims = [Image.open(f).convert('RGB') for f in a.files]; h = 480; it = [(os.path.basename(f)[:46], i.resize((round(i.width * h / i.height), h))) for f, i in zip(a.files, ims)]; w = max(i.width for _, i in it); it = [(t, i if i.width == w else Image.new('RGB', (w, h))) for t, i in it]; sheet(it, 2, a.out)
    for f, i in zip(a.files, ims): i.thumbnail((640, 640)); print(os.path.basename(f), json.dumps({k: (round(v, 3) if isinstance(v, float) else v) for k, v in look(np.asarray(i)).items()}))
P = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = P.add_subparsers(dest='c', required=True)
for n in ('bedah', 'qc'): q = s.add_parser(n); q.add_argument('video'); q.add_argument('--out', required=True)
q = s.add_parser('urut'); q.add_argument('video'); q.add_argument('--mulai', type=int, required=True); q.add_argument('--langkah', type=int, default=1); q.add_argument('--jumlah', type=int, default=24); q.add_argument('--out', required=True)
q = s.add_parser('banding'); q.add_argument('files', nargs='+'); q.add_argument('--out', required=True)
a = P.parse_args()
if a.c == 'urut': m = probe(a.video); sheet(pick(a.video, range(a.mulai, a.mulai + a.langkah * a.jumlah, a.langkah), 320), 6, a.out, m['fps']); print(a.out)
else: dict(bedah=bedah, qc=qc, banding=banding)[a.c](a)
