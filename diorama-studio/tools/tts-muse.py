#!/usr/bin/env python3
"""Adapter suara Inggris Muse TTS, pengganti Phonon (ptts) yang belum terpasang.

Antarmuka sama dengan tools/phonon.py supaya pipeline tidak berubah:
  python3 tools/tts-muse.py --contoh "Hello there." --out contoh.wav
  python3 tools/tts-muse.py --scene X --lang en --suara "narator=default,runa=avocado_v2:MAI_01" --folder vo/
  python3 tools/suara.py --scene X --folder vo/

Hasil: satu WAV per baris NASKAH di folder tujuan, bernama <id>.wav,
mono 48 kHz 16-bit (dikonversi ffmpeg), siap dibaca tools/suara.py.
--suara menerima voice ID Muse TTS (lihat: /opt/hatch/bin/tts voices)
atau "default". Angka setelah @ diabaikan (kompatibilitas phonon seed).
Lisensi/komersial: belum dinilai; periksa ketentuan Muse TTS sebelum monetisasi.
Kualitas akting belum dinilai manusia.
"""
import argparse, json, re, subprocess, sys, time
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
TTS = '/opt/hatch/bin/tts'

def synth(teks, voice, f):
    f.parent.mkdir(parents=True, exist_ok=True)
    tmp = f.with_suffix('.raw.wav')
    t0 = time.time()
    r = subprocess.run([TTS, 'speak', '--language', 'en', '--format', 'wav',
                        '--voice', voice, '--output', str(tmp), '--text', teks],
                       capture_output=True, text=True)
    if r.returncode or not tmp.exists():
        sys.exit(f'Muse TTS gagal untuk "{teks[:40]}": {(r.stderr or r.stdout)[-300:]}')
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp),
                        '-ac', '1', '-ar', '48000', '-sample_fmt', 's16', str(f)],
                       capture_output=True, text=True)
    tmp.unlink(missing_ok=True)
    if r.returncode: sys.exit(r.stderr[-300:])
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                              '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout)
    return d, time.time() - t0

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--scene'); p.add_argument('--contoh'); p.add_argument('--lang', default='en')
    p.add_argument('--suara', default='default', help='voice ID, atau per tokoh: narator=default,runa=avocado_v2:MAI_01')
    p.add_argument('--folder', default='vo'); p.add_argument('--out', default='contoh.wav')
    p.add_argument('--lafal', default=''); a = p.parse_args()
    if a.lang != 'en': sys.exit('Adapter ini khusus bahasa Inggris (--lang en).')
    lafal = dict(q.split('=', 1) for q in a.lafal.split(',') if '=' in q)
    ucap = lambda t: re.sub(r'\b(' + '|'.join(map(re.escape, lafal)) + r')\b',
                            lambda m: lafal[m.group(1)], t) if lafal else t
    if a.contoh:
        if '=' in a.suara: sys.exit('--contoh memakai satu suara saja')
        d, dt = synth(ucap(a.contoh), a.suara.split('@')[0], Path(a.out))
        print(f'{a.out}  {d:.2f} detik  (sintesis {dt:.2f} detik)'); return
    if not a.scene or not re.fullmatch(r'[\w-]+', a.scene): sys.exit('Pakai --scene NAMA atau --contoh "teks"')
    r = subprocess.run(['node', '-e', f"import('{(ROOT / 'scenes' / (a.scene + '.js')).as_uri()}').then(m=>console.log(JSON.stringify([m.NASKAH,m.LAFAL??{{}}])))"],
                       capture_output=True, text=True)
    if r.returncode or r.stdout.startswith('[null'): sys.exit(r.stderr[-600:] or f'Adegan {a.scene} tidak punya NASKAH')
    naskah, lafal_adegan = json.loads(r.stdout); lafal = {**lafal_adegan, **lafal}
    peta = dict(q.split('=', 1) for q in a.suara.split(',')) if '=' in a.suara else {n[1]: a.suara for n in naskah}
    kurang = sorted({n[1] for n in naskah if n[0] not in peta} - set(peta))
    if kurang: sys.exit(f'Belum ada suara untuk: {", ".join(kurang)}')
    F = Path(a.folder); total = 0.0
    for i, (nid, siapa, mulai, teks) in enumerate(naskah):
        for lama in F.glob(nid + '.*'):
            if lama.suffix.lower() != '.wav': sys.exit(f'{lama} sudah ada. Pakai --folder lain supaya rekaman lama tidak tercampur.')
        voice = (peta.get(nid) or peta[siapa]).split('@')[0]
        d, dt = synth(ucap(teks), voice, F / f'{nid}.wav'); total += dt
        batas = naskah[i + 1][2] - mulai if i + 1 < len(naskah) else 99
        print(f'{nid:4} {siapa:8} {voice:24} {d:5.2f} detik  (sintesis {dt:.2f})' + (f'   TERLALU PANJANG: jatahnya {batas:.2f}' if d > batas else ''))
    print(f'Total sintesis {total:.2f} detik. Lanjut: python3 tools/suara.py --scene {a.scene} --folder {a.folder}')
if __name__ == '__main__': main()
