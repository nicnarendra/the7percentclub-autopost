# copy visual fields from short.json into s_timings.json after editing build_shorts.py (no re-voicing if the text is unchanged)
import json, sys
for p in sys.argv[1:] or ["part1", "part2", "part3"]:
    d = f"/tmp/fr/somerton-{p}"; ep = json.load(open(f"{d}/short.json")); tm = json.load(open(f"{d}/s_timings.json"))
    for a, b in zip(ep["beats"], tm["beats"]):
        assert a["say"] == b["say"], (a["say"], b["say"])
        for k in list(b.keys()):
            if k not in ("i", "start", "end", "say", "sents") and k not in a: del b[k]
        for k, v in a.items():
            if k != "say": b[k] = v
    for k in ("head", "score", "fx", "turns", "kind"):
        if k in ep: tm[k] = ep[k]
    json.dump(tm, open(f"{d}/s_timings.json", "w"), indent=1); print("synced", p)
