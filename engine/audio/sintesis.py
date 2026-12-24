"""Efek, ambience, dan musik orisinal hasil sintesis ber-seed. Tidak memakai rekaman luar.
Semua fungsi: (seed, n sampel) atau (seed) -> float64 mono 48 kHz, puncak dinormalkan ke 1.
Perancangnya tidak bisa mendengar; bentuknya berdasar model fisik sederhana dan ukuran spektrum, belum dinilai telinga."""
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 48000
rng = lambda s: np.random.default_rng(int(s) & 0xFFFFFFFF)
norm = lambda x: x / (np.abs(x).max() + 1e-12)
T = lambda n: np.arange(n) / SR
def pita(x, a, b, orde=2): return sosfilt(butter(orde, [a, b], 'band', fs=SR, output='sos'), x)
def rendah(x, f, orde=2): return sosfilt(butter(orde, f, 'low', fs=SR, output='sos'), x)
def tinggi(x, f, orde=2): return sosfilt(butter(orde, f, 'high', fs=SR, output='sos'), x)
def pelan(r, n, detik, lo=0.0, hi=1.0):
    """Kurva acak halus, satu titik tiap `detik`."""
    m = int(n / SR / detik) + 4; k = r.random(m); u = np.arange(n) / SR / detik; i = u.astype(int); f = u - i; f = f * f * (3 - 2 * f)
    return lo + (hi - lo) * (k[i] * (1 - f) + k[i + 1] * f)
def tepi(x, masuk=0.004, keluar=0.02):
    a, b = int(masuk * SR), int(keluar * SR); y = x.copy(); y[:a] *= np.linspace(0, 1, a); y[-b:] *= np.linspace(1, 0, b) ** 2; return y
def mode(n, daftar, r=None, acak=0.0):
    """Jumlah ragam getar: (Hz, amplitudo, waktu susut 60 dB dalam detik)."""
    t = T(n); y = np.zeros(n)
    for f, a, d in daftar:
        f = f * (1 + (acak * (r.random() - 0.5) if r is not None else 0)); y += a * np.sin(2 * np.pi * f * t) * np.exp(-6.91 * t / d)
    return y

