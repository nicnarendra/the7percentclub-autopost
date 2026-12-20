#!/bin/bash
# Analysis only: transcript (first lines, structure) + a few low-res frames of each top Short. Nothing here is reused in our videos.
set -u
O=research/out/orig; mkdir -p $O
while read id; do
  [ -z "$id" ] && continue; D=$O/$id; mkdir -p $D
  yt-dlp -q --no-warnings --skip-download --write-auto-subs --write-subs --sub-langs "hi,hi-orig,en,en-orig" --sub-format vtt -o "$D/sub.%(ext)s" -- "https://www.youtube.com/shorts/$id" || echo "subs fail $id"
  yt-dlp -q --no-warnings -f "worst[height>=240]/worst" -o "/tmp/v_$id.%(ext)s" -- "https://www.youtube.com/shorts/$id" || echo "video fail $id"
  F=$(ls /tmp/v_$id.* 2>/dev/null | head -1)
  if [ -n "$F" ]; then
    for t in 0 1 2.5 5 10 20 35 50; do ffmpeg -loglevel error -ss $t -i "$F" -frames:v 1 -vf scale=240:-2 "$D/f_$t.jpg" -y || true; done
    ffprobe -v error -show_entries format=duration -of csv=p=0 "$F" > $D/dur.txt
    if ! ls $D/sub.*.vtt >/dev/null 2>&1; then ffmpeg -loglevel error -i "$F" -vn -ac 1 -ar 16000 /tmp/a_$id.wav -y && python research/asr.py /tmp/a_$id.wav > $D/asr.txt || true; fi
    rm -f "$F" /tmp/a_$id.wav
  fi
done < research/ids.txt
ls -R $O | head -100
