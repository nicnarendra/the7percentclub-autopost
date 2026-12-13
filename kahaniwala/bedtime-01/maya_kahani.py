# Kaggle GPU: Maya 2 Native (Apache-2.0) voices the Kahani Wala bedtime story.
# Whole script in ONE call per take (never spliced). Calm female narrators + Abhay for comparison.
import json, os, subprocess
W = "/kaggle/working"
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-3000:], flush=True); return r.returncode
sh("git clone --depth 1 -b claude/project-thread-twqjy5 https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
text = " ".join(json.load(open("/tmp/repo/kahaniwala/bedtime-01/lines.json", encoding="utf-8"))["voice"])
json.dump({"t": text}, open(f"{W}/script.json", "w"), ensure_ascii=False)
open(f"{W}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
text = json.load(open("/kaggle/working/script.json"))["t"]
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for v in ["Vaidehi", "Malini", "Ishwari", "Abhay"]:
    for s in [1, 2, 3]:
        t0 = time.time()
        try:
            a = np.asarray(tts.generate(text, lang="hi", voice=v, normalize=True, seed=s), dtype=np.float32)
            sf.write(f"/kaggle/working/maya_{v}_{s}.wav", a, 24000); print(v, s, round(len(a)/24000, 1), "s audio in", round(time.time()-t0), "s", flush=True)
        except Exception as e:
            print(v, s, "failed", repr(e)[:400], flush=True)
tts.close()
''')
if sh("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy "
      "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
      "--index-strategy unsafe-best-match") == 0:
    sh(f"/tmp/maya/bin/python {W}/job.py")
os.remove(f"{W}/job.py"); os.remove(f"{W}/script.json"); print("ALL DONE")
