#!/usr/bin/env python3
"""Rekaman suara -> waktu bicara, bentuk mulut, dan satu trek vo.wav.

  python3 tools/suara.py --scene seceret-teh --dialog vo/dialog.mp3 --giliran 0:3.72,3.72:3.8,...
  python3 tools/suara.py --scene seceret-teh --folder vo/          (berkas bernama id baris: n1.mp3, d1.wav, ...)

Suara boleh dari mana saja: rekaman sendiri, aktor, atau TTS berlisensi. Skrip ini tidak membuat suara dan tidak memanggil layanan.
Mulut = ejaan (bentuk huruf hidup, m b p menutup) yang disebar di bagian yang benar-benar bersuara, lalu dibuka lebih kecil saat pelan dan ditutup saat jeda.
"""
import argparse, json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
SR, FPS, ROOT = 48000, 30, Path(__file__).resolve().parent.parent
VIS = dict(a='A', i='I', u='U', e='E', o='O', m='M', b='M', p='M')
def baca(f, a=None, d=None, nada=1.0):
    af = [] if abs(nada - 1) < 1e-3 else ['-af', f'asetrate={int(SR * nada)},aresample={SR},atempo={1 / nada:.5f}']
    cut = [] if a is None else ['-ss', f'{a}', '-t', f'{d}']
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), *cut, '-ac', '1', '-ar', str(SR), *(['-af', 'aresample=48000,' + af[1]] if af else []), '-f', 'f32le', '-'], capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode()[-400:])
    return np.frombuffer(r.stdout, np.float32).copy()
