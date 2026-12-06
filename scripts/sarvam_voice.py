"""Voice every voice-jobs/<slug>/lines.json that has no voice.wav yet, with Sarvam Bulbul v3.
lines.json = {"speaker": "kabir", "pace": 1.05, "lines": [...]}  (Devanagari Hindi, English words in English letters)
Optional: "temperature" (default 0.4), "mode": "per_line" (default) | "full", "takes" (default 3).
With takes > 1 every line is voiced several times and saved under takes/line<k>_<i>.flac; voice.wav is assembled
from take 0. Then run `python studio/kabir_voice.py pick <work-dir> <slug>` locally: it keeps, per line, the take
that is clearest (speech recognition vs the script) and closest to Kabir's reference pitch, and rebuilds voice.wav.
Writes voice.wav (24 kHz mono) and timing.json ([{line,start,end}]). Needs SARVAM_API_KEY.

Why "full" mode (7 Dec 2026): voicing each line as its own request at Sarvam's default temperature (0.6)
made the voice drift from line to line (pitch jumps up to ~45 Hz) and from video to video. Now the whole
script is voiced in one request (split only at line boundaries if it exceeds the 2,500-char limit) with a
low, fixed temperature and fixed pitch/loudness, so it is one continuous, consistent performance. Line
timings come from the natural pauses at the sentence ends; if they cannot be found reliably, that chunk
falls back to per-line voicing (same fixed settings)."""
import base64, glob, io, json, os, sys, time
import numpy as np, requests, soundfile as sf
KEY = os.environ.get("SARVAM_API_KEY", "").strip()
if not KEY: sys.exit("SARVAM_API_KEY missing")
SR, GAP, MAXC = 24000, 0.22, 2300

def tts(text, speaker, pace, temp):
    for attempt in range(4):
        r = requests.post("https://api.sarvam.ai/text-to-speech", timeout=120,
            headers={"api-subscription-key": KEY, "Content-Type": "application/json"},
            json={"text": text, "language_code": "hi-IN", "speaker": speaker, "model": "bulbul:v3", "pace": pace,
                  "temperature": temp, "pitch": 0.0, "loudness": 1.0, "speech_sample_rate": SR})
        if r.status_code == 200:
            a, _ = sf.read(io.BytesIO(base64.b64decode(r.json()["audios"][0])), dtype="float32")
            return a if a.ndim == 1 else a.mean(1)
        print("HTTP", r.status_code, r.text[:200]); time.sleep(4 * (attempt + 1))
    raise RuntimeError("Sarvam failed for: " + text[:60])

def trim(a, thr=0.012):
    i = np.where(np.abs(a) > thr)[0]
    return a if not len(i) else a[max(0, i[0] - int(.03 * SR)): min(len(a), i[-1] + int(.10 * SR))]

def pauses(a, min_len=0.12):
    """Silent stretches as (start_s, end_s)."""
    fr = int(.01 * SR); n = len(a) // fr
    rms = np.sqrt(np.mean(a[:n * fr].reshape(n, fr) ** 2, axis=1))
    thr = max(0.006, np.percentile(rms, 90) * 0.06); q = rms < thr; out = []; i = 0
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) * 0.01 >= min_len and i > 0 and j < n: out.append((i * 0.01, j * 0.01))
            i = j
        else: i += 1
    return out

def align(a, lines):
    """Pick len(lines)-1 pauses that best match the expected sentence ends (by character share). None if unsure."""
    n = len(lines)
    if n == 1: return [(0.0, len(a) / SR)]
    dur = len(a) / SR; P = pauses(a)
    if len(P) < n - 1: return None
    w = np.array([max(1, len(l)) for l in lines], float); exp = np.cumsum(w)[:-1] / w.sum() * dur
    c = np.array([(s + e) / 2 for s, e in P]); ln = np.array([e - s for s, e in P])
    G, B = len(P), n - 1; INF = 1e18
    cost = np.full((B, G), INF); back = np.zeros((B, G), int)
    pen = lambda b, g: abs(c[g] - exp[b]) - 0.8 * ln[g]  # prefer near the expected time and longer pauses
    for g in range(G): cost[0, g] = pen(0, g)
    for b in range(1, B):
        best, arg = INF, -1
        for g in range(G):
            if g - 1 >= 0 and cost[b - 1, g - 1] < best: best, arg = cost[b - 1, g - 1], g - 1
            if arg >= 0: cost[b, g] = best + pen(b, g); back[b, g] = arg
    g = int(np.argmin(cost[B - 1])); pick = [g]
    for b in range(B - 1, 0, -1): g = back[b, g]; pick.append(g)
    pick = pick[::-1]
    if max(abs(c[p] - exp[b]) for b, p in enumerate(pick)) > max(2.5, dur * 0.12): return None
    segs, s = [], 0.0
    for p in pick: segs.append((s, P[p][0] + 0.03)); s = P[p][1] - 0.03
    segs.append((s, dur))
    return segs

def chunks(lines):
    out, cur = [], []
    for k, l in enumerate(lines):
        if cur and len("\n".join(lines[i] for i in cur + [k])) > MAXC: out.append(cur); cur = []
        cur.append(k)
    return out + ([cur] if cur else [])

bad = 0
for f in sorted(glob.glob("voice-jobs/*/lines.json")):
    d = os.path.dirname(f)
    if os.path.exists(f"{d}/voice.wav"): continue
    try:
        job = json.load(open(f, encoding="utf-8")); L = job["lines"]
        spk, pace, temp = job.get("speaker", "kabir"), job.get("pace", 1.05), job.get("temperature", 0.4)
        ntake = int(job.get("takes", 3)); mode = job.get("mode", "per_line")
        parts, tim, t = [], [], 0.0
        for ch in (chunks(L) if mode == "full" else [[k] for k in range(len(L))]):
            segs = None
            if len(ch) > 1:
                a = trim(tts("\n".join(L[k] for k in ch), spk, pace, temp)); segs = align(a, [L[k] for k in ch])
                if segs is None: print("  alignment unsure, per-line fallback for lines", ch[0], "-", ch[-1])
            if segs is None:
                for k in ch:
                    b = trim(tts(L[k], spk, pace, temp))
                    if ntake > 1:
                        os.makedirs(f"{d}/takes", exist_ok=True); sf.write(f"{d}/takes/line{k}_0.flac", b, SR)
                        for i in range(1, ntake): sf.write(f"{d}/takes/line{k}_{i}.flac", trim(tts(L[k], spk, pace, temp)), SR)
                    tim.append({"line": k, "start": round(t, 3), "end": round(t + len(b) / SR, 3)})
                    parts += [b, np.zeros(int(GAP * SR), np.float32)]; t += len(b) / SR + GAP
            else:
                for k, (s, e) in zip(ch, segs): tim.append({"line": k, "start": round(t + s, 3), "end": round(t + e, 3)})
                parts += [a, np.zeros(int(GAP * SR), np.float32)]; t += len(a) / SR + GAP
        y = np.concatenate(parts); y = y / max(1e-6, np.abs(y).max()) * 0.9
        sf.write(f"{d}/voice.wav", y, SR); json.dump(tim, open(f"{d}/timing.json", "w"), indent=1)
        print("voiced", d, round(t, 1), "s", "temp", temp)
    except Exception as e:
        bad += 1; print("FAILED", d, e)
sys.exit(1 if bad else 0)
