# Original score for Kahani Wala story 01 (monkey postman). Synthesised from scratch, no samples.
# usage: score.py sections.json total_seconds out.wav ; sections: [[t0, t1, mood], ...]
import sys, json, numpy as np, soundfile as sf, os
SR = 48000; SEC = json.load(open(sys.argv[1])); TOT = float(sys.argv[2]); N = int((TOT + 1.5) * SR); L = np.zeros((N, 2))
BPM = 112; BT = 60 / BPM; BAR = 4 * BT
rng = np.random.default_rng(7)
import os
TR = 0   # -3: sing in E major, closer to Vaidehi's speaking pitch
def hz(m): return 440 * 2 ** ((m + TR - 69) / 12)
def put(x, t, gain=1.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)]
    L[i:i + len(x), 0] += x * gain * np.sqrt(0.5 * (1 - pan)); L[i:i + len(x), 1] += x * gain * np.sqrt(0.5 * (1 + pan))
def env(n, a=0.003, d=0.3):
    t = np.arange(n) / SR; e = np.exp(-t / d); k = int(a * SR); e[:k] *= np.linspace(0, 1, k) if k else 1; return e
def marimba(m, dur=0.6, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    x = np.sin(2 * np.pi * f * t) * env(n, 0.002, 0.35) + 0.35 * bright * np.sin(2 * np.pi * 4 * f * t) * env(n, 0.001, 0.05) + 0.12 * np.sin(2 * np.pi * 10 * f * t) * env(n, 0.001, 0.015)
    return x
def glock(m, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m + 12)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * env(n, 0.001, 0.08)) * env(n, 0.002, 0.5)
def pluck(m, dur=0.5, damp=0.996):
    f = hz(m); p = int(SR / f); n = int(dur * SR); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, 0.001, dur * 0.6)
_pl = {}
def pluckc(m, dur=0.5):
    k = (m, round(dur, 2))
    if k not in _pl: _pl[k] = pluck(m, dur)
    return _pl[k]
def bass(m, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)) * env(n, 0.005, dur * 0.7)
def pad(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for dt in (-0.07, 0.07):
            f = hz(m) * 2 ** (dt / 12); x += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + 1)
    a = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.6); return x * a / len(ms)
def shaker(dur=0.09):
    n = int(dur * SR); x = rng.normal(0, 1, n); x = np.diff(np.concatenate([[0], x]))  # bright noise
    return x * env(n, 0.004, 0.025)
def dhol(low=True):
    n = int(0.35 * SR); t = np.arange(n) / SR
    if low: f = 70 + 60 * np.exp(-t / 0.04); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.18)
    else: f = 260 + 120 * np.exp(-t / 0.01); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.06) + 0.4 * rng.normal(0, 1, n) * env(n, 0.001, 0.01)
    return x

CH = {'F': [53, 57, 60], 'C': [48, 52, 55], 'Bb': [46, 50, 53], 'Dm': [50, 53, 57], 'Gm': [55, 58, 62], 'A7': [49, 52, 55]}
ROOT = {'F': 41, 'C': 36, 'Bb': 34, 'Dm': 38, 'Gm': 43, 'A7': 45}
CH.update({'Am': [57, 60, 64], 'G': [55, 59, 62], 'Em': [52, 55, 59]}); ROOT.update({'Am': 45, 'G': 43, 'Em': 40})
PROG = {'tender': ['F', 'Am', 'Bb', 'C'], 'jingle': ['F', 'Bb', 'C', 'F'], 'rain': ['Dm', 'Bb', 'F', 'C'], 'night': ['Dm', 'Bb', 'Gm', 'A7'], 'court': ['Dm', 'A7', 'Dm', 'C'],
        'playful': ['F', 'C', 'Bb', 'C'], 'curious': ['Dm', 'Gm', 'Dm', 'A7'], 'tired': ['Dm', 'Bb', 'Gm', 'A7'],
        'party': ['F', 'Bb', 'C', 'F'], 'mystery': ['Dm', 'Dm', 'Gm', 'A7']}
MEL = {'tender': [69, 0, 72, 0, 74, 72, 69, 0], 'jingle': [81, 81, 81, 0, 81, 81, 81, 0], 'court': [62, 0, 65, 64, 62, 0, 61, 0],
       'playful': [72, 74, 77, 74, 72, 69, 72, 0], 'curious': [69, 0, 70, 69, 0, 65, 67, 0], 'party': [77, 79, 81, 79, 77, 74, 77, 81]}
