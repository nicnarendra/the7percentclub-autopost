# copy visual and sound fields from episode.json (build_ep.py) into e_timings.json, without re-voicing (text must match)
import json
d = "/tmp/fr/antwerp-diamond-heist"; ep = json.load(open(f"{d}/episode.json")); tm = json.load(open(f"{d}/e_timings.json"))
for a, b in zip(ep["beats"], tm["beats"]):
    if "chapter" in a: b.update({k: a[k] for k in ("title", "music", "mood")}); continue
    assert a["say"] == b["say"], (a["say"], b["say"])
    for k in list(b.keys()):
        if k not in ("i", "start", "end", "say", "sents") and k not in a: del b[k]
    for k, v in a.items():
        if k != "say": b[k] = v
for k in ("intro_music", "intro_mood", "drone_chapters"): tm[k] = ep[k]
json.dump(tm, open(f"{d}/e_timings.json", "w"), indent=1); print("synced")
