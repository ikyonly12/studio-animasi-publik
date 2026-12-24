"""Mix episode dari timeline.json: stem terpisah, pan, ducking, target LUFS, lalu diukur ulang setelah AAC.
python -m engine.audio.mix --episode uji-netral --out out/style-02/animatic/r001/audio"""
import argparse, hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from . import sintesis as S
SR = 48000; STEM = ('vo', 'ambience', 'foley', 'musik', 'efek'); db = lambda x: 10 ** (x / 20); AKAR = Path(__file__).resolve().parents[2]
def pan(x, p):
    """Mono ke stereo, daya tetap. p -1 kiri, +1 kanan."""
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def ukur(p):
    """LUFS terpadu dan true peak dari ffmpeg ebur128, untuk WAV maupun hasil encode."""
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8', errors='replace').stderr; s = e[e.rindex('Summary:'):]
    a = lambda k: float(re.search(k + r'\s+(-?[\d.]+|-inf)', s)[1]); return {'lufs': a('I:'), 'truePeakDb': a('Peak:'), 'lra': a('LRA:')}
def batasi(x, langit):
    """Limiter lihat-depan 4 ms, true peak dari oversampling 4x. Mengembalikan kurva gain."""
    n = len(x); up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:4 * n].reshape(n, 4).max(1); w = int(0.004 * SR) * 2 + 1
    return np.minimum(1, uniform_filter1d(minimum_filter1d(np.minimum(1, langit / np.maximum(up, 1e-9)), w), w // 2))
def redam(stem, pemicu, turun, masuk=0.09, lepas=0.35):
    """Ducking: turun `turun` dB saat pemicu berbunyi. Halus dua arah, tanpa lonjakan."""
    e = np.sqrt(np.convolve((pemicu ** 2).mean(1), np.ones(960) / 960, 'same')); L = 480; tgt = (e[::L] > db(-46)).astype(float); y = np.zeros(len(tgt)); s = 0.0
    for i, v in enumerate(tgt): s += (v - s) * (1 - np.exp(-L / SR / (masuk if v > s else lepas))); y[i] = s
    g = db(-turun * np.interp(np.arange(len(stem)), np.arange(len(y)) * L, y)); return stem * g[:, None], g
def bangun_stem(tl, folder):
    n = tl['totalSampel']; kat = json.loads((AKAR / 'engine/audio/katalog.json').read_text('utf8'))['suara']; st = {k: np.zeros((n, 2)) for k in STEM}; lap = []
    def taruh(k, y, p):
        if p < 0: y, p = y[-p:], 0
        e = min(n - p, len(y)); st[k][p:p + e] += y[:e]
    for a in tl['ambience']:
        L = a['outSampel'] - a['inSampel']; y = S.ULANG[a['sound']](a['seed'], L); f = min(L // 4, SR // 2); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); taruh('ambience', pan(y, a['pan']) * db(kat[a['sound']]['gainDb'] + a['gainDb']), a['inSampel'])
    for a in tl['music']: taruh('musik', S.MUSIK[a['sound']](a['seed'], a['outSampel'] - a['inSampel']) * db(kat[a['sound']]['gainDb'] + a['gainDb']), a['inSampel'])
    for c in tl['cues']: taruh(c['stem'], pan(S.SEKALI[c['sound']](c['seed']), c['pan']) * db(kat[c['sound']]['gainDb'] + c['gainDb']), c['atSampel'])
    for l in tl['lines']:
        if not l['take']['berkas']: lap.append(f"{l['id']}: tidak ada take, VO kosong"); continue
        x, sr = sf.read(folder / l['take']['berkas'], always_2d=True); h = hashlib.sha256((folder / l['take']['berkas']).read_bytes()).hexdigest()
        if h != l['take']['sha256']: raise SystemExit(f"{l['id']}: take berubah sejak timeline dibuat. Jalankan tools/direct.mjs lagi.")
        x = x.mean(1); x = x if sr == SR else resample_poly(x, SR, sr); taruh('vo', pan(x, l['pan']) * db(-14 + l['gainDb']) / (np.abs(x).max() + 1e-9), l['inSampel'])
    return st, lap
def mix(tl, folder, out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); st, lap = bangun_stem(tl, folder); M = tl['mix']; ada = [k for k in STEM if np.abs(st[k]).max() > 0]; duck = {}
    if 'vo' in ada:
        for k, d in (('musik', 8), ('ambience', 3)):
            if k in ada: st[k], g = redam(st[k], st['vo'], d); duck[k + ' oleh vo'] = round(float(20 * np.log10(g.min())), 2)
    if 'musik' in ada and ('foley' in ada or 'efek' in ada): st['musik'], g = redam(st['musik'], st['foley'] + st['efek'], 2.5, 0.05, 0.25); duck['musik oleh foley+efek'] = round(float(20 * np.log10(g.min())), 2)
    total = sum(st.values())
    if np.abs(total).max() < 1e-7: raise SystemExit('mix kosong: tidak ada bunyi di timeline')
    tmp, wav, m4a = out / '_ukur.wav', out / 'mix.wav', out / 'mix.m4a'; sf.write(tmp, total, SR, 'FLOAT'); gain = db(M['lufs'] - ukur(tmp)['lufs']); langit = db(M['truePeakDb'] - 0.8); jejak = []
    for _ in range(8):  # gain dan langit-langit limiter disetel sampai hasil AAC memenuhi target
        L = batasi(total * gain, langit); y = total * gain * L[:, None]; sf.write(wav, y, SR, 'PCM_24'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'aac', '-b:a', '192k', str(m4a)], check=True)
        u = ukur(m4a); jejak.append({**u, 'gainDb': round(float(20 * np.log10(gain)), 2)}); besar, kecil = abs(u['lufs'] - M['lufs']) <= 0.3, u['truePeakDb'] < M['truePeakDb'] - 0.05
        if besar and kecil: break
        if not kecil: langit *= db(M['truePeakDb'] - 0.25 - u['truePeakDb'])
        if not besar: gain *= db(M['lufs'] - u['lufs'])
    tmp.unlink(); hasil = {}
    for k in STEM: # stem sudah termasuk gain master dan limiter, jadi jumlahnya sama dengan mix.wav
        z = st[k] * gain * L[:, None]; sf.write(out / f'stem-{k}.wav', z, SR, 'PCM_24'); hasil[k] = {'puncakDb': round(float(20 * np.log10(np.abs(z).max())), 1) if k in ada else None, 'rmsDb': round(float(10 * np.log10((z ** 2).mean())), 1) if k in ada else None}
    w = ukur(wav); tua = {'wav': w, 'aac': jejak[-1], 'target': M, 'memenuhi': bool(besar and kecil), 'putaran': len(jejak), 'limiterMaksDb': round(float(-20 * np.log10(L.min())), 2), 'duckingDb': duck, 'stem': hasil, 'sampel': tl['totalSampel'], 'detik': tl['totalSampel'] / SR, 'sha256': hashlib.sha256(wav.read_bytes()).hexdigest(), 'catatan': lap + ['Belum didengar siapa pun: angka ini tidak menilai enak atau tidaknya.']}
    (out / 'laporan-audio.json').write_text(json.dumps(tua, indent=1, ensure_ascii=False), 'utf8'); return tua
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--episode', required=True); p.add_argument('--out', required=True); a = p.parse_args(); f = AKAR / 'episodes' / a.episode; r = mix(json.loads((f / 'timeline.json').read_text('utf8')), f, a.out); print(json.dumps(r, indent=1, ensure_ascii=False)); sys.exit(0 if r['memenuhi'] else 1)
