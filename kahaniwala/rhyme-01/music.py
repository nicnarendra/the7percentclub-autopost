# Original score for "मछली जल की रानी है" (my own tune, G major, 88 BPM). Synthesised from scratch: no samples, no third-party audio.
# usage: music.py out.wav   -> stereo 48 kHz. Mood arc: bright intro, proud L1-L2, curious pizzicato L3, worried minor L4, joy L5, bye.
import sys, json, numpy as np, soundfile as sf
SR = 48000; S = json.load(open('/home/user/work/rhyme/sched.json')); BPM = S['bpm']; BT = 60 / BPM; BAR = 4 * BT
NBARS = 14; N = int((NBARS * BAR + 2.0) * SR); L = np.zeros((N, 2))
rng = np.random.default_rng(7)
import os
TR = int(os.environ.get('KEY_SHIFT', '-3'))   # -3: sing in E major, closer to Vaidehi's speaking pitch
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
CH = {'G': [55, 59, 62], 'D': [50, 54, 57], 'C': [48, 52, 55], 'Em': [52, 55, 59], 'Am': [57, 60, 64]}
ROOT = {'G': 43, 'D': 38, 'C': 36, 'Em': 40, 'Am': 45}
# chord per half bar
BARS = [('G', 'G'), ('D', 'D'), ('G', 'G'), ('D', 'D'), ('C', 'D'), ('G', 'G'), ('G', 'G'), ('D', 'D'), ('Em', 'C'), ('Am', 'D'), ('C', 'D'), ('G', 'G'), ('G', 'G'), ('G', 'G')]
MOOD = ['intro', 'intro', 'happy', 'happy', 'happy', 'happy', 'curious', 'curious', 'worried', 'worried', 'joy', 'joy', 'bye', 'end']
LINE0 = [2 * BAR + 2 * i * BAR for i in range(5)]
for b in range(NBARS):
    t0 = b * BAR; mood = MOOD[b]
    if mood == 'end':
        put(pluckc(55, 2.5), t0, 0.5); put(bass(43, 2.0), t0, 0.6); put(glock(74, 2.0), t0, 0.25, 0.3); break
    for h in range(2):
        c = BARS[b][h]; th = t0 + h * 2 * BT
        if mood == 'worried':      # soft pad + slow bass, no drums: the fish is in trouble
            put(pad(CH[c], 2 * BT + 0.3), th, 0.16); put(bass(ROOT[c], 2 * BT * 0.9), th, 0.55)
            put(pluckc(CH[c][0] + 12, 0.8), th + BT, 0.18, -0.3)
            continue
        # bass oom-pah
        put(bass(ROOT[c]), th, 0.6); put(bass(ROOT[c] + 7), th + BT, 0.45)
        # plucked chord on off-beats (guitar-like), staccato for curious
        for k in (0.5, 1.5):
            for j, m in enumerate(CH[c]):
                put(pluckc(m + 12, 0.18 if mood == 'curious' else 0.35), th + k * BT + j * 0.008, 0.11, -0.25 + 0.25 * j)
    # drums
    if mood in ('happy', 'joy', 'intro', 'bye', 'curious'):
        for e in range(8):
            put(shaker(), t0 + e * BT / 2 + (0.012 if e % 2 else 0), 0.05 if e % 2 else 0.08, 0.4)
        if mood != 'curious':
            for bt, lo in ((0, True), (1.5, False), (2, True), (3, False), (3.5, False)):
                put(dhol(lo), t0 + bt * BT, 0.45 if lo else 0.22, -0.1)
        else:     # tip-toe: light taps only
            for bt in (0, 2): put(dhol(False), t0 + bt * BT, 0.15)
    if mood == 'joy':
        for e in range(4): put(glock(79 + [0, 2, 4, 7][e], 0.5), t0 + 3 * BT + e * BT / 4, 0.12, 0.4) if b == 11 else None
# melody: intro preview of line 1 on marimba, sung lines doubled softly by glockenspiel, fills answered by marimba
syl1 = S['lines'][0]['syl']
for bt, _, m in syl1: put(marimba(m + 12, 0.5), 0 * BAR + bt * BT, 0.33, 0.15)
for bt, m in ((0, 62), (1, 66), (2, 69), (3, 67)): put(marimba(m + 12, 0.5), BAR + bt * BT, 0.3, 0.15)
for li, Ln in enumerate(S['lines']):
    for bt, _, m in Ln['syl']: put(glock(m, 0.6), LINE0[li] + bt * BT, 0.07 if li != 3 else 0.04, 0.3)
FILL = {0: [(0, 67), (0.5, 69), (1, 71), (2, 69)], 1: [(0, 64), (0.5, 66), (1, 67), (2, 62)], 2: [(0, 71), (0.75, 69), (1.5, 67), (2.25, 66)],
        3: [(0, 64), (1, 62), (2, 60), (3, 59)], 4: [(0, 71), (0.5, 74), (1, 79), (2, 74)]}
for li, f in FILL.items():
    for bt, m in f: put(marimba(m + 12 if li != 3 else m, 0.6), LINE0[li] + BAR + bt * BT, 0.28 if li != 3 else 0.2, 0.15)
# outro "bye" motif
for bt, m in ((0, 74), (1, 71), (2, 67), (3, 62)): put(marimba(m + 12, 0.6), 12 * BAR + bt * BT, 0.3, 0.15)
# gentle reverb (multi-tap feedback delay) + master
def reverb(x):
    y = x.copy()
    for d, g in ((0.029, 0.35), (0.043, 0.3), (0.061, 0.25), (0.083, 0.2), (0.11, 0.15), (0.16, 0.1)):
        k = int(d * SR); y[k:] += g * x[:-k]
    return y
for c in range(2): L[:, c] = 0.7 * L[:, c] + 0.3 * reverb(L[:, c])
L /= np.abs(L).max() / 0.8
sf.write(sys.argv[1], L.astype(np.float32), SR); print("music", round(N / SR, 2), "s")
