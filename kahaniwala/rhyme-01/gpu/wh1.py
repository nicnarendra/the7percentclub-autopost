# Kaggle T4: Whisper large-v3 (transformers, fp16) word check of the Vaidehi takes and the sung versions.
import os, subprocess, glob, json
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-3000:], flush=True)
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); R = "/tmp/repo"
sh(f"git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost {R}")
import torch, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
res = {}
fs = sorted(glob.glob(R + "/kahaniwala/rhyme-01/*/rhyme_Vaidehi_*.wav")) + sorted(glob.glob(R + "/kahaniwala/rhyme-01/sung/*.wav"))
for f in fs:
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    k = f.split("rhyme-01/")[1]
    try:
        o = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe", "num_beams": 5}, return_timestamps="word")
        res[k] = dict(text=o["text"], words=[dict(w=c["text"], t=[round(x, 2) if x is not None else None for x in c["timestamp"]]) for c in o.get("chunks", [])])
    except Exception as e:
        o = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe"}); res[k] = dict(text=o["text"], err=repr(e)[:200])
    print(k, res[k]["text"], flush=True)
json.dump(res, open(O + "/whisper.json", "w"), ensure_ascii=False, indent=1)
