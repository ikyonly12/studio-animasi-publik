#!/usr/bin/env python3
"""Mesin suara lokal: Phonon (Gradium). Naskah -> satu WAV per baris, siap untuk tools/suara.py.

  pip install ptts                                              sekali saja
  python3 tools/phonon.py --contoh "Hello there." --suara Easton --lang en --out contoh.wav
  python3 tools/phonon.py --daftar --lang en                    nama suara yang tersedia
  python3 tools/phonon.py --scene X --lang en --suara "narator=Master Aldric,damar=Lottie@8" --folder vo/
  python3 tools/suara.py --scene X --folder vo/

Model diunduh dari huggingface.co saat pertama dipakai (sekitar 65 MB), lalu jalan di CPU tanpa internet dan tanpa biaya.
Bahasa Indonesia TIDAK didukung. Model Inggris 31M berlisensi Apache 2.0; model bahasa lain CC BY-NC 4.0 (nonkomersial).
"""
import argparse, json, os, re, subprocess, sys, urllib.error, urllib.request, wave
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
MODEL = 'hf://gradium/phonon-31m-en'
HOST = ['huggingface.co', 'cas-server.xethub.hf.co']  # halaman model, lalu tempat berkas besarnya
BAHASA = {'en', 'fr', 'de', 'es', 'pt', 'ar', 'hi', 'ko', 'pl', 'sv', 'fi', 'no', 'it', 'nl', 'ja'}
KATA_ID = set('yang dan di ke dari tidak ini itu untuk dengan ada aku kamu kami kita mereka sudah belum akan bisa lalu cuma tapi satu semua sampai begitu masih buat nak nek pak bu jangan saja juga sebuah'.split())
def mirip_indonesia(teks):
    k = re.findall(r"[a-z']+", teks.lower()); return len(k) > 0 and sum(q in KATA_ID for q in k) / len(k) > 0.12
def periksa(lang, model, nonkomersial, teks):
    if lang == 'id' or (lang == 'en' and mirip_indonesia(teks)):
        sys.exit('Phonon belum mendukung bahasa Indonesia: teksnya akan dibaca dengan lafal bahasa lain.\nPilihannya: rekaman suara sendiri, TTS lain yang lisensinya cocok, atau naskah bahasa Inggris (tanya pengguna dulu).')
    if lang not in BAHASA: sys.exit(f'Bahasa "{lang}" tidak didukung Phonon. Yang ada: {", ".join(sorted(BAHASA))}')
    if lang != 'en' and not model: sys.exit(f'Model bawaan hanya bahasa Inggris. Untuk "{lang}" sebutkan --model dari kartu resmi Gradium di Hugging Face, dan baca lisensinya.')
    if model and '31m-en' not in model and not nonkomersial: sys.exit('Model Phonon selain phonon-31m-en umumnya CC BY-NC 4.0: tidak boleh untuk video yang dimonetisasi.\nKalau memang nonkomersial, atau lisensinya sudah kamu periksa, tambahkan --lisensi-sudah-dicek.')
def muat(a):
    try: import ptts
    except ImportError: sys.exit('Paket ptts belum terpasang. Jalankan: pip install ptts')
    cek_unduhan(a.model or MODEL)
    try: return ptts.TTS(a.model or MODEL, lang=a.lang, quant='q8', seed=a.seed, **({'voice_catalog': a.katalog} if a.katalog else {}))
    except Exception as e: gagal(e)
def cek_unduhan(model):
    """Unduhan ptts mengulang diam-diam bermenit-menit kalau host berkasnya diblokir, jadi aksesnya dicek dulu."""
    if not model.startswith('hf://'): return
    hub = Path(os.environ.get('HF_HUB_CACHE') or Path(os.environ.get('HF_HOME') or Path.home() / '.cache/huggingface') / 'hub')
    if list((hub / ('models--' + model[5:].split('@')[0].replace('/', '--'))).glob('snapshots/*/*.gguf')): return
    tutup = []
    for h in HOST:
        try: urllib.request.urlopen(f'https://{h}/', timeout=15).close()
        except urllib.error.HTTPError: pass  # situsnya menjawab, berarti terbuka
        except Exception: tutup.append(h)
    if tutup: sys.exit(f'Model Phonon belum bisa diunduh, situs ini tidak terbuka dari sini: {", ".join(tutup)}.\nMinta pengguna mengizinkan situs berikut di setelan jaringan, ditulis lengkap: huggingface.co, cas-server.xethub.hf.co, transfer.xethub.hf.co, us.aws.cdn.hf.co, us.gcp.cdn.hf.co, atau unduh foldernya di komputer lain lalu pakai --model FOLDER dan --katalog FOLDER.')
def gagal(e):
    s = str(e)
    if re.search(r'huggingface|hf://|http|connect|proxy|download|resolve', s, re.I): sys.exit(f'Model atau suara Phonon gagal diunduh. Tempat ini harus bisa membuka huggingface.co, atau unduh foldernya di komputer lain lalu pakai --model FOLDER dan --katalog FOLDER.\nPesan asli: {s[:300]}')
    sys.exit(f'Phonon gagal: {s[:400]}')
def ucapan(teks, lafal):
    """Ganti ejaan kata yang sulit hanya untuk mesin suara; subtitle dan mulut tetap memakai naskah asli."""
    for a, b in lafal.items(): teks = re.sub(rf'\b{re.escape(a)}\b', lambda _: b, teks)
    return teks
def bersuara(x, sr):
    """Panjang tanpa hening di ujung, dengan ambang yang sama seperti tools/suara.py."""
    h = sr // 60; n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); on = np.where(e > e.max() * 0.035)[0]; return (on[-1] + 1 - on[0]) / 60
