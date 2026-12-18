# Speech-to-singing: one Vaidehi take (spoken, one call) -> sung on the original tune, beat-locked. usage: sing.py take.wav out.wav report.json
import sys, json, numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
from gaps import gaps_of
SR = 24000
S = json.load(open('../sched.json')); BPM = S['bpm']; BT = 60 / BPM; BAR = 4 * BT
LINE0 = [2 * BAR + 2 * i * BAR for i in range(5)]
import os
TR = int(os.environ.get('KEY_SHIFT', '-3'))   # -3: sing in E major, closer to Vaidehi's speaking pitch
def hz(m): return 440 * 2 ** ((m + TR - 69) / 12)

a, sr = sf.read(sys.argv[1]); assert sr == SR
if a.ndim > 1: a = a.mean(1)
# ---- split into 12 groups: speech start/end + the 11 longest interior gaps
g = gaps_of(a, sr, mind=0.06, rel=32)
dur = len(a) / sr
lead = g[0][1] if g and g[0][0] < 0.02 else 0.0
tail = g[-1][0] if g and g[-1][1] > dur - 0.02 else dur
inner = [x for x in g if x[0] > lead + 0.05 and x[1] < tail - 0.05]
NG = sum(len(L['groups']) for L in S['lines'])
inner = sorted(sorted(inner, key=lambda x: -(x[1] - x[0]))[:NG - 1])
bounds = [lead] + [c for x in inner for c in x] + [tail]
groups = [(bounds[2 * i], bounds[2 * i + 1]) for i in range(NG)] if len(bounds) >= 2 * NG else None

snd = parselmouth.Sound(a, SR)
inten = snd.to_intensity(minimum_pitch=100, time_step=0.005)
it = np.array(inten.xs()); iv = inten.values[0]
def nuclei(t0, t1, n):
    """n syllable boundaries inside [t0,t1]: pick n peaks of intensity, cut at minima between them."""
    m = (it >= t0) & (it <= t1); xs, ys = it[m], iv[m]
    if len(xs) < 5 or n == 1: return [t0, t1]
    k = np.convolve(ys, np.ones(5) / 5, mode='same')
    pk = [i for i in range(1, len(k) - 1) if k[i] >= k[i - 1] and k[i] > k[i + 1]]
    # prominence = peak - max(min to left, min to right) within neighbours
    def prom(i):
        l = k[:i].min() if i > 0 else k[i]; r = k[i + 1:].min() if i < len(k) - 1 else k[i]
        return k[i] - max(l, r)
    pk = sorted(sorted(pk, key=lambda i: -prom(i) - 0.02 * k[i])[:n])
    if len(pk) < n:                                     # not enough peaks: equal split fallback
        return list(np.linspace(t0, t1, n + 1))
    cuts = [t0]
    for p, q in zip(pk[:-1], pk[1:]): cuts.append(xs[p + int(np.argmin(k[p:q + 1]))])
    return cuts + [t1]

report = {'take': sys.argv[1], 'groups': [], 'lines': []}
total = int((LINE0[-1] + 2 * BAR + 1.0) * SR); out = np.zeros(total)
AL = None
import os
if os.path.exists('align.json'):
    AL = json.load(open('align.json')).get(os.path.basename(sys.argv[1]))
def spans_from_align(li):
    off = sum(len(S['lines'][k]['syl']) for k in range(li)); sp = AL[off:off + len(S['lines'][li]['syl'])]; out = []
    gend = {g[1] for g in S['lines'][li]['groups']}
    for j, (_, a0, a1, _) in enumerate(sp):
        e = sp[j + 1][1] if j not in gend and j + 1 < len(sp) else min(a1 + 0.06, sp[j + 1][1] - 0.01 if j + 1 < len(sp) else a1 + 0.06)
        out.append((max(0, a0 - 0.01), e))
    return out
