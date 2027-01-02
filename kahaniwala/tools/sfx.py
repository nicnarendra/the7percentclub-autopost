# Synthesised SFX (no samples). sfx.py events.json total out.wav ; events: [[name, t, gain], ...]
import sys, json, numpy as np, soundfile as sf
SR = 48000; rng = np.random.default_rng(3)
def env(n, a, d):
    t = np.arange(n) / SR; e = np.exp(-t / d); k = int(a * SR); e[:k] *= np.linspace(0, 1, k) if k else 1; return e
def thud():
    n = int(0.5 * SR); t = np.arange(n) / SR; f = 55 + 90 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12); d = rng.normal(0, 1, n) * env(n, 0.002, 0.08)
    d = np.convolve(d, np.ones(40) / 40, 'same'); return x + 0.6 * d
def whoosh(dur=0.6):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n); out = np.zeros(n); y = 0
    a = np.sin(np.pi * t / dur) ** 2
    k = (0.02 + 0.3 * np.sin(np.pi * t / dur)); 
    for i in range(n): y += k[i] * (x[i] - y); out[i] = y
    return out * a * 2
def pop():
    n = int(0.15 * SR); t = np.arange(n) / SR; f = 900 * np.exp(-t / 0.02) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03)
def sparkle():
    n = int(1.0 * SR); out = np.zeros(n)
    for i in range(14):
        f = rng.uniform(2500, 6000); st = int(rng.uniform(0, 0.7) * SR); m = int(0.25 * SR); t = np.arange(m) / SR
        out[st:st + m] += np.sin(2 * np.pi * f * t) * env(m, 0.001, 0.06) * 0.3
    return out
def horn():
    n = int(0.7 * SR); t = np.arange(n) / SR; f = 520 + 60 * np.sin(2 * np.pi * 6 * t)
    ph = np.cumsum(f) / SR; x = np.sign(np.sin(2 * np.pi * ph)) * 0.3 + np.sin(4 * np.pi * ph) * 0.2
    return x * np.minimum(1, t / 0.03) * np.minimum(1, (0.7 - t) / 0.1)
def boing():
    n = int(0.5 * SR); t = np.arange(n) / SR; f = 300 + 200 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18)
def splash():
    n = int(0.8 * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n); x = np.diff(np.concatenate([[0], x])) * env(n, 0.003, 0.18)
    return x + 0.5 * np.sin(2 * np.pi * np.cumsum(120 + 200 * np.exp(-t / 0.05)) / SR) * env(n, 0.001, 0.08)
def jingle():
    n = int(1.1 * SR); out = np.zeros(n)
    for i in range(10):
        st = int(i * 0.07 * SR); m = int(0.3 * SR); t = np.arange(m) / SR; f = 3200 + 400 * (i % 3)
        out[st:st + m] += (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.7 * f * t)) * env(m, 0.001, 0.05)
    return out
def knock():
    n = int(0.25 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(180 + 300 * np.exp(-t / 0.01)) / SR) * env(n, 0.001, 0.04)
def tick():
    n = int(0.05 * SR); return rng.normal(0, 1, n) * env(n, 0.0005, 0.005)
def rainamb():
    n = int(8 * SR); x = rng.normal(0, 1, n); x = np.diff(np.concatenate([[0], x])) * 0.3 + np.convolve(x, np.ones(30) / 30, 'same')
    t = np.arange(n) / SR; return x * np.minimum(1, t / 1) * np.minimum(1, (8 - t) / 1.5)
def bellsoft():
    n = int(1.5 * SR); t = np.arange(n) / SR; f = 1320
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t)) * env(n, 0.001, 0.5)
F = dict(splash=splash, jingle=jingle, knock=knock, tick=tick, rainamb=rainamb, bellsoft=bellsoft, thud=thud, whoosh=whoosh, pop=pop, sparkle=sparkle, horn=horn, boing=boing)
EV = json.load(open(sys.argv[1])); N = int((float(sys.argv[2]) + 1) * SR); L = np.zeros(N)
for name, t, g in EV:
    x = F[name](); i = int(t * SR); x = x[:max(0, N - i)]; L[i:i + len(x)] += g * x / (np.abs(x).max() + 1e-9)
L /= max(1.0, np.abs(L).max() / 0.9); sf.write(sys.argv[3], np.stack([L, L], 1).astype(np.float32), SR); print("sfx ok")
