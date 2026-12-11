"""Voice lab (11 Dec 2026): voice the same scripts with free, commercially usable engines on the GitHub CPU robot.

usage: python voice-lab/run_cpu.py <engine> <voice> <script-key> [<script-key> ...]
  engine svara  (kenpath/svara-tts-v1, Apache-2.0, OpenVINO int4 build, CPU)   voice: hi_male
  engine parler (ai4bharat/indic-parler-tts, Apache-2.0, CPU)                   voice: Rohit | Aman
Writes voice-lab/out/<engine>_<voice>_<script>.wav + .json (line timings) + log.
"""
import json, os, sys, time
import numpy as np, soundfile as sf

ENGINE, VOICE, KEYS = sys.argv[1], sys.argv[2], sys.argv[3:]
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = f"{HERE}/out"; os.makedirs(OUT, exist_ok=True)
S = json.load(open(f"{HERE}/scripts.json", encoding="utf-8"))
LOG = open(f"{OUT}/{ENGINE}_{VOICE}-log.txt", "a", encoding="utf-8")


def log(*a):
    m = " ".join(str(x) for x in a); print(m, flush=True); LOG.write(m + "\n"); LOG.flush()


def trim(a, sr, thr=0.012):
    i = np.where(np.abs(a) > thr)[0]
    return a if not len(i) else a[max(0, i[0] - int(.03 * sr)): min(len(a), i[-1] + int(.10 * sr))]


def assemble(parts, sr, path):
    out, t, tim = [], 0.0, []
    for k, a in enumerate(parts):
        a = trim(np.asarray(a, dtype=np.float32).squeeze(), sr)
        tim.append({"line": k, "start": round(t, 3), "end": round(t + len(a) / sr, 3)})
        out += [a, np.zeros(int(0.22 * sr), np.float32)]; t += len(a) / sr + 0.22
    y = np.concatenate(out); y = y / max(1e-6, np.abs(y).max()) * 0.9
    sf.write(path + ".wav", y, sr); json.dump(tim, open(path + ".json", "w"), indent=1)
    return t


if ENGINE == "svara":
    import torch
    from optimum.intel import OVModelForCausalLM
    from transformers import AutoTokenizer
    from snac import SNAC
    MID = "kenpath/svara-tts-v1-openvino-int4"
    model = OVModelForCausalLM.from_pretrained(MID, device="CPU"); tok = AutoTokenizer.from_pretrained(MID)
    snac = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval()
    BOS, EOT, SOS, SOH, EOH, SOA, AUDIO, START = 128000, 128009, 128257, 128259, 128260, 128261, 156939, 128266
    OFF = [128266, 132362, 136458, 140554, 144650, 148746, 152842]
    SR = 24000

    def synth(text, seed):
        torch.manual_seed(seed)
        ids = tok.encode(f"{VOICE}: {text}", add_special_tokens=False)
        inp = torch.tensor([[BOS, SOH, AUDIO, *ids, EOH, EOT, SOA, SOS]])
        out = model.generate(input_ids=inp, max_new_tokens=min(2400, 30 * len(text) + 300), do_sample=True,
                             temperature=0.6, top_p=0.95, repetition_penalty=1.1)
        g = [t for t in out[0][inp.shape[1]:].tolist() if t >= START]; g = g[:len(g) // 7 * 7]
        c0, c1, c2 = [], [], []
        for i in range(0, len(g), 7):
            f = [g[i + k] - OFF[k] for k in range(7)]
            if any(x < 0 or x > 4095 for x in f): continue
            c0.append(f[0]); c1 += [f[1], f[4]]; c2 += [f[2], f[3], f[5], f[6]]
        if not c0: return None
        with torch.no_grad():
            return snac.decode([torch.tensor([c]) for c in (c0, c1, c2)]).squeeze().numpy()

elif ENGINE == "parler":
    import torch
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer
    torch.set_num_threads(os.cpu_count() or 4)
    model = ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts").eval()
    tok = AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts")
    dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
    SR = model.config.sampling_rate
    DESC = (f"{VOICE} speaks in a confident, clear and slightly fast voice, like a friendly explainer, "
            "with a very close recording that has no background noise.")
    d = dtok(DESC, return_tensors="pt")

    def synth(text, seed):
        torch.manual_seed(seed)
        p = tok(text, return_tensors="pt")
        with torch.inference_mode():
            g = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                               prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
        return g.cpu().numpy().squeeze()
else:
    sys.exit("unknown engine")

for key in KEYS:
    t0 = time.time(); parts = []
    for i, line in enumerate(S[key]):
        a = None
        for k in range(3):                      # retry an empty/garbled decode
            try:
                a = synth(line, 1000 * i + k)
            except Exception as e:
                log("synth error", i, repr(e)[:300])
            if a is not None and len(a) > SR * 0.4: break
        parts.append(a if a is not None else np.zeros(SR // 2, np.float32))
        log(f"{key} line {i} done {time.time() - t0:.0f}s")
    dur = assemble(parts, SR, f"{OUT}/{ENGINE}_{VOICE}_{key}")
    log(f"{ENGINE} {VOICE} {key}: {dur:.1f}s audio in {time.time() - t0:.0f}s on CPU")
