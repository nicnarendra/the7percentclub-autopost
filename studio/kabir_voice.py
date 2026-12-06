#!/usr/bin/env python3
"""Use the Sarvam 'Kabir' voice for a Hinglish Short (replaces tts.py for the India channel).
Step 1:  python studio/kabir_voice.py request <work-dir> <slug>
         -> writes voice-jobs/<slug>/lines.json from <work-dir>/voice_lines.json. Commit + push it; the
            "Hinglish voice (Sarvam Kabir)" GitHub workflow voices it in ~1-2 min and pushes voice.wav + timing.json.
Step 2:  git pull until voice-jobs/<slug>/voice.wav exists (poll every 30 s, give up after 15 min).
Step 2b: python studio/kabir_voice.py pick <work-dir> <slug>
         -> best-of-3 takes per line (clarity + Kabir reference pitch + no stutter); flags caption numbers the voice did not say.
Step 3:  python studio/kabir_voice.py check <work-dir> <slug>
         -> speech-recognition check (faster-whisper small): prints what each line actually sounds like and flags
            unclear lines. Rewrite flagged lines in simpler words, delete voice-jobs/<slug>/voice.wav + timing.json,
            and request again before rendering.
Step 4:  python studio/kabir_voice.py apply <work-dir> <slug>
         -> copies voice.wav into <work-dir>, writes segments.json + words.json from display.json (captions),
            snapping caption phrases to the pauses in the voice.
voice_lines.json: one sentence per line, Devanagari Hindi with English words in English letters, numbers written as
spoken ("three point seven five percent", "एक लाख रुपये"), last line "Follow करो The Seven Percent Club!".
Script rules (owner feedback, 29 Nov 2026): short sentences (one idea, max ~12 words; split long ones), everyday Hindi
instead of rare English jargon ("नकली भीड़" not "astroturfing", "group वालों के आदमी" not "operators"), avoid long
dates/numbers in the voice (say "SEBI ने भी warning दी है", put the date on screen), only common English words.
display.json: same sentences in Roman Hinglish with digits and ₹ (what the captions show). Same number of lines."""
import json, os, re, shutil, sys
import numpy as np, soundfile as sf
mode, W, slug = sys.argv[1], sys.argv[2].rstrip("/"), sys.argv[3]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = f"{ROOT}/voice-jobs/{slug}"
if mode == "request":
    lines = json.load(open(f"{W}/voice_lines.json", encoding="utf-8")); disp = json.load(open(f"{W}/display.json", encoding="utf-8"))
    assert len(lines) == len(disp), "voice_lines.json and display.json need the same number of lines"
    os.makedirs(J, exist_ok=True)
    json.dump({"speaker": "kabir", "pace": 1.05, "temperature": 0.4, "takes": 3, "mode": "per_line", "lines": lines}, open(f"{J}/lines.json", "w"), ensure_ascii=False, indent=1)
    print("wrote", J + "/lines.json  -> git add -f, commit, push, then poll for voice.wav"); sys.exit(0)