report['source'] = 'mms_align' if AL else 'intensity'
gi = 0
for li, L in enumerate(S['lines']):
    syl = L['syl']; srcb = []                           # per-syllable source (start, end)
    if AL:
        srcb = spans_from_align(li); L_groups = []
    else:
      for (s0, s1) in L['groups']:
        t0, t1 = groups[gi]; gi += 1; n = s1 - s0 + 1
        cuts = nuclei(t0, t1, n); srcb += [(cuts[j], cuts[j + 1]) for j in range(n)]
        report['groups'].append([round(t0, 3), round(t1, 3), [round(c, 3) for c in cuts]])
    # build an excerpt with only the line's syllables (drop inter-group silences), remember mapping
    pieces = []; pos = 0.0; mapped = []
    pad = 0.03
    for (u0, u1) in srcb:
        if pieces and abs(u0 - prev_end) < 1e-6: seg = a[int(u0 * SR):int(u1 * SR)]
        else: seg = a[int(max(0, u0 - (0 if pieces else pad)) * SR):int((u1) * SR)];
        if pieces and abs(u0 - prev_end) >= 1e-6:           # group join: tiny crossfade
            f = min(int(0.012 * SR), len(seg) // 4, len(pieces[-1]) // 4)
            ramp = np.linspace(0, 1, f); pieces[-1][-f:] *= ramp[::-1]; seg = seg.copy(); seg[:f] *= ramp
        joined = bool(pieces) and abs(u0 - prev_end) < 1e-6
        st = pos + (0 if pieces else (int(u0 * SR) - int(max(0, u0 - pad) * SR)) / SR)
        mapped.append((st, st + (u1 - u0))); pieces.append(seg.astype(np.float64).copy()); pos += len(seg) / SR; prev_end = u1
    x = np.concatenate(pieces)
    # targets
    T = [LINE0[li] + b * BT for b, _, _ in syl]; Tend = LINE0[li] + L['end'] * BT
    lead_c = 0.045                                      # consonant lead before the beat
    xs = parselmouth.Sound(x, SR)
    man = call(xs, "To Manipulation", 0.01, 75, 600); xp = xs.to_pitch(time_step=0.005, pitch_floor=75, pitch_ceiling=600)
    dt = call("Create DurationTier", "d", 0, xs.duration)
    pt = call("Create PitchTier", "p", 0, xs.duration)
    for j, (m0, m1) in enumerate(mapped):
        tgt0 = T[j]; tgt1 = T[j + 1] if j + 1 < len(T) else Tend
        L_src = m1 - m0; L_tgt = tgt1 - tgt0
        # stretch the vowel (voiced core) and keep onset/coda consonants near natural length, as a singer holds the vowel
        tv = np.arange(m0, m1, 0.005); vz = [t for t in tv if (xp.get_value_at_time(t) or 0) > 0]
        if len(vz) >= 6: v0, v1 = vz[0], vz[-1] + 0.005
        else: v0, v1 = m0 + 0.25 * L_src, m0 + 0.75 * L_src
        v0 = min(max(v0, m0 + 0.004), m1 - 0.03); v1 = max(min(v1, m1 - 0.004), v0 + 0.025)
        if v0 - m0 < 0.008: v0 = m0
        if m1 - v1 < 0.008: v1 = m1
        on, vo, co = v0 - m0, v1 - v0, m1 - v1
        fk = 1.0 if (on + co) <= 0.5 * L_tgt else max(0.5, 0.5 * L_tgt / (on + co))
        fv = max(0.25, (L_tgt - fk * (on + co)) / vo)
        e = 0.0015
        for a_, b_, f_ in ((m0, v0, fk), (v0, v1, fv), (v1, m1, fk)):
            if b_ - a_ > 0: call(dt, "Add point", a_ + e, f_); call(dt, "Add point", b_ - e, f_)
        f0 = hz(syl[j][2]); nxt = hz(syl[j + 1][2]) if j + 1 < len(syl) else f0
        # pitch: glide in from previous over first 25 ms (source time), hold, vibrato on long notes
        steps = 24
        for k in range(steps + 1):
            ts = m0 + (m1 - m0) * k / steps
            tt = (k / steps) * L_tgt                         # approx target time within note
            v = 0.0
            if L_tgt > 0.5 and tt > 0.25: v = 0.35 * min(1, (tt - 0.25) / 0.3) * np.sin(2 * np.pi * 5.4 * tt)
            f = f0 * 2 ** (v / 12)
            if j + 1 == len(syl) and k / steps > 0.85: f *= 2 ** (-0.6 * (k / steps - 0.85) / 0.15 / 12)   # soft fall at phrase end
            call(pt, "Add point", ts, float(f))
    call([man, pt], "Replace pitch tier"); call([man, dt], "Replace duration tier")
    y = call(man, "Get resynthesis (overlap-add)").values[0]
    # place: source mapped[0][0] maps to T[0] - lead_c... output time of first syllable start = pad * fc_first (approx)
    tdur = lambda tau: call(dt, "Get target duration", 0, tau)
    start = T[0] - lead_c - tdur(mapped[0][0])
    ons = [start + tdur(m0) + lead_c - T[j] for j, (m0, m1) in enumerate(mapped)]   # 0 = syllable starts exactly lead_c before its beat
    report.setdefault('onset_err_ms', []).extend([round(1000 * o, 1) for o in ons])
    i0 = int(round(start * SR)); seg = y[:max(0, min(len(y), total - i0))]
    fo = int(0.04 * SR); seg[-fo:] *= np.linspace(1, 0, fo)
    out[i0:i0 + len(seg)] += seg
    report['lines'].append(dict(start=round(start, 3), dur_out=round(len(y) / SR, 3), target_end=round(Tend, 3)))
pk = np.abs(out).max(); out = out / pk * 0.89
sf.write(sys.argv[2], out.astype(np.float32), SR)
# ---- measure: sung pitch vs target notes, per syllable (in output time)
po = parselmouth.Sound(out, SR).to_pitch(time_step=0.01, pitch_floor=120, pitch_ceiling=500)
errs = []; voiced_n = 0
for li, L in enumerate(S['lines']):
    T = [LINE0[li] + b * BT for b, _, _ in L['syl']] + [LINE0[li] + L['end'] * BT]
    for j, (b, s, m) in enumerate(L['syl']):
        c0, c1 = T[j] + 0.35 * (T[j + 1] - T[j]), T[j + 1] - 0.08
        vals = [po.get_value_at_time(t) for t in np.arange(c0, c1, 0.01)]
        vals = [v for v in vals if v == v and v > 0]
        allv = [po.get_value_at_time(t) for t in np.arange(T[j] + 0.05, T[j + 1] - 0.05, 0.01)]
        if np.mean([v == v and v > 0 for v in allv]) >= 0.6: voiced_n += 1
        if vals: errs.append(abs(1200 * np.log2(np.median(vals) / hz(m))))
report['pitch_err_cents_median'] = round(float(np.median(errs)), 1); report['pitch_err_cents_p90'] = round(float(np.percentile(errs, 90)), 1)
oe = np.abs(report['onset_err_ms']); report['onset_err_ms_max'] = float(oe.max()); report['onset_err_ms_median'] = float(np.median(oe))
report['notes_voiced'] = f"{voiced_n}/{sum(len(L['syl']) for L in S['lines'])}"
json.dump(report, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
print({k: report[k] for k in ('pitch_err_cents_median', 'pitch_err_cents_p90', 'notes_voiced', 'onset_err_ms_median', 'onset_err_ms_max')}, report['lines'])
