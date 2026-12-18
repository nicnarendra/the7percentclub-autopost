# chk2: same as chk1 but one process per take (Whisper ran out of GPU memory). Kaggle T4: check the ACE-Step sung takes (out-song4): Demucs vocal stem, Whisper large-v3 word timestamps on the
# vocal stem, pitch track per line (one consistent singer?), tempo. Saves stems of every take that passes.
import os, subprocess, glob, json, re, difflib, gc
def sh(c, tail=3000):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-tail:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); R = "/tmp/repo"
sh(f"git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost {R}")
sh("pip install -q demucs librosa")
W = r"""
import os, json, re, difflib, gc
O = "/kaggle/working/out"
import numpy as np, soundfile as sf, torch, librosa
from scipy.signal import resample_poly
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
L5 = ["मछली जल की रानी है", "जीवन उसका पानी है", "हाथ लगाओ डर जाएगी", "बाहर निकालो मर जाएगी", "पानी में डालो जी जाएगी"]
REF = " ".join(L5 + L5)
def norm(x): return re.sub(r"[^\u0900-\u097F ]", "", x).replace("ं", "").replace("़", "").replace("ण", "न").split()
import sys
CJ = O + '/check.json'; res = json.load(open(CJ)) if os.path.exists(CJ) else {}
for f in [sys.argv[1]]:
    k = os.path.basename(f)[:-4]; d = f"/tmp/sep/htdemucs/{k}"
    v, sr = sf.read(d + "/vocals.wav"); v1 = v.mean(1) if v.ndim > 1 else v
    a16 = resample_poly(v1, 16000, sr).astype(np.float32)
    try:
        o = asr({"raw": a16, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe"}, return_timestamps="word", chunk_length_s=30, batch_size=1)
        words = [dict(w=c["text"].strip(), t=[round(x, 2) if x is not None else None for x in c["timestamp"]]) for c in o.get("chunks", [])]
    except Exception as e:
        print("word ts failed", k, repr(e)[:200], flush=True)
        o = asr({"raw": a16, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe"}, return_timestamps=True, chunk_length_s=30); words = []
    torch.cuda.empty_cache(); gc.collect()
    ratio = difflib.SequenceMatcher(None, norm(REF), norm(o["text"])).ratio()
    y = librosa.resample(v1.astype(np.float32), orig_sr=sr, target_sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=120, fmax=900, sr=16000, frame_length=1024, hop_length=320)
    f0v = f0[vf & ~np.isnan(f0)]
    secs = []   # median pitch in each 6 s window that has singing
    for i in range(0, len(f0), 300):
        seg = f0[i:i + 300]; seg = seg[~np.isnan(seg)]
        secs.append(round(float(np.median(seg)), 1) if len(seg) > 30 else None)
    mix, msr = sf.read(f); m1 = mix.mean(1) if mix.ndim > 1 else mix
    tempo, beats = librosa.beat.beat_track(y=librosa.resample(m1.astype(np.float32), orig_sr=msr, target_sr=22050), sr=22050)
    voc_rms = float(np.sqrt((v1 ** 2).mean())); mus_rms = float(np.sqrt((m1 ** 2).mean()))
    res[k] = dict(text=o["text"], ratio=round(ratio, 3), words=words, f0_median=round(float(np.median(f0v)), 1) if len(f0v) else None,
                  f0_p10_p90=[round(float(np.percentile(f0v, 10)), 1), round(float(np.percentile(f0v, 90)), 1)] if len(f0v) else None,
                  f0_by_6s=secs, voiced_frac=round(float(vf.mean()), 3), tempo=float(np.atleast_1d(tempo)[0]),
                  first_beats=[round(float(b), 2) for b in librosa.frames_to_time(beats[:8], sr=22050)], vocal_db_vs_mix=round(20 * np.log10(voc_rms / mus_rms + 1e-9), 1))
    print(k, res[k]["ratio"], res[k]["f0_median"], res[k]["f0_by_6s"], res[k]["tempo"], o["text"][:200], flush=True)
    json.dump(res, open(CJ, "w"), ensure_ascii=False, indent=1)
"""
open("/tmp/one.py", "w").write(W)
fs = sorted(glob.glob(R + "/kahaniwala/rhyme-01/gpu/out-song4/*.wav"))
sh("mkdir -p /tmp/sep && python -m demucs -n htdemucs --two-stems vocals -o /tmp/sep " + " ".join(fs), 2000)
for f in fs:
    sh(f"python /tmp/one.py {f}", 1500)
res = json.load(open(O + "/check.json"))
for k, r in res.items():
    if r["ratio"] >= 0.9:
        for s in ("vocals", "no_vocals"):
            sh(f"ffmpeg -loglevel error -y -i /tmp/sep/htdemucs/{k}/{s}.wav -c:a flac {O}/{k}_{s}.flac")
sh(f"ls -la {O}")
