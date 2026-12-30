#!/usr/bin/env python3
"""python3 tools/lonjak.py FILM.mp4 --scene X : cari frame yang meloncat di dalam shot (pose tersentak, benda muncul mendadak). Cut tidak dihitung.
Kilat dan ayunan senjata boleh tertangkap; lihat gambarnya dulu sebelum memperbaiki."""
import argparse, json, sys, subprocess as sp, numpy as np
from pathlib import Path
p = argparse.ArgumentParser(); p.add_argument('film'); p.add_argument('--scene', required=True); a = p.parse_args(); root = Path(__file__).resolve().parent.parent
j = json.loads(sp.run(['node', '--input-type=module', '-e', f"const m = await import('{(root / 'scenes' / (a.scene + '.js')).as_uri()}'); console.log(JSON.stringify({{ cut: m.SHOTS.map((s) => s[1]), fps: m.meta.fps }}))"], capture_output=True, text=True, check=True).stdout)
w, h = 90, 160
x = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', a.film, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout, np.uint8).reshape(-1, h, w).astype(np.float32)
if len(x) < 5: sys.exit(f'Film tidak terbaca: {a.film}')
d = np.abs(np.diff(x, axis=0)).mean((1, 2)); n = 0
for i in range(2, len(d) - 2):
    t = (i + 1) / j['fps']; m = np.median(d[max(0, i - 5):i + 6])
    if d[i] > 4 and d[i] > 2.6 * m and min(abs(t - c) for c in j['cut']) > .05: print(f'LIHAT  detik {t:.2f} (frame {i + 1}): perubahan {d[i]:.0f}, sekitarnya {m:.0f}'); n += 1
print(f'{n} lonjakan' if n else 'Tidak ada lonjakan di dalam shot.')
