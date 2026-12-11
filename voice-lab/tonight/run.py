# Kaggle GPU: Maya 2 Native voices tonight's 7% Club Short (top 0.2%), one line at a time, steady pitch.
import json, os, subprocess, time
W = "/kaggle/working"; os.makedirs(W, exist_ok=True)
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2500:], flush=True); return r.returncode
sh("git clone --depth 1 -b voice-lab https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
L = json.load(open("/tmp/repo/voice-lab/tonight/lines.json", encoding="utf-8"))["voice"]
json.dump(L, open(f"{W}/lines.json", "w"), ensure_ascii=False)
open(f"{W}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf, librosa
from maya3 import Maya3TTS
L = json.load(open("/kaggle/working/lines.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
def pitch(a):
    y = librosa.resample(np.asarray(a, dtype=np.float32), orig_sr=24000, target_sr=16000)
    f0, vd, _ = librosa.pyin(y, fmin=70, fmax=400, sr=16000, frame_length=1024); f = f0[vd]
    return float(np.median(f)) if len(f) > 5 else 0.0
for v in ["Akshat", "Siddhant"]:
    t0 = time.time(); ref = None
    for i, line in enumerate(L):
        takes = []
        for k in range(4):
            a = np.asarray(tts.generate(line, lang="hi", voice=v, normalize=True), dtype=np.float32); takes.append((a, pitch(a)))
        ps = [p for _, p in takes if p > 0]; target = ref or float(np.median(ps))
        durs = np.median([len(a) for a, _ in takes])
        a, p = min(takes, key=lambda t: abs(t[1] - target) + 40 * abs(len(t[0]) - durs) / durs)
        if ref is None: ref = p
        sf.write(f"/kaggle/working/{v}_line{i:02d}.wav", a, 24000)
        print(v, i, "pitch", int(p), "takes", [int(q) for _, q in takes], flush=True)
    print("done", v, round(time.time() - t0), "s", flush=True)
tts.close()
''')
if sh("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy librosa "
      "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
      "--index-strategy unsafe-best-match") == 0:
    sh(f"/tmp/maya/bin/python {W}/job.py")
os.remove(f"{W}/job.py"); print("ALL DONE")
