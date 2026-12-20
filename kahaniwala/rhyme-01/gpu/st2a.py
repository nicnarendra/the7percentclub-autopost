# st2a: Kahani Wala stories 02-06. Kaggle T4 x2.
# A) Vaidehi narration (Maya 2 Native, Apache-2.0) on GPU0: one call per part, seeds 1-2. Whisper (CPU) word timings after.
# B) FLUX.1-schnell (Apache-2.0) stills, 2 seeds per shot, both GPUs; 16:9 for long stories, 9:16 for Shorts.
import os, subprocess, sys, time, json, glob
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2500:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); W0 = "/kaggle/working"; R = "/tmp/repo"; K = R + "/kahaniwala/"
STORIES = ["story-02", "story-03", "story-04", "story-05", "story-06"]
MID_PAT = ["model_index.json","scheduler/*","text_encoder/*","text_encoder_2/*","tokenizer/*","tokenizer_2/*","transformer/*","vae/*"]

def shots():
    out = []
    for st in STORIES:
        g = {}; exec(open(K + st + "/prompts.py", encoding="utf-8").read(), g)
        for k, v in g["P"].items(): out.append((st[-2:] + "_" + k, v, g["WIDE"]))
    return out

def worker(gi, keys):
    import torch
    from diffusers import FluxPipeline, FluxTransformer2DModel, AutoencoderKL, BitsAndBytesConfig
    from diffusers.image_processor import VaeImageProcessor
    from huggingface_hub import snapshot_download
    MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT)
    E = torch.load("/tmp/emb.pt"); S = {k: w for k, _, w in shots()}
    q = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16)
    tr = FluxTransformer2DModel.from_pretrained(MID, subfolder="transformer", quantization_config=q, torch_dtype=torch.float16)
    pipe = FluxPipeline.from_pretrained(MID, transformer=tr, text_encoder=None, text_encoder_2=None, tokenizer=None, tokenizer_2=None, vae=None, torch_dtype=torch.float16)
    dev = "cuda:0"; pipe.to(dev)  # each worker sees only its own GPU
    vae = AutoencoderKL.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32).to(dev); proc = VaeImageProcessor(vae_scale_factor=16)
    for k in keys:
        pe, pp = E[k]; Wd, Hd = (1344, 768) if S[k] else (768, 1344)
        for s in [1]:
            t0 = time.time()
            try:
                lat = pipe(prompt_embeds=pe.to(dev), pooled_prompt_embeds=pp.to(dev), guidance_scale=0.0, num_inference_steps=4, height=Hd, width=Wd,
                           generator=torch.Generator(dev).manual_seed(s), output_type="latent").images
                lat = pipe._unpack_latents(lat, Hd, Wd, pipe.vae_scale_factor)
                lat = (lat.float() / vae.config.scaling_factor) + vae.config.shift_factor
                with torch.no_grad(): img = vae.decode(lat.to(dev), return_dict=False)[0]
                proc.postprocess(img, output_type="pil")[0].save(f"{O}/{k}_{s}.jpg", quality=92)
                print(f"[gpu{gi}]", k, s, "nan" if torch.isnan(img).any() else "ok", round(time.time() - t0, 1), "s", flush=True)
            except Exception as e:
                print(f"[gpu{gi}]", k, s, "FAILED", repr(e)[:300], flush=True); torch.cuda.empty_cache()

if len(sys.argv) > 1 and sys.argv[1] == "worker":
    worker(int(sys.argv[2]), json.loads(open(sys.argv[3]).read())); sys.exit(0)

sh("nvidia-smi --query-gpu=name,memory.total --format=csv; free -g; nproc")
sh(f"git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost {R}")
# ---- A. voice on GPU0 in its own venv, in the background
units = []
for st in STORIES:
    v = json.load(open(K + st + "/voice.json", encoding="utf-8"))
    for i, p in enumerate(v["parts"]): units.append((f"{st[-2:]}_p{i+1}", " ".join(p)))
