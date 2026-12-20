# Build a 7% Club Short from the steadiest Abhay take.
# usage: python voice-lab/build/build.py <day e.g. d14> <studio example dir> <slug>
# Reads voice-lab/tomorrow/<day>/out/measure.json + maya_Abhay_*.wav and <example>/display.json (Roman captions, one per voice line).
# Writes into <example>: voice.wav, segments.json, words.json; renders picture.mp4, mixes final.mp4;
# copies final video + captions.srt + words.json + pick.json to voice-lab/build/<slug>/.
import json, os, shutil, subprocess, sys
day, ex, slug = sys.argv[1:4]
D = f"voice-lab/tomorrow/{day}/out"; M = json.load(open(f"{D}/measure.json", encoding="utf-8"))
cap = json.load(open(f"{ex}/display.json", encoding="utf-8"))
def score(m): return m["speaker_sim_min"] * 100 - 0.5 * m["pitch_spread_pct"] - 0.5 * m["pace_spread_pct"]
ok = {k: v for k, v in M.items() if v["dur"] <= 45 and len(v["lines"]) == len(cap)}
if not ok: sys.exit("no take under 45 s with all lines")
best = os.environ.get("TAKE") or max(ok, key=lambda k: score(ok[k])); m = ok[best]  # TAKE=maya_Abhay_N.wav forces a take checked line by line
for kv in filter(None, os.environ.get("FIX", "").split(",")):  # FIX=k:t moves the end of line k (and start of k+1) to t s, from the per-line speech check
    k, t = kv.split(":"); k = int(k); m["lines"][k]["end"] = float(t); m["lines"][k + 1]["start"] = float(t)
print("picked", best, {k: m[k] for k in ("dur", "speaker_sim_min", "pitch_spread_pct", "pace_spread_pct")})
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/{best}", "-ar", "48000", "-ac", "1", f"{ex}/voice.wav"], check=True)
seg, words = [], []
for k, (ln, c) in enumerate(zip(m["lines"], cap)):
    s, e = ln["start"], ln["end"]; seg.append({"text": c, "start": round(s, 3), "end": round(e, 3)})
    ws = c.split(); tot = sum(len(x) + 1 for x in ws); t = s; span = max(0.3, e - s - 0.05)
    for x in ws:
        d = span * (len(x) + 1) / tot; words.append({"text": x, "start": round(t, 3), "end": round(t + d * 0.92, 3)}); t += d
json.dump(seg, open(f"{ex}/segments.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(words, open(f"{ex}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
subprocess.run(["node", f"{ex}/scene.mjs"], check=True)
subprocess.run(["python", "studio/mix.py", ex, "--lead", "0.3", "--music", "decisions"], check=True)
O = f"voice-lab/build/{slug}"; os.makedirs(O, exist_ok=True)
shutil.copy(f"{ex}/final.mp4", f"{O}/video.mp4")
def ts(x): x += 0.3; h, r = divmod(x, 3600); mi, se = divmod(r, 60); return f"{int(h):02}:{int(mi):02}:{int(se):02},{int(round((se % 1) * 1000)) % 1000:03}"
open(f"{O}/captions.srt", "w", encoding="utf-8").write("".join(f"{i+1}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n\n" for i, s in enumerate(seg)))
json.dump([{**w, "start": round(w["start"] + 0.3, 3), "end": round(w["end"] + 0.3, 3)} for w in words], open(f"{O}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump({"take": best, "score": round(score(m), 1), **{k: m[k] for k in ("dur", "speaker_sim_min", "pitch_spread_pct", "pace_spread_pct", "heard")},
           "all": {k: round(score(v), 1) for k, v in M.items()}}, open(f"{O}/pick.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
subprocess.run(["node", f"{ex}/scene.mjs", "--stills", "1", "6", "12", "20", "28"], check=True)
for f in os.listdir(ex):
    if f.startswith("st-"): shutil.copy(f"{ex}/{f}", f"{O}/{f}")
print("built", O)
