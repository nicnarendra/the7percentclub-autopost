"""Narrate a script JSON with Kokoro and write <prefix>_raw.wav, <prefix>_narr.wav (mastered) and <prefix>_timings.json.
usage: python tts.py script.json <prefix> [--short]
Episode: speed 0.96, 0.6 s lead-in. Short: speed 1.0, 0.2 s lead-in. 0.22 s between sentences; beat gap = beat "pause" (default 0.35)."""
import json, re, os, sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M = os.environ.get("KOKORO_DIR", os.path.expanduser("~/.cache/kokoro"))
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
src, prefix = sys.argv[1], sys.argv[2]; SHORT = "--short" in sys.argv
ep = json.load(open(src)); SR = 24000; SPD = ep.get("speed", 1.0 if SHORT else 0.96); CH = 3.0; LEAD = 0.2 if SHORT else 0.6
out, t, tl = [np.zeros(int(SR * LEAD), np.float32)], LEAD, []
for i, b in enumerate(ep["beats"]):
    if "chapter" in b:
        tl.append({"i": i, "chapter": b["chapter"], "title": b["title"], "start": t, "end": t + CH, "music": b.get("music"), "mood": b.get("mood", "")})
        out.append(np.zeros(int(SR * CH), np.float32)); t += CH; continue
    segs, sents, tt = [], [], 0.0
    for s in re.split(r"(?<=[.?!:])\s+", b["say"]):
        if not s.strip(): continue
        a, _ = k.create(s.replace("...", ","), voice=ep.get("voice", "am_michael"), speed=SPD, lang="en-us")
        segs += [a.astype(np.float32), np.zeros(int(SR * 0.22), np.float32)]
        sents.append([round(t + tt, 3), round(t + tt + len(a) / SR, 3), s]); tt += len(a) / SR + 0.22
    audio = np.concatenate(segs[:-1]); d = len(audio) / SR
    tl.append({"i": i, "start": t, "end": t + d, **{k2: b[k2] for k2 in b if k2 != "say"}, "say": b["say"], "sents": sents})
    gap = b.get("pause", 0.35); out += [audio, np.zeros(int(SR * gap), np.float32)]; t += d + gap
out.append(np.zeros(int(SR * 1.0), np.float32)); t += 1.0
sf.write(f"{prefix}_raw.wav", np.concatenate(out), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{prefix}_raw.wav", "-af",
                "highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3000:t=q:w=1.2:g=2.5,"
                "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,aecho=0.8:0.85:28:0.12",
                "-ar", "24000", f"{prefix}_narr.wav"], check=True)
tm = {"total": t, "beats": tl}
for key in ("head", "score", "fx", "intro_music", "intro_mood", "drone_chapters"):
    if key in ep: tm[key] = ep[key]
json.dump(tm, open(f"{prefix}_timings.json", "w"), indent=1)
print("total %.1f s = %.1f min" % (t, t / 60))