def amplop(x, h=SR // (FPS * 2)):
    n = len(x) // h; return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)  # dua contoh per frame
def potong(x):
    e = amplop(x); on = np.where(e > e.max() * 0.035)[0]; h = SR // (FPS * 2)
    if not len(on): sys.exit('Ada baris tanpa suara'); 
    a, b = max(0, on[0] * h - SR // 50), min(len(x), (on[-1] + 1) * h + SR // 16); return x[a:b]
def inggris(kata):
    """Ejaan Inggris -> huruf bunyi kasar: e bisu dibuang, pasangan huruf hidup jadi satu bentuk."""
    k = re.sub(r"[^a-z]", '', kata.lower()); khusus = {'one': 'wan', 'the': 'dhe', 'you': 'yu', 'are': 'ar', 'child': 'chaild'}
    if k in khusus: return khusus[k]
    for a, b in (('oo', 'u'), ('ee', 'i'), ('ea', 'i'), ('oa', 'o'), ('ou', 'au'), ('ai', 'e'), ('ay', 'e'), ('ph', 'f'), ('igh', 'ai')): k = k.replace(a, b)
    if len(k) > 3 and re.search(r'[aiou][^aeiou]+e$', k): k = k[:-1]
    return re.sub(r'y$', 'i', k)
BAHASA = 'id'
def huruf(teks):
    o = []
    for kata in (map(inggris, teks.split()) if BAHASA == 'en' else teks.lower().split()):
        for c in kata:
            if c in VIS: o.append((VIS[c], 0.7 if VIS[c] == 'M' else 1.25))
            elif c in 'sczjytdnlrkgh': o.append((None, 0.4))
        o.append((None, 0.15))
    return o
def bagian(teks): return [s for s in re.split(r'(?<=[,.!?])\s+', teks.strip()) if s]
def ruas(e, n):
    """Potong amplop jadi n ruas bersuara: pakai n-1 jeda terpanjang di dalam kalimat."""
    on = e > e.max() * 0.06; gaps, i = [], 0
    while i < len(on):
        if not on[i]:
            j = i
            while j < len(on) and not on[j]: j += 1
            if i > 0 and j < len(on): gaps.append((j - i, i, j))
            i = j
        else: i += 1
    cut = sorted(sorted(gaps, reverse=True)[:n - 1], key=lambda g: g[1]); cut = [g for g in cut if g[0] >= 4]
    b = [0, *[q for _, i0, j0 in cut for q in (i0, j0)], len(on)]; return [(b[k], b[k + 1]) for k in range(0, len(b), 2)]
def mulut(teks, x):
    e = amplop(x); kunci = bagian(teks); R = ruas(e, len(kunci))
    if len(R) != len(kunci): kunci, R = [teks], [(0, len(e))]
    pk = np.percentile(e, 95); out = []
    for bag, (a, b) in zip(kunci, R):
        idx = [i for i in range(a, b) if e[i] > e.max() * 0.06]; S = huruf(bag); tot = sum(w for _, w in S); c = 0
        for s, w in S:
            i = idx[min(len(idx) - 1, int(c / tot * len(idx)))]; c += w
            if s is None: continue
            k = e[i:i + 5].mean() / pk
            if s == 'A' and k < 0.42: s = 'A2'
            if s == 'O' and k < 0.4: s = 'O2'
            out.append((i, s))
        out.append((b - 1 if b == len(e) else b, 'diam'))
        for i in range(a + 1, b - 5):  # jeda pendek di tengah: mulut menutup
            if (e[i:i + 5] < e.max() * 0.04).all() and e[i - 1] >= e.max() * 0.04: out.append((i, 'M'))
    out.sort(key=lambda q: q[0]); r = []
    for i, s in out:
        t = round(i / (FPS * 2), 3)
        if r and s != 'M' and t - r[-1][0] < 0.055: continue  # satu bentuk minimal dua frame
        if r and r[-1][1] == s: continue
        r.append([t, s])
    return r
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('--scene', required=True); p.add_argument('--dialog'); p.add_argument('--giliran'); p.add_argument('--folder'); p.add_argument('--nada', default='', help='geser nada per pembicara, contoh damar=1.12,nenek=0.95'); p.add_argument('--out', default='out'); a = p.parse_args()
    if not re.fullmatch(r'[\w-]+', a.scene): sys.exit('Nama adegan tidak sah')
    js = f"import('{(ROOT / 'scenes' / (a.scene + '.js')).as_uri()}').then(m=>console.log(JSON.stringify([m.NASKAH,m.meta.duration,m.meta.bahasa??'id'])))"
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-600:])
    global BAHASA; naskah, durasi, BAHASA = json.loads(r.stdout); nada = {k: float(v) for k, v in (q.split('=') for q in a.nada.split(',') if q)}
    if a.dialog:
        g = [tuple(map(float, q.split(':'))) for q in (a.giliran or '').split(',') if q]
        if len(g) != len(naskah): sys.exit(f'--giliran berisi {len(g)} potong, naskah punya {len(naskah)} baris')
        klip = {n[0]: baca(a.dialog, *q, nada.get(n[1], 1)) for n, q in zip(naskah, g)}
    elif a.folder:
        klip = {}
        for n in naskah:
            f = [q for q in sorted(Path(a.folder).glob(n[0] + '.*')) if q.suffix.lower() in ('.wav', '.mp3', '.m4a', '.ogg', '.flac')]
            if not f: sys.exit(f'Tidak ada rekaman untuk baris {n[0]} di {a.folder}')
            klip[n[0]] = baca(f[0], nada=nada.get(n[1], 1))
    else: sys.exit('Pakai --dialog dengan --giliran, atau --folder')
    trek, data, akhir = np.zeros(int(durasi * SR), np.float32), {}, 0
    for nid, siapa, mulai, teks in naskah:
        x = potong(klip[nid]); x *= 0.12 / max(1e-6, np.sqrt((x[np.abs(x) > 0.01] ** 2).mean())); x = np.clip(x, -0.95, 0.95); d = len(x) / SR
        if mulai < akhir - 0.02: print(f'PERINGATAN {nid} mulai {mulai} padahal baris sebelumnya selesai {akhir:.2f}')
        if mulai + d > durasi: sys.exit(f'{nid} melewati akhir film')
        i = int(mulai * SR); trek[i:i + len(x)] += x; akhir = mulai + d; data[nid] = dict(dur=round(d, 3), mulut=mulut(teks, x)); print(f'{nid:4} {siapa:8} {mulai:6.2f} sampai {akhir:6.2f}  {len(data[nid]["mulut"])} bentuk mulut')
    (ROOT / 'scenes' / f'{a.scene}.suara.json').write_text(json.dumps(data)); out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out / f'{a.scene}-vo.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(trek, -1, 1) * 32767).astype('<i2').tobytes())
    print(out / f'{a.scene}-vo.wav')
main()
