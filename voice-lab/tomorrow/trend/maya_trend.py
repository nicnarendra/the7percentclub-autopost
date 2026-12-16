# Kaggle GPU: Maya 2 Native (Apache-2.0) voices the 7% Club trend Shorts listed in voice-lab/tomorrow/trend/go.txt,
# Abhay only, whole script in ONE call per take, 4 takes each (same setup as the 19-21 Dec Shorts).
import json, os, subprocess
W = "/kaggle/working"
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-3000:], flush=True); return r.returncode
sh("git clone --depth 1 -b voice-lab https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
days = open("/tmp/repo/voice-lab/tomorrow/trend/go.txt").read().split()
S = {d: " ".join(json.load(open(f"/tmp/repo/voice-lab/tomorrow/{d}/lines.json", encoding="utf-8"))["voice"]) for d in days}
json.dump(S, open(f"{W}/script.json", "w"), ensure_ascii=False)
open(f"{W}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
S = json.load(open("/kaggle/working/script.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for d, text in S.items():
    for s in [1, 2, 3, 4]:
        t0 = time.time()
        try:
            a = np.asarray(tts.generate(text, lang="hi", voice="Abhay", normalize=True), dtype=np.float32)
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
