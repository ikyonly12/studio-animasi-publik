"""python tests/uji_bunyi.py : setiap bunyi, suasana, suara tokoh, dan mood musik harus bisa dibuat, terdengar, dan sama bila diulang."""
import sys, json, inspect
from pathlib import Path
import numpy as np
A = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(A / 'engine/audio')); sys.dont_write_bytecode = True
import bunyi as B
gagal = []
def periksa(nama, f):
    try:
        a, b = np.asarray(f(), float), np.asarray(f(), float)
        if not a.size or not np.isfinite(a).all(): gagal.append(f'{nama}: kosong atau bukan angka')
        elif np.abs(a).max() < 1e-4: gagal.append(f'{nama}: tidak terdengar')
        elif a.shape != b.shape or not np.array_equal(a, b): gagal.append(f'{nama}: berbeda saat diulang')
    except Exception as e: gagal.append(f'{nama}: {type(e).__name__} {e}')
N = json.loads((A / 'engine/audio/bunyi.json').read_text(encoding='utf8')); n = 0
for k in N:
    if not k.startswith('suara_') and k not in B.JENIS: gagal.append(f'{k}: ada di daftar, tidak ada di mesin')
for k, f in B.JENIS.items():
    for seed in (1, 90210): periksa(k, lambda: f(seed)); n += 1
for k in ('sigh', 'laugh', 'gasp', 'hmm'): periksa('suara_' + k, lambda: B.suara_tokoh(k, 220, 3)); n += 1
for k, f in B.S.ULANG.items(): periksa('suasana ' + k, lambda: f(5, B.SR)); n += 1
for m in ('hangat', 'riang', 'sendu', 'tegang', 'ajaib', 'lega', 'sunyi'): periksa('musik ' + m, lambda: B.musik(m, B.SR * 3, 'seri-uji', 4)); n += 1
print(f'{n} bunyi diperiksa, {len(gagal)} gagal'); print('\n'.join(gagal)); sys.exit(bool(gagal))
