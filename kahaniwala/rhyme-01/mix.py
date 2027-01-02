# Mix sung voice + original score + synthesised SFX, duck music under the voice, master to -14 LUFS.
# usage: mix.py voice.wav music.wav sfx.json out.wav     sfx.json: [["splash", t, gain], ...]
import sys, json, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfilt
SR = 48000; rng = np.random.default_rng(3)
v, vs = sf.read(sys.argv[1]); v = v if v.ndim == 1 else v.mean(1)
if vs != SR: v = resample_poly(v, SR, vs)
m, ms = sf.read(sys.argv[2]); assert ms == SR
N = max(len(m), len(v)) + SR; out = np.zeros((N, 2)); out[:len(m)] += m
def env(n, a, d): t = np.arange(n) / SR; e = np.exp(-t / d); k = max(1, int(a * SR)); e[:k] *= np.linspace(0, 1, k); return e
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def sfx(kind):
    if kind == 'splash':
        n = int(0.9 * SR); x = bp(rng.normal(0, 1, n), 300, 6000) * env(n, 0.005, 0.18)
        for k in range(10):    # droplets
            i = int(rng.uniform(0.1, 0.7) * SR); d = int(0.05 * SR); t = np.arange(d) / SR; f = rng.uniform(900, 2200)
            x[i:i + d] += 0.5 * np.sin(2 * np.pi * f * t * (1 + 2 * t)) * env(d, 0.001, 0.015)
        return x * 0.9
    if kind == 'bubbles':
        n = int(1.2 * SR); x = np.zeros(n)
        for k in range(7):
            i = int(rng.uniform(0, 1.0) * SR); d = int(0.06 * SR); t = np.arange(d) / SR; f = rng.uniform(500, 1100)
            x[i:i + d] += np.sin(2 * np.pi * np.cumsum(f * (1 + 6 * t)) / SR) * env(d, 0.002, 0.02)
        return x * 0.6
    if kind == 'sparkle':
        n = int(1.2 * SR); x = np.zeros(n)
        for k, mn in enumerate([84, 88, 91, 96, 100]):
            i = int(k * 0.07 * SR); t = np.arange(n - i) / SR; f = 440 * 2 ** ((mn - 69) / 12)
            x[i:] += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.25)
        return x * 0.18
    if kind == 'whoosh':
        n = int(0.6 * SR); x = rng.normal(0, 1, n); t = np.arange(n) / SR
        x = bp(x, 400, 3000) * np.sin(np.pi * t / t[-1]) ** 2; return x * 0.35
    if kind == 'gasp':     # soft "uh-oh" boing for the scare
        n = int(0.5 * SR); t = np.arange(n) / SR; f = 520 * np.exp(-t * 2.2)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.005, 0.2) * 0.3
    if kind == 'pop':
        n = int(0.12 * SR); t = np.arange(n) / SR; f = 300 + 900 * t / t[-1]
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.03) * 0.4
    raise ValueError(kind)
for kind, t, g in json.load(open(sys.argv[3])):
    x = sfx(kind) * g; i = int(t * SR); x = x[:N - i]; out[i:i + len(x), 0] += x; out[i:i + len(x), 1] += x
# duck music + sfx bed by ~5 dB where the voice sings (smoothed envelope)
vv = np.zeros(N); vv[:len(v)] = v
hop = 480; e = np.array([np.sqrt(np.mean(vv[i:i + hop] ** 2)) for i in range(0, N, hop)])
act = (20 * np.log10(e + 1e-9) > 20 * np.log10(np.percentile(e[e > 0], 95)) - 30).astype(float)
k = np.ones(25) / 25; act = np.clip(np.convolve(act, k, 'same') * 2, 0, 1)
g = np.repeat(1 - 0.44 * act, hop)[:N]
out *= g[:, None]
# voice: gentle presence EQ + compression-lite, centred, ~7 dB above the bed
vv = vv + 0.25 * bp(vv, 2500, 6000)
lm = pyln.Meter(SR)
lv = lm.integrated_loudness(np.stack([vv, vv], 1)); lb = lm.integrated_loudness(out)
vv *= 10 ** (((lb + 7) - lv) / 20)
out[:, 0] += vv; out[:, 1] += vv
def limit(x, ceil=0.95):     # peak limiter: instant attack, 80 ms release
    a = np.abs(x).max(1); need = np.minimum(1, ceil / np.maximum(a, 1e-9)); g = np.empty_like(need); cur = 1.0; rel = np.exp(-1 / (0.08 * SR))
    for i in range(len(need)):
        cur = need[i] if need[i] < cur else need[i] + (cur - need[i]) * rel; g[i] = cur
    return x * g[:, None]
for _ in range(4):
    lo = lm.integrated_loudness(out); out *= 10 ** ((-14 - lo) / 20); out = limit(out)
out = np.clip(out, -0.97, 0.97)
sf.write(sys.argv[4], out.astype(np.float32), SR)
print('mix LUFS', round(lm.integrated_loudness(out), 2), 'peak', round(float(np.abs(out).max()), 3), 'voice-bed dB', round(lv - lb, 1), '->7')