json.dump(units, open(f"{W0}/units.json", "w"), ensure_ascii=False)
open(f"{W0}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
units = json.load(open("/kaggle/working/units.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for name, text in units:
    for s in [1, 2]:
        t0 = time.time()
        try:
            a = np.asarray(tts.generate(text, lang="hi", voice="Vaidehi", normalize=True, seed=s), dtype=np.float32)
            sf.write(f"/kaggle/working/out/nar_{name}_{s}.wav", a, 24000); print("take", name, s, round(len(a)/24000, 1), "s in", round(time.time()-t0), "s", flush=True)
        except Exception as e:
            print("take", name, s, "failed", repr(e)[:400], flush=True)
tts.close()
''')
VOICE = ("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy "
         "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
         f"--index-strategy unsafe-best-match && CUDA_VISIBLE_DEVICES=0 /tmp/maya/bin/python {W0}/job.py")
PV = subprocess.Popen(f"({VOICE}) > {O}/voice_log.txt 2>&1", shell=True)
# ---- B. stills: encode prompts on GPU1 (T5 in 8-bit), then FLUX on both GPUs once the voice is done
sh("pip install -q -U diffusers transformers accelerate bitsandbytes sentencepiece protobuf faster-whisper")
import torch, gc
from huggingface_hub import snapshot_download
MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT); print("downloaded", MID, flush=True)
from diffusers import FluxPipeline
SH = shots(); E = {}
try:
    from transformers import T5EncoderModel, BitsAndBytesConfig as TBB
    te2 = T5EncoderModel.from_pretrained(MID, subfolder="text_encoder_2", quantization_config=TBB(load_in_8bit=True), device_map={"": 1})
    pipe = FluxPipeline.from_pretrained(MID, text_encoder_2=te2, transformer=None, vae=None, torch_dtype=torch.float16)
    pipe.text_encoder.to("cuda:1"); edev = "cuda:1"
except Exception as e:
    print("8-bit T5 failed, CPU", repr(e)[:300], flush=True)
    pipe = FluxPipeline.from_pretrained(MID, transformer=None, vae=None, torch_dtype=torch.bfloat16); edev = "cpu"
with torch.no_grad():
    for k, v, _ in SH:
        pe, pp, _ = pipe.encode_prompt(prompt=v, prompt_2=v, device=edev, max_sequence_length=256)
        E[k] = (pe.to(torch.float16).cpu(), pp.to(torch.float16).cpu()); print("encoded", k, float(pe.abs().max()), flush=True)
torch.save(E, "/tmp/emb.pt"); del pipe
try: del te2
except Exception: pass
gc.collect(); torch.cuda.empty_cache()
keys = [k for k, _, _ in SH]
open("/tmp/k1.json", "w").write(json.dumps(keys[1::2]))
def wk(g, f): return subprocess.Popen([sys.executable, K + "rhyme-01/gpu/st2a.py", "worker", str(g), f], env={**os.environ, "CUDA_VISIBLE_DEVICES": str(g)})
P1 = wk(1, "/tmp/k1.json")
PV.wait(); print(open(f"{O}/voice_log.txt").read()[-3000:], flush=True)
open("/tmp/k0.json", "w").write(json.dumps(keys[0::2]))
# whisper on CPU in the background
open("/tmp/w.py", "w").write(r'''
import glob, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
wm = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=3); res = {}
for f in sorted(glob.glob("/kaggle/working/out/nar_*_1.wav")) + sorted(glob.glob("/kaggle/working/out/nar_*_2.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, language="hi", beam_size=5, word_timestamps=True)
    ws = [dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 2)) for sg in segs for x in sg.words]
    k = f.split("/")[-1]; res[k] = dict(text="".join(w["w"] for w in ws), words=ws); print(k, res[k]["text"], flush=True)
    json.dump(res, open("/kaggle/working/out/whisper.json", "w"), ensure_ascii=False, indent=1)
''')
PW = subprocess.Popen(f"{sys.executable} /tmp/w.py > {O}/whisper_log.txt 2>&1", shell=True)
P0 = wk(0, "/tmp/k0.json")
P0.wait(); P1.wait()
# ---- C. plan the animation from the narration lengths, then animate every line (st2b.py, one worker + decoder)
import soundfile as sf
chains = []
for st in STORIES:
    g = {}; exec(open(K + st + "/prompts.py", encoding="utf-8").read(), g); keys = list(g["P"]); wide = g["WIDE"]
    v = json.load(open(K + st + "/voice.json", encoding="utf-8")); li = 0
    for pi, lines in enumerate(v["parts"]):
        f = f"{O}/nar_{st[-2:]}_p{pi+1}_1.wav"
        try: D = sf.info(f).duration
        except Exception: D = 5.0 * len(lines)
        tot = sum(len(l) for l in lines)
        for l in lines:
            d = D * len(l) / tot + 0.4; key = keys[li]; li += 1; nm = f"{st[-2:]}_{key}"
            shots = [dict(name=nm, img=f"{O}/{nm}_1.jpg", prompt=g["A"][key], nf=81)]; have = 81 / 24 * 1.3; n = 0
            while have < d and n < 2:
                n += 1; shots.append(dict(name=f"{nm}_x{n}", img="@prev", prompt=g["A"][key] + " the motion continues smoothly.", nf=57)); have += 57 / 24 * 1.3
            chains.append(dict(seeds=[1], shots=shots, W=1024 if wide else 576, H=576 if wide else 1024))
cfg = {"W": 576, "H": 1024, "NF": 81, "whisper": False, "style": "3D animated children's film, cute cartoon characters, smooth lively character animation, expressive faces, static camera. ", "chains": chains}
json.dump(cfg, open(K + "rhyme-01/gpu/st2b.json", "w"), ensure_ascii=False, indent=1); json.dump(cfg, open(O + "/st2b.json", "w"), ensure_ascii=False, indent=1)
print("animating", len(chains), "lines", sum(len(c["shots"]) for c in chains), "clips", flush=True)
sh(f"{sys.executable} {K}rhyme-01/gpu/st2b.py")
PW.wait()
for f in ("job.py", "units.json"):
    try: os.remove(f"{W0}/{f}")
    except Exception: pass
sh(f"ls {O} | wc -l; tail -5 {O}/whisper_log.txt")
print("ALL DONE")
