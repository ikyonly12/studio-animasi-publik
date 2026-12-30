#!/usr/bin/env python3
"""python3 tools/dengar.py --scene X --wav out/X-mix.wav [--vo out/X-vo.wav] [--ukur] : telinga pengganti untuk yang tidak bisa mendengar.
1. Cek objektif, selalu jalan, tanpa unduhan (perlu X-musik.wav dan X-efek.wav di folder yang sama): bunyi yang TENGGELAM di bawah musik, birama musik yang BERULANG, dan HENING yang tidak direncanakan.
2. Pengenal suara (dilewati dengan --ukur atau bila faster-whisper tidak ada): kalimat yang salah terbaca atau tertutup. Perlu pip install faster-whisper; modelnya diunduh dari huggingface.co. Nama asing wajar salah terbaca, jadi bandingkan dengan dan tanpa musik.
Keduanya mengukur, bukan menilai enak atau tidaknya."""
import argparse, difflib, json, re, subprocess as sp, sys, numpy as np
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; SR = 32000
SUASANA = {'ombak', 'air', 'hujan', 'api', 'angin', 'gelembung', 'camar', 'jangkrik', 'gumam'}  # sama dengan tools/audio.mjs
FOLEY = {'langkah', 'langkahB', 'kain', 'kartu', 'kayuh', 'tuang', 'tutup'}
def baca(f, sr=16000): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
def adegan(s):
    u = (Path(s).resolve() if s.endswith('.js') else ROOT / 'scenes' / (s + '.js')).as_uri()
    return json.loads(sp.run(['node', '--input-type=module', '-e', f"const m = await import('{u}'); console.log(JSON.stringify({{ U: (m.UCAP ?? []).map((u) => [u.id, u.a, u.b, u.teks]), E: m.EVENTS ?? [], M: m.MUSIC ?? null, D: m.meta.duration }}))"], capture_output=True, text=True, encoding='utf8', check=True).stdout)