if mode == "check":
    import difflib, unicodedata
    from math import gcd
    from scipy.signal import resample_poly
    from faster_whisper import WhisperModel
    lines = json.load(open(f"{J}/lines.json", encoding="utf-8"))["lines"]; tim = json.load(open(f"{J}/timing.json"))
    x, sr = sf.read(f"{J}/voice.wav"); x = x.mean(1) if x.ndim > 1 else x
    g = gcd(sr, 16000); x = resample_poly(x, 16000 // g, sr // g).astype(np.float32)
    m = WhisperModel("small", device="cpu", compute_type="int8")
    deva = lambda s: "".join(c for c in unicodedata.normalize("NFC", s) if "\u0900" <= c <= "\u097f" and c not in "\u093c\u0901\u0902")
    bad = []
    for k, (ln, t) in enumerate(zip(lines, tim)):
        seg = x[int(t["start"] * 16000): int(t["end"] * 16000) + 1600]
        heard = "".join(z.text for z in m.transcribe(seg, language="hi")[0]).strip()
        sw = [deva(w) for w in re.split(r"[\s,.?!:।]+", ln) if deva(w)]; hw = [deva(w) for w in heard.split() if deva(w)]
        hit = sum(1 for w in sw if any(difflib.SequenceMatcher(None, w, h).ratio() >= 0.6 for h in hw))
        r = hit / len(sw) if len(sw) >= 3 else 1.0  # share of the Hindi words that came through
        flag = r < 0.7; bad += [k] if flag else []
        print(f"{'UNCLEAR' if flag else 'ok     '} {k:2d} {r:.2f}\n   script: {ln}\n   heard:  {heard}")
    print("unclear lines:", bad or "none", "(English words come back in Devanagari; judge by ear-sense, not exact spelling)"); sys.exit(0)
if mode == "pick":
    # Best-of-N takes (7 Dec 2026): Sarvam gives a slightly different take every request, so the robot voices each
    # line several times (voice-jobs/<slug>/takes/line<k>_<i>.flac). Per line keep the take that (1) is heard most
    # clearly by speech recognition vs the script, (2) is closest to Kabir's reference pitch (same voice in every
    # line and every video), (3) has no stutter (duration close to the other takes). Rebuilds voice.wav + timing.json.
    import glob, difflib, unicodedata, librosa
    from math import gcd
    from scipy.signal import resample_poly
    from faster_whisper import WhisperModel
    REF_F0 = float(os.environ.get("KABIR_REF_F0", "110"))  # Hz, median of Kabir across the Dec 2026 Shorts
    job = json.load(open(f"{J}/lines.json", encoding="utf-8")); lines = job["lines"]
    disp = json.load(open(f"{W}/display.json", encoding="utf-8")) if os.path.exists(f"{W}/display.json") else [""] * len(lines)
    m = WhisperModel("small", device="cpu", compute_type="int8")
    deva = lambda s: "".join(c for c in unicodedata.normalize("NFC", s) if "ऀ" <= c <= "ॿ" and c not in "़ँं")
    def clarity(ln, x, sr):
        g = gcd(sr, 16000); y = resample_poly(x, 16000 // g, sr // g).astype(np.float32)
        heard = "".join(z.text for z in m.transcribe(y, language="hi")[0]).strip()
        sw = [deva(w) for w in re.split(r"[\s,.?!:।]+", ln) if deva(w)]; hw = [deva(w) for w in heard.split() if deva(w)]
        hit = sum(1 for w in sw if any(difflib.SequenceMatcher(None, w, h).ratio() >= 0.6 for h in hw))
        return (hit / len(sw) if sw else 1.0), heard
    out, tim, t, SRo = [], [], 0.0, 24000
    for k, ln in enumerate(lines):
        takes = sorted(glob.glob(f"{J}/takes/line{k}_*.flac"))
        if not takes: sys.exit(f"no takes for line {k}: voice the job with \"takes\": 3")
        cand = []
        for f in takes:
            x, sr = sf.read(f, dtype="float32"); x = x.mean(1) if x.ndim > 1 else x
            r, heard = clarity(ln, x, sr)
            f0, _, _ = librosa.pyin(librosa.resample(x, orig_sr=sr, target_sr=16000), fmin=70, fmax=300, sr=16000)
            f0 = f0[~np.isnan(f0)]; med = float(np.median(f0)) if len(f0) > 10 else REF_F0
            cand.append(dict(f=f, x=x, sr=sr, r=r, heard=heard, f0=med, dur=len(x) / sr))
        md = float(np.median([c["dur"] for c in cand]))
        for c in cand: c["score"] = c["r"] - 0.012 * abs(c["f0"] - REF_F0) - 0.5 * abs(c["dur"] - md) / md
        b = max(cand, key=lambda c: c["score"]); x = b["x"] if b["sr"] == SRo else librosa.resample(b["x"], orig_sr=b["sr"], target_sr=SRo)
        nums_d = set(re.sub(r"[,\s]", "", n) for n in re.findall(r"\d[\d,]*(?:\.\d+)?", disp[k] if k < len(disp) else ""))
        nums_h = set(re.sub(r"[,\s]", "", n) for n in re.findall(r"\d[\d,]*(?:\.\d+)?", b["heard"]))
        miss = sorted(n for n in nums_d if n not in nums_h) if nums_h else []  # numbers spoken as words come back as words: only compare when digits were heard
        flag = "UNCLEAR" if b["r"] < 0.7 else "ok     "
        print(f"{flag} {k:2d} take {os.path.basename(b['f'])} clarity {b['r']:.2f} pitch {b['f0']:5.1f} Hz (others: " +
              ", ".join(f"{c['r']:.2f}/{c['f0']:.0f}Hz" for c in cand if c is not b) + ")")
        print(f"   heard:   {b['heard']}")
        if miss: print(f"   NUMBERS: caption shows {miss} but the voice was not heard saying them - make the caption match the voice")
        tim.append({"line": k, "start": round(t, 3), "end": round(t + len(x) / SRo, 3)})
        out += [x, np.zeros(int(0.22 * SRo), np.float32)]; t += len(x) / SRo + 0.22
    y = np.concatenate(out); y = y / max(1e-6, np.abs(y).max()) * 0.9
    sf.write(f"{J}/voice.wav", y, SRo); json.dump(tim, open(f"{J}/timing.json", "w"), indent=1)
    print("picked best takes ->", J + "/voice.wav", round(t, 1), "s"); sys.exit(0)
tim = json.load(open(f"{J}/timing.json")); disp = json.load(open(f"{W}/display.json", encoding="utf-8"))
assert len(tim) == len(disp)
shutil.copy(f"{J}/voice.wav", f"{W}/voice.wav"); x, sr = sf.read(f"{W}/voice.wav")
fr = int(.01 * sr); e = np.sqrt(np.convolve(x ** 2, np.ones(fr) / fr, "same"))
segs, words = [], []
for t, shown in zip(tim, disp):
    s, en = t["start"], t["end"]; segs.append({"text": shown, "start": s, "end": en})
    phrases = [p for p in re.split(r"(?<=[,.?!:])\s+", shown) if p]
    a, b = int(s * sr), int(en * sr); seg = e[a:b]; thr = max(0.01, np.percentile(seg, 90) * 0.08); q = seg < thr; pauses = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) / sr >= 0.09 and i > 0 and j < len(q): pauses.append(((i + j) / 2) / sr + s)
            i = j
        else: i += 1
    wts = [sum(len(re.sub(r"\W", "", w)) + 2 for w in p.split()) for p in phrases]; tot = sum(wts); bounds = [s]; c = s
    for k in range(len(phrases) - 1):
        c += (en - s) * wts[k] / tot; near = [p for p in pauses if abs(p - c) < 0.6 and p > bounds[-1] + 0.2]
        bounds.append(min(near, key=lambda p: abs(p - c)) if near else c)
    bounds.append(en)
    for k, p in enumerate(phrases):
        toks = p.split(); w = [len(re.sub(r"\W", "", z)) + 2 for z in toks]; tt = sum(w); cc = bounds[k]
        for z, wt in zip(toks, w):
            d = (bounds[k + 1] - bounds[k]) * wt / tt; words.append({"text": z, "start": round(cc, 3), "end": round(cc + d * .92, 3)}); cc += d
json.dump(segs, open(f"{W}/segments.json", "w"), indent=1, ensure_ascii=False); json.dump(words, open(f"{W}/words.json", "w"), indent=0, ensure_ascii=False)
print("total", round(segs[-1]["end"], 2), "s"); [print(i, g["start"], g["end"], g["text"][:50]) for i, g in enumerate(segs)]
