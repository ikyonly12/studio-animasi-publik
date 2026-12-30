#!/usr/bin/env python3
"""Adapter TTS Muse untuk gaya-lukis.

Dua cara pakai:
1. Per kalimat (kontrak argv seri.py):
   python3 adapter_muse.py --model Muse-TTS --id <voice> --text "..." --style teriak --output /abs/hasil.wav
2. Batch dari antrian.json:
   python3 adapter_muse.py --antrian hasil01/antrian.json
   Menghasilkan WAV di path `out` tiap entri.
"""
import argparse, json, pathlib, subprocess, sys

TTS = "/opt/hatch/bin/tts"
# style dari cerita.txt -> kecepatan bicara (directing emosi sederhana)
SPEED = {"teriak": 112, "pelan": 88, "bisik": 85, "ke kamera": 95}

def speak(text, voice, style, out):
    out = pathlib.Path(out).resolve()  # tts menulis relatif ke ~/workspace bila relatif
    out.parent.mkdir(parents=True, exist_ok=True)
    speed = SPEED.get((style or "").strip(), 100)
    cmd = [TTS, "speak", "--language", "id", "--format", "wav",
           "--speed", str(speed), "--output", str(out), "--text", text]
    if voice and not voice.startswith("ISI_"):
        cmd += ["--voice", voice]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not out.is_file() or out.stat().st_size < 4800:
        sys.exit(f"TTS gagal untuk {out}: {r.stdout} {r.stderr}")
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--antrian")
    ap.add_argument("--model", default="Muse-TTS")
    ap.add_argument("--id", dest="voice", default="")
    ap.add_argument("--text", default="")
    ap.add_argument("--style", default="")
    ap.add_argument("--output", default="")
    a = ap.parse_args()
    if a.antrian:
        entries = json.loads(pathlib.Path(a.antrian).read_text())
        for i, e in enumerate(entries, 1):
            dest = pathlib.Path(e["out"])
            if dest.is_file() and dest.stat().st_size >= 4800:
                print(i, "sudah ada", dest); continue
            speak(e["text"], e.get("voice", ""), e.get("style", ""), dest)
            print(i, "ok", dest)
        print(f"Selesai {len(entries)} WAV")
    else:
        if not a.text or not a.output:
            sys.exit("Butuh --text dan --output, atau --antrian")
        speak(a.text, a.voice, a.style, a.output)

if __name__ == "__main__":
    main()
