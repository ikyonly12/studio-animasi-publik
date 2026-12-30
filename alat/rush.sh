#!/usr/bin/env bash
set -eu
src=${1:-rush240}
dest=${2:-Lintas.mp4}
node alat/tes-wasit.mjs
node alat/tes-rush.mjs "$src"
python3 alat/rush-audio.py "$src/audio.wav"
python3 alat/rush-post.py "$src"
ffmpeg -v error -y -framerate 24 -i "$src/picture/%03d.png" -i "$src/audio.wav" -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 14 -threads 5 -af volume=-2.4dB -c:a aac -b:a 256k -movflags +faststart -t 10 "$dest"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,nb_frames "$dest"
