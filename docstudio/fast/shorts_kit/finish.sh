#!/bin/bash
# usage: finish.sh case   (score -> mix -> sound check -> render -> mux)
set -e; c=$1; D=/tmp/fr/$c; cd /home/user/the7percentclub-autopost/docstudio
python3 - <<PY
import json,sys
sys.path.insert(0,'examples/$c'); from score import SC
p='$D/s_timings.json'; t=json.load(open(p)); t.update(SC['short']); json.dump(t,open(p,'w'),indent=1)
PY
python3 tools/mix_scored.py $D/s_timings.json $D/s_narr.wav $D/s_mix.wav | tail -1
python3 ../tools/sound_check.py $D/s_mix.wav.sound.json | tail -4
node fast/$c.mjs $D/s_timings.json $D/pic.mp4 --short > $D/render.log 2>&1
ffmpeg -loglevel error -y -i $D/pic.mp4 -i $D/s_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $D/video.mp4
echo "$c done $(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/video.mp4)"
