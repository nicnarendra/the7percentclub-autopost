#!/usr/bin/env python3
"""Download the free tracks listed in audio/moods.json that are not in the repo (Kevin MacLeod, incompetech.com, CC BY 4.0).
usage: python tools/get_music.py [track name ...]   (no names: every missing track)
The mp3s are kept out of git (about 300 MB); this fetches them on the machine that mixes. Credit each used track in the
description: "<track>" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0."""
import json, os, sys, time, urllib.request, urllib.parse
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = json.load(open(f"{R}/audio/moods.json"))["tracks"]
names = sys.argv[1:] or list(T)
for n in names:
    p = f"{R}/{T[n]['file']}"
    if os.path.exists(p) and os.path.getsize(p) > 20000: continue
    u = "https://incompetech.com/music/royalty-free/mp3-royaltyfree/" + urllib.parse.quote(n) + ".mp3"
    for a in range(3):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "TheFileroomDocs/1.0 python-urllib"}), timeout=60).read()
            if len(d) < 20000: raise RuntimeError("too small")
            os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(d); print("got", n); break
        except Exception as e:
            if a == 2: sys.exit(f"could not download '{n}': {e}")
            time.sleep(5)
