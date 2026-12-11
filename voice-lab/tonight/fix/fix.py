# Svara (free, Apache-2.0) on GitHub CPU: several takes per line, speech-recognition check picks the clean one.
import json, os, re, time, unicodedata, numpy as np, soundfile as sf, torch
from optimum.intel import OVModelForCausalLM
from transformers import AutoTokenizer
from snac import SNAC
H = os.path.dirname(os.path.abspath(__file__)); O = f"{H}/out3"; os.makedirs(O, exist_ok=True)
R = json.load(open(f"{H}/redo.json", encoding="utf-8")); P = {k: v[0] for k, v in R.items()}; REDO = {k: v[1] for k, v in R.items()}
MID = "kenpath/svara-tts-v1-openvino-int4"
model = OVModelForCausalLM.from_pretrained(MID, device="CPU"); tok = AutoTokenizer.from_pretrained(MID)
snac = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval()
BOS, EOT, SOS, SOH, EOH, SOA, AUDIO, START = 128000, 128009, 128257, 128259, 128260, 128261, 156939, 128266
OFF = [128266 + 4096 * k for k in range(7)]
def synth(text, seed):
    torch.manual_seed(seed)
    ids = tok.encode(f"hi_male: {text}", add_special_tokens=False)
    inp = torch.tensor([[BOS, SOH, AUDIO, *ids, EOH, EOT, SOA, SOS]])
    out = model.generate(input_ids=inp, max_new_tokens=14 * len(text) + 140, do_sample=True, temperature=0.6, top_p=0.95, repetition_penalty=1.1)
    g = [t for t in out[0][inp.shape[1]:].tolist() if t >= START]; g = g[:len(g) // 7 * 7]
    c0, c1, c2 = [], [], []
    for i in range(0, len(g), 7):
        f = [g[i + k] - OFF[k] for k in range(7)]
        if any(x < 0 or x > 4095 for x in f): continue
        c0.append(f[0]); c1 += [f[1], f[4]]; c2 += [f[2], f[3], f[5], f[6]]
    if not c0: return None
    with torch.no_grad(): return snac.decode([torch.tensor([c]) for c in (c0, c1, c2)]).squeeze().numpy()
t0 = time.time()
for k, n in REDO.items():
    for s in range(n):
        a = synth(P[k], 7000 + 97 * s)
        if a is not None and len(a) > 9600: sf.write(f"{O}/{k}_t{s}.wav", a, 24000)
        print(k, s, None if a is None else round(len(a) / 24000, 2), f"{time.time()-t0:.0f}s", flush=True)
# speech check
from faster_whisper import WhisperModel
try: w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
except Exception: w = WhisperModel("large-v3", device="cpu", compute_type="int8")
def norm(s):
    s = unicodedata.normalize("NFD", s); s = s.replace("़", "").replace("ँ", "ं")
    return re.sub(r"[^ऀ-ॿa-z0-9]", "", s.lower())
def cer(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[-1] / max(1, len(b))
import glob
res = {}
for f in sorted(glob.glob(f"{O}/*.wav")):
    k = os.path.basename(f).rsplit("_", 1)[0]
    segs, _ = w.transcribe(f, language="hi", beam_size=5, vad_filter=False)
    txt = " ".join(s.text for s in segs).strip(); dur = sf.info(f).duration
    res[os.path.basename(f)] = {"part": k, "text": txt, "cer": round(cer(norm(txt), norm(P[k])), 3), "dur": round(dur, 2), "sec_per_char": round(dur / len(P[k]), 3)}
    print(os.path.basename(f), res[os.path.basename(f)], flush=True)
json.dump(res, open(f"{O}/check.json", "w"), ensure_ascii=False, indent=1)
