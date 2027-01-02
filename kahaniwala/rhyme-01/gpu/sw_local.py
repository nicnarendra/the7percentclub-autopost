import glob, json, re, difflib, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
K = "kahaniwala/"; O = K + "rhyme-01/gpu/" + (sys.argv[2] if len(sys.argv) > 2 else "out-k3") + "/"
refs = {}
for r, n in ((f"r{i:02d}", f"rhyme-{i:02d}") for i in range(2, 10)):
    if not __import__("os").path.exists(K + n + "/song.json"): continue
    s = json.load(open(K + n + "/song.json", encoding="utf-8")); refs[r] = " ".join(l for _, ls in s["sections"] for l in ls)
def norm(x): return re.sub(r"[^\u0900-\u097F ]", "", x).replace("ं", "").replace("़", "").split()
wm = WhisperModel(sys.argv[1], device="cpu", compute_type="int8", cpu_threads=4); res = {}
for f in sorted(glob.glob(O + "r0*_s*.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, language="hi", beam_size=5, word_timestamps=True, vad_filter=False)
    ws = [dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 2)) for sg in segs for x in sg.words]
    k = f.split("/")[-1]; txt = "".join(w["w"] for w in ws)
    ratio = difflib.SequenceMatcher(None, norm(refs[k[:3]]), norm(txt)).ratio()
    res[k] = dict(text=txt, ratio=round(ratio, 3), words=ws); print(k, res[k]["ratio"], txt[:100], flush=True)
    json.dump(res, open(O + ("song_whisper_cpu.json" if "out-k3" not in O else "song_whisper.json"), "w"), ensure_ascii=False, indent=1)
