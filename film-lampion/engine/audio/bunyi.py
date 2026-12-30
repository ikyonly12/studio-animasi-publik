"""Suara satu film dari jadwal.json: empat jalur terpisah (suara, efek, suasana, musik), lalu campuran yang diukur.
Semua sintesis lokal ber-seed. Dialog tanpa rekaman menjadi gumaman bernada tokoh: hanya untuk pratinjau, ditandai PREVIEW_VO_PENDING.
python engine/audio/bunyi.py <jadwal.json> <folder keluar> [folder rekaman]"""
import sys, json, zlib, numpy as np, soundfile as sf
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2])); from engine.audio import sintesis as S
from scipy.signal import fftconvolve, resample_poly, lfilter
SR = 48000
def rata(x, w): h = w // 2; c = np.cumsum(np.pad(np.pad(x, (h, w - h - 1), 'edge'), (1, 0))); return (c[w:] - c[:-w]) / w
def tetap(s): return zlib.crc32(str(s).encode())
# --- vokal tanpa kata: napas dan tawa yang mengikuti nada tokoh
def suara_tokoh(jenis, f0, seed):
    r = S.rng(seed); L = {'sigh': 1.15, 'laugh': 1.0, 'gasp': .34, 'hmm': .6}[jenis]; n = int(L * SR); x = np.arange(n) / n; nafas = S.pita(r.standard_normal(n), 500, 3800); z = (f0 / 220) ** .35
    def vokal(nada, a, b, isi=1):
        p = np.cumsum(nada) / SR; g = S.rendah(2 * (p % 1) - 1, 2400); return S.norm(S.pita(g, a * z * .85, a * z * 1.18) + .45 * S.pita(g, b * z * .88, b * z * 1.12) + .25 * S.rendah(g, 450)) * isi
    if jenis == 'sigh': e = np.where(x < .3, np.sin(np.pi * x / .6) * .35, np.maximum(0, 1 - (x - .3) / .7) ** 1.4); return S.norm(S.norm(nafas) * e * .75 + vokal(f0 * (1.12 - .3 * x), 560, 1150) * e * (x > .3) * .5)
    if jenis == 'gasp': return S.norm(S.norm(S.tinggi(nafas, 900)) * np.sin(np.pi * x ** .6) ** 1.5 + vokal(f0 * (1.1 + .5 * x), 700, 1500) * np.sin(np.pi * x) ** 3 * .35)
    if jenis == 'hmm': return S.norm(S.rendah(vokal(f0 * (.95 + .12 * np.sin(np.pi * x)), 300, 800), 900) * np.sin(np.pi * x) ** .6)
    y = np.zeros(n); m = int(.15 * SR)
    for i in range(6):
        a = int(i * .152 * SR); q = np.arange(m) / m; w = min(m, n - a); y[a:a + w] += (vokal(f0 * (1.35 - .06 * i) * (1 - .16 * q), 780, 1350) * np.sin(np.pi * q) ** .8 * (1 - .12 * i) + .3 * S.norm(nafas[:m]) * np.exp(-9 * q))[:w]
    return S.norm(y)
F = {'a': (800, 1300), 'i': (330, 2300), 'o': (480, 900), 'e': (500, 1850), 'u': (350, 800)}
def gumam(g):
    f0 = g.get('nada') or 220; z = (f0 / 220) ** .35; n = int(((g['f1'] - g['f']) / 24 + .3) * SR); y = np.zeros(n); N = len(g['suku'])
    for j, s in enumerate(g['suku']):
        q = j / max(1, N - 1); nada = 1.06 - .16 * q + .05 * np.sin(j * 2.1 + tetap(g['id']) % 7) + (.34 * max(0, q - .7) / .3 if g.get('tanya') else 0) + (.15 if g.get('seru') else 0) + (.06 if s.get('tekan') else 0); m = int(min(.28, max(.07, s['lama'])) * SR); x = np.arange(m) / m
        p = np.cumsum(f0 * nada * (1.02 - .05 * x + .012 * np.sin(2 * np.pi * 5.2 * x * m / SR))) / SR; h = S.rendah(2 * (p % 1) - 1, 2600); v = sum(S.pita(h, a * z * .86, a * z * 1.16) * k for a, k in zip(F.get(s['v'], F['e']), (1, .5))) + .2 * S.rendah(h, 480); v = S.norm(v) * np.sin(np.pi * np.clip(x * .96 + .04, 0, 1)) ** .55; a = int(s['t'] * SR); w = min(m, n - a)
        if w > 0: y[a:a + w] += v[:w]
    return y
