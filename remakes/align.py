# Line starts from the whisper words (text-aligned), with gaps filled by the script's char share snapped to a real pause.
# measure.py only snaps a char-share guess to a pause within 1.2 s, which put some captions and scene cuts 1-3 s off.
import difflib, re, unicodedata, numpy as np
def _n(s): return re.sub(r'[^\u0900-\u097F0-9]', '', unicodedata.normalize('NFD', s).replace('\u093c', ''))
def pauses(wav):
    import soundfile as sf, librosa
    a, sr = sf.read(wav, dtype='float32'); a = a if a.ndim == 1 else a.mean(1)
    y = librosa.resample(a, orig_sr=sr, target_sr=16000); hop = 160
    e = librosa.feature.rms(y=y, frame_length=640, hop_length=hop)[0]; q = e < 0.06 * e.max(); out = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * hop / 16000 >= 0.12: out.append((i * hop / 16000, j * hop / 16000))
            i = j
        else: i += 1
    return out
def starts(lines, words, wav):
    exp, st = '', []
    for l in lines: st.append(len(exp)); exp += _n(l)
    hyp, tim = '', []
    for w, s, e in words:
        for k, ch in enumerate(_n(w)): hyp += ch; tim.append(s if k == 0 else None)
    ws, last = [], 0
    for i, t in enumerate(tim):
        if t is not None: last = i
        ws.append(last)
    mp = {}
    for a, b, n in difflib.SequenceMatcher(None, exp, hyp, autojunk=False).get_matching_blocks():
        for k in range(n): mp[a + k] = b + k
    got = []
    for i, s0 in enumerate(st):
        a = next((x for x in range(s0, s0 + 4) if x in mp), None)
        got.append(tim[ws[mp[a]]] if a is not None else None)
    got[0] = got[0] if got[0] is not None else 0.0
    prev = got[0]
    for i in range(1, len(got)):  # keep anchors in order
        if got[i] is not None and got[i] <= prev + 0.8: got[i] = None
        if got[i] is not None: prev = got[i]
    anchored = [g is not None for g in got]
    P = pauses(wav); ends = [p[1] for p in P]  # speech resumes at a pause's end
    known = [i for i, g in enumerate(got) if g is not None]
    speech_end = words[-1][2]
    for i in range(len(got)):
        if got[i] is not None: continue
        a = max(k for k in known if k < i); b = next((k for k in known if k > i), None)
        ta, tb = got[a], (got[b] if b is not None else speech_end)
        ca, cb = st[a], (st[b] if b is not None else len(exp)); guess = ta + (tb - ta) * (st[i] - ca) / max(1, cb - ca)
        cand = [e for e in ends if ta + 0.8 < e < tb - 0.8 and abs(e - guess) < 2.5]
        got[i] = min(cand, key=lambda e: abs(e - guess)) if cand else guess
        known = sorted(known + [i])
    return [round(max(0.0, g - 0.05), 2) for g in got]
