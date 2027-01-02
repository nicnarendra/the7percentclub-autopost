# st1a: Kahani Wala story 01 (monkey postman Short). Kaggle T4.
# A) Vaidehi narration (Maya 2 Native, Apache-2.0), whole script in ONE call per take, seeds 1-4; Whisper word check.
# B) FLUX.1-schnell (Apache-2.0) vertical stills for each shot, 2 seeds.
import os, subprocess, sys, time, json
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2500:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); W0 = "/kaggle/working"
sh("nvidia-smi --query-gpu=name,memory.total --format=csv; free -g; nproc")
sh("git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost /tmp/repo")
L = json.load(open("/tmp/repo/kahaniwala/story-01/voice.json", encoding="utf-8"))["lines"]
json.dump({"t": " ".join(L)}, open(f"{W0}/script.json", "w"), ensure_ascii=False)
open(f"{W0}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
text = json.load(open("/kaggle/working/script.json"))["t"]
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for s in [1, 2, 3, 4]:
    t0 = time.time()
    try:
        a = np.asarray(tts.generate(text, lang="hi", voice="Vaidehi", normalize=True, seed=s), dtype=np.float32)
        sf.write(f"/kaggle/working/out/nar_Vaidehi_{s}.wav", a, 24000); print("take", s, round(len(a)/24000, 1), "s in", round(time.time()-t0), "s", flush=True)
    except Exception as e:
        print("take", s, "failed", repr(e)[:400], flush=True)
tts.close()
''')
if sh("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy "
      "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
      "--index-strategy unsafe-best-match") == 0:
    sh(f"/tmp/maya/bin/python {W0}/job.py")
open("/tmp/w.py", "w").write(r'''
import glob, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
wm = WhisperModel("large-v3", device="cuda", compute_type="float16"); res = {}
for f in sorted(glob.glob("/kaggle/working/out/nar_*.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, language="hi", beam_size=5, word_timestamps=True)
    ws = [dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 2)) for sg in segs for x in sg.words]
    res[f.split("/")[-1]] = dict(text="".join(w["w"] for w in ws), words=ws); print(f, res[f.split("/")[-1]]["text"], flush=True)
json.dump(res, open("/kaggle/working/out/whisper.json", "w"), ensure_ascii=False, indent=1)
''')
sh("pip install -q faster-whisper"); sh(f"{sys.executable} /tmp/w.py")
for f in ("job.py", "script.json"):
    try: os.remove(f"{W0}/{f}")
    except Exception: pass
sh("pip install -q -U diffusers transformers accelerate bitsandbytes sentencepiece protobuf")
import torch, gc
from diffusers import FluxPipeline, FluxTransformer2DModel, AutoencoderKL, BitsAndBytesConfig
from huggingface_hub import snapshot_download
# ungated Apache-2.0 mirror of FLUX.1-schnell (diffusers layout); skip the single-file checkpoints
MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=["model_index.json","scheduler/*","text_encoder/*","text_encoder_2/*","tokenizer/*","tokenizer_2/*","transformer/*","vae/*"])
print("downloaded", MID, flush=True)
exec(open("/tmp/repo/kahaniwala/story-01/prompts.py", encoding="utf-8").read())
SEEDS = {k: [1, 2] for k in P}
pipe = FluxPipeline.from_pretrained(MID, transformer=None, vae=None, torch_dtype=torch.bfloat16)
E = {}
with torch.no_grad():
    for k, v in P.items():
        pe, pp, _ = pipe.encode_prompt(prompt=v, prompt_2=v, device="cpu", max_sequence_length=256)
        E[k] = (pe.to(torch.float16), pp.to(torch.float16)); print("encoded", k, pe.shape, flush=True)
del pipe; gc.collect()
q = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16)
tr = FluxTransformer2DModel.from_pretrained(MID, subfolder="transformer", quantization_config=q, torch_dtype=torch.float16)
pipe = FluxPipeline.from_pretrained(MID, transformer=tr, text_encoder=None, text_encoder_2=None, tokenizer=None, tokenizer_2=None, vae=None, torch_dtype=torch.float16).to("cuda:0")
vae = AutoencoderKL.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32).to("cuda:1" if torch.cuda.device_count() > 1 else "cuda:0")
from diffusers.image_processor import VaeImageProcessor
proc = VaeImageProcessor(vae_scale_factor=16)
Wd, Hd = 768, 1344
for k, seeds in SEEDS.items():
    pe, pp = E[k]
    for s in seeds:
        t0 = time.time()
        lat = pipe(prompt_embeds=pe.to("cuda:0"), pooled_prompt_embeds=pp.to("cuda:0"), guidance_scale=0.0, num_inference_steps=4, height=Hd, width=Wd,
                   generator=torch.Generator("cuda:0").manual_seed(s), output_type="latent").images
        lat = pipe._unpack_latents(lat, Hd, Wd, pipe.vae_scale_factor)
        lat = (lat.float() / vae.config.scaling_factor) + vae.config.shift_factor
        with torch.no_grad(): img = vae.decode(lat.to(vae.device), return_dict=False)[0]
        im = proc.postprocess(img, output_type="pil")[0]; im.save(f"{O}/{k}_{s}.jpg", quality=93)
        print(k, s, "nan" if torch.isnan(img).any() else "ok", round(time.time() - t0, 1), "s", flush=True)
print("ALL DONE")