def tetes(seed): r = S.rng(seed); n = int(.14 * SR); t = S.T(n); f = r.uniform(900, 1500); return S.norm(np.sin(2 * np.pi * (f * t + f * 2.2 * t * t)) * np.exp(-t * 42) + .25 * S.mode(n, [(f * 2.3, 1, .05)]))
def benang(seed): r = S.rng(seed); n = int(.3 * SR); x = np.arange(n) / n; return S.norm(S.pita(r.standard_normal(n), 1700, 5200) * np.sin(np.pi * x) ** 2 * (1 + .5 * np.sin(2 * np.pi * 70 * x)))
def sapuan(seed): r = S.rng(seed); n = int(.42 * SR); x = np.arange(n) / n; return S.norm(S.pita(r.standard_normal(n), 900, 4200) * np.sin(np.pi * x ** .7) ** 2)
def payung(seed, buka=True):
    r = S.rng(seed); n = int(.5 * SR); x = np.arange(n) / SR; y = .7 * S.kain_kibas(seed)[:n]; y = np.pad(y, (0, n - len(y))); d = int((.05 if buka else .25) * SR); k = S.mode(n - d, [(420, .8, .06), (1900, .5, .03), (3300, .3, .02)], r, .05); y[d:] += k * .7; w = S.rendah(r.standard_normal(n), 190); return S.norm(y + .9 * S.norm(w) * np.exp(-((x - .1) / .06) ** 2))
def lonceng(seed):
    a = S.bilah(1560, 1.4); b = np.pad(S.bilah(1870, 1.2), (int(.09 * SR), 0)); b = np.pad(b, (0, max(0, len(a) - len(b))))[:len(a)]; return S.norm(a + .7 * b)
def tepuk(seed): r = S.rng(seed); n = int(.12 * SR); return S.norm(S.pita(r.standard_normal(n), 700, 3600) * np.exp(-S.T(n) * 55))
def burung(seed):
    r = S.rng(seed); y = np.zeros(int(.7 * SR))
    for i in range(3): m = int(.11 * SR); x = np.arange(m) / m; f = r.uniform(2600, 3600); a = int(i * .17 * SR); y[a:a + m] += np.sin(2 * np.pi * np.cumsum(f * (1 + .3 * np.sin(np.pi * x))) / SR) * np.sin(np.pi * x)
    return y
