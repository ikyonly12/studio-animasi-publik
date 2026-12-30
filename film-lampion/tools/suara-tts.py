#!/usr/bin/env python3
"""Adapter suara Film Lampion memakai TTS Muse (/opt/hatch/bin/tts).

Mengisi rekaman dialog Inggris per id sesuai format engine:
  seri/<S>/episodes/<E>/audio/selected/<id dialog>.wav
  seri/<S>/episodes/<E>/audio/selected/<id dialog>.json  {"duration": detik, "words": [...]}

Pemakaian:
  python3 tools/suara-tts.py <folder-episode> [--voice VOICE] [--speed 100] [--force]
Folder episode berisi episode.json dengan lines: [{id, who, at, text}].
Teks dialog harus Inggris (locale en). WAV yang sudah ada dilewati kecuali --force.
words diisi perkiraan merata dari durasi WAV (bukan forced alignment).
"""
import argparse, json, pathlib, subprocess, sys

TTS = "/opt/hatch/bin/tts"

def durasi_wav(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return float(r.stdout.strip())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode", help="folder episode berisi episode.json")
    ap.add_argument("--voice", default="default")
    ap.add_argument("--speed", default="100")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    ep = pathlib.Path(a.episode)
    data = json.loads((ep / "episode.json").read_text())
    lines = data.get("lines") or []
    if not lines:
        print("tidak ada lines dialog"); return
    out = ep / "audio" / "selected"; out.mkdir(parents=True, exist_ok=True)
    for ln in lines:
        wav = out / f"{ln['id']}.wav"
        if wav.exists() and not a.force:
            print(f"lewati {ln['id']} (sudah ada)"); continue
        r = subprocess.run([TTS, "speak", "--language", "en", "--format", "wav",
                            "--voice", a.voice, "--speed", a.speed,
                            "--output", str(wav.resolve()), "--text", ln["text"]],
                           capture_output=True, text=True)
        if r.returncode or not wav.exists():
            print(f"GAGAL {ln['id']}: {r.stderr[-300:]}"); sys.exit(1)
        d = durasi_wav(wav)
        kata = ln["text"].replace("—", " ").split()
        words = [{"word": w, "start": round(d * i / max(len(kata), 1), 3),
                  "end": round(d * (i + 1) / max(len(kata), 1), 3)} for i, w in enumerate(kata)]
        (out / f"{ln['id']}.json").write_text(json.dumps({"duration": round(d, 3), "words": words}))
        print(f"{ln['id']}: {d:.2f} dtk  {ln['text']!r}")

if __name__ == "__main__":
    main()
