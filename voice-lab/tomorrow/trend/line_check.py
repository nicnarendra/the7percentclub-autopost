# Per-line speech check: transcribes each sentence of each take on its own (short clips avoid whisper's long-file skips),
# using the line times already in out/measure.json. Writes out/lines_heard.json. Lab only.
import json, sys, os, glob, tempfile, soundfile as sf
from faster_whisper import WhisperModel
try: w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
except Exception: w = WhisperModel("large-v3", device="cpu", compute_type="int8")
for d in sys.argv[1:]:
    O = f"voice-lab/tomorrow/{d}/out"; M = json.load(open(f"{O}/measure.json", encoding="utf-8")); res = {}
    for take, m in M.items():
        a, sr = sf.read(f"{O}/{take}", dtype="float32"); out = []
        for p in m["lines"]:
            s, e = max(0, p["start"] - 0.15), min(len(a) / sr, p["end"] + 0.15)
            with tempfile.NamedTemporaryFile(suffix=".wav") as tf:
                sf.write(tf.name, a[int(s * sr):int(e * sr)], sr)
                segs, _ = w.transcribe(tf.name, language="hi", beam_size=5, condition_on_previous_text=False, vad_filter=False)
                out.append("".join(x.text for x in segs).strip())
        res[take] = out; print(d, take, out, flush=True)
    json.dump(res, open(f"{O}/lines_heard.json", "w"), ensure_ascii=False, indent=1)
