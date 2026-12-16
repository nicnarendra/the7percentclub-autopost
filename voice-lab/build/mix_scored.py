# Scored mix on a GitHub runner (music mp3s download there, not in the cloud sandbox).
# usage: python voice-lab/build/mix_scored.py <example dir> <slug>   (run from repo root, main checked out at ./main)
# Needs <ex>/picture.mp4, voice.wav, segments.json, score.json. Writes final.mp4 + sound.json, fixes loudness to -14 LUFS,
# runs main's sound check, copies video + sound.json to voice-lab/build/<slug>/.
import json, os, re, shutil, subprocess, sys
ex, slug = sys.argv[1:3]
subprocess.run(["python", "main/studio/mix.py", ex, "--lead", "0.3", "--score", f"{ex}/score.json"], check=True)
def meas(p):
    ln = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ln)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ln)[-1])
I, TP = meas(f"{ex}/final.mp4")
for _ in range(3):
    if abs(I + 14) <= 0.4 and TP <= -1.0: break
    g = -14 - I
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ex}/final.mp4", "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af",
                    f"volume={g:.2f}dB,alimiter=limit=0.85:level=disabled", "-c:a", "aac", "-b:a", "192k", "-map_metadata", "-1",
                    "-movflags", "+faststart", f"{ex}/final2.mp4"], check=True)
    os.replace(f"{ex}/final2.mp4", f"{ex}/final.mp4"); I, TP = meas(f"{ex}/final.mp4")
s = json.load(open(f"{ex}/sound.json")); s["loudness"] = {"I": I, "TP": TP}; json.dump(s, open(f"{ex}/sound.json", "w"), indent=1)
r = subprocess.run(["python", "main/tools/sound_check.py", f"{ex}/sound.json"], capture_output=True, text=True); print(r.stdout, r.stderr)
O = f"voice-lab/build/{slug}"; os.makedirs(O, exist_ok=True)
shutil.copy(f"{ex}/final.mp4", f"{O}/video.mp4"); shutil.copy(f"{ex}/sound.json", f"{O}/sound.json")
open(f"{O}/sound_check.txt", "w").write(r.stdout + r.stderr)
print("mixed", O, I, TP)
