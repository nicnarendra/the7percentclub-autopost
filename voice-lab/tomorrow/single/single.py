# Tomorrow (12 Dec SME IPO Short). Same method as tonight.
# One voice, one pass: Svara voices the whole script in a single generation, then measures it.
import json, os, re, sys, time, numpy as np, soundfile as sf, torch
H = os.path.dirname(os.path.abspath(__file__)); SEED = int(sys.argv[1]); O = f"{H}/out"; os.makedirs(O, exist_ok=True)
L = json.load(open(f"{H}/../lines.json", encoding="utf-8"))["voice"]
TEXT = " ".join(L)
from optimum.intel import OVModelForCausalLM
from transformers import AutoTokenizer
from snac import SNAC
MID = "kenpath/svara-tts-v1-openvino-int4"
model = OVModelForCausalLM.from_pretrained(MID, device="CPU"); tok = AutoTokenizer.from_pretrained(MID)
snac = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval()
BOS, EOT, SOS, SOH, EOH, SOA, AUDIO, START = 128000, 128009, 128257, 128259, 128260, 128261, 156939, 128266
OFF = [128266 + 4096 * k for k in range(7)]
t0 = time.time(); torch.manual_seed(SEED)
ids = tok.encode(f"hi_male: {TEXT}", add_special_tokens=False)
inp = torch.tensor([[BOS, SOH, AUDIO, *ids, EOH, EOT, SOA, SOS]])
out = model.generate(input_ids=inp, max_new_tokens=12 * len(TEXT) + 400, do_sample=True, temperature=0.5, top_p=0.9, repetition_penalty=1.1)
g = [t for t in out[0][inp.shape[1]:].tolist() if t >= START]; g = g[:len(g) // 7 * 7]
c0, c1, c2 = [], [], []
for i in range(0, len(g), 7):
    f = [g[i + k] - OFF[k] for k in range(7)]
    if any(x < 0 or x > 4095 for x in f): continue
    c0.append(f[0]); c1 += [f[1], f[4]]; c2 += [f[2], f[3], f[5], f[6]]
with torch.no_grad(): a = snac.decode([torch.tensor([c]) for c in (c0, c1, c2)]).squeeze().numpy()
sf.write(f"{O}/single_s{SEED}.wav", a, 24000); print("voiced", round(len(a) / 24000, 1), "s in", round(time.time() - t0), "s", flush=True)
