# Re-run Whisper on narration takes with VAD chunking (the first pass dropped words after the 30 s window).
import glob, json, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
D = sys.argv[1]; wm = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4); res = {}
for f in sorted(glob.glob(D + "/nar_*.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, language="hi", beam_size=5, word_timestamps=True, vad_filter=True, condition_on_previous_text=False,
                            vad_parameters=dict(min_silence_duration_ms=300, max_speech_duration_s=12))
    ws = [dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 2)) for sg in segs for x in sg.words]
    k = f.split("/")[-1]; res[k] = dict(text="".join(w["w"] for w in ws), words=ws); print(k, res[k]["text"][:80], flush=True)
    json.dump(res, open(D + "/whisper_v2.json", "w"), ensure_ascii=False, indent=1)
