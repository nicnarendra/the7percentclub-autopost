"""Voice lab scoring: what does speech recognition hear in each voice, line by line?

Runs faster-whisper (large-v3-turbo, CPU) on every lab output, the Nov 28 Kaggle set (revenge-trading script)
and the recent Kabir voices in voice-jobs/, then compares with the script after both go through
studio/hinglish_norm.py (so "profit" and "प्रॉफ़िट" count as the same word).
Writes voice-lab/out/report.md and report.json. Lower CER (character error rate) = clearer.
Caveat: speech recognition also guesses from context, so it can hide a slightly-off word; use it to rank, then listen.
"""
import difflib, glob, json, os, re, sys, unicodedata
from math import gcd
import numpy as np, soundfile as sf
from scipy.signal import resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, f"{ROOT}/studio")
from hinglish_norm import normalize
from faster_whisper import WhisperModel

OUT = f"{ROOT}/voice-lab/out"
S = json.load(open(f"{ROOT}/voice-lab/scripts.json", encoding="utf-8"))
try:
    M = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
except Exception:
    M = WhisperModel("large-v3", device="cpu", compute_type="int8")


def key(s):
    s = unicodedata.normalize("NFD", normalize(s))
    s = s.replace("़", "").replace("ँ", "ं")          # nukta, chandrabindu -> anusvara
    return "".join(c for c in unicodedata.normalize("NFC", s) if "ऀ" <= c <= "ॿ" or c == " ").split()


def lev(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]


def load(path):
    if path.endswith(".mp3"):
        import subprocess
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                             capture_output=True).stdout
        return np.frombuffer(raw, np.float32), 16000
    x, sr = sf.read(path, dtype="float32"); x = x.mean(1) if x.ndim > 1 else x
    g = gcd(sr, 16000); return resample_poly(x, 16000 // g, sr // g).astype(np.float32), 16000


def score(label, audio, timing, lines):
    x, sr = load(audio); tim = json.load(open(timing))
    rows, E, N, missed = [], 0, 0, []
    for k, (ln, t) in enumerate(zip(lines, tim)):
        seg = x[int(t["start"] * sr): int(t["end"] * sr) + int(0.1 * sr)]
        heard = "".join(z.text for z in M.transcribe(seg, language="hi", beam_size=5)[0]).strip()
        r, h = key(ln), key(heard)
        e = lev("".join(r), "".join(h)); n = max(1, len("".join(r))); E += e; N += n
        sm = difflib.SequenceMatcher(None, r, h)
        for op, a1, a2, b1, b2 in sm.get_opcodes():
            if op in ("replace", "delete"):
                for w in r[a1:a2]:
                    if not any(difflib.SequenceMatcher(None, w, z).ratio() >= 0.75 for z in h[b1:b2]):
                        missed.append((w, " ".join(h[b1:b2]) or "—"))
        rows.append({"line": k, "script": ln, "heard": heard, "cer": round(e / n, 3)})
    res = {"label": label, "cer": round(E / max(1, N), 3), "lines": rows, "missed": missed}
    print(f"{label:45s} CER {res['cer']:.3f}  missed {len(missed)}", flush=True)
    return res


results = []
# 1) Jane Street script: Kabir (production voice) vs lab voices
results.append(dict(score("kabir (Sarvam, paid) | jane_raw", f"{ROOT}/voice-jobs/jane-street/voice.wav",
                          f"{ROOT}/voice-jobs/jane-street/timing.json", S["jane_raw"]), set="jane"))
lab = {}
for f in sorted(glob.glob(f"{OUT}/*_jane_*.mp3") + glob.glob(f"{OUT}/*_stress_*.mp3") +
                glob.glob(f"{OUT}/*_jane_*.wav") + glob.glob(f"{OUT}/*_stress_*.wav")):
    lab[os.path.basename(f)[:-4]] = f          # a fresh .wav wins over an older saved .mp3
for f in lab.values():
    b = os.path.basename(f)[:-4]; k = "jane" if "_jane_" in b else "stress"
    key_ = "jane_raw" if b.endswith("jane_raw") else "jane_norm" if b.endswith("jane_norm") else "stress_raw" if b.endswith("stress_raw") else "stress_norm"
    results.append(dict(score(b, f, f[:-4] + ".json", S[key_]), set=k))
# 2) Nov 28 Kaggle set (revenge script), same text for every voice
KO = f"{ROOT}/voice-kaggle/out"; rev = json.load(open(f"{KO}/lines.json", encoding="utf-8"))
for f in sorted(glob.glob(f"{KO}/maya_*.mp3")) + [f"{KO}/sarvam_kabir.mp3"]:
    results.append(dict(score(os.path.basename(f)[:-4] + " | revenge", f, f[:-4] + ".json", rev), set="revenge"))
# 3) Recent Kabir videos: which words come out wrong in production
kab = []
for d in sorted(glob.glob(f"{ROOT}/voice-jobs/*/")):
    if os.path.exists(d + "voice.wav") and os.path.exists(d + "timing.json"):
        lines = json.load(open(d + "lines.json", encoding="utf-8"))["lines"]
        if len(json.load(open(d + "timing.json"))) == len(lines):
            kab.append(dict(score("kabir video: " + os.path.basename(d.rstrip("/")), d + "voice.wav", d + "timing.json", lines), set="kabir"))
results += kab
json.dump(results, open(f"{OUT}/report.json", "w"), ensure_ascii=False, indent=1)

md = ["# Voice lab report (speech-recognition check)", "",
      "CER = share of letters the recogniser heard differently from the script (lower is clearer).", ""]
for st, title in (("jane", "Jane Street script"), ("stress", "Stress script (₹, %, acronyms)"), ("revenge", "Revenge-trading script (Nov 28 Kaggle set)")):
    md += [f"## {title}", "", "| voice | CER | words heard wrong |", "|---|---|---|"]
    for r in sorted((r for r in results if r["set"] == st), key=lambda r: r["cer"]):
        md.append(f"| {r['label']} | {r['cer']:.3f} | {len(r['missed'])} |")
    md.append("")
from collections import Counter
c = Counter(w for r in kab for w, _ in r["missed"])
md += ["## Words Kabir most often gets heard wrong (recent videos)", "", ", ".join(f"{w} ({n})" for w, n in c.most_common(60)), "",
       "## Kabir: every line with a problem", ""]
for r in kab:
    for ln in r["lines"]:
        if ln["cer"] > 0.15:
            md.append(f"- **{r['label'][13:]}** line {ln['line']} (CER {ln['cer']}): script `{ln['script']}` / heard `{ln['heard']}`")
md += ["", "## Line by line, Jane Street script", ""]
for r in (r for r in results if r["set"] == "jane"):
    md += [f"### {r['label']} (CER {r['cer']})"] + [f"- {ln['line']}: {ln['heard']}  (CER {ln['cer']})" for ln in r["lines"]] + [""]
open(f"{OUT}/report.md", "w").write("\n".join(md))
print("wrote report.md")