db = lambda e: 10 * np.log10(e + 1e-12)
BOBOT = np.array([-26.2, -16.1, -8.6, -3.2, 0, 1.2, 1, -1.1])
def pita(x):
    """Energi delapan pita oktaf, 63 Hz sampai 8 kHz, bobot A."""
    P = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2 / max(1, len(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); o = np.round(np.log2(np.maximum(f, 1) / 62.5)); return db(np.array([P[o == k].sum() for k in range(8)])) + BOBOT
def tonjol(x, alas): X, A = pita(x), pita(alas); k = X > X.max() - 10; return float(db((10 ** (X[k] / 10)).sum()) - db((10 ** (A[k] / 10)).sum()))
CUKUP = {'efek': 3, 'foley': 1, 'suasana': -4}  # dB di pita milik bunyi itu sendiri; suasana memang duduk di belakang
def tenggelam(cue, st, dur):
    """Tiap bunyi dinilai di 0,25 detik terkerasnya, dijumlah di pita miliknya sendiri. Kembali [(t, nama, dB, tenggelam)]."""
    o = []; L = SR // 4
    for t, nama, stem, akhir in cue:
        su = stem == 'suasana'; x = st[stem if stem in st else 'efek']; i = max(0, int(t * SR)); z = x[i:int(min(dur, akhir if su else min(akhir, t + (0.35 if 'langkah' in nama else 1.4))) * SR)]
        if len(z) < 2000 or not np.any(z): continue
        if su:  # suasana dinilai di tengah-tengahnya, bukan di satu puncak
            T = [i + int(k * max(0, len(z) - L)) for k in (.15, .3, .45, .6, .75)]; q = float(np.median([tonjol(x[a:a + L], st['musik'][a:a + L]) for a in T if len(st['musik'][a:a + L]) == L] or [0])); o.append((t, nama, q, q < CUKUP['suasana'])); continue
        c = np.concatenate([[0], np.cumsum(z.astype(np.float64) ** 2)]); j = int(np.argmax(c[L:] - c[:-L])) if len(z) > L else 0; alas = st['musik'][i + j:i + j + L].copy()
        if 'suasana' in st: alas = alas + st['suasana'][i + j:i + j + L]
        x = z[j:j + L]; n = min(len(x), len(alas)); q = tonjol(x[:n], alas[:n]); o.append((t, nama, q, q < CUKUP.get(stem, 3)))
    return o
def birama(M, lap, dur):
    if lap and lap.get('bagian'): return [t for b in lap['bagian'] for t in b['garis']] + [lap['bagian'][-1]['b']]
    if not M: return []
    return list(np.arange(M['from'], M['to'], 60 / (126 if M.get('gaya') == 'perang' else 84) * 4))
def berulang(x, G):
    """Gambar bunyi tiap birama (16 langkah x 30 pita) dibanding empat birama sebelumnya. Kembali kemiripan tertinggi tiap birama, 0 sampai 1."""
    n, h = 2048, 256; f = np.fft.rfftfreq(n, 1 / SR); tepi = np.geomspace(60, 9000, 31); K = [(f >= a) & (f < b) if ((f >= a) & (f < b)).any() else np.abs(f - (a + b) / 2) == np.abs(f - (a + b) / 2).min() for a, b in zip(tepi, tepi[1:])]; W = np.hanning(n); B = []
    for a, b in zip(G, G[1:]):
        s = x[int(a * SR):int(b * SR)]
        if len(s) < SR // 2 or db((s ** 2).mean()) < -60: B.append(None); continue
        T = np.linspace(0, max(1, len(s) - n), 32).astype(int); S = np.array([np.abs(np.fft.rfft(np.pad(s[t:t + n], (0, max(0, n - len(s[t:t + n])))) * W)) ** 2 for t in T]); P = np.array([[r[k].mean() for k in K] for r in S]); P = np.maximum(db(P / P.max()), -45) + 45; P = P.reshape(16, 2, 30).mean(1).ravel(); B.append(P - P.mean())  # dipusatkan: tanpa ini musik yang padat selalu tampak mirip
    kos = lambda p, q: float(p @ q / (np.linalg.norm(p) * np.linalg.norm(q) + 1e-9)); return [max((kos(b, q) for q in B[max(0, i - 4):i] if q is not None), default=None) if b is not None else None for i, b in enumerate(B)]
def hening(x, sengaja, batas=-55, lama=0.25):
    h = SR // 20; n = len(x) // h; L = db((x[:n * h].reshape(n, h) ** 2).mean(1)) < batas; o, i = [], 0
    while i < n:
        j = i
        while j < n and L[j]: j += 1
        if j - i >= lama * 20 and i / 20 < len(x) / SR - 0.6: o.append((i / 20, j / 20, any(a - 0.3 <= i / 20 and j / 20 <= b + 0.6 for a, b in sengaja)))
        i = max(j, i + 1)
    return o
def objektif(nama, A, folder, mix, cetak=print):
    F = lambda k: folder / f'{nama}-{k}.wav'
    if not F('musik').exists() or not F('efek').exists(): cetak(f'Cek objektif dilewati: {F("musik").name} dan {F("efek").name} tidak ada. Jalankan tools/audio.mjs dulu.'); return None
    st = {k: baca(F(k), SR) for k in ('efek', 'foley', 'suasana', 'musik') if F(k).exists()}; fl = folder / f'{nama}-bunyi.json'; lap = json.loads(fl.read_text('utf8')) if fl.exists() and 'suasana' in st else None; D, M = A['D'], A['M']
    cue = [(c['t'], c['bunyi'], c['stem'], c['sampai']) for c in lap['cue']] if lap else [(e[0], e[1], 'suasana' if e[1] in SUASANA else 'foley' if e[1] in FOLEY else 'efek', e[0] + (e[3] if len(e) > 3 and e[3] else 3 if e[1] in SUASANA else 1.4)) for e in A['E']]
    if 'suasana' not in st: st['suasana'] = st['efek'] * 0; alias = dict(st, suasana=st['efek']); T = [q for c in cue for q in tenggelam([c], alias if c[2] == 'suasana' else st, D)]
    else: T = tenggelam(cue, st, D)
    awal = [(db((np.concatenate([st[k][None, int(t * SR):int(t * SR) + SR // 4] for k in ('efek', 'foley', 'suasana') if k in st]).sum(0) ** 2).mean()), db((st['musik'][int(t * SR):int(t * SR) + SR // 4] ** 2).mean())) for t, *_ in cue if t < D - 0.3]
    sm = (lap or {}).get('musik') or {}; R = [r for r in berulang(st['musik'], birama(M, sm, D)) if r is not None]; sengaja = [*((M or {}).get('diam') or []), *((M or {}).get('hening') or [])] + [(s['t'], s['t'] + s['lama']) for s in (lap or {}).get('sunyi', [])]; H = hening(mix, sengaja); tg = [q for q in T if q[3]]
    cetak(f'Tenggelam : {len(tg)} dari {len(T)} bunyi. Di 0,25 dtk pertama lebih pelan dari musik: {sum(a < b for a, b in awal)} dari {len(awal)}')
    for t, n, q, _ in tg[:12]: cetak(f'  {t:6.2f} {n}: {q:+.1f} dB terhadap musik di pitanya sendiri. Tipiskan musik di situ')
    if R: cetak(f'Berulang  : kemiripan birama dengan empat sebelumnya median {np.median(R) * 100:.0f}%, tertinggi {max(R) * 100:.0f}%; {sum(r > 0.9 for r in R)} dari {len(R)} birama di atas 90%' + ('  BERULANG' if np.median(R) > 0.9 else ''))
    for a, b, ok in H: cetak(f'Hening    : {a:.2f} sampai {b:.2f}' + (' (disengaja)' if ok else '  TIDAK DIRENCANAKAN: tulis di CUE sunyi / MUSIC.hening, atau isi dengan bunyi tempat'))
    if not H: cetak('Hening    : tidak ada bagian yang benar-benar kosong')
    return {'tenggelam': len(tg), 'bunyi': len(T), 'awalKalah': sum(bool(a < b) for a, b in awal), 'mirip': [round(float(r), 3) for r in R], 'hening': H}
def kalimat(U, wav, vo):
    try: from faster_whisper import WhisperModel
    except ImportError: print('Pengenal suara dilewati (pip install faster-whisper untuk memakainya). Minta pengguna mendengarkan dan sebutkan detiknya.'); return 0
    mix = baca(wav); vo = baca(vo) if vo else None; W = WhisperModel('base.en', device='cpu', compute_type='int8'); kata = lambda s: re.sub(r"[^a-z ]", '', s.lower()).split(); buruk = 0
    for id, s, e, teks in U:
        i, k = int(s * 16000), int(e * 16000); h = ' '.join(q.text.strip() for q in W.transcribe(mix[max(0, i - 4000):k + 5000], beam_size=3)[0]); c = difflib.SequenceMatcher(None, kata(teks), kata(h)).ratio(); d = ''
        if vo is not None:
            v, m = vo[i:k], mix[i:k]; n = min(len(v), len(m)); v, m = v[:n], m[:n]; g, r = max(((float(np.roll(v, l) @ m / (v @ v + 1e-9)), l) for l in range(-160, 161, 2)), key=lambda q: q[0]); z = m - g * np.roll(v, r); dB = 20 * np.log10(max(g, 1e-6) * v.std() / (z.std() + 1e-9)); d = f'suara {dB:+.0f} dB dari sisanya' + ('  TERTUTUP' if dB < 4 else '')
        tanda = c < .8 or 'TERTUTUP' in d; buruk += tanda; print('LIHAT ' if tanda else 'ok    ', id, f'{c * 100:.0f}%', d, '| naskah:', teks, '| terdengar:', h)
    print(f'{buruk} kalimat perlu dicek.' if buruk else 'Semua kalimat terbaca.'); return buruk
def main():
    p = argparse.ArgumentParser(); p.add_argument('--scene', required=True); p.add_argument('--wav', required=True); p.add_argument('--vo'); p.add_argument('--ukur', action='store_true', help='cek objektif saja'); p.add_argument('--json'); a = p.parse_args(); A = adegan(a.scene); w = Path(a.wav)
    h = objektif(Path(a.scene).stem, A, w.resolve().parent, baca(w, SR))
    if a.json: Path(a.json).write_text(json.dumps(h), 'utf8')
    if not a.ukur: kalimat(A['U'], a.wav, a.vo)
if __name__ == '__main__': main()