def mood_at(t):
    for a, b, m in SEC:
        if a <= t < b: return m
    return SEC[-1][2]
nb = int(TOT / BAR) + 1
for bi in range(nb):
    t0 = bi * BAR; m = mood_at(t0 + 0.01)
    if m == 'reveal':      # riser into the surprise; silence just before the hit
        n = int(BAR * SR); t = np.arange(n) / SR; f = 200 * 2 ** (3 * t / BAR)
        put(np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / BAR) ** 2 * 0.5 + rng.normal(0, 1, n) * (t / BAR) ** 3 * 0.15, t0, 0.5)
        continue
    for h in range(4):
        c = PROG[m][h % 4]; th = t0 + h * BT
        if m in ('tender', 'rain', 'night'):
            if h % 2 == 0: put(pad(CH[c], 2 * BT + 0.3), th, 0.14); put(bass(ROOT[c], 2 * BT * 0.9), th, 0.4)
            put(pluckc(CH[c][(h + bi) % 3] + 12, 0.6), th + BT / 2, 0.09, 0.3 - 0.2 * h)
            if m == 'night': put(glock(CH[c][h % 3] + 12, 0.8), th + BT * 0.75, 0.05, -0.3)
            continue
        if m in ('tired', 'mystery'):
            if h % 2 == 0: put(pad(CH[c], 2 * BT + 0.3), th, 0.15); put(bass(ROOT[c], 2 * BT * 0.9), th, 0.5)
            if m == 'mystery': put(pluckc(CH[c][h % 3] + 12, 0.25), th + BT / 2, 0.15, 0.3)
            continue
        put(bass(ROOT[c], 0.3), th, 0.6); put(bass(ROOT[c] + 7, 0.25), th + BT / 2, 0.35)
        for j, mm in enumerate(CH[c]): put(pluckc(mm + 12, 0.16 if m == 'curious' else 0.3), th + BT / 2 + j * 0.008, 0.1, -0.25 + 0.25 * j)
    if m == 'court':
        for e in range(4): put(dhol(True), t0 + e * BT, 0.25 if e % 2 == 0 else 0.12)
    if m == 'jingle':
        for e in range(8): put(shaker(0.12), t0 + e * BT / 2, 0.1, 0.3); put(glock(93 + (e % 3), 0.15), t0 + e * BT / 2 + 0.01, 0.03, 0.5)
    if m == 'rain':
        n = int(BAR * SR) + 1; x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(6) / 6, 'same'); put(x, t0, 0.05, 0)
    if m in ('playful', 'party', 'curious'):
        for e in range(8): put(shaker(), t0 + e * BT / 2 + (0.012 if e % 2 else 0), 0.05 if e % 2 else 0.08, 0.4)
        hits = ((0, True), (1.5, False), (2, True), (3, False), (3.5, False)) if m != 'curious' else ((0, False), (2, False))
        for bt, lo in hits: put(dhol(lo), t0 + bt * BT, (0.45 if lo else 0.22) * (1.3 if m == 'party' else 1), -0.1)
    if m in MEL:
        for e, mm in enumerate(MEL[m]):
            if mm and (bi % 2 == 0 or m in ('party', 'jingle')): put(glock(mm - 12, 0.6) if m == 'jingle' else marimba(mm, 0.45 if m != 'tender' else 0.9), t0 + e * BT / 2, 0.14 if m not in ('party',) else 0.2, 0.15)
    if m == 'party':
        for e in range(4): put(glock(84 + [0, 2, 4, 7][e], 0.5), t0 + 3 * BT + e * BT / 4, 0.1, 0.4)
def reverb(x):
    y = x.copy()
    for d, g in ((0.029, 0.35), (0.043, 0.3), (0.061, 0.25), (0.083, 0.2), (0.11, 0.15), (0.16, 0.1)):
        k = int(d * SR); y[k:] += g * x[:-k]
    return y
for c in range(2): L[:, c] = 0.7 * L[:, c] + 0.3 * reverb(L[:, c])
fo = int(1.5 * SR); L[-fo:] *= np.linspace(1, 0, fo)[:, None]
L /= np.abs(L).max() / 0.8
sf.write(sys.argv[3], L.astype(np.float32), SR); print("music", round(N / SR, 2), "s")
