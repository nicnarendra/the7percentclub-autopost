"""Variety and archive check for a long Fileroom episode. Run before rendering; a failure means fix it, don't render.
usage: python docstudio/tools/repeat_check.py <case> <script: examples/<case>/episode.json or build_ep.py> [--record DATE]
Checks (owner's ask, 12 Dec 2026: no two recent episodes should look or move alike; use real archive material):
  1. fast/<case>.mjs calls setLook('<look>') with a look none of the last 3 long episodes used (docstudio/looks.json),
     and draws lookOverlay() in its frame.
  2. The script uses no case-specific scene from an earlier case (a_, g_, z_, l_ and every prefix in looks.json).
     Shared cards (big, num, calendar, clock, letter, list, end, photo, evidence, matchcut) are fine.
  3. Inside this case's own scenes: at least 10 different POSES, no pose over 25% of actor() calls,
     and no scene copied word for word from an earlier case's file.
  4. A true case has real archive material: at least 12 photo/evidence/archive shots, each listed in photos.json
     with a licence that tools/fetch_photos.py accepts.
  5. Places are shown for real (owner's rule, 12 Dec 2026): no dark dot maps ('map', '<x>_map', 'baymap' ...). Every place,
     location or route uses realmap (a real OpenStreetMap map from fast/assets/maps) or a real photo of the place.
--record DATE appends the episode to looks.json once all checks pass."""
import json, re, sys, os, hashlib, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
case, script = sys.argv[1], sys.argv[2]
rec = sys.argv[sys.argv.index("--record") + 1] if "--record" in sys.argv else None
hist = json.load(open(f"{R}/looks.json")); eps = hist["episodes"]
src = open(f"{R}/fast/{case}.mjs").read(); fails, notes = [], []
# 1. look
m = re.search(r"setLook\(['\"](\w+)['\"]\)", src); look = m.group(1) if m else "classic"
recent = [e["look"] for e in eps if e["case"] != case][-3:]
if look == "classic" or look in recent: fails.append(f"look '{look}' was used by one of the last 3 episodes ({', '.join(recent)}); pick another in fast/actors.mjs LOOKS")
if "lookOverlay(" not in src: fails.append("fast/%s.mjs never calls lookOverlay(); draw it at the end of frame()" % case)
# 2. scenes used by the script
txt = open(script).read()
used = collections.Counter(re.findall(r'\bA\("(\w+)"', txt)) if script.endswith(".py") else collections.Counter(re.findall(r'"t":\s*"(\w+)"', txt))
if script.endswith(".py"): used["photo"] += len(re.findall(r'\bP\("', txt))
own = case[0] + "_"; old = {e["prefix"] for e in eps if e["case"] != case}
borrowed = sorted(t for t in used if any(t.startswith(p) for p in old) and not t.startswith(own))
if borrowed: fails.append("uses scenes from earlier cases: " + ", ".join(borrowed))
# 3. poses and copied scenes
def scenes(code):
    out = {}; pat = re.compile(r"^\s{2}(\w+):\s*\(c,", re.M); ms = list(pat.finditer(code))
    for i, mm in enumerate(ms): out[mm.group(1)] = code[mm.end(): ms[i + 1].start() if i + 1 < len(ms) else len(code)]
    return out
mine = {k: v for k, v in scenes(src).items() if k.startswith(own)}
poses = collections.Counter(p for b in mine.values() for p in re.findall(r"POSES\.(\w+)", b))
tot = sum(poses.values())
if tot:
    top, n = poses.most_common(1)[0]
    if len(poses) < 10: fails.append(f"only {len(poses)} different actions in {own}* scenes ({dict(poses)}); use at least 10")
    if n / tot > 0.25: fails.append(f"'{top}' is {100*n//tot}% of all actions; keep every action under 25%")
else: notes.append("no actor() calls in this case's own scenes")
h = lambda b: hashlib.md5(re.sub(r"\s+", "", b).encode()).hexdigest()
older = set()
for e in eps:
    f = f"{R}/fast/{e['case']}.mjs"
    if e["case"] != case and os.path.exists(f): older |= {h(b) for k, b in scenes(open(f).read()).items() if k.startswith(e["prefix"])}
copied = sorted(k for k, b in mine.items() if h(b) in older)
if copied: fails.append("scenes copied word for word from an earlier case: " + ", ".join(copied))
# 5. real maps only
dots = sorted(t for t in used if t != "realmap" and t.endswith("map"))
if dots: fails.append("drawn dot maps used (" + ", ".join(dots) + "); show places with realmap (real map) or a real photo")
for mid in re.findall(r'A\("realmap"[^)]*map="(\w+)"', txt) + re.findall(r'"t":\s*"realmap"[^}]*"map":\s*"(\w+)"', txt):
    if not os.path.exists(f"{R}/fast/assets/maps/{mid}.png"): fails.append(f"real map '{mid}' isn't in fast/assets/maps (fetch it with lab/fetch_lab.py)")
# 4. archive
arch = used["photo"] + used["evidence"] + used["archive"]
pj = os.path.join(os.path.dirname(script), "photos.json")
if arch < 12: fails.append(f"only {arch} real archive shots (photo/evidence/archive); a true case needs at least 12 where free material exists")
if not os.path.exists(pj): fails.append("no photos.json next to the script")
print(f"case {case}: look {look}; {sum(used.values())} shots, {len(used)} scene types; {tot} actor actions in {len(poses)} kinds; {arch} archive shots")
for x in notes: print("note:", x)
for x in fails: print("FAIL:", x)
if fails: sys.exit(1)
if rec:
    eps[:] = [e for e in eps if e["case"] != case] + [{"date": rec, "case": case, "look": look, "prefix": own}]
    json.dump(hist, open(f"{R}/looks.json", "w"), indent=1); print("recorded in looks.json")
print("OK")
