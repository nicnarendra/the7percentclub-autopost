# al1: line timing for the full Johny Johny takes. Demucs vocal stem, Whisper large-v3 word timestamps (long-form, no chunk seams),
# vocal loudness envelope every 50 ms. Output: out/align.json, out/<take>_voc.mp3
import os, subprocess, json, sys
def sh(c, tail=3000):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True)
    print((r.stdout + r.stderr)[-tail:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); G = "/tmp/repo/kahaniwala/rhyme-01/gpu/"
sh("git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
T = ["full_s33", "full_s37", "full_s11", "full_s34", "full_s35"]
fs = " ".join(G + "out-en2/" + t + ".wav" for t in T)
sh("pip install -q demucs")
sh("mkdir -p /tmp/sep && python -m demucs -n htdemucs --two-stems vocals -o /tmp/sep " + fs, 2000)
W = r"""
import sys, json, os, numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
from transformers import pipeline
O = "/kaggle/working/out"; k = sys.argv[1]
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
v, sr = sf.read(f"/tmp/sep/htdemucs/{k}/vocals.wav"); v1 = v.mean(1) if v.ndim > 1 else v
a16 = resample_poly(v1, 16000, sr).astype(np.float32)
P = "Johny Johny, yes Papa? Eating sugar? No Papa! Telling lies? No Papa! Open your mouth! Ha ha ha!"
pids = asr.tokenizer.get_prompt_ids(P, return_tensors="pt").to("cuda:0")
o = asr({"raw": a16, "sampling_rate": 16000}, generate_kwargs={"language": "english", "task": "transcribe", "prompt_ids": pids,
        "condition_on_prev_tokens": False, "return_timestamps": True}, return_timestamps="word", batch_size=1)
words = [dict(w=c["text"].strip(), t=[round(x, 2) if x is not None else None for x in c["timestamp"]]) for c in o.get("chunks", [])]
env = [round(float(np.sqrt(np.mean(a16[i:i+800] ** 2))), 4) for i in range(0, len(a16), 800)]
J = O + "/align.json"; res = json.load(open(J)) if os.path.exists(J) else {}
res[k] = dict(text=o["text"], words=words, env50ms=env); json.dump(res, open(J, "w"), indent=0)
print(k, o["text"][:400], flush=True)
"""
open("/tmp/one.py", "w").write(W)
for t in T:
    if sh(f"python /tmp/one.py {t}", 2500):
        sh(f"python /tmp/one.py {t}".replace("one.py", "one.py"), 2500)
    sh(f"ffmpeg -y -loglevel error -i /tmp/sep/htdemucs/{t}/vocals.wav -ac 1 -ar 22050 -b:a 64k {O}/{t}_voc.mp3")
sh(f"ls -la {O}")