def resample(x, sr):
    from math import gcd
    from scipy.signal import resample_poly
    g = gcd(int(sr), SR); return resample_poly(x, SR // g, int(sr) // g)

# Ambience: dibuat sepanjang yang diminta, tidak diputar ulang, jadi tidak ada sambungan putaran
def riak_air(seed, n):
    r = rng(seed); dasar = pita(r.standard_normal(n), 180, 900) * pelan(r, n, 0.9, 0.25, 1.0); out = norm(dasar) * 0.55; k = np.zeros(n)
    for _ in range(int(n / SR * 7)):  # gelembung kecil: nada naik singkat
        L = int(SR * r.uniform(0.03, 0.09)); p = int(r.random() * n); t = T(L); f0 = r.uniform(380, 1300); y = np.sin(2 * np.pi * (f0 * t + f0 * r.uniform(1.2, 3.0) * t * t)) * np.exp(-t * r.uniform(45, 95)) * (1 - np.exp(-t * 900)); e = min(n - p, L); k[p:p + e] += y[:e] * r.uniform(0.1, 0.5) ** 1.5
    return norm(out + 0.5 * k)
def jangkrik(seed, n):
    r = rng(seed); t = T(n); y = np.zeros(n)
    for _ in range(4):
        f = r.uniform(3900, 5200); kec = r.uniform(1.4, 2.6); pulsa = r.uniform(26, 34); u = (t * kec + r.random()) % 1; on = (u < 0.42) * np.sin(np.pi * np.clip(u / 0.42, 0, 1)) ** 0.7; p = np.maximum(0, np.sin(2 * np.pi * pulsa * t + r.random() * 6)) ** 2
        y += r.uniform(0.3, 1) * np.sin(2 * np.pi * f * t + 0.4 * np.sin(2 * np.pi * 7 * t)) * on * p * pelan(r, n, 2.7, 0.35, 1)
    return norm(y)
def angin(seed, n):
    r = rng(seed); w = r.standard_normal(n); a = pelan(r, n, 1.6, 0.15, 1); return norm(pita(w, 120, 420) * a + 0.35 * pita(w, 420, 1100) * a ** 2.2)

def hujan(seed, n):
    # desis di atap dan air, ditambah tetes besar yang jatuh acak
    r = rng(seed); w = r.standard_normal(n); a = pelan(r, n, 2.5, 0.75, 1); d = np.zeros(n); k = max(1, int(n / SR * 45)); d[r.integers(0, n, k)] = r.uniform(0.3, 1, k) ** 2; return norm(0.05 * pita(w, 900, 6500) * a + 0.05 * pita(w, 250, 900) * a + 0.9 * pita(d, 700, 3200))

# Foley sekali bunyi
def kayu_derit(seed):
    r = rng(seed); n = int(0.9 * SR); t = T(n); laju = 38 + 55 * np.sin(np.pi * t / 0.9) ** 2 * pelan(r, n, 0.12, 0.7, 1.3); fase = np.cumsum(laju) / SR; klik = np.diff(np.floor(fase + r.random()), prepend=0) > 0
    e = klik * r.uniform(0.5, 1, n); y = sum(a * pita(e, f * 0.97, f * 1.03, 1) for f, a in ((410, 1), (735, 0.8), (1240, 0.55), (2100, 0.25))); return norm(tepi(y * np.sin(np.pi * t / 0.9) ** 0.6, 0.02, 0.1))
def bakiak(seed):
    """Sol kayu ke papan: ketukan tumit, lalu gigi depan 34 ms kemudian. Kontak pertama tepat di sampel 0."""
    r = rng(seed); n = int(0.35 * SR); y = np.zeros(n)
    for jeda, k in ((0, 1.0), (0.034 + 0.006 * r.random(), 0.42)):
        p = int(jeda * SR); m = n - p; y[p:] += k * (mode(m, [(176, 0.9, 0.16), (418, 0.8, 0.11), (905, 0.55, 0.07), (1730, 0.3, 0.045), (2890, 0.16, 0.03)], r, 0.09) + 0.5 * pita(r.standard_normal(m), 900, 4200) * np.exp(-T(m) * 420))
    return norm(tepi(y, 0.0003, 0.04))
def kotak_buka(seed):
    r = rng(seed); n = int(0.95 * SR); y = mode(n, [(612, 0.7, 0.07), (1490, 0.5, 0.05), (2630, 0.3, 0.04)], r, 0.05); d = kayu_derit(seed + 9); p = int(0.05 * SR); m = min(len(d), n - p); y[p:p + m] += 0.32 * d[:m]
    q = int(0.7 * SR); y[q:] += 0.75 * mode(n - q, [(238, 1, 0.14), (521, 0.6, 0.1), (1120, 0.3, 0.06)], r, 0.05); return norm(tepi(y, 0.0004, 0.05))
def kertas_kibar(seed):
    r = rng(seed); n = int(1.1 * SR); t = T(n); f = 11 + 5 * np.sin(np.pi * t / 1.1); fase = np.cumsum(f) / SR; kepak = np.maximum(0, np.sin(2 * np.pi * fase)) ** 5; w = r.standard_normal(n); y = (pita(w, 1800, 7500) * (0.12 + kepak) + 0.5 * pita(w, 500, 1600) * kepak ** 2) * np.sin(np.pi * np.clip(t / 1.1, 0, 1)) ** 0.8; return norm(tepi(y, 0.01, 0.15))
def angin_hembus(seed):
    r = rng(seed); n = int(1.4 * SR); t = T(n) / 1.4; w = r.standard_normal(n); a = np.sin(np.pi * t ** 0.7) ** 2; return norm(tepi(pita(w, 180, 700) * a + 0.4 * pita(w, 700, 2400) * a ** 3, 0.02, 0.2))
BILAH = ((1, 1, 1.0), (2.76, 0.32, 0.45), (5.4, 0.13, 0.22), (8.9, 0.05, 0.12))  # rasio ragam batang bebas-bebas
def bilah(f, detik, keras=1.0, kayu=False):
    n = int(detik * SR); d = 0.34 if kayu else 1.7; m = [(f * k, a * keras ** (0.5 * i), d * s) for i, (k, a, s) in enumerate(BILAH) if f * k < 16000]
    y = mode(n, m); return tepi(y if kayu else y * (1 + 0.12 * np.sin(2 * np.pi * 5.2 * T(n))), 0.0015, min(0.2, detik / 3))
def denting(seed): return norm(bilah(rng(seed).choice([784, 880, 988]), 1.8))

# Laut badai. Ombak = derau yang naik-turun perlahan dengan warna mengikuti kerasnya; guntur = letupan rendah bergulung; hantaman = gebuk rendah lalu desis air jatuh.
def ombak_besar(seed, n):
    r = rng(seed); w = r.standard_normal(n); a = pelan(r, n, 1.9, 0.12, 1) ** 1.5; b = pelan(r, n, 1.1, 0.1, 1) ** 2; return norm(1.6 * pita(w, 45, 160) * a + 0.9 * pita(w, 160, 620) * a + 0.42 * pita(w, 700, 3600) * b * (0.35 + 0.65 * a))
def angin_ribut(seed, n):
    r = rng(seed); w = r.standard_normal(n); a = pelan(r, n, 0.9, 0.25, 1); siul = np.zeros(n); t = T(n)
    for f0 in (410, 655): f = f0 * (1 + 0.22 * pelan(r, n, 0.8, -1, 1)); siul += np.sin(2 * np.pi * np.cumsum(f) / SR) * pelan(r, n, 0.7, 0, 1) ** 3
    return norm(pita(w, 140, 700) * a + 0.4 * pita(w, 700, 2400) * a ** 2 + 0.045 * siul * a)
def guntur(seed):
    r = rng(seed); n = int(4.2 * SR); t = T(n); w = r.standard_normal(n); y = np.zeros(n)
    for _ in range(9): p = r.uniform(0, 1.9) ** 1.1; u = np.maximum(t - p, 0); y += r.uniform(0.35, 1) * np.where(t >= p, np.exp(-u * r.uniform(1.6, 4)) * (1 - np.exp(-u * 60)), 0)
    retak = pita(w, 500, 4200) * np.exp(-t * 9) * (1 + 2 * (r.random(n) < 0.002)); return norm(tepi(2.4 * rendah(w, 95, 3) * y + 0.7 * pita(w, 95, 320) * y * np.exp(-t * 0.8) + 0.3 * retak, 0.002, 1.0))
def hantam_air(seed):
    r = rng(seed); n = int(1.9 * SR); t = T(n); w = r.standard_normal(n); gebuk = np.sin(2 * np.pi * (46 * t + 34 * (1 - np.exp(-t * 16)) / 16)) * np.exp(-t * 7); d = np.zeros(n); k = r.integers(int(0.1 * SR), n, 260); d[k] = r.uniform(0.2, 1, 260) * np.exp(-k / SR * 1.8)
    return norm(tepi(1.1 * gebuk + 0.9 * pita(w, 130, 900) * np.exp(-t * 6.5) + 0.55 * pita(w, 900, 6500) * np.exp(-t * 2.9) * (1 - np.exp(-t * 45)) + 1.1 * pita(d, 900, 4200), 0.001, 0.4))
def percik(seed):
    r = rng(seed); n = int(0.9 * SR); t = T(n); w = r.standard_normal(n); d = np.zeros(n); k = r.integers(0, n, 70); d[k] = r.uniform(0.2, 1, 70) * np.exp(-k / SR * 4); return norm(tepi(0.6 * pita(w, 700, 5200) * np.exp(-t * 8) * (1 - np.exp(-t * 120)) + 1.3 * pita(d, 800, 3800), 0.001, 0.2))
def dayung(seed):
    r = rng(seed); n = int(0.95 * SR); t = T(n); w = r.standard_normal(n); sapu = np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 1.6; pusar = np.sin(2 * np.pi * np.cumsum(170 + 260 * t + 40 * np.sin(2 * np.pi * 9 * t)) / SR); return norm(tepi(pita(w, 220, 1100) * sapu + 0.35 * pusar * sapu * np.exp(-t * 2) + 0.8 * pita(w, 900, 3600) * np.exp(-t * 32), 0.002, 0.15))
def api_nyala(seed):
    r = rng(seed); n = int(1.1 * SR); t = T(n); w = r.standard_normal(n); return norm(tepi(pita(w, 300, 1500) * np.exp(-((t - 0.16) / 0.1) ** 2) + 0.35 * pita(w, 1500, 6000) * np.exp(-t * 20) + 0.25 * sum(a * np.sin(2 * np.pi * f * t) for f, a in ((587, 1), (880, 0.6), (1174, 0.35))) * (1 - np.exp(-np.maximum(t - 0.12, 0) * 14)) * np.exp(-t * 3.2), 0.002, 0.3))
def kampung_pagi(seed, n):
    # ayam jauh, kecipak pelan, dan angin tipis
    r = rng(seed); y = 0.5 * riak_air(seed + 1, n) + 0.18 * angin(seed + 2, n); k = 0.7
    while k * SR < n - SR:
        L = int(1.25 * SR); t = T(L); f = np.interp(t, [0, 0.12, 0.2, 0.42, 0.5, 0.95, 1.25], [520, 700, 640, 860, 980, 900, 560]) * r.uniform(0.94, 1.06); a = np.interp(t, [0, 0.03, 0.14, 0.17, 0.2, 0.38, 0.42, 0.46, 0.95, 1.2, 1.25], [0, 1, 0.8, 0.1, 0.8, 0.8, 0.15, 1, 0.8, 0.1, 0]); fase = 2 * np.pi * np.cumsum(f) / SR; s = rendah((np.sin(fase) + 0.6 * np.sin(2 * fase) + 0.35 * np.sin(3 * fase)) * a, 1900); p = int(k * SR); e = min(n - p, L); y[p:p + e] += s[:e] * r.uniform(0.05, 0.12); k += r.uniform(2.2, 4.5)
    return norm(y)

# Musik: tangga lima nada kira-kira slendro (langkah sama 240 sen, digeser sedikit). Pola disusun aturan ber-seed, bukan lagu yang ada.
def gending_teduh(seed, n, ketuk=0.6):
    r = rng(seed); sen = np.array([0, 231, 474, 717, 955]) + r.uniform(-6, 6, 5); nada = lambda i, f=293.0: f * 2 ** ((sen[i % 5] + 1200 * (i // 5)) / 1200); kiri, kanan = np.zeros(n), np.zeros(n)
    def taruh(y, t, g, pan):
        p = int(t * SR); e = min(n - p, len(y))
        if e > 0: a = (pan + 1) * np.pi / 4; kiri[p:p + e] += y[:e] * g * np.cos(a); kanan[p:p + e] += y[:e] * g * np.sin(a)
    total = int(np.ceil(n / SR / ketuk)); k = 5; pokok = []
    for i in range(total): # jalan melodi: langkah kecil, pulang ke nada 0 tiap 8 ketuk
        k = 5 if i % 8 == 0 else int(np.clip(k + r.choice([-2, -1, -1, 1, 1, 2]), 2, 9)); pokok.append(k)
    for i, k in enumerate(pokok):
        t = i * ketuk
        if i % 2 == 0 or r.random() < 0.35: taruh(bilah(nada(k), 2.4, 0.7), t, 0.5, -0.25)
        for q in (0, 0.5): # gambang kayu mengisi di antara
            if r.random() < 0.72: taruh(bilah(nada(k + int(r.choice([0, 2, 5]))), 0.45, 0.8, True), t + q * ketuk + r.uniform(0, 0.008), 0.3 * r.uniform(0.7, 1), 0.35)
        if i % 8 == 0: g = int(3.6 * SR); taruh(mode(g, [(73.2, 1, 3.4), (74.1, 0.6, 3.2), (147.5, 0.35, 2.0), (221, 0.12, 1.1)]) * (1 - np.exp(-T(g) * 60)), t, 0.55, 0)
    y = np.stack([kiri, kanan], 1); a, b = int(0.02 * SR), min(n // 3, int(1.2 * SR)); y[:a] *= np.linspace(0, 1, a)[:, None]; y[-b:] *= (np.linspace(1, 0, b) ** 1.5)[:, None]; return norm(y)

def gending_badai(seed, n, ketuk=0.3):
    """Tegang: dengung rendah, kendang yang makin rapat, gong, dan bonang gelisah di tangga yang sama dengan gending-teduh."""
    r = rng(seed); t = T(n); D = n / SR; sen = [0, 231, 474, 717, 955]; nada = lambda i, f=146.5: f * 2 ** ((sen[i % 5] + 1200 * (i // 5)) / 1200); kiri, kanan = np.zeros(n), np.zeros(n); naik = np.clip(t / max(D, 1), 0, 1)
    def taruh(y, w, g, pan):
        p = int(w * SR); e = min(n - p, len(y))
        if e > 0: a = (pan + 1) * np.pi / 4; kiri[p:p + e] += y[:e] * g * np.cos(a); kanan[p:p + e] += y[:e] * g * np.sin(a)
    def kendang(f, d): m = int(0.5 * SR); u = T(m); return (np.sin(2 * np.pi * (f * u + f * 0.7 * (1 - np.exp(-u * 30)) / 30)) * np.exp(-u * d) + 0.25 * pita(r.standard_normal(m), 300, 1600) * np.exp(-u * 60)) * (1 - np.exp(-u * 1500))
    dengung = sum(a * np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * v * t)) for f, a, v in ((73.2, 1, 0.31), (77.6, 0.45, 0.23), (109.8, 0.4, 0.37))) * (0.16 + 0.2 * naik); kiri += dengung; kanan += np.roll(dengung, 420)
    for i in range(int(D / ketuk)):
        w = i * ketuk; k = 0.45 + 0.55 * w / D
        if i % 16 == 0: g = int(4 * SR); taruh(mode(g, [(61.6, 1, 3.6), (62.5, 0.6, 3.2), (123, 0.4, 2), (185, 0.16, 1.2)]) * (1 - np.exp(-T(g) * 90)), w, 0.7, 0)
        if i % 8 in (0, 3, 6): taruh(kendang(72, 9), w, 0.75 * k, -0.1)
        elif r.random() < 0.25 + 0.5 * w / D: taruh(kendang(150, 17), w + r.uniform(0, 0.01), 0.34 * k, 0.3)
        if i % 8 == 7 and w > D * 0.35: taruh(kendang(150, 17), w + ketuk / 2, 0.3 * k, 0.35)
        if r.random() < 0.62: taruh(bilah(nada(int([5, 6, 5, 8, 5, 6, 9, 6][i % 8] + (r.random() < 0.2))), 0.7, 0.8), w, 0.32 * k, 0.45 * (-1) ** i)
    y = np.stack([kiri, kanan], 1); a, b = int(0.05 * SR), min(n // 3, int(1.6 * SR)); y[:a] *= np.linspace(0, 1, a)[:, None]; y[-b:] *= (np.linspace(1, 0, b) ** 1.5)[:, None]; return norm(y)
# Menara matahari: mesin kayu dan kuningan. Tiap ketukan = kait jatuh ke gigi roda.
def detak_loteng(seed, n):
    # banyak jam dengan laju berbeda, pelan, di ruang kayu
    r = rng(seed); y = np.zeros(n)
    for _ in range(5):
        per = r.uniform(0.42, 1.05); f = r.uniform(1500, 3600); m = int(0.06 * SR); g = r.uniform(0.25, 1); w = r.random() * per; i = 0
        while w * SR < n - m: p = int(w * SR); y[p:p + m] += g * (0.8 if i % 2 else 1) * mode(m, [(f * (0.88 if i % 2 else 1), 1, 0.03), (f * 0.41, 0.6, 0.05)]); w += per; i += 1
    return norm(y + 0.02 * angin(seed + 3, n))
def mesin_menara(seed, n):
    # roda besar berputar: gemuruh kayu dan gigi yang saling masuk
    r = rng(seed); w = r.standard_normal(n); t = T(n); e = np.zeros(n); p = 0.0
    while p < n / SR - 0.1: e[int(p * SR)] = r.uniform(0.5, 1); p += r.uniform(0.1, 0.13)
    gigi = sum(a * pita(e, f * 0.95, f * 1.05, 1) for f, a in ((190, 1), (430, 0.8), (870, 0.45))); return norm(norm(pita(w, 45, 170) * (0.75 + 0.25 * np.sin(2 * np.pi * 2.1 * t))) * 0.7 + norm(gigi) * 0.6)
def kait(r, n, k=1.0): return k * (mode(n, [(310, 0.9, 0.09), (742, 0.8, 0.06), (1610, 0.5, 0.05), (3350, 0.28, 0.07)], r, 0.06) + 0.35 * pita(r.standard_normal(n), 1200, 5200) * np.exp(-T(n) * 520))
def derak_gigi(seed):
    r = rng(seed); n = int(0.42 * SR); y = kait(r, n); y += 0.8 * np.sin(2 * np.pi * 92 * T(n)) * np.exp(-T(n) * 26); q = int(0.055 * SR); y[q:] += 0.3 * kait(r, n - q); return norm(tepi(y, 0.0003, 0.06))
def macet(seed):
    # gebuk berat, logam memekik turun, lalu gemetar berhenti
    r = rng(seed); n = int(2.0 * SR); t = T(n); w = r.standard_normal(n); f = 610 * np.exp(-t * 1.1) + 150; pekik = np.sin(2 * np.pi * np.cumsum(f) / SR + 2.5 * np.sin(2 * np.pi * np.cumsum(f * 0.503) / SR)) * np.exp(-t * 3.4) * (1 - np.exp(-t * 60)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 31 * t)))
    y = 1.5 * np.sin(2 * np.pi * (43 * t + 60 * (1 - np.exp(-t * 22)) / 22)) * np.exp(-t * 4.2) + 0.7 * mode(n, [(131, 1, 0.9), (217, 0.7, 0.7), (389, 0.5, 0.5), (911, 0.25, 0.3)], r, 0.05) + 0.6 * pita(w, 300, 2600) * np.exp(-t * 24) + 0.22 * rendah(pekik, 2600); return norm(tepi(y, 0.0004, 0.4))
def embun_beku(seed):
    r = rng(seed); n = int(2.4 * SR); t = T(n); d = np.zeros(n); k = np.sort(r.integers(0, int(n * 0.9), 240)); d[k] = r.uniform(0.15, 1, 240) ** 2 * np.sin(np.pi * k / n) ; kaca = sum(a * np.sin(2 * np.pi * f * t + r.random() * 6) for f, a in ((2093, 1), (2794, 0.7), (3322, 0.5), (4435, 0.3))) * np.sin(np.pi * t / 2.4) ** 2; return norm(tepi(2.6 * pita(d, 2600, 9000) + 0.035 * kaca + 0.05 * pita(r.standard_normal(n), 3000, 9000) * np.sin(np.pi * t / 2.4) ** 2, 0.01, 0.4))
def lampu_padam(seed):
    r = rng(seed); n = int(0.5 * SR); t = T(n); f = 420 * np.exp(-t * 5) + 120; return norm(tepi(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + 0.5 * pita(r.standard_normal(n), 500, 2400) * np.exp(-t * 30), 0.002, 0.1))
def roda_balik(seed):
    # kait lepas, roda berputar balik cepat lalu melambat
    r = rng(seed); n = int(1.8 * SR); t = T(n); laju = 34 * np.exp(-t * 1.7) + 2; fase = np.cumsum(laju) / SR; kl = np.flatnonzero(np.diff(np.floor(fase), prepend=0) > 0); y = np.zeros(n); m = int(0.12 * SR)
    for p in kl: e = min(n - p, m); y[p:p + e] += r.uniform(0.6, 1) * kait(r, m)[:e] * np.exp(-p / SR * 0.9)
    y += 0.6 * norm(pita(r.standard_normal(n), 160, 1400)) * np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 1.3; return norm(tepi(y, 0.0004, 0.3))
def bruk(seed):
    r = rng(seed); n = int(0.75 * SR); t = T(n); y = 1.4 * np.sin(2 * np.pi * (72 * t + 40 * (1 - np.exp(-t * 35)) / 35)) * np.exp(-t * 13) + 0.6 * mode(n, [(188, 1, 0.2), (402, 0.7, 0.13), (770, 0.4, 0.08)], r, 0.08) + 0.4 * pita(r.standard_normal(n), 250, 1800) * np.exp(-t * 38); q = int(0.21 * SR); y[q:] += 0.38 * mode(n - q, [(240, 1, 0.12), (610, 0.6, 0.07)], r, 0.08); return norm(tepi(y, 0.0004, 0.12))
def putar_kunci(seed):
    # pegas dikencangkan: tujuh kait kuningan, makin tinggi
    r = rng(seed); n = int(0.6 * SR); y = np.zeros(n); m = int(0.11 * SR)
    for i in range(7): p = int((0.01 + 0.052 * i) * SR); e = min(n - p, m); y[p:p + e] += (0.6 + 0.06 * i) * mode(m, [(980 * 1.035 ** i, 1, 0.05), (2540 * 1.035 ** i, 0.6, 0.045), (430, 0.5, 0.05)], r, 0.02)[:e]
    return norm(tepi(y, 0.0004, 0.08))
def cabut_kunci(seed):
    r = rng(seed); n = int(1.1 * SR); t = T(n); g = pita(r.standard_normal(n), 1800, 5600) * np.exp(-((t - 0.13) / 0.07) ** 2); q = int(0.24 * SR); y = 0.5 * norm(g); y[q:] += mode(n - q, [(880, 1, 0.7), (1318, 0.5, 0.55), (2489, 0.35, 0.4), (4180, 0.18, 0.25), (210, 0.8, 0.08)], r, 0.01); return norm(tepi(y, 0.002, 0.25))
def pegas_habis(seed):
    # ketukan makin jarang dan makin rendah, lalu berhenti
    r = rng(seed); n = int(1.0 * SR); y = np.zeros(n); m = int(0.16 * SR)
    for i, w in enumerate((0, 0.1, 0.23, 0.4, 0.63)): p = int(w * SR); y[p:p + m] += (1 - 0.15 * i) * mode(m, [(1250 * 0.88 ** i, 1, 0.06), (520 * 0.9 ** i, 0.7, 0.09)], r, 0.02)
    return norm(tepi(y, 0.0004, 0.15))
NADA_JARI = (1046.5, 1318.5, 1568.0, 2093.0)
def jari_kayu(seed):
    # satu ketukan jari kayu dan satu bilah kotak musik
    r = rng(seed); n = int(1.3 * SR); y = 0.55 * mode(n, [(890, 1, 0.04), (2050, 0.5, 0.03)], r, 0.06); return norm(tepi(y + 0.8 * lidah(NADA_JARI[int(seed) % 4], 1.3), 0.0004, 0.3))
def sinar_hangat(seed):
    r = rng(seed); n = int(3.0 * SR); t = T(n); y = sum(a * np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * r.uniform(0.6, 0.8) * t + i)) for i, (f, a) in enumerate(((261.6, 1), (392, 0.8), (523.3, 0.6), (659.3, 0.45), (987.8, 0.2), (1318.5, 0.14)))); return norm(tepi(y * np.sin(np.pi * np.clip(t / 3, 0, 1)) ** 1.4, 0.02, 0.6))
def matahari_bangun(seed):
    r = rng(seed); n = int(3.4 * SR); t = T(n); y = mode(n, [(65.4, 1, 3), (130.8, 0.9, 2.8), (196, 0.6, 2.4), (261.6, 0.5, 2.2), (329.6, 0.45, 2.0), (392, 0.35, 1.8), (523.3, 0.25, 1.5), (784, 0.15, 1.1)], r, 0.004) * (1 - np.exp(-t * 28)); return norm(tepi(y * (1 + 0.1 * np.sin(2 * np.pi * 4.6 * t)), 0.002, 0.8))

# Kotak musik: satu lagu orisinal dipakai tiga kali, dan keadaannya mengikuti pegas gurunya: tegang, habis, penuh.
def lidah(f, detik, keras=1.0):
    n = int(detik * SR); return tepi(mode(n, [(f, 1, 1.5), (f * 2.0, 0.22, 0.8), (f * 5.9, 0.16 * keras, 0.16), (f * 11.2, 0.05 * keras, 0.06)]), 0.0008, min(0.3, detik / 3))
LAGU = (4, 7, 9, 7, 12, 11, 7, 4, 2, 5, 9, 7, 14, 12, 11, 7); BAS = (0, 0, -3, -3, 5, 5, 7, 7)
nada12 = lambda k, f=523.25: f * 2 ** (k / 12)
def kanvas(n, seed):
    L = np.zeros((n, 2)); r = rng(seed)
    def taruh(y, w, g, pan=0.0):
        g = g * r.uniform(0.94, 1.0); p = int(w * SR); e = min(n - p, len(y))
        if e > 0 and p >= 0: a = (pan + 1) * np.pi / 4; L[p:p + e, 0] += y[:e] * g * np.cos(a); L[p:p + e, 1] += y[:e] * g * np.sin(a)
    return L, taruh
def tutup(y, n, masuk, keluar):
    a, b = int(masuk * SR), min(n // 3, int(keluar * SR)); y[:a] *= np.linspace(0, 1, a)[:, None]; y[-b:] *= (np.linspace(1, 0, b) ** 1.5)[:, None]; return norm(y)
def gesek(f, n, seed=0, buka=1500):
    # dawai lembut: gergaji disaring, tiga suara sedikit sumbang
    x = np.arange(4097) / 4096; tabel = sum(np.sin(2 * np.pi * k * x + k) / k for k in range(1, 7)); return rendah(sum(np.interp((f * d * T(n) + 0.31 * seed) % 1, x, tabel) for d in (0.997, 1, 1.0035)), buka)
def musik_genting(seed, n, ketuk=0.4):
    # detak mesin, bas petik, dan potongan lagu kotak musik dalam minor yang tidak pernah selesai
    r = rng(seed); D = n / SR; y, taruh = kanvas(n, seed); naik = np.linspace(0.35, 1, n) ** 1.3
    for i, k in enumerate((-24, -17, -12, -9)): d = gesek(nada12(k), n, i, 700) * naik * 0.05; y[:, 0] += d * (0.6 + 0.1 * i); y[:, 1] += d * (0.9 - 0.1 * i)
    for i in range(int(D / ketuk)):
        w = i * ketuk; g = 0.4 + 0.6 * w / D; taruh(kait(r, int(0.1 * SR), 0.6), w, 0.13 * g, 0.4 * (-1) ** i)
        if i % 4 in (0, 3): taruh(bilah(nada12((-24, -24, -28, -29)[(i // 8) % 4]), 0.9, 0.7, True), w, 0.75 * g, -0.1)
        if i % 8 in (2, 3, 4): k = LAGU[(i // 8 * 3 + i % 8) % 16]; taruh(lidah(nada12(k - (1 if k % 12 in (4, 9, 11) else 0)), 1.6, 0.6), w, 0.2 * g, 0.25)
        if i % 8 == 6 and w > D * 0.3: taruh(bilah(nada12(-12), 0.5, 0.8, True), w + ketuk / 2, 0.4 * g, 0.2)
    return tutup(y, n, 0.02, 1.0)
def musik_habis(seed, n):
    # kotak musik yang pegasnya habis: tiap nada makin lambat dan sedikit turun; nada terakhir 0,85 detik sebelum ujung
    D = n / SR; y, taruh = kanvas(n, seed); akhir = D - 0.95; jeda = [0.34 * 1.0]; w = 0.12; K = max(6, int(D / 0.52)); u = np.linspace(0, 1, K); pos = 0.12 + (akhir - 0.12) * (0.55 * u + 0.45 * u ** 2.6)
    for i, p in enumerate(pos):
        lelah = (i / K) ** 3; k = LAGU[i % 15]; taruh(lidah(nada12(k - 0.5 * lelah), 2.2, 0.8 - 0.4 * lelah), p, 0.6 * (1 - 0.35 * lelah), 0.15)
        if i % 4 == 0: taruh(lidah(nada12(BAS[(i // 2) % 8] - 12), 2.4, 0.3), p, 0.4, -0.25)
    return tutup(y, n, 0.005, 0.3)
def musik_fajar(seed, n):
    # dari dengung rendah menuju akor penuh; puncaknya di 74% panjang, saat matahari membuka mata
    D = n / SR; y, taruh = kanvas(n, seed); t = T(n); puncak = 0.74 * D; naik = np.clip(t / puncak, 0, 1) ** 2.2; ket = 0.33
    for i, (k, m) in enumerate(((-24, 0), (-17, 0), (-12, 0), (-8, 0.25), (-5, 0.35), (0, 0.5), (4, 0.62), (7, 0.7))):
        a = np.clip((t / puncak - m) / 0.3, 0, 1) * (0.25 + 0.75 * naik); d = gesek(nada12(k), n, i, 2200) * a * 0.085; y[:, 0] += d * (0.5 + 0.06 * i); y[:, 1] += d * (0.95 - 0.06 * i)
    for i in range(int(puncak / ket)): w = i * ket; taruh(bilah(nada12((-12, -5, 0, 4, 7, 4, 0, -5)[i % 8]), 0.7, 0.8, True), w, 0.22 + 0.4 * (w / puncak) ** 2, 0.35 * (-1) ** i)
    for i, k in enumerate((0, 4, 7, 12, 16)): taruh(lidah(nada12(k), 3.0), puncak + 0.03 * i, 0.55, -0.4 + 0.2 * i)
    g = int(3.4 * SR); taruh(mode(g, [(65.4, 1, 3), (130.8, 0.5, 2.2), (98, 0.35, 2)]) * (1 - np.exp(-T(g) * 40)), puncak, 0.9); return tutup(y, n, 0.05, 1.3)
def musik_penuh(seed, n, ketuk=0.33):
    # pegas penuh: lagu yang sama, lengkap, dengan bas dan dawai hangat
    D = n / SR; y, taruh = kanvas(n, seed)
    for i, k in enumerate((-12, -5, 4, 7)): d = gesek(nada12(k), n, i, 1500) * 0.035; y[:, 0] += d * (0.5 + 0.12 * i); y[:, 1] += d * (0.9 - 0.12 * i)
    for i in range(int(D / ketuk)):
        w = i * ketuk; taruh(lidah(nada12(LAGU[i % 16]), 2.0), w, 0.6, 0.2)
        if i % 2 == 0: taruh(lidah(nada12(BAS[(i // 2) % 8] - 12), 1.8, 0.4), w, 0.4, -0.3); taruh(bilah(nada12(BAS[(i // 2) % 8] - 24), 0.8, 0.7, True), w, 0.45)
        else: taruh(lidah(nada12(LAGU[(i + 2) % 16] - 5), 1.2, 0.5), w + ketuk / 2, 0.18, 0.5)
    return tutup(y, n, 0.005, 0.9)
# Medan perang mainan. Drum adalah jantung cerita: pukulannya memakai suara yang sama di foley dan di musik.
def drum_pukul(seed):
    r = rng(seed); n = int(0.42 * SR); t = T(n); badan = np.sin(2 * np.pi * (168 * t + 46 * (1 - np.exp(-t * 34)) / 34 * 2)) * np.exp(-t * 15); snar = pita(r.standard_normal(n), 1300, 6800) * (np.exp(-t * 24) + 0.25 * np.exp(-t * 9)); return norm(tepi(badan + 0.6 * mode(n, [(292, 0.5, 0.18), (431, 0.35, 0.12)], r, 0.03) + 0.42 * snar + 0.5 * pita(r.standard_normal(n), 700, 3000) * np.exp(-t * 260), 0.0003, 0.05))
def stik_jatuh(seed):
    r = rng(seed); n = int(0.5 * SR); return norm(tepi(mode(n, [(1180, 1, 0.09), (2740, 0.6, 0.06), (4900, 0.25, 0.04), (310, 0.55, 0.12)], r, 0.08) + 0.3 * pita(r.standard_normal(n), 1800, 7000) * np.exp(-T(n) * 380), 0.0003, 0.1))
def benturan_kayu(r, keras=1.0):
    n = int(0.16 * SR); f = r.uniform(520, 1250); return mode(n, [(f, 1, 0.07), (f * 2.41, 0.6 * keras, 0.045), (f * 4.3, 0.3 * keras, 0.03)], r, 0.1) + 0.3 * pita(r.standard_normal(n), 1500, 6000) * np.exp(-T(n) * 300)
def kayu_pecah(seed):
    r = rng(seed); n = int(0.9 * SR); y = np.zeros(n); y[:int(0.16 * SR)] += 1.2 * benturan_kayu(r)
    for _ in range(26): w = 0.5 * r.random() ** 2.2; p = int(w * SR); b = benturan_kayu(r, 1.2); y[p:p + len(b)] += b[:n - p] * r.uniform(0.15, 0.7) * np.exp(-w * 4)
    return norm(tepi(y + 0.7 * pita(r.standard_normal(n), 900, 5200) * np.exp(-T(n) * 26), 0.0003, 0.2))
def kayu_tumbang(seed):
    r = rng(seed); n = int(1.1 * SR); y = np.zeros(n)
    for w, g in ((0, 1), (0.09, 0.6), (0.21, 0.75), (0.34, 0.35), (0.42, 0.2)): p = int((w + 0.02 * r.random() * (w > 0)) * SR); m = n - p; y[p:] += g * mode(m, [(132, 1, 0.2), (347, 0.8, 0.12), (760, 0.5, 0.07)], r, 0.15); b = benturan_kayu(r); y[p:p + len(b)] += 0.5 * g * b
    return norm(tepi(y, 0.0003, 0.3))
def riuh_perang(seed, n):
    # pedang kayu, sepatu, dan tubuh kayu yang beradu dalam ketukan 0,25 detik
    r = rng(seed); y = 0.1 * pita(r.standard_normal(n), 120, 700)
    for i in range(int(n / SR / 0.25) + 1):
        for _ in range(5): p = int((i * 0.25 + abs(r.normal(0, 0.035))) * SR); b = benturan_kayu(r, 0.7); e = min(n - p, len(b)); y[p:p + max(0, e)] += b[:max(0, e)] * r.uniform(0.15, 0.8)
    return norm(rendah(y, 4200))
def terompet(f, detik, seed=0):
    n = int(detik * SR); t = T(n); g = gesek(f, n, seed, 900 + 500 * min(3, f / 200)); return tepi(g * (1 - np.exp(-t * 26)) * np.exp(-t * 0.9 / detik), 0.004, min(0.12, detik / 3))
def musik_perang(seed, n, ketuk=0.25):
    # mars mainan riang dalam D minor: orang mengira ini kemenangan
    D = n / SR; y, taruh = kanvas(n, seed); r = rng(seed + 1); M = (2, 2, 9, 9, 10, 9, 5, 2, 0, 0, 7, 7, 9, 7, 4, 0)
    for i in range(int(D / ketuk + 0.999)):
        w = i * ketuk
        if i % 2 == 0: taruh(terompet(nada12(M[(i // 2) % 16] - 12), 0.46, i), w, 0.36, 0.25); taruh(norm(rendah(drum_pukul(r.integers(99)), 260)), w, 0.75 if i % 4 == 0 else 0.4, -0.1)
        taruh(bilah(nada12((-22, -15)[i % 2] - (2 if i % 32 >= 16 else 0)), 0.3, 0.7, True), w, 0.4, -0.3)
    return tutup(y, n, 0.002, 0.012)
def musik_kalut(seed, n, ketuk=0.125):
    # mars yang sama, dua kali lebih cepat, naik setengah nada tiap 1,5 detik dan makin sumbang
    D = n / SR; y, taruh = kanvas(n, seed); r = rng(seed + 1); M = (2, 2, 9, 9, 10, 9, 5, 2)
    for i in range(int(D / ketuk + 0.999)):
        w = i * ketuk; k = int(w // 1.5); g = 0.55 + 0.45 * w / D
        if i % 3 == 0: f = nada12(M[(i // 3) % 8] - 12 + k); taruh(terompet(f, 0.3, i), w, 0.3 * g, 0.25); taruh(terompet(f * 2 ** ((6 if k % 2 else 1) / 12), 0.26, i + 3), w, 0.17 * g * (w / D), -0.35); taruh(norm(rendah(drum_pukul(r.integers(99)), 260)), w, 0.85 * g)
        taruh(bilah(nada12((-22, -15, -21)[i % 3] + k), 0.2, 0.9, True), w, 0.36 * g, -0.3 + 0.3 * (i % 3))
    return tutup(y, n, 0.002, 0.012)
ULANG = {'riuh-perang': riuh_perang, 'detak-loteng': detak_loteng, 'mesin-menara': mesin_menara, 'riak-air': riak_air, 'jangkrik': jangkrik, 'angin': angin, 'hujan': hujan, 'ombak-besar': ombak_besar, 'angin-ribut': angin_ribut, 'kampung-pagi': kampung_pagi}
SEKALI = {'drum-pukul': drum_pukul, 'stik-jatuh': stik_jatuh, 'kayu-pecah': kayu_pecah, 'kayu-tumbang': kayu_tumbang, 'derak-gigi': derak_gigi, 'macet': macet, 'embun-beku': embun_beku, 'lampu-padam': lampu_padam, 'roda-balik': roda_balik, 'bruk': bruk, 'putar-kunci': putar_kunci, 'cabut-kunci': cabut_kunci, 'pegas-habis': pegas_habis, 'jari-kayu': jari_kayu, 'sinar-hangat': sinar_hangat, 'matahari-bangun': matahari_bangun, 'kayu-derit': kayu_derit, 'bakiak': bakiak, 'kotak-buka': kotak_buka, 'kertas-kibar': kertas_kibar, 'angin-hembus': angin_hembus, 'denting': denting, 'guntur': guntur, 'hantam-air': hantam_air, 'percik': percik, 'dayung': dayung, 'api-nyala': api_nyala}
MUSIK = {'musik-perang': musik_perang, 'musik-kalut': musik_kalut, 'musik-genting': musik_genting, 'musik-habis': musik_habis, 'musik-fajar': musik_fajar, 'musik-penuh': musik_penuh, 'gending-teduh': gending_teduh, 'gending-badai': gending_badai}