def nada(x, sr):
    """Median tinggi nada dalam Hz. Patokan kasar: laki-laki dewasa 90-155, perempuan dewasa 165-220, anak di atas 240."""
    n, v = sr // 20, []; w = n - np.arange(n)
    for i in range(0, len(x) - n, n // 3):
        q = x[i:i + n] - x[i:i + n].mean()
        if np.sqrt((q ** 2).mean()) < 0.03: continue
        a = np.fft.irfft(np.abs(np.fft.rfft(q, 2 * n)) ** 2)[:n]; a = a / a[0] * n / w; lo, hi = sr // 500, sr // 70; m = a[lo:hi].max()
        if m < 0.6: continue
        k = [j for j in range(lo, hi) if a[j] >= 0.88 * m and a[j] >= a[j - 1] and a[j] >= a[j + 1]]; v.append(sr / (k[0] if k else lo + int(a[lo:hi].argmax())))
    return float(np.median(v)) if v else 0.0
def tulis(tts, teks, suara, seed, f):
    suara, _, s = suara.partition('@'); seed = int(s) if s.isdigit() else seed
    try: x = np.asarray(tts.synth(teks, voice=suara, seed=seed), np.float32)
    except Exception as e: gagal(e)
    if len(x) < tts.sample_rate * 0.15 or np.abs(x).max() < 0.01: sys.exit(f'Hasil untuk "{teks[:40]}" kosong. Coba --seed lain.')
    f.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(f), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(tts.sample_rate); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return bersuara(x, tts.sample_rate), nada(x, tts.sample_rate)
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--scene'); p.add_argument('--contoh'); p.add_argument('--daftar', action='store_true'); p.add_argument('--lang', default='en')
    p.add_argument('--suara', default='Easton', help='satu nama, atau per tokoh: narator=Master Aldric,damar=Lottie@8 (angka setelah @ = seed); satu baris saja bisa diganti lewat idnya: n3=Hugh@5'); p.add_argument('--folder', default='vo'); p.add_argument('--out', default='contoh.wav')
    p.add_argument('--lafal', default='', help='ejaan khusus untuk mesin suara, contoh Damar=Dahmar; bisa juga export const LAFAL di adegan'); p.add_argument('--model'); p.add_argument('--katalog'); p.add_argument('--seed', type=int, default=7); p.add_argument('--lisensi-sudah-dicek', action='store_true'); a = p.parse_args()
    if a.daftar:
        try: r = subprocess.run(['ptts', '--lang', a.lang, '--list-voices', *(['--voice-catalog', a.katalog] if a.katalog else [])], capture_output=True, text=True)
        except FileNotFoundError: sys.exit('Paket ptts belum terpasang. Jalankan: pip install ptts')
        if r.returncode: gagal(r.stderr[-400:])
        for q in (k.split('\t') for k in r.stdout.splitlines()):  # nama, bahasa, id, gambaran suara
            if len(q) > 3 and q[1] == a.lang: print(f'{q[0]:14} {q[3]}')
        return
    lafal = dict(q.split('=', 1) for q in a.lafal.split(',') if '=' in q)
    if a.contoh:
        if '=' in a.suara: sys.exit('--contoh memakai satu suara saja')
        periksa(a.lang, a.model, a.lisensi_sudah_dicek, a.contoh); d, hz = tulis(muat(a), ucapan(a.contoh, lafal), a.suara, a.seed, Path(a.out)); print(f'{a.out}  {d:.2f} detik  nada {hz:.0f} Hz'); return
    if not a.scene or not re.fullmatch(r'[\w-]+', a.scene): sys.exit('Pakai --scene NAMA, --contoh "teks", atau --daftar')
    r = subprocess.run(['node', '-e', f"import('{(ROOT / 'scenes' / (a.scene + '.js')).as_uri()}').then(m=>console.log(JSON.stringify([m.NASKAH,m.LAFAL??{{}}])))"], capture_output=True, text=True)
    if r.returncode or r.stdout.startswith('[null'): sys.exit(r.stderr[-600:] or f'Adegan {a.scene} tidak punya NASKAH')
    naskah, lafal_adegan = json.loads(r.stdout); lafal = {**lafal_adegan, **lafal}; periksa(a.lang, a.model, a.lisensi_sudah_dicek, ' '.join(n[3] for n in naskah))
    peta = dict(q.split('=', 1) for q in a.suara.split(',')) if '=' in a.suara else {n[1]: a.suara for n in naskah}
    kurang = sorted({n[1] for n in naskah if n[0] not in peta} - set(peta))
    if kurang: sys.exit(f'Belum ada suara untuk: {", ".join(kurang)}')
    tts, F = muat(a), Path(a.folder)
    for i, (nid, siapa, mulai, teks) in enumerate(naskah):
        for lama in F.glob(nid + '.*'):
            if lama.suffix.lower() != '.wav': sys.exit(f'{lama} sudah ada. Pakai --folder lain supaya rekaman lama tidak tercampur.')
        suara = peta.get(nid) or peta[siapa]; d, hz = tulis(tts, ucapan(teks, lafal), suara, a.seed, F / f'{nid}.wav'); batas = naskah[i + 1][2] - mulai if i + 1 < len(naskah) else 99
        print(f'{nid:4} {siapa:8} {suara:18} {d:5.2f} detik  nada {hz:3.0f} Hz' + (f'   TERLALU PANJANG: jatahnya {batas:.2f}' if d > batas else ''))
    print(f'Lanjut: python3 tools/suara.py --scene {a.scene} --folder {a.folder}')
if __name__ == '__main__': main()
