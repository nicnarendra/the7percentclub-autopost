#!/bin/bash
# usage: rerender.sh case...  (picture only, keeps the existing mix)
cd /home/user/the7percentclub-autopost/docstudio
for c in "$@"; do D=/tmp/fr/$c
node fast/$c.mjs $D/s_timings.json $D/pic.mp4 --short > $D/render.log 2>&1
ffmpeg -loglevel error -y -i $D/pic.mp4 -i $D/s_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $D/video.mp4
echo "$c rerendered $(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/video.mp4)"; done
