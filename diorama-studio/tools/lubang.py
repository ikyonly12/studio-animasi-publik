#!/usr/bin/env python3
"""python3 tools/lubang.py --scene X --file out/X.mp4 : cari lubang bunyi di sekitar cut. Bunyi yang mati di tiap cut membuat film terdengar seperti slide, walau gambarnya menyambung.
Lubang = di bawah -55 dB selama 0,2 detik atau lebih, dalam 0,7 detik sebelum atau sesudah cut, di luar yang memang disengaja (MUSIC.diam, MUSIC.hening, dan CUE sunyi yang punya lama). Ini mengukur keras bunyi, bukan mutunya."""
import argparse, json, subprocess as sp, sys, numpy as np
from pathlib import Path
def lubang(x, cut, diam=(), sr=16000, batas=-55, dekat=0.7):
    h = sr // 20; n = len(x) // h; L = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-6); o = []
    for c in cut:
        i, j = max(0, round((c - dekat) * 20)), min(n, round((c + dekat) * 20)); sunyi = [k for k in range(i, j) if L[k] < batas and not any(a - 0.05 <= k / 20 <= b + 0.05 for a, b in diam)]
        if len(sunyi) >= 4: o.append((c, len(sunyi) / 20))
    return o
def jalur(root, s): return (Path(s).resolve() if s.endswith('.js') else root / 'scenes' / (s + '.js')).as_uri()
def main():
    p = argparse.ArgumentParser(); p.add_argument('--scene'); p.add_argument('--file', required=True); p.add_argument('--cut', help='daftar detik cut, kalau tidak memakai --scene'); a = p.parse_args(); root = Path(__file__).resolve().parent.parent
    if a.scene: cut, diam = json.loads(sp.run(['node', '--input-type=module', '-e', f"const m = await import('{jalur(root, a.scene)}'); console.log(JSON.stringify([m.SHOTS.slice(1).map((s) => s[1]), [...(m.MUSIC?.diam ?? []), ...(m.MUSIC?.hening ?? []), ...(m.CUE ?? []).filter((c) => c.sunyi && c.lama).map((c) => [c.t, c.t + c.lama])]]))"], capture_output=True, text=True, check=True).stdout)
    elif a.cut: cut, diam = [float(q) for q in a.cut.split(',')], []
    else: sys.exit('Pakai --scene NAMA atau --cut 4,8,12')
    r = sp.run(['ffmpeg', '-v', 'error', '-i', a.file, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True)
    if r.returncode or not r.stdout: sys.exit(r.stderr.decode()[-300:] or 'Berkas itu tidak punya bunyi')
    o = lubang(np.frombuffer(r.stdout, np.float32), cut, diam)
    for c, d in o: print(f'LUBANG  cut {c:g}: {d:.2f} detik sunyi total. Biarkan satu bunyi tempat (angin, api, ombak) atau musik menyeberang cut ini')
    print(f'{len(o)} dari {len(cut)} cut berlubang.' if o else f'Tidak ada lubang di {len(cut)} cut.'); sys.exit(1 if o else 0)
if __name__ == '__main__': main()
