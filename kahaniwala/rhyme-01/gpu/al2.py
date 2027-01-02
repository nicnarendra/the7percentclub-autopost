# al2: line timing for the 5-minute Johny Johny takes (out-en3), Whisper run on ~60 s windows cut at quiet points. Demucs vocal stem, Whisper large-v3 word timestamps (long-form, no chunk seams),
# vocal loudness envelope every 50 ms. Output: out/align.json, out/<take>_voc.mp3
import os, subprocess, json, sys
def sh(c, tail=3000):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True)
    print((r.stdout + r.stderr)[-tail:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); G = "/tmp/repo/kahaniwala/rhyme-01/gpu/"
sh("git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
T = ["full_s33", "full_s11", "full_s31", "full_s34", "full_s35", "full_s36"]
fs = " ".join(G + "out-en3/" + t + ".wav" for t in T)
sh("pip install -q demucs")
sh("mkdir -p /tmp/sep && python -m demucs -n htdemucs --two-stems vocals -o /tmp/sep " + fs, 2000)
W = r"""
import sys, json, os, math, numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
from transformers import pipeline
O = "/kaggle/working/out"; k = sys.argv[1]
V = [["Johny Johny, yes Papa?", "Eating sugar? No Papa!", "Telling lies? No Papa!", "Open your mouth! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating ice cream? No Papa!", "Telling lies? No Papa!", "Show your hands! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating cookies? No Papa!", "Telling lies? No Papa!", "Lift your pillow! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Brushing your teeth? Yes Papa!", "Telling the truth? Yes Papa!", "Show your smile! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating candy? No Papa!", "Telling lies? No Papa!", "Open your pocket! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating your veggies? Yes Papa!", "Carrots and peas? Yes Papa!", "Show your plate! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Drawing on walls? No Papa!", "Telling lies? No Papa!", "Show your crayons! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Tidy your toys? Yes Papa!", "Put them away? Yes Papa!", "Show your room! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Taking a bath? Yes Papa!", "Washing your hair? Yes Papa!", "Make some bubbles! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating the cake? No Papa!", "Telling lies? No Papa!", "Show your face! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Jumping in puddles? Yes Papa!", "Wearing your boots? Yes Papa!", "Make a splash! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Playing in the sand? Yes Papa!", "Building a castle? Yes Papa!", "Show your castle! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Going to the park? Yes Papa!", "Swinging so high? Yes Papa!", "Down the slide! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Baking with Papa? Yes Papa!", "Mixing the dough? Yes Papa!", "Taste a cookie! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Watering the flowers? Yes Papa!", "Helping Papa? Yes Papa!", "Show your flower! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Time for bed? Yes Papa!", "Hugging your teddy? Yes Papa!", "Close your eyes! Good night, Papa!"]]
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
v, sr = sf.read(f"/tmp/sep/htdemucs/{k}/vocals.wav"); v1 = v.mean(1) if v.ndim > 1 else v
a16 = resample_poly(v1, 16000, sr).astype(np.float32)
env = [round(float(np.sqrt(np.mean(a16[i:i+800] ** 2))), 4) for i in range(0, len(a16), 800)]
E = np.array(env); sm = np.convolve(E, np.ones(10) / 10, "same")
cuts = [0]
for c in range(60, int(len(a16) / 16000) - 20, 60):
    lo, hi = (c - 8) * 20, (c + 8) * 20; cuts.append((lo + int(np.argmin(sm[lo:hi]))) / 20)
cuts.append(len(a16) / 16000)
words, text = [], []
for a, b in zip(cuts[:-1], cuts[1:]):
    va = max(0, math.floor((a - 9) / 17.14)); vb = min(16, math.ceil((b - 8) / 17.14) + 1)
    P = " ".join(" ".join(x) for x in V[va:vb])
    pids = asr.tokenizer.get_prompt_ids(P, return_tensors="pt").to("cuda:0")
    seg = a16[int(a * 16000):int(b * 16000)]
    o = asr({"raw": seg, "sampling_rate": 16000}, generate_kwargs={"language": "english", "task": "transcribe", "prompt_ids": pids,
            "condition_on_prev_tokens": False, "return_timestamps": True}, return_timestamps="word", batch_size=1)
    for c in o.get("chunks", []):
        words.append(dict(w=c["text"].strip(), t=[round(x + a, 2) if x is not None else None for x in c["timestamp"]]))
    text.append(o["text"]); torch.cuda.empty_cache()
    print(k, round(a, 1), round(b, 1), o["text"][:300], flush=True)
J = O + "/align.json"; res = json.load(open(J)) if os.path.exists(J) else {}
res[k] = dict(text=" | ".join(text), cuts=cuts, words=words, env50ms=env); json.dump(res, open(J, "w"), indent=0)
"""
open("/tmp/one.py", "w").write(W)
for t in T:
    if sh(f"python /tmp/one.py {t}", 2500):
        sh(f"python /tmp/one.py {t}".replace("one.py", "one.py"), 2500)
    sh(f"ffmpeg -y -loglevel error -i /tmp/sep/htdemucs/{t}/vocals.wav -ac 1 -ar 22050 -b:a 64k {O}/{t}_voc.mp3")
sh(f"ls -la {O}")
