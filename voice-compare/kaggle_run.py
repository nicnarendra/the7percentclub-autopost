# Kaggle T4: same 7% Club script (22 Dec Brooks Short) in open Hindi voices, whole script per take.
# Engines run in separate venvs so their libraries don't clash. Each engine is try/except: one failing doesn't stop the rest.
import json, os, subprocess, textwrap
W = "/kaggle/working"
def sh(c):
    print("$", c[:300], flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-4000:], flush=True); return r.returncode
sh("git clone --depth 1 -b claude/project-thread-yz3h8i https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
L = json.load(open("/tmp/repo/voice-compare/lines.json", encoding="utf-8"))["voice"]
json.dump({"lines": L, "text": " ".join(L)}, open(f"{W}/script.json", "w"), ensure_ascii=False)
CU = "--extra-index-url https://download.pytorch.org/whl/cu121 --index-strategy unsafe-best-match"
sh("pip install -q uv")
def venv(name, pkgs):
    return sh(f"uv venv -q --python 3.11 /tmp/{name} && uv pip install -q --python /tmp/{name}/bin/python {pkgs} {CU}") == 0
def run(name, code):
    open(f"{W}/{name}.py", "w").write(textwrap.dedent(code)); sh(f"/tmp/{name}/bin/python {W}/{name}.py"); os.remove(f"{W}/{name}.py")

# 1) Bodhan Indic-Speak (Indic Open Model License, commercial OK under thresholds): Hindi male "Amit"
if False and venv("ispk", '"transformers>=5" torch snac soundfile numpy huggingface_hub accelerate'):
    run("ispk", '''
    import json, sys, time, glob, os, torch, numpy as np, soundfile as sf
    from huggingface_hub import snapshot_download
    S = json.load(open("/kaggle/working/script.json"))
    for rid in ["bodhan-ai/indic-speak", "bodhan-ai/indic-speak-preview-v2"]:
        try:
            d = snapshot_download(rid); print("got", rid, os.listdir(d), flush=True); break
        except Exception as e: print("dl fail", rid, repr(e)[:300], flush=True); d = None
    sys.path.insert(0, d); from inference import TTS
    try: tts = TTS(d, dtype=torch.float16)
    except TypeError: tts = TTS(d)
    for spk in ["Amit"]:
        for s in [1, 2, 3]:
            torch.manual_seed(s); t0 = time.time()
            try:
                a = np.asarray(tts(S["text"], speaker=spk), dtype=np.float32).squeeze()
                sf.write(f"/kaggle/working/indicspeak_{spk}_{s}.wav", a, 24000); print("indicspeak", spk, s, round(len(a)/24000,1), "s in", round(time.time()-t0), "s", flush=True)
            except Exception as e: print("indicspeak fail", s, repr(e)[:500], flush=True)
    ''')

# 2) Maya Research Veena (Apache-2.0): male "agastya"
if venv("veena", "transformers==4.51.3 torch==2.5.1 snac soundfile numpy accelerate"):
    run("veena", '''
    import json, time, torch, numpy as np, soundfile as sf
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from snac import SNAC
    S = json.load(open("/kaggle/working/script.json"))
    for r in ("maya-research/veena-tts", "maya-research/Veena"):
        try: tok = AutoTokenizer.from_pretrained(r); model = AutoModelForCausalLM.from_pretrained(r, torch_dtype=torch.float16, device_map="cuda"); break
        except Exception as e: print("load fail", r, repr(e)[:300])
    model.eval(); snac = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval().cuda()
    BASE, SOS, EOS, SOH, EOH, SOA, EOA = 128266, 128257, 128258, 128259, 128260, 128261, 128262
    def decode(tokens, per_pos):
        lv = [[], [], []]
        for i in range(0, len(tokens) - 6, 7):
            f = tokens[i:i+7]; c = [f[j] - BASE - (j*4096 if per_pos else 0) for j in range(7)]
            if any(x < 0 or x > 4095 for x in c): return None
            lv[0].append(c[0]); lv[1] += [c[1], c[4]]; lv[2] += [c[2], c[3], c[5], c[6]]
        if not lv[0]: return None
        with torch.inference_mode(): a = snac.decode([torch.tensor(l).unsqueeze(0).cuda() for l in lv])
        return a.squeeze().clamp(-1, 1).float().cpu().numpy()
    def synth(text, spk):
        ids = tok.encode(f"<spk_{spk}> {text}", add_special_tokens=False)
        inp = torch.tensor([[SOH] + ids + [EOH, SOA, SOS]]).cuda()
        with torch.inference_mode():
            out = model.generate(inp, attention_mask=torch.ones_like(inp), max_new_tokens=min(4000, len(text)*16+300),
                do_sample=True, temperature=0.4, top_p=0.9, repetition_penalty=1.05, eos_token_id=[EOS, EOA], pad_token_id=tok.pad_token_id or 0)
        gen = [t for t in out[0][inp.shape[1]:].tolist() if BASE <= t < BASE + 7*4096]
        a = decode(gen, True); return a if a is not None else decode(gen, False)
    for s in [1, 2, 3]:
        torch.manual_seed(s); t0 = time.time()
        try:
            a = synth(S["text"], "agastya"); sf.write(f"/kaggle/working/veena_agastya_{s}.wav", a, 24000)
            print("veena", s, round(len(a)/24000,1), "s in", round(time.time()-t0), "s", flush=True)
        except Exception as e: print("veena fail", s, repr(e)[:500], flush=True)
    ''')

# 3) AI4Bharat Indic Parler-TTS (Apache-2.0): Hindi male "Rohit", described voice
if venv("parler", "torch==2.5.1 torchaudio==2.5.1 git+https://github.com/huggingface/parler-tts.git soundfile numpy"):
    run("parler", '''
    import json, time, torch, numpy as np, soundfile as sf
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer
    S = json.load(open("/kaggle/working/script.json"))
    m = ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts").to("cuda")
    tok = AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts"); dtok = AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
    desc = "Rohit speaks with a confident, engaging tone at a moderate pace, like a YouTube explainer. The recording is very clear and close-sounding, with no background noise."
    for s in [1, 2]:
        torch.manual_seed(s); t0 = time.time()
        try:
            d = dtok(desc, return_tensors="pt").to("cuda"); p = tok(S["text"], return_tensors="pt").to("cuda")
            g = m.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
            a = g.cpu().numpy().squeeze().astype(np.float32); sf.write(f"/kaggle/working/parler_rohit_{s}.wav", a, m.config.sampling_rate)
            print("parler", s, round(len(a)/m.config.sampling_rate,1), "s in", round(time.time()-t0), "s", flush=True)
        except Exception as e: print("parler fail", s, repr(e)[:500], flush=True)
    ''')
os.remove(f"{W}/script.json"); print("ALL DONE")
