# Kaggle GPU voice lab (11 Dec 2026): Maya 2 Native male voices on the Jane Street + stress scripts,
# raw (caption-style) vs normalised (studio/hinglish_norm.py). Output: /kaggle/working/maya_<voice>_<key>.wav + .json
import json, os, subprocess, sys, textwrap, time
W = "/kaggle/working"; os.makedirs(W, exist_ok=True)
LOG = open(f"{W}/log.txt", "a")
def log(*a):
    m = " ".join(str(x) for x in a); print(m, flush=True); LOG.write(m + "\n"); LOG.flush()
def sh(cmd):
    log("$", cmd); r = subprocess.run(cmd, shell=True, capture_output=True, text=True); log((r.stdout + r.stderr)[-3000:]); return r.returncode
SCRIPTS = json.loads(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scripts.json"), encoding="utf-8").read()) \
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scripts.json")) else None
if SCRIPTS is None:
    sh("git clone --depth 1 -b voice-lab https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
    SCRIPTS = json.load(open("/tmp/repo/voice-lab/scripts.json", encoding="utf-8"))
json.dump(SCRIPTS, open(f"{W}/scripts.json", "w"), ensure_ascii=False)
JOB = textwrap.dedent('''
import json, time, numpy as np, soundfile as sf, librosa
from maya3 import Maya3TTS
S = json.load(open("/kaggle/working/scripts.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
def pitch(a):
    y = librosa.resample(np.asarray(a, dtype=np.float32).squeeze(), orig_sr=24000, target_sr=16000)
    f0, vd, _ = librosa.pyin(y, fmin=70, fmax=400, sr=16000, frame_length=1024); f = f0[vd]
    return float(np.median(f)) if len(f) > 5 else 0.0
def trim(a, sr=24000, thr=0.012):
    i = np.where(np.abs(a) > thr)[0]
    return a if not len(i) else a[max(0, i[0]-int(.03*sr)): min(len(a), i[-1]+int(.10*sr))]
for v in ["Akshat", "Siddhant", "Abhay", "Shaunak", "Satvik"]:
    ref = None
    for key in ["jane_raw", "jane_norm", "stress_raw", "stress_norm"]:
        try:
            t0 = time.time(); out, tim, t, rep = [], [], 0.0, []
            for line in S[key]:
                best = None
                for k in range(6):   # keep the take closest to this voice's own median pitch (one steady voice)
                    a = np.asarray(tts.generate(line, lang="hi", voice=v, normalize=True), dtype=np.float32)
                    p = pitch(a); target = ref or 125.0; d = abs(p - target)
                    if best is None or d < best[1]: best = (a, d, p)
                    if d < 12: break
                a, _, p = best; rep.append(int(p)); a = trim(a)
                tim.append({"start": round(t, 3), "end": round(t + len(a)/24000, 3)})
                out += [a, np.zeros(int(.22*24000), np.float32)]; t += len(a)/24000 + .22
            if ref is None: ref = float(np.median(rep))
            y = np.concatenate(out); y = y / max(1e-6, np.abs(y).max()) * .9
            sf.write(f"/kaggle/working/maya_{v}_{key}.wav", y, 24000)
            json.dump(tim, open(f"/kaggle/working/maya_{v}_{key}.json", "w"))
            print("maya", v, key, round(t, 1), "s audio in", round(time.time()-t0), "s | pitch per line", rep, flush=True)
        except Exception as e: print("fail", v, key, repr(e)[:400], flush=True)
tts.close()
''')
open(f"{W}/maya_job.py", "w").write(JOB)
sh("nvidia-smi --query-gpu=name,memory.total --format=csv")
t = time.time()
if sh("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy librosa "
      "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
      "--index-strategy unsafe-best-match") == 0:
    sh(f"/tmp/maya/bin/python {W}/maya_job.py")
log(f"maya section {time.time()-t:.0f}s"); os.remove(f"{W}/maya_job.py"); log("ALL DONE")
