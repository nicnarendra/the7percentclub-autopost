# Voice comparison: speech check with word times, sentence timing, and consistency numbers (speaker similarity, pitch, pace).
import json, os, sys, glob, re, unicodedata, difflib, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out"
L = json.load(open(f"{H}/lines.json", encoding="utf-8"))["voice"]
try: w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
except Exception: w = WhisperModel("large-v3", device="cpu", compute_type="int8")
from resemblyzer import VoiceEncoder
enc = VoiceEncoder("cpu")
res = {}
for f in sorted(glob.glob(f"{O}/*.wav")):
    a, sr = sf.read(f, dtype="float32"); a = a if a.ndim == 1 else a.mean(1); dur = len(a) / sr
    segs, _ = w.transcribe(f, language="hi", beam_size=5, word_timestamps=True, vad_filter=False)
    words = [(x.word, x.start, x.end) for s in segs for x in s.words]
    heard = "".join(x[0] for x in words).strip()
    # sentence boundaries: char-share of the script, snapped to the nearest pause in the audio
    tot = sum(len(l) for l in L); cum = np.cumsum([len(l) for l in L])[:-1] / tot
    y16 = librosa.resample(a, orig_sr=sr, target_sr=16000); hop = 160
    e = librosa.feature.rms(y=y16, frame_length=640, hop_length=hop)[0]; quiet = e < 0.06 * e.max()
    sp = (np.where(~quiet)[0][0] * hop / 16000, np.where(~quiet)[0][-1] * hop / 16000)
    pauses = []; i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if (j - i) * hop / 16000 >= 0.12: pauses.append(((i + j) / 2 * hop / 16000, (j - i) * hop / 16000))
            i = j
        else: i += 1
    bounds = []
    for c in cum:
        t = sp[0] + c * (sp[1] - sp[0]); cand = [p for p in pauses if abs(p[0] - t) < 1.2]
        bounds.append(max(cand, key=lambda p: p[1] - 0.3 * abs(p[0] - t))[0] if cand else t)
    edges = [sp[0]] + bounds + [sp[1]]
    sents = [(edges[k], edges[k + 1]) for k in range(len(L))]
    f0, vd, _ = librosa.pyin(y16, fmin=70, fmax=300, sr=16000, frame_length=1024, hop_length=hop)
    per = []
    for k, (s, e2) in enumerate(sents):
        seg = a[int(s * sr):int(e2 * sr)]; fr = f0[int(s * 100):int(e2 * 100)]; v = fr[~np.isnan(fr)]
        emb = enc.embed_utterance(librosa.resample(seg, orig_sr=sr, target_sr=16000)) if len(seg) > sr * 0.8 else None
        per.append({"line": k, "start": round(s, 2), "end": round(e2, 2), "pitch_hz": round(float(np.median(v)), 1) if len(v) else 0,
                    "chars_per_sec": round(len(L[k]) / max(0.1, e2 - s), 1), "emb": emb})
    embs = [p["emb"] for p in per if p["emb"] is not None]; mean = np.mean(embs, 0); mean /= np.linalg.norm(mean)
    for p in per:
        p["speaker_sim"] = round(float(np.dot(p["emb"], mean)), 3) if p["emb"] is not None else None; p.pop("emb")
    ps = [p["pitch_hz"] for p in per if p["pitch_hz"]]; rs = [p["chars_per_sec"] for p in per]; ss = [p["speaker_sim"] for p in per if p["speaker_sim"]]
    res[os.path.basename(f)] = {"dur": round(dur, 1), "heard": heard, "words": words, "lines": per,
        "speaker_sim_min": min(ss), "pitch_median": float(np.median(ps)), "pitch_spread_pct": round(100 * (max(ps) - min(ps)) / np.median(ps), 1),
        "pace_spread_pct": round(100 * np.std(rs) / np.mean(rs), 1),
        "chars_per_sec": round(sum(len(l) for l in L) / max(0.1, sp[1] - sp[0]), 1),
        "pauses_020": len([p for p in pauses if p[1] >= 0.2]), "pauses_over_1s": len([p for p in pauses if p[1] > 1.0]),
        "punct_marks": sum(len(re.findall(r"[,।?!.]", l)) for l in L),
        "text_match_pct": round(100 * difflib.SequenceMatcher(None, re.sub(r"[^\u0900-\u097F]", "", " ".join(L)), re.sub(r"[^\u0900-\u097F]", "", heard)).ratio(), 1)}
    print(os.path.basename(f), {k: v for k, v in res[os.path.basename(f)].items() if k not in ("words", "lines")}, flush=True)
    for p in per: print("  ", p, flush=True)
json.dump(res, open(f"{O}/measure.json", "w"), ensure_ascii=False, indent=1, default=float)
