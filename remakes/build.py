# Build a 7% Club remake test from the steadiest Abhay take, with a scored mix (lab only, never queued or posted).
# usage (repo root, main checked out at ./main): python remakes/build.py <day> <studio example dir> <slug>
import json, os, re, shutil, subprocess, sys
day, ex, slug = sys.argv[1:4]
D = f"remakes/{day}/out"; M = json.load(open(f"{D}/measure.json", encoding="utf-8"))
cap = json.load(open(f"{ex}/display.json", encoding="utf-8"))
def score(m): return m["speaker_sim_min"] * 100 - 0.5 * m["pitch_spread_pct"] - 0.5 * m["pace_spread_pct"]
import difflib
def _w(t): t = re.sub(r"[^\u0900-\u097F ]", " ", t); t = re.sub("[\u093c\u0901\u0902]", "", t); return t.replace("\u0949", "\u094b").split()
REF = _w(" ".join(json.load(open(f"remakes/{day}/lines.json", encoding="utf-8"))["voice"]))
def gap(m):  # longest run of script words missing from what whisper heard: a dropped sentence shows as 12+ words
    sm = difflib.SequenceMatcher(None, REF, _w(m.get("heard", "")), autojunk=False); last = g = 0
    for b in sm.get_matching_blocks(): g = max(g, b.a - last); last = b.a + b.size
    return g
for k, v in M.items(): v["gap"] = gap(v)
print("missing-word runs per take:", {k: v["gap"] for k, v in M.items()})
ok = {k: v for k, v in M.items() if v["dur"] <= 100 and len(v["lines"]) == len(cap) and v["gap"] < 12}
if not ok: sys.exit("no take with every sentence spoken")
_tf = f"remakes/{day}/take.txt"; best = os.environ.get("TAKE") or (open(_tf).read().strip() if os.path.exists(_tf) else None) or max(ok, key=lambda k: score(ok[k])); m = ok[best]
print("picked", best, {k: m[k] for k in ("dur", "speaker_sim_min", "pitch_spread_pct", "pace_spread_pct")})
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/{best}", "-ar", "48000", "-ac", "1", f"{ex}/voice.wav"], check=True)
fx = f"remakes/{day}/fix.json"  # hand-checked line starts (from the line-by-line voice check)
if not os.path.exists(fx) and os.environ.get("ALIGN", "1") == "1":  # text-aligned line starts (see align.py)
    sys.path.insert(0, "remakes"); import align
    V = json.load(open(f"remakes/{day}/lines.json", encoding="utf-8"))["voice"]
    st = align.starts(V, m["words"], f"{D}/{best}"); m = json.loads(json.dumps(m))
    print("aligned starts", [(k, m["lines"][k]["start"], v) for k, v in enumerate(st) if abs(m["lines"][k]["start"] - v) > 0.3])
    for k, v in enumerate(st):
        m["lines"][k]["start"] = v
        if k: m["lines"][k - 1]["end"] = v
if os.path.exists(fx):
    m = json.loads(json.dumps(m))
    for k, v in json.load(open(fx))["starts"].items():
        k = int(k); m["lines"][k]["start"] = v; m["lines"][k - 1]["end"] = v
seg, words = [], []
for k, (ln, c) in enumerate(zip(m["lines"], cap)):
    s, e = ln["start"], ln["end"]; seg.append({"text": c, "start": round(s, 3), "end": round(e, 3)})
    ws = c.split(); tot = sum(len(x) + 1 for x in ws); t = s; span = max(0.3, e - s - 0.05)
    for x in ws:
        d = span * (len(x) + 1) / tot; words.append({"text": x, "start": round(t, 3), "end": round(t + d * 0.92, 3)}); t += d
json.dump(seg, open(f"{ex}/segments.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(words, open(f"{ex}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
subprocess.run(["node", f"{ex}/scene.mjs"], check=True)
subprocess.run(["python", "remakes/mix_short.py", ex, "--lead", "0.3", "--score", f"{ex}/score.json", "--root", "main"], check=True)  # one steady bed per Short
def meas(p):
    ln = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ln)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ln)[-1])
I, TP = meas(f"{ex}/final.mp4")
for lim in (0.85, 0.78, 0.72, 0.66):
    if abs(I + 14) <= 0.4 and TP <= -1.0: break
    g = -14 - I
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ex}/final.mp4", "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af",
                    f"volume={g:.2f}dB,alimiter=limit={lim}:level=disabled", "-c:a", "aac", "-b:a", "192k", "-map_metadata", "-1",
                    "-movflags", "+faststart", f"{ex}/final2.mp4"], check=True)
    os.replace(f"{ex}/final2.mp4", f"{ex}/final.mp4"); I, TP = meas(f"{ex}/final.mp4")
if not (abs(I + 14) <= 0.4 and TP <= -1.0):  # two-pass linear loudnorm keeps -14 LUFS with true peak under -1
    ln = subprocess.run(["ffmpeg", "-nostats", "-i", f"{ex}/final.mp4", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(ln[ln.rindex("{"):ln.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
          f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ex}/final.mp4", "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "192k",
                    "-map_metadata", "-1", "-movflags", "+faststart", f"{ex}/final2.mp4"], check=True)
    os.replace(f"{ex}/final2.mp4", f"{ex}/final.mp4"); I, TP = meas(f"{ex}/final.mp4")
s = json.load(open(f"{ex}/sound.json")); s["loudness"] = {"I": I, "TP": TP}; json.dump(s, open(f"{ex}/sound.json", "w"), indent=1)
r = subprocess.run(["python", "main/tools/sound_check.py", f"{ex}/sound.json"], capture_output=True, text=True); print(r.stdout, r.stderr)
O = f"remakes/build/{slug}"; os.makedirs(O, exist_ok=True)
shutil.copy(f"{ex}/final.mp4", f"{O}/video.mp4"); shutil.copy(f"{ex}/sound.json", f"{O}/sound.json"); shutil.copy(f"{ex}/cues.json", f"{O}/cues.json")
# small copy for an in-app preview
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ex}/final.mp4", "-vf", "scale=540:-2", "-c:v", "libx264", "-crf", "28", "-preset", "veryfast",
                "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", f"{O}/preview.mp4"], check=True)
open(f"{O}/sound_check.txt", "w").write(r.stdout + r.stderr)
json.dump({"take": best, "score": round(score(m), 1), **{k: m[k] for k in ("dur", "speaker_sim_min", "pitch_spread_pct", "pace_spread_pct", "gap", "heard")},
           "all": {k: round(score(v), 1) for k, v in M.items()}}, open(f"{O}/pick.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
subprocess.run(["node", f"{ex}/scene.mjs", "--stills", "2", "10", "20", "30", "45", "60"], check=True)
for f in os.listdir(ex):
    if f.startswith("st-"): shutil.copy(f"{ex}/{f}", f"{O}/{f}")
print("built", O, I, TP)
