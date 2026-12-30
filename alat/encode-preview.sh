#!/usr/bin/env bash
set -eu
src=${1:-final48}
dest=${2:-preview.mp4}
node alat/cek-klip.mjs "$src"
python3 alat/foley-preview.py "$src/temporary.wav"
ffmpeg -loglevel error -y -framerate 24 -i "$src/%03d.jpg" -i "$src/temporary.wav" -c:v libx264 -pix_fmt yuv420p -crf 14 -c:a aac -b:a 192k -movflags +faststart -t 2 "$dest"
