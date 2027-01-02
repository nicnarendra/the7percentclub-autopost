# Kaggle GPU: Maya 2 Native (Apache-2.0), Abhay only, voices the 7% Club remake tests listed in remakes/go.txt,
# Abhay only, 4 takes each; long scripts in chunks of about 4 lines joined by a short pause.
import json, os, subprocess
W = "/kaggle/working"
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-3000:], flush=True); return r.returncode
sh("git clone --depth 1 -b claude/project-thread-tznzbv https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
days = [l.strip() for l in open("/tmp/repo/remakes/go.txt") if l.strip() and not l.startswith("#")]
def chunks(L, n=4):  # long scripts go in a few chunks of about 4 lines (25-30 s each), same voice and settings, joined with a short pause
    return [" ".join(L[i:i + n]) for i in range(0, len(L), n)]
LJ = {d: json.load(open(f"/tmp/repo/remakes/{d}/lines.json", encoding="utf-8")) for d in days}
S = {d: {"parts": chunks(j["voice"], j.get("chunk", 4)), "takes": j.get("takes", 4)} for d, j in LJ.items()}  # smaller chunks where a take skipped sentences
json.dump(S, open(f"{W}/script.json", "w"), ensure_ascii=False)
open(f"{W}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
S = json.load(open("/kaggle/working/script.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for d, job in S.items():
    parts = job["parts"]
    for s in range(1, job["takes"] + 1):
        t0 = time.time()
        try:
            gap = np.zeros(int(0.32 * 24000), np.float32)
            a = np.concatenate(sum([[np.asarray(tts.generate(p, lang="hi", voice="Abhay", normalize=True), dtype=np.float32), gap] for p in parts], [])[:-1])
            sf.write(f"/kaggle/working/{d}_maya_Abhay_{s}.wav", a, 24000); print(d, s, round(len(a)/24000, 1), "s audio in", round(time.time()-t0), "s", flush=True)
        except Exception as e:
            print(d, s, "failed", repr(e)[:400], flush=True)
tts.close()
''')
if sh("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy "
      "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
      "--index-strategy unsafe-best-match") == 0:
    sh(f"/tmp/maya/bin/python {W}/job.py")
os.remove(f"{W}/job.py"); os.remove(f"{W}/script.json"); print("ALL DONE")
