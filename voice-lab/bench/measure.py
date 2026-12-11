# Measures every voice file in out/: words heard, one-speaker sameness, pitch and pace steadiness, pauses at punctuation.
import json, os, glob, re, unicodedata, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
from resemblyzer import VoiceEncoder
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out"
S = json.load(open(f"{H}/script.json", encoding="utf-8")); TEXT = S["text"]
try: w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
except Exception: w = WhisperModel("large-v3", device="cpu", compute_type="int8")
enc = VoiceEncoder("cpu")
def norm(s):
    s = unicodedata.normalize("NFD", s).replace("़", "").replace("ँ", "ं"); return re.sub(r"[^ऀ-ॿ]", "", s)
def cer(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[-1] / max(1, len(b))
punct = [m.start() for m in re.finditer(r"[,।:?!]", TEXT)]
res = {}
for f in sorted(glob.glob(f"{O}/*.wav")):
    a, sr = sf.read(f, dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    y = librosa.resample(a, orig_sr=sr, target_sr=16000); dur = len(y) / 16000
    segs, _ = w.transcribe(y, language="hi", beam_size=5, word_timestamps=True, vad_filter=False)
    words = [(x.word, x.start, x.end) for s in segs for x in s.words]; heard = "".join(x[0] for x in words).strip()
    # pauses
    e = librosa.feature.rms(y=y, frame_length=640, hop_length=160)[0]; q = e < 0.06 * e.max()
    nz = np.where(~q)[0]; s0, s1 = nz[0] / 100, nz[-1] / 100
    pauses = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) >= 15 and s0 < i / 100 < s1: pauses.append(((i + j) / 200, (j - i) / 100))
            i = j
        else: i += 1
    pred = [s0 + p / len(TEXT) * (s1 - s0) for p in punct]
    hit = sum(1 for t in pred if any(abs(t - pp) < 0.9 for pp, _ in pauses))
    extra = sum(1 for pp, _ in pauses if not any(abs(t - pp) < 0.9 for t in pred))
    # windows of 4 s for sameness/pitch/pace
    win = [(t, min(t + 4, s1)) for t in np.arange(s0, s1 - 2, 4)]
    embs = [enc.embed_utterance(y[int(a0 * 16000):int(b0 * 16000)]) for a0, b0 in win]
    mean = np.mean(embs, 0); mean /= np.linalg.norm(mean); sims = [float(np.dot(x, mean)) for x in embs]
    f0, vd, _ = librosa.pyin(y, fmin=65, fmax=320, sr=16000, frame_length=1024, hop_length=160)
    pw = [np.nanmedian(f0[int(a0 * 100):int(b0 * 100)]) for a0, b0 in win]; pw = [p for p in pw if p == p]
    rate = []
    for a0, b0 in win:
        n = sum(len(norm(x[0])) for x in words if a0 <= x[1] < b0); rate.append(n / (b0 - a0))
    res[os.path.basename(f)] = {"dur": round(dur, 1), "speech_cer": round(cer(norm(heard), norm(TEXT)), 3), "heard": heard,
        "speaker_sim_min": round(min(sims), 3), "speaker_sim_mean": round(float(np.mean(sims)), 3),
        "pitch_median": round(float(np.median(pw)), 1), "pitch_spread_pct": round(100 * float(np.std(pw)) / float(np.median(pw)), 1),
        "pace_spread_pct": round(100 * float(np.std(rate)) / max(1e-6, float(np.mean(rate))), 1),
        "punct_pauses": f"{hit}/{len(punct)}", "extra_pauses": extra}
    print(os.path.basename(f), {k: v for k, v in res[os.path.basename(f)].items() if k != "heard"}, flush=True)
json.dump(res, open(f"{O}/measure.json", "w"), ensure_ascii=False, indent=1)