def ketuk(f, d, b): return lambda s: S.norm(S._ketuk(S.rng(s), f, d, b))
def dari(n): return S.SEKALI[n]
JENIS = {'ambil': ketuk(520, .05, .7), 'taruh': ketuk(340, .1, .35), 'tapak': dari('tapak-batu'), 'mendarat': dari('mendarat'), 'benang': benang, 'ketuk_kayu': ketuk(410, .12, .4), 'sapuan': sapuan, 'aduk': lambda s: S.norm(S.bilah(1500 + s % 400, .25)), 'gores': lambda s: sapuan(s)[:int(.16 * SR)], 'daun': dari('kertas-kibar'), 'tepuk': tepuk, 'derak_gigi': dari('derak-gigi'), 'kain_kibas': dari('kain-kibas'), 'payung_buka': payung, 'payung_tutup': lambda s: payung(s, False), 'kertas_kibar': dari('kertas-kibar'), 'kertas_sobek': dari('kertas-sobek'), 'kotak_buka': dari('kotak-buka'), 'kayu_derit': dari('kayu-derit'), 'geser_pintu': dari('geser-pintu'), 'pintu_tutup': dari('gedebuk'), 'lonceng': lonceng, 'denting': dari('denting'), 'kunci': dari('putar-kunci'), 'kait': dari('cabut-kunci'), 'gedebuk': dari('gedebuk'), 'kayu_pecah': dari('kayu-pecah'), 'tetes': tetes, 'percik': dari('percik'), 'hantam_air': dari('hantam-air'), 'tuang': lambda s: S.tepi(S.riak_air(s, int(1.1 * SR)), .08, .3), 'angin_hembus': dari('angin-hembus'), 'guntur': dari('guntur'), 'api_nyala': dari('api-nyala'), 'lentera_klik': dari('lentera-klik'), 'sinar_hangat': dari('sinar-hangat'), 'kucing_meong': dari('kucing-meong'), 'burung': burung, 'layang': dari('kertas-kibar')}
PUNCAK = {k.replace('-', '_'): v for k, v in S.PUNCAK.items()}
KERAS = {'tapak': .16, 'ambil': .2, 'taruh': .3, 'tetes': .2, 'benang': .16, 'gores': .12, 'sinar_hangat': .2, 'burung': .06, 'guntur': .5, 'gedebuk': .5, 'mendarat': .32}
# --- musik: motif dari nama seri, warna dari suasana; tiap episode memutar motif yang sama secara berbeda, bukan memutar rekaman yang sama
MOOD = {'hangat': (74, (0, 2, 4, 7, 9), (0, 5, 3, 4), .55, .5), 'riang': (112, (0, 2, 4, 7, 9), (0, 4, 5, 4), .9, .35), 'sendu': (62, (0, 2, 3, 7, 8), (0, 5, 3, 0), .38, .7), 'tegang': (96, (0, 1, 3, 6, 7), (0, 0, 1, 0), .5, .6), 'ajaib': (68, (0, 2, 4, 6, 9), (0, 1, 0, 4), .5, .75), 'lega': (80, (0, 2, 4, 7, 11), (3, 4, 0, 0), .62, .6), 'sunyi': (54, (0, 2, 4, 7, 9), (0, 0, 3, 0), .2, .5)}
def musik(mood, n, seri, seed):
    if mood not in MOOD: raise SystemExit(f'suasana musik "{mood}" tidak dikenal. Yang ada: {", ".join(MOOD)}')
    bpm, skala, akor, padat, alas = MOOD[mood]; m = S.rng(tetap(seri)); r = S.rng(tetap(seri + mood) + seed); dasar = 220 * 2 ** (m.integers(-3, 4) / 12); motif = [int(q) for q in np.cumsum(m.choice([-2, -1, 1, 1, 2], 6))]; irama = m.permutation([1, 1, .5, .5, 1.5, .5, 1, 2])[:6]; hz = lambda d, okt=0: dasar * 2 ** ((skala[d % 5] + 12 * (d // 5)) / 12 + okt); b = 60 / bpm; y = np.zeros((n + 4 * SR, 2)); bar = 4 * b; k = 0; t = 0.0
    def taruh(x, t, g, pan):
        i = int(t * SR); e = min(len(x), len(y) - i); a = (pan + 1) * np.pi / 4
        if e > 0: y[i:i + e] += x[:e, None] * g * np.array([np.cos(a), np.sin(a)])
    while t < n / SR:
        a = akor[k % 4]; L = int((bar + 1.4) * SR); x = np.arange(L) / SR; e = np.minimum(1, x / .9) * np.clip((bar + 1.4 - x) / 1.4, 0, 1)
        for d, g in ((0, .5), (2, .35), (4, .3)): f = hz(a + d, -1); taruh(S.rendah(sum(np.sin(2 * np.pi * f * (1 + c) * x + c * 900) + .3 * np.sin(4 * np.pi * f * (1 + c) * x) for c in (-.0016, .0019)), 1400) * e, t, .055 * g * alas * 2, (d - 2) * .22)
        taruh(S.norm(S._petik(r, hz(a, -2), 1.8, .997, .3)), t, .13 * alas, 0)
        if mood == 'tegang':
            for q in range(8): taruh(S.norm(S._petik(r, hz(a, -1), .18, .98, .5)), t + q * b / 2, .05 * (1.3 if q % 4 == 0 else 1), .1)
        s = 0; j = 0
        while s < 4 and j < 6:
            if k % 4 == 3 and s >= 2: break
            if r.random() < padat + .25 * (j == 0): d = motif[(j + k % 2) % 6] + a + (5 if k % 4 == 2 else 0); f = hz(max(-3, min(12, d)) if d >= 0 else d % 5, 0); g = .13 * (1 - .06 * j) * (.85 + .3 * r.random()); taruh(S.norm(S._petik(r, f, 1.5, .9965, .55)), t + s * b + r.uniform(0, .012), g, .25 * np.sin(j)); (mood in ('ajaib', 'lega') and r.random() < .5) and taruh(S.bilah(f * 2, 1.3), t + s * b, g * .28, -.3)
            s += float(irama[j]); j += 1
        t += bar; k += 1
    return y[:n]
# --- ukuran kerasnya (ITU-R BS.1770, gerbang ganda) dan puncak sejati 4x
def kweight(x):
    for b, a in (([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), ([1, -2, 1], [1, -1.99004745483398, .99007225036621])): x = lfilter(b, a, x, axis=0)
    return x
def lufs(x):
    y = kweight(x) ** 2; w = int(.4 * SR); h = w // 4; c = np.vstack([np.zeros((1, 2)), np.cumsum(y, 0)]); i = np.arange(0, max(1, len(x) - w + 1), h); p = ((c[np.minimum(i + w, len(x))] - c[i]) / w).sum(1); l = -.691 + 10 * np.log10(p + 1e-12); p = p[l > -70]; l = l[l > -70]
    if not len(p): return -99.0
    g = -.691 + 10 * np.log10(p.mean()) - 10; return float(-.691 + 10 * np.log10(p[l > g].mean()))
puncak = lambda x: float(20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-9))
def batasi(x, dB=-2.2):
    a = 10 ** (dB / 20); e = np.abs(x).max(1); w = int(.004 * SR); n = len(e); blok = np.maximum.reduceat(e, np.arange(0, n, w)); blok = np.maximum(blok, np.maximum(np.r_[blok[1:], 0], np.r_[0, blok[:-1]])); g = np.minimum(1, a / np.maximum(blok, 1e-9)); g2 = g.copy()
    for i in range(1, len(g)): g2[i] = min(g[i], g2[i - 1] + (1 - g2[i - 1]) * .06)
    return x * np.interp(np.arange(n), np.arange(len(g2)) * w + w / 2, g2)[:, None]
def utama(J, out, rekaman=None):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); n = int(round(J['frames'] / 24 * SR)); jalur = {k: np.zeros((n, 2), np.float32) for k in ('suara', 'efek', 'suasana', 'musik')}; dt = lambda f: int(round(f / 24 * SR)); catatan = []
    def taruh(k, y, i, g, pan=0):
        if i < 0: y = y[-i:]; i = 0
        e = min(len(y), n - i); a = (pan + 1) * np.pi / 4
        if e > 0: jalur[k][i:i + e] += (y[:e] * g)[:, None] * np.array([np.cos(a), np.sin(a)]) * 1.414
    jauh = lambda d: 1 / (1 + .22 * max(0, d - 1.5)); lapis = {}
    for x in J['kejadian']:
        b = x['bunyi']; seed = x.get('seed') or tetap(f"{J['seed']}{b}{x['f']}"); g = x['k'] * jauh(x['jauh'])
        if b.startswith('suara_'): taruh('suara', suara_tokoh(b[6:], x.get('nada', 220), seed), dt(x['f']), .1 * g, x['pan']); continue
        y = S.norm(np.asarray(JENIS[b](seed), float)); y = y.mean(1) if y.ndim > 1 else y; y = S.tepi(y, .002, .015)
        if x.get('lama'): m = dt(x['lama']); y = S.tepi(np.resize(y, m), .02, .1)
        if x['jauh'] > 4: y = S.rendah(y, max(1800, 9000 / (x['jauh'] / 4)))
        taruh('efek', y, dt(x['f']) - int(PUNCAK.get(b, 0) * SR), KERAS.get(b, .28) * g * (1 if not x.get('tulis') else 1.15), x['pan'])
    for m in J['mesin']: taruh('efek', S.tepi(S.norm(S.mesin_menara(J['seed'], dt(m['b']) - dt(m['a']))), .4, .5), dt(m['a']), .1)
    for g in J['suara']:
        w = Path(rekaman) / f"{g['id']}.wav" if rekaman else None
        if g['asli'] and w and w.exists():
            y, sr = sf.read(w); y = y.mean(1) if y.ndim > 1 else y; y = S.resample(y, sr) if sr != SR else y; taruh('suara', y / (np.sqrt((y ** 2).mean()) + 1e-9) * .075, dt(g['f']), jauh(g['jauh']), g['pan'] * .6)
        else: catatan.append(g['id']); taruh('suara', gumam(g), dt(g['f']), .17 * jauh(g['jauh']), g['pan'] * .6)
    for a in J['suasana']:
        i, j = dt(a['a']), dt(a['b']); m = min(n, j + int(.4 * SR)) - max(0, i - int(.4 * SR))
        for sisi in (-.75, .75): y = np.asarray(S.ULANG[a['n']](tetap(a['n']) % 1000 + int(sisi * 4) + J['seed'], m), float); y = S.norm(y.mean(1) if y.ndim > 1 else y); y = S.rendah(y, 900) * 1.4 if J['dalam'] else y; taruh('suasana', S.tepi(y, .4, .4), max(0, i - int(.4 * SR)), .034 * a['k'], sisi)
    for m in J['musik']:
        if m['mood'] == 'hening': q = np.ones(n); q[dt(m['a']):dt(m['b'])] = .22; w = int(.25 * SR); q = rata(q, w); jalur['suasana'] *= q[:, None].astype(np.float32); continue
        a, b = dt(m['a']), min(n, dt(m['b'])); y = musik(m['mood'], b - a, J['seri'], J['seed']); u = np.ones(b - a); k = min(int(1.2 * SR), (b - a) // 2); u[:k] = np.linspace(0, 1, k); u[-k:] = np.linspace(1, 0, k); jalur['musik'][a:b] += (y * u[:, None] * m['k'] * .3).astype(np.float32)
    r = S.rng(77); T60 = .42 if J['dalam'] else .22; w = int(T60 * SR); ir = r.standard_normal((w, 2)) * np.exp(-6.9 * np.arange(w) / w)[:, None]; ir = np.stack([S.rendah(ir[:, c], 4200) for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); basah = .24 if J['dalam'] else .09
    for k in ('suara', 'efek'): jalur[k] += basah * np.stack([fftconvolve(jalur[k][:, c], ir[:, c])[:n] for c in (0, 1)], 1).astype(np.float32)
    def tunduk(sumber, turun, peka): e = np.abs(jalur[sumber]).max(1); k = int(.16 * SR); e = rata(np.minimum(1, e * peka), k); return (1 - turun * np.clip(e, 0, 1))[:, None]
    dv, de = tunduk('suara', .55, 14), tunduk('efek', .3, 7); jalur['musik'] *= (dv * de).astype(np.float32); jalur['suasana'] *= (1 - (1 - dv) * .6).astype(np.float32); mix = sum(jalur.values()).astype(float); l0 = lufs(mix); g = 10 ** ((-16 - l0) / 20) if l0 > -60 else 1; g = min(g, 12)
    for _ in range(3): y = batasi(mix * g); l = lufs(y); g *= 10 ** (np.clip(-16 - l, -3, 3) / 20)
    y = batasi(mix * g); tepi = int(.01 * SR); y[-tepi:] *= np.linspace(1, 0, tepi)[:, None]; sf.write(out / 'campuran.wav', y, SR, subtype='PCM_24')
    for k, v in jalur.items(): sf.write(out / f'{k}.wav', np.clip(v * g, -1, 1), SR, subtype='PCM_24')
    lap = {'lufs': round(lufs(y), 2), 'puncak_sejati_db': round(puncak(y), 2), 'detik': round(n / SR, 3), 'sampel': n, 'kejadian': len(J['kejadian']), 'jalur_lufs': {k: round(lufs(v.astype(float) * g), 1) for k, v in jalur.items()}, 'suara_sementara': catatan, 'status': 'PREVIEW_VO_PENDING' if catatan else 'lengkap', 'didengar_manusia': False}
    (out / 'laporan.json').write_text(json.dumps(lap, indent=1, ensure_ascii=False), encoding='utf8'); print(json.dumps(lap, ensure_ascii=False))
if __name__ == '__main__': utama(json.loads(Path(sys.argv[1]).read_text(encoding='utf8')), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
