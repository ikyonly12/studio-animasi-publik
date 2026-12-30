#!/usr/bin/env bash
set -eu
src=${1:-return240}
dest=${2:-Balas.mp4}
node alat/sebab.mjs
node alat/palu-kontak.mjs
node alat/qc-retur.mjs "$src"
python3 alat/retur-audio.py "$src/audio.wav"
ffmpeg -v error -y -framerate 24 -i "$src/%03d.jpg" -i "$src/audio.wav" -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 14 -threads 5 -c:a aac -b:a 192k -movflags +faststart -t 10 "$dest"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,nb_frames "$dest"
