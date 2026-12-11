import json, os, glob, soundfile as sf
from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(f"{H}/expected.json", encoding="utf-8"))
try: w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
except Exception: w = WhisperModel("large-v3", device="cpu", compute_type="int8")
res = {}
for f in sorted(glob.glob(f"{H}/*.wav")):
    k = os.path.basename(f)[:-4]
    segs, _ = w.transcribe(f, language="hi", beam_size=5, vad_filter=False)
    res[k] = {"heard": " ".join(s.text for s in segs).strip(), "expected": E.get(k, ""), "dur": round(sf.info(f).duration, 2)}
    print(k, res[k], flush=True)
json.dump(res, open(f"{H}/check.json", "w"), ensure_ascii=False, indent=1)
# final check 12:41:26
